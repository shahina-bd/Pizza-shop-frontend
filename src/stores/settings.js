import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/utils/axios'

const CACHE_KEY = 'pizza_store_settings_cache'

const DEFAULT_SETTINGS = {
  restaurant_name: 'Pizza Napoli',
  currency_symbol: '€',
  whatsapp_number: '+4922175958098',
  contact_phone: '+49 221 75958098',
  contact_email: 'info@pizznapoli.de',
  store_address: 'House 12, Road 5, Dhanmondi, Dhaka 1205',
  opening_hours: '10:00 AM - 11:00 PM (Everyday)',
  delivery_fee: 0,
  free_delivery_min_amount: 0,
  estimated_delivery_time: '30 - 45 Minutes',
  min_order_amount: 0,
}

function readCachedSettings() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed }
      }
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_SETTINGS }
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref(readCachedSettings())
  const isLoaded = ref(false)
  let inFlightPromise = null

  const currencySymbol = computed(() => {
    const sym = settings.value?.currency_symbol
    return typeof sym === 'string' && sym.trim() ? sym.trim() : '€'
  })

  const applySettings = (data) => {
    if (!data || typeof data !== 'object') return
    settings.value = {
      ...settings.value,
      ...data,
    }
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(settings.value))
    } catch {
      // ignore storage quota errors
    }
  }

  const fetchSettings = async (force = false) => {
    if (inFlightPromise && !force) {
      return inFlightPromise
    }

    inFlightPromise = api
      .get('v1/settings')
      .then((res) => {
        const data = res.data?.data ?? res.data
        if (data && typeof data === 'object') {
          applySettings(data)
          isLoaded.value = true
        }
        return settings.value
      })
      .catch(() => settings.value)
      .finally(() => {
        inFlightPromise = null
      })

    return inFlightPromise
  }

  return {
    settings,
    isLoaded,
    currencySymbol,
    applySettings,
    fetchSettings,
  }
})
