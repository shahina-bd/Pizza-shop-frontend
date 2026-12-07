import { ref, computed } from 'vue'
import api from '@/utils/axios'

export const DEFAULT_WHATSAPP_NUMBER = '4922175958098'
export const DEFAULT_WHATSAPP_DISPLAY = '+49 221 75958098'

/**
 * Normalize a phone number to E.164 digits-only format for wa.me links.
 * Example: "+49 221 75958098" -> "4922175958098"
 */
export function normalizeWhatsAppNumber(phone) {
  if (!phone) return DEFAULT_WHATSAPP_NUMBER

  const trimmed = String(phone).trim()
  const hasPlus = trimmed.startsWith('+')
  const digits = trimmed.replace(/[^0-9]/g, '')

  if (!digits) return DEFAULT_WHATSAPP_NUMBER
  if (hasPlus) return digits
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0') && digits.length >= 9) {
    return '49' + digits.slice(1)
  }

  return digits
}

/**
 * Format a WhatsApp number cleanly for UI display.
 * Example: "4922175958098" -> "+49 221 75958098"
 */
export function formatWhatsAppDisplay(phone) {
  const digits = normalizeWhatsAppNumber(phone)

  if (digits === DEFAULT_WHATSAPP_NUMBER) {
    return DEFAULT_WHATSAPP_DISPLAY
  }

  // Format German Cologne (+49 221 ...) or generic German (+49 ...) numbers nicely
  if (digits.startsWith('49221') && digits.length > 5) {
    return `+49 221 ${digits.slice(5)}`
  }
  if (digits.startsWith('49') && digits.length > 4) {
    return `+49 ${digits.slice(2)}`
  }

  return `+${digits}`
}

/**
 * Build a WhatsApp Click-to-Chat URL (https://wa.me/...)
 */
export function buildWhatsAppUrl(phone, message = '') {
  const target = normalizeWhatsAppNumber(phone)
  if (!message) {
    return `https://wa.me/${target}`
  }
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`
}

// Shared reactive store WhatsApp state (cached across components)
const sharedWhatsAppNumber = ref(DEFAULT_WHATSAPP_NUMBER)
let fetchPromise = null

export function loadStoreWhatsApp(force = false) {
  if (fetchPromise && !force) {
    return fetchPromise
  }

  fetchPromise = api
    .get('v1/settings')
    .then((res) => {
      const phone = res.data?.data?.whatsapp_number || res.data?.whatsapp_number
      if (phone) {
        sharedWhatsAppNumber.value = normalizeWhatsAppNumber(phone)
      }
      return sharedWhatsAppNumber.value
    })
    .catch(() => {
      return sharedWhatsAppNumber.value
    })

  return fetchPromise
}

export function useStoreWhatsApp() {
  const displayWhatsApp = computed(() => formatWhatsAppDisplay(sharedWhatsAppNumber.value))

  return {
    storeWhatsApp: sharedWhatsAppNumber,
    displayWhatsApp,
    loadStoreWhatsApp,
    buildWhatsAppUrl,
  }
}
