#!/usr/bin/env node
/**
 * Direct Local-to-Hostnin Deploy Script for pizznapoli.de
 * Supports:
 *   - FTPS / FTP (via native curl.exe with stdin credentials + SHA256 incremental sync)
 *   - SSH / SCP  (via native ssh.exe + scp.exe + optional remote artisan cache clear)
 *
 * Usage:
 *   npm run deploy                  # Build & deploy frontend + changed backend files
 *   npm run deploy:frontend         # Build & deploy Vue frontend only
 *   npm run deploy:backend          # Deploy changed Laravel backend files only
 *   npm run deploy:dry              # Preview files to upload without uploading
 *   node deploy.mjs --full          # Ignore manifest cache and upload all files
 *   node deploy.mjs --no-build      # Skip `npm run build` for frontend
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ENV_FILE = path.join(__dirname, '.env.deploy')
const MANIFEST_FILE = path.join(__dirname, '.deploy-manifest.json')

// Parse CLI flags
const args = process.argv.slice(2)
const targetArg = args.find((a) => a.startsWith('--target='))?.split('=')[1] || 'all'
const isDryRun = args.includes('--dry-run')
const isFull = args.includes('--full')
const skipBuild = args.includes('--no-build')

if (!['all', 'frontend', 'backend'].includes(targetArg)) {
  console.error(`Invalid --target=${targetArg}. Use: all, frontend, or backend.`)
  process.exit(1)
}

// Parse .env.deploy
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Missing ${filePath}. Copy .env.deploy.example to .env.deploy and fill in your credentials.`)
    process.exit(1)
  }
  const env = {}
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue
    const key = line.slice(0, eqIdx).trim()
    let val = line.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    env[key] = val
  }
  return env
}

const config = loadEnvFile(ENV_FILE)
const protocol = (config.DEPLOY_PROTOCOL || 'ftps').toLowerCase()
const host = config.DEPLOY_HOST || ''
const port = config.DEPLOY_PORT || (protocol === 'ssh' ? '22' : '21')
const user = config.DEPLOY_USER || ''
const pass = config.DEPLOY_PASS || ''
const sshKey = config.DEPLOY_SSH_KEY || ''
const ftpInsecure = (config.DEPLOY_FTP_INSECURE || 'true').toLowerCase() === 'true'
const remoteFrontendDir = (config.REMOTE_FRONTEND_DIR || '/public_html').replace(/\/+$/, '')
const remoteBackendDir = (config.REMOTE_BACKEND_DIR || '/laravel').replace(/\/+$/, '')
const localFrontendDir = config.LOCAL_FRONTEND_DIR || __dirname
const localBackendDir = config.LOCAL_BACKEND_DIR || path.resolve(__dirname, '..', 'Pizza-shop-backend')
const autoBuild = (config.AUTO_BUILD_FRONTEND || 'true').toLowerCase() === 'true' && !skipBuild
const clearCache = (config.SSH_CLEAR_LARAVEL_CACHE || 'true').toLowerCase() === 'true'

// Backend paths to NEVER upload (preserves live .env, vendor, logs, caches, zips)
const BACKEND_EXCLUDE_DIRS = new Set([
  '.git',
  'node_modules',
  'vendor',
  'tests',
  'public/uploads',
  'storage/logs',
  'storage/framework/cache',
  'storage/framework/sessions',
  'storage/framework/views',
  'storage/framework/testing',
  'bootstrap/cache',
])

const BACKEND_EXCLUDE_FILES = new Set([
  '.env',
  '.env.example',
  '.gitignore',
  '.gitattributes',
  '.editorconfig',
  'phpunit.xml',
  'README.md',
  'package-lock.json',
])

function isExcludedBackendPath(relPosix) {
  if (relPosix.endsWith('.zip') || relPosix.endsWith('.log') || relPosix.endsWith('.sql')) return true
  if (BACKEND_EXCLUDE_FILES.has(relPosix)) return true
  for (const dir of BACKEND_EXCLUDE_DIRS) {
    if (relPosix === dir || relPosix.startsWith(`${dir}/`)) return true
  }
  return false
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(filePath))
  return hash.digest('hex')
}

function walkFiles(baseDir, filterFn = () => true) {
  const results = []
  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name)
      const relPosix = path.relative(baseDir, fullPath).split(path.sep).join('/')
      if (!filterFn(relPosix, entry.isDirectory())) continue
      if (entry.isDirectory()) {
        walk(fullPath)
      } else if (entry.isFile()) {
        results.push({ fullPath, relPosix })
      }
    }
  }
  if (fs.existsSync(baseDir)) {
    walk(baseDir)
  }
  return results
}

function loadManifest() {
  if (isFull || !fs.existsSync(MANIFEST_FILE)) {
    return { frontend: {}, backend: {} }
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'))
    return {
      frontend: parsed.frontend || {},
      backend: parsed.backend || {},
    }
  } catch {
    return { frontend: {}, backend: {} }
  }
}

function saveManifest(manifest) {
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2), 'utf8')
}

function escapeCurlConfigValue(str) {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

function uploadViaFtp(localPath, remotePath) {
  const cleanRemote = remotePath.startsWith('/') ? remotePath : `/${remotePath}`
  const encodedPath = cleanRemote
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')

  const url = `ftp://${host}:${port}${encodedPath}`
  const curlArgs = ['--silent', '--show-error', '--fail', '--ftp-create-dirs', '--config', '-']

  if (protocol === 'ftps') {
    curlArgs.push('--ssl-reqd')
    if (ftpInsecure) curlArgs.push('--insecure')
  }

  curlArgs.push('-T', localPath, url)

  // Pass credentials via stdin config so password never appears in process args
  const stdinConfig = `user = "${escapeCurlConfigValue(`${user}:${pass}`)}"\n`
  const res = spawnSync('curl.exe', curlArgs, {
    input: stdinConfig,
    encoding: 'utf8',
  })

  if (res.status !== 0) {
    throw new Error(res.stderr?.trim() || `curl exited with code ${res.status}`)
  }
}

function buildSshBaseArgs() {
  const sshArgs = [
    '-p',
    String(port),
    '-o',
    'BatchMode=yes',
    '-o',
    'StrictHostKeyChecking=accept-new',
    '-o',
    'IdentitiesOnly=yes',
  ]
  if (sshKey) sshArgs.push('-i', sshKey)
  return sshArgs
}

function runSshCommand(remoteCmd) {
  const sshArgs = [...buildSshBaseArgs(), `${user}@${host}`, remoteCmd]
  const res = spawnSync('ssh.exe', sshArgs, { stdio: 'inherit' })
  if (res.status !== 0) {
    throw new Error(`SSH command failed with exit code ${res.status}`)
  }
}

function uploadBatchViaSshTar({ localBaseDir, remoteBaseDir, items, cleanAssetsDir = false }) {
  const listFile = path.join(os.tmpdir(), `deploy-list-${Date.now()}-${Math.random().toString(16).slice(2)}.txt`)
  const tarFile = path.join(os.tmpdir(), `deploy-pack-${Date.now()}-${Math.random().toString(16).slice(2)}.tar.gz`)

  try {
    fs.writeFileSync(listFile, items.map((i) => i.relPosix).join('\n') + '\n', 'utf8')

    // Pack only changed files using built-in Windows tar.exe
    const pack = spawnSync('tar.exe', ['-C', localBaseDir, '-czf', tarFile, '-T', listFile], {
      encoding: 'utf8',
    })
    if (pack.status !== 0) {
      throw new Error(pack.stderr?.trim() || `tar.exe exited with code ${pack.status}`)
    }

    const tarBuffer = fs.readFileSync(tarFile)
    const sizeKb = (tarBuffer.length / 1024).toFixed(1)
    process.stdout.write(`   ⚡ Streaming ${items.length} file(s) (${sizeKb} KB compressed) via SSH... `)

    const cleanCmd = cleanAssetsDir ? `rm -rf "${remoteBaseDir}/assets" && ` : ''
    const remoteCmd = `mkdir -p "${remoteBaseDir}" && ${cleanCmd}tar -xzf - -C "${remoteBaseDir}"`
    const sshArgs = [...buildSshBaseArgs(), `${user}@${host}`, remoteCmd]

    const res = spawnSync('ssh.exe', sshArgs, {
      input: tarBuffer,
      maxBuffer: 100 * 1024 * 1024,
    })

    if (res.status !== 0) {
      const errText = res.stderr ? res.stderr.toString('utf8').trim() : `ssh exited with code ${res.status}`
      throw new Error(errText)
    }

    console.log('OK')
  } finally {
    if (fs.existsSync(listFile)) fs.unlinkSync(listFile)
    if (fs.existsSync(tarFile)) fs.unlinkSync(tarFile)
  }
}

function validateCredentials() {
  if (isDryRun) return
  if (!host || !user) {
    console.error('\n❌ Missing DEPLOY_HOST or DEPLOY_USER in .env.deploy')
    console.error(`   Open ${ENV_FILE} and fill in your Hostnin credentials first.\n`)
    process.exit(1)
  }
  if ((protocol === 'ftp' || protocol === 'ftps') && !pass) {
    console.error('\n❌ Missing DEPLOY_PASS in .env.deploy for FTP/FTPS deployment.')
    console.error(`   Open ${ENV_FILE} and set DEPLOY_PASS.\n`)
    process.exit(1)
  }
}

function buildFrontend() {
  console.log('\n🔨 Building Vue frontend (npm run build)...')
  const res = spawnSync('npm', ['run', 'build'], {
    cwd: localFrontendDir,
    stdio: 'inherit',
    shell: true,
  })
  if (res.status !== 0) {
    console.error('❌ Frontend build failed. Aborting deploy.')
    process.exit(1)
  }
}

function syncSection({ label, sectionKey, localBaseDir, remoteBaseDir, filterFn, manifest }) {
  console.log(`\n📦 Scanning ${label} (${localBaseDir})...`)
  const files = walkFiles(localBaseDir, filterFn)
  const prevHashes = manifest[sectionKey] || {}
  const nextHashes = { ...prevHashes }
  const toUpload = []

  for (const file of files) {
    const hash = sha256File(file.fullPath)
    if (isFull || prevHashes[file.relPosix] !== hash) {
      toUpload.push({ ...file, hash })
    }
  }

  console.log(`   Total files: ${files.length} | Changed/new to upload: ${toUpload.length}`)

  if (toUpload.length === 0) {
    console.log(`   ✅ ${label} is already up to date!`)
    return 0
  }

  if (isDryRun) {
    for (const item of toUpload.slice(0, 40)) {
      console.log(`   [DRY-RUN] ${item.relPosix} -> ${remoteBaseDir}/${item.relPosix}`)
    }
    if (toUpload.length > 40) {
      console.log(`   ... and ${toUpload.length - 40} more files.`)
    }
    return toUpload.length
  }

  let uploaded = 0
  if (protocol === 'ssh') {
    const assetsChanged =
      sectionKey === 'frontend' && toUpload.some((i) => i.relPosix.startsWith('assets/'))
    let batchItems = toUpload
    if (assetsChanged) {
      // Include all current dist/assets/* files whenever assets/ is cleaned
      const seen = new Set(toUpload.map((i) => i.relPosix))
      const extraAssets = files
        .filter((f) => f.relPosix.startsWith('assets/') && !seen.has(f.relPosix))
        .map((f) => ({ ...f, hash: sha256File(f.fullPath) }))
      batchItems = [...toUpload, ...extraAssets]
    }
    uploadBatchViaSshTar({
      localBaseDir,
      remoteBaseDir,
      items: batchItems,
      cleanAssetsDir: assetsChanged,
    })
    for (const item of batchItems) {
      nextHashes[item.relPosix] = item.hash
    }
    uploaded = batchItems.length
  } else {
    for (const item of toUpload) {
      const remotePath = `${remoteBaseDir}/${item.relPosix}`
      process.stdout.write(`   [${uploaded + 1}/${toUpload.length}] Uploading ${item.relPosix}... `)
      uploadViaFtp(item.fullPath, remotePath)
      nextHashes[item.relPosix] = item.hash
      uploaded++
      console.log('OK')
    }
  }

  manifest[sectionKey] = nextHashes
  saveManifest(manifest)
  return uploaded
}

// === Main Execution ===
console.log('====================================================')
console.log(`🚀 Direct Deploy to pizznapoli.de (${protocol.toUpperCase()})`)
console.log(`   Target: ${targetArg} | Mode: ${isDryRun ? 'DRY RUN' : isFull ? 'FULL' : 'INCREMENTAL'}`)
console.log('====================================================')

validateCredentials()

const manifest = loadManifest()
let totalUploaded = 0

if (targetArg === 'all' || targetArg === 'frontend') {
  if (autoBuild && !isDryRun) {
    buildFrontend()
  }
  const distDir = path.join(localFrontendDir, 'dist')
  if (!fs.existsSync(distDir)) {
    console.error(`❌ Frontend dist folder not found at ${distDir}. Run "npm run build" first.`)
    process.exit(1)
  }

  totalUploaded += syncSection({
    label: 'Vue Frontend (dist -> public_html)',
    sectionKey: 'frontend',
    localBaseDir: distDir,
    remoteBaseDir: remoteFrontendDir,
    filterFn: (rel) => !rel.endsWith('.zip'),
    manifest,
  })
}

if (targetArg === 'all' || targetArg === 'backend') {
  totalUploaded += syncSection({
    label: 'Laravel Backend (-> laravel)',
    sectionKey: 'backend',
    localBaseDir: localBackendDir,
    remoteBaseDir: remoteBackendDir,
    filterFn: (rel) => !isExcludedBackendPath(rel),
    manifest,
  })

  if (!isDryRun && protocol === 'ssh' && clearCache && totalUploaded > 0) {
    console.log('\n🧹 Clearing Laravel config & route caches on server...')
    runSshCommand(`cd "${remoteBackendDir}" && php artisan config:clear && php artisan route:clear`)
  }
}

console.log('\n====================================================')
if (isDryRun) {
  console.log(`✅ Dry run complete. ${totalUploaded} file(s) would be uploaded.`)
} else {
  console.log(`✅ Deploy complete! ${totalUploaded} file(s) uploaded to ${host}.`)
}
console.log('====================================================\n')
