<template>
    <div class="pizza-page">
        <nav class="navbar navbar-expand-lg pizza-navbar">
            <div class="container">
                <router-link class="navbar-brand" to="/">
                    <i class="fas fa-pizza-slice pizza-logo-icon"></i>
                    <div class="pizza-logo-text">
                        <span class="brand-name">Pizza</span>
                        <span class="brand-tagline">Delicious</span>
                    </div>
                </router-link>

                <button
                    class="navbar-toggler border-0"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#pizzaNavbar"
                    aria-controls="pizzaNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <i class="fas fa-bars text-white"></i>
                </button>

                <div class="collapse navbar-collapse" id="pizzaNavbar">
                    <ul class="pizza-nav-links mx-auto">
                        <li>
                            <router-link to="/" :class="{ active: isActive('/') }">Home</router-link>
                        </li>
                        <li>
                            <router-link to="/menu" :class="{ active: isActive('/menu') }">Menu</router-link>
                        </li>
                        <li>
                            <a href="#services" @click.prevent="scrollTo('services')">Services</a>
                        </li>
                        <li>
                            <router-link to="/blog" :class="{ active: isActive('/blog') }">Blog</router-link>
                        </li>
                        <li>
                            <router-link to="/about" :class="{ active: isActive('/about') }">About</router-link>
                        </li>
                        <li>
                            <router-link to="/contact" :class="{ active: isActive('/contact') }">Contact</router-link>
                        </li>
                        <li class="pizza-lang-item notranslate" ref="langDropdownRef">
                            <button
                                type="button"
                                class="pizza-lang-btn"
                                @click.stop="toggleLangDropdown"
                                :aria-expanded="isLangOpen"
                                title="Change Language"
                            >
                                <span>{{ currentLang.code.toUpperCase() }}</span>
                                <i class="fas fa-chevron-down pizza-lang-arrow" :class="{ open: isLangOpen }"></i>
                            </button>

                            <ul v-if="isLangOpen" class="pizza-lang-menu">
                                <li v-for="lang in languages" :key="lang.code">
                                    <button
                                        type="button"
                                        class="pizza-lang-option"
                                        :class="{ active: currentLang.code === lang.code }"
                                        @click="selectLanguage(lang)"
                                    >
                                        <span class="lang-code">{{ lang.code.toUpperCase() }}</span>
                                        <span class="lang-label">{{ lang.label }}</span>
                                    </button>
                                </li>
                            </ul>
                        </li>
                    </ul>

                    <div id="google_translate_element" class="d-none"></div>

                    <div class="pizza-nav-actions d-flex align-items-center gap-2 mt-3 mt-lg-0">
                        <router-link class="btn btn-pizza-cart" to="/cart">
                            <i class="fas fa-shopping-cart me-1"></i>
                            Cart
                            <span class="badge ms-1" style="background: var(--pizza-gold); color: #000;">
                                {{ cartStore.totalItems }}
                            </span>
                        </router-link>

                        <template v-if="customerAuthStore.isAuthenticated">
                            <router-link class="btn btn-pizza-cart" to="/customer/dashboard">
                                {{ customerAuthStore.user?.name }}
                            </router-link>
                            <button class="btn btn-pizza-gold" @click="logout">Logout</button>
                        </template>

                        <template v-else>
                            <router-link class="btn btn-pizza-gold" to="/customer/login">Login</router-link>
                        </template>
                    </div>
                </div>
            </div>
        </nav>

        <slot></slot>

        <!-- Floating Aside Cart Widget -->
        <router-link
            to="/cart"
            class="pizza-floating-cart"
            v-if="cartStore.totalItems > 0"
            :class="{ 'cart-badge-bounce-anim': isBouncing }"
            title="View Cart"
        >
            <i class="fas fa-shopping-basket"></i>
            <span class="pizza-floating-cart-badge">{{ cartStore.totalItems }}</span>
        </router-link>

        <!-- Floating WhatsApp Order Widget -->
        <a
            :href="floatingWhatsAppUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="pizza-floating-whatsapp"
            :title="`Order or Chat on WhatsApp (${displayWhatsApp})`"
        >
            <i class="fa-brands fa-whatsapp"></i>
            <span class="pizza-floating-wa-label">
                <span>Order on WhatsApp</span>
                <small class="d-block" style="font-size: 0.72rem; font-weight: 500; opacity: 0.92;">{{ displayWhatsApp }}</small>
            </span>
        </a>

        <PizzaFooter />
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useCustomerAuthStore } from '@/stores/customerAuth'
import PizzaFooter from '@/components/customer/PizzaFooter.vue'
import { useStoreWhatsApp } from '@/utils/whatsapp'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const customerAuthStore = useCustomerAuthStore()

// Floating WhatsApp State
const { storeWhatsApp, displayWhatsApp, loadStoreWhatsApp, buildWhatsAppUrl } = useStoreWhatsApp()

const floatingWhatsAppUrl = computed(() => {
    return buildWhatsAppUrl(
        storeWhatsApp.value,
        'Hello Pizza Napoli! I would like to place an order or have an inquiry.'
    )
})

const isBouncing = ref(false)
const isLangOpen = ref(false)
const langDropdownRef = ref(null)

const languages = [
    { code: 'de', label: 'Deutsch' },
    { code: 'en', label: 'English' },
]

const savedLangCode = localStorage.getItem('pizza_site_lang') || 'de'
const currentLang = ref(
    languages.find((l) => l.code === savedLangCode) || languages[0]
)

const toggleLangDropdown = () => {
    isLangOpen.value = !isLangOpen.value
}

const handleClickOutside = (event) => {
    if (langDropdownRef.value && !langDropdownRef.value.contains(event.target)) {
        isLangOpen.value = false
    }
}

const setTranslateCookie = (langCode) => {
    const value = langCode === 'en' ? '' : `/en/${langCode}`
    const expires = langCode === 'en' ? 'Thu, 01 Jan 1970 00:00:00 UTC' : ''
    const expStr = expires ? `; expires=${expires}` : ''
    document.cookie = `googtrans=${value}; path=/${expStr}`
    const hostParts = window.location.hostname.split('.')
    if (hostParts.length >= 2) {
        const rootDomain = '.' + hostParts.slice(-2).join('.')
        document.cookie = `googtrans=${value}; path=/; domain=${rootDomain}${expStr}`
    }
}

const applyLanguage = (langCode, reloadIfReset = false) => {
    setTranslateCookie(langCode)
    const combo = document.querySelector('.goog-te-combo')
    if (combo) {
        combo.value = langCode
        combo.dispatchEvent(new Event('change'))
        if (langCode === 'en' && reloadIfReset) {
            window.location.reload()
        }
    } else if (reloadIfReset) {
        window.location.reload()
    }
}

const selectLanguage = (lang) => {
    const previousCode = currentLang.value.code
    currentLang.value = lang
    localStorage.setItem('pizza_site_lang', lang.code)
    isLangOpen.value = false

    if (lang.code === 'en' && previousCode !== 'en') {
        applyLanguage('en', true)
    } else {
        applyLanguage(lang.code, false)
    }
}

const initGoogleTranslate = () => {
    setTranslateCookie(currentLang.value.code)

    if (window.google?.translate?.TranslateElement) {
        if (currentLang.value.code !== 'en') {
            setTimeout(() => applyLanguage(currentLang.value.code, false), 300)
        }
        return
    }

    window.googleTranslateElementInit = () => {
        if (window.google?.translate?.TranslateElement) {
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    includedLanguages: 'de,en',
                    autoDisplay: false,
                },
                'google_translate_element'
            )
            if (currentLang.value.code !== 'en') {
                setTimeout(() => applyLanguage(currentLang.value.code, false), 500)
            }
        }
    }

    if (!document.getElementById('google-translate-script')) {
        const script = document.createElement('script')
        script.id = 'google-translate-script'
        script.src =
            'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
        script.async = true
        document.body.appendChild(script)
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    initGoogleTranslate()
    loadStoreWhatsApp()
})

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
})

const isActive = (path) => route.path === path

const scrollTo = (id) => {
    if (route.path !== '/') {
        router.push({ path: '/', hash: `#${id}` })
        return
    }

    const el = document.getElementById(id)
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
    }
}

const logout = async () => {
    await customerAuthStore.logout()
    router.push('/')
}

// Watch total items to trigger bounce animation on cart addition
watch(
    () => cartStore.totalItems,
    (newVal, oldVal) => {
        if (newVal > oldVal) {
            isBouncing.value = true
            setTimeout(() => {
                isBouncing.value = false
            }, 800)
        }
    }
)
</script>
