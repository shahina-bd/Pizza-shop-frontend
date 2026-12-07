<template>
    <AdminMaster>
        <div class="container-fluid p-0">
            <!-- Header -->
            <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <div>
                    <h2 class="mb-1">
                        <i class="fas fa-sliders-h me-2 text-warning"></i>
                        Store Settings
                    </h2>
                    <p class="text-muted small mb-0">
                        Configure restaurant profile, delivery rates, order rules, and notifications
                    </p>
                </div>

                <div class="d-flex align-items-center gap-2">
                    <!-- Quick Test Sound Button -->
                    <button 
                        type="button" 
                        class="btn btn-outline-warning text-dark btn-sm fw-semibold"
                        @click="testSoundChime"
                        title="Click to hear how new order notification sounds"
                    >
                        <i class="fas fa-volume-up me-1"></i>
                        Test Order Chime
                    </button>

                    <!-- Save Button -->
                    <button 
                        class="btn btn-warning text-dark fw-bold btn-sm px-4" 
                        @click="saveSettings"
                        :disabled="isSaving"
                    >
                        <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="fas fa-save me-1"></i>
                        {{ isSaving ? 'Saving...' : 'Save Settings' }}
                    </button>
                </div>
            </div>

            <!-- Success & Error Banners -->
            <div v-if="successMessage" class="alert alert-success d-flex align-items-center alert-dismissible fade show shadow-sm py-2 px-3 mb-4 rounded-3">
                <i class="fas fa-check-circle me-2 fs-5 flex-shrink-0"></i>
                <div>{{ successMessage }}</div>
                <button type="button" class="btn-close" @click="successMessage = ''"></button>
            </div>

            <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center alert-dismissible fade show shadow-sm py-2 px-3 mb-4 rounded-3">
                <i class="fas fa-exclamation-triangle me-2 fs-5 flex-shrink-0"></i>
                <div>{{ errorMessage }}</div>
                <button type="button" class="btn-close" @click="errorMessage = ''"></button>
            </div>

            <!-- Quick Store Status Switch Bar -->
            <div class="card shadow-sm border-0 mb-4 bg-light">
                <div class="card-body d-flex justify-content-between align-items-center py-3 px-4 flex-wrap gap-2">
                    <div class="d-flex align-items-center gap-3">
                        <div 
                            class="rounded-circle p-3 d-flex align-items-center justify-content-center text-white"
                            :class="form.is_store_open ? 'bg-success' : 'bg-danger'"
                            style="width: 48px; height: 48px;"
                        >
                            <i :class="form.is_store_open ? 'fas fa-door-open' : 'fas fa-door-closed'"></i>
                        </div>
                        <div>
                            <h6 class="mb-0 fw-bold text-dark">
                                Store Status: 
                                <span :class="form.is_store_open ? 'text-success' : 'text-danger'">
                                    {{ form.is_store_open ? 'Open & Accepting Orders' : 'Temporarily Closed' }}
                                </span>
                            </h6>
                            <small class="text-muted">
                                {{ form.is_store_open ? 'Customers can add items to cart and checkout normally.' : 'Customers will be alerted that the kitchen is closed.' }}
                            </small>
                        </div>
                    </div>

                    <div class="form-check form-switch fs-4">
                        <input 
                            class="form-check-input" 
                            type="checkbox" 
                            role="switch" 
                            id="storeOpenSwitch"
                            v-model="form.is_store_open"
                        />
                    </div>
                </div>
            </div>

            <!-- Loading State -->
            <div v-if="isLoading" class="text-center p-5 card shadow-sm border-0">
                <div class="spinner-border text-warning" role="status"></div>
                <p class="mt-2 text-muted">Loading store settings...</p>
            </div>

            <!-- Settings Content (Tabs) -->
            <div v-else class="card shadow-sm border-0 overflow-hidden">
                <!-- Nav Tabs -->
                <div class="card-header bg-white border-bottom p-0">
                    <ul class="nav nav-tabs card-header-tabs m-0 border-0">
                        <li class="nav-item">
                            <button 
                                class="nav-link px-4 py-3 fw-semibold border-0" 
                                :class="{ active: activeTab === 'profile' }"
                                @click="activeTab = 'profile'"
                            >
                                <i class="fas fa-store me-2 text-warning"></i>
                                Restaurant Profile
                            </button>
                        </li>
                        <li class="nav-item">
                            <button 
                                class="nav-link px-4 py-3 fw-semibold border-0" 
                                :class="{ active: activeTab === 'orders' }"
                                @click="activeTab = 'orders'"
                            >
                                <i class="fas fa-motorcycle me-2 text-success"></i>
                                Orders &amp; Delivery
                            </button>
                        </li>
                        <li class="nav-item">
                            <button 
                                class="nav-link px-4 py-3 fw-semibold border-0" 
                                :class="{ active: activeTab === 'notifications' }"
                                @click="activeTab = 'notifications'"
                            >
                                <i class="fas fa-bell me-2 text-danger"></i>
                                Notifications &amp; Sound
                            </button>
                        </li>
                        <li class="nav-item">
                            <button 
                                class="nav-link px-4 py-3 fw-semibold border-0" 
                                :class="{ active: activeTab === 'social' }"
                                @click="activeTab = 'social'"
                            >
                                <i class="fas fa-share-alt me-2 text-primary"></i>
                                Social &amp; Footer
                            </button>
                        </li>
                    </ul>
                </div>

                <div class="card-body p-4">
                    <!-- Tab 1: Restaurant Profile -->
                    <div v-show="activeTab === 'profile'">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">
                                    Restaurant Name <span class="text-danger">*</span>
                                </label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-utensils"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.restaurant_name" 
                                        placeholder="e.g. Pizza Delicious"
                                        required
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Tagline / Slogan</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-quote-left"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.tagline" 
                                        placeholder="e.g. Artisan Italian Pizza &amp; Pasta"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Contact Phone / Hotline</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-phone-alt"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.contact_phone" 
                                        placeholder="e.g. +880 1700-000000"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Official Contact Email</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-envelope"></i></span>
                                    <input 
                                        type="email" 
                                        class="form-control" 
                                        v-model="form.contact_email" 
                                        placeholder="e.g. info@pizznapoli.de"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Physical Restaurant Address</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-map-marker-alt"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.store_address" 
                                        placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Daily Opening Hours</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-clock"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.opening_hours" 
                                        placeholder="e.g. 10:00 AM - 11:00 PM (Daily)"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Tab 2: Orders & Delivery -->
                    <div v-show="activeTab === 'orders'">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">
                                    Standard Delivery Fee ({{ form.currency_symbol || '€' }})
                                </label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light fw-bold">{{ form.currency_symbol || '€' }}</span>
                                    <input 
                                        type="number" 
                                        class="form-control" 
                                        min="0" 
                                        step="1"
                                        v-model.number="form.delivery_fee" 
                                        placeholder="50"
                                    />
                                </div>
                                <small class="text-muted">Charged on regular customer deliveries</small>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">
                                    Free Delivery Minimum Amount ({{ form.currency_symbol || '€' }})
                                </label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light fw-bold">{{ form.currency_symbol || '€' }}</span>
                                    <input 
                                        type="number" 
                                        class="form-control" 
                                        min="0" 
                                        step="10"
                                        v-model.number="form.free_delivery_min_amount" 
                                        placeholder="1000"
                                    />
                                </div>
                                <small class="text-muted">Orders equal to or above this amount get free delivery</small>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Estimated Delivery Time</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fas fa-stopwatch"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.estimated_delivery_time" 
                                        placeholder="e.g. 30 - 45 Minutes"
                                    />
                                </div>
                                <small class="text-muted">Displayed to customers during checkout and menu</small>
                            </div>

                            <div class="col-md-3">
                                <label class="form-label fw-semibold">Currency Symbol</label>
                                <input 
                                    type="text" 
                                    class="form-control" 
                                    v-model="form.currency_symbol" 
                                    placeholder="€"
                                    maxlength="5"
                                />
                                <small class="text-muted">e.g. €, $, £</small>
                            </div>

                            <div class="col-md-3">
                                <label class="form-label fw-semibold">Minimum Order Amount</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light fw-bold">{{ form.currency_symbol || '€' }}</span>
                                    <input 
                                        type="number" 
                                        class="form-control" 
                                        min="0" 
                                        step="10"
                                        v-model.number="form.min_order_amount" 
                                        placeholder="200"
                                    />
                                </div>
                                <small class="text-muted">Lowest cart value allowed</small>
                            </div>
                        </div>
                    </div>

                    <!-- Tab 3: Notifications & Sound -->
                    <div v-show="activeTab === 'notifications'">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card p-3 border shadow-sm h-100">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h6 class="fw-bold mb-1 text-dark">
                                                <i class="fas fa-volume-up text-warning me-2"></i>
                                                Order Chime Alert
                                            </h6>
                                            <p class="text-muted small mb-0">
                                                Play an audible chime whenever a new order is received
                                            </p>
                                        </div>
                                        <div class="form-check form-switch fs-4">
                                            <input 
                                                class="form-check-input" 
                                                type="checkbox" 
                                                role="switch"
                                                v-model="form.sound_notification_enabled"
                                            />
                                        </div>
                                    </div>
                                    <hr class="my-2">
                                    <div class="d-flex justify-content-between align-items-center pt-2">
                                        <span class="small text-muted">Test speaker sound:</span>
                                        <button 
                                            type="button" 
                                            class="btn btn-outline-warning text-dark btn-sm"
                                            @click="testSoundChime"
                                        >
                                            <i class="fas fa-play me-1"></i> Play Chime
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <div class="card p-3 border shadow-sm h-100">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h6 class="fw-bold mb-1 text-dark">
                                                <i class="fas fa-desktop text-primary me-2"></i>
                                                Desktop System Push
                                            </h6>
                                            <p class="text-muted small mb-0">
                                                Show native operating system notifications even when minimized
                                            </p>
                                        </div>
                                        <div class="form-check form-switch fs-4">
                                            <input 
                                                class="form-check-input" 
                                                type="checkbox" 
                                                role="switch"
                                                v-model="form.desktop_notification_enabled"
                                            />
                                        </div>
                                    </div>
                                    <hr class="my-2">
                                    <div class="d-flex justify-content-between align-items-center pt-2">
                                        <span class="small text-muted">Browser Permission Status:</span>
                                        <span 
                                            class="badge" 
                                            :class="notificationPerm === 'granted' ? 'bg-success' : 'bg-warning text-dark'"
                                        >
                                            {{ notificationPerm === 'granted' ? 'Permission Granted' : 'Permission Not Enabled' }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Tab 4: Social & Footer -->
                    <div v-show="activeTab === 'social'">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Facebook Page URL</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light text-primary"><i class="fab fa-facebook-f"></i></span>
                                    <input 
                                        type="url" 
                                        class="form-control" 
                                        v-model="form.facebook_url" 
                                        placeholder="https://facebook.com/yourpizzashop"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Instagram Profile URL</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light text-danger"><i class="fab fa-instagram"></i></span>
                                    <input 
                                        type="url" 
                                        class="form-control" 
                                        v-model="form.instagram_url" 
                                        placeholder="https://instagram.com/yourpizzashop"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">WhatsApp Business Contact</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light text-success"><i class="fab fa-whatsapp"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.whatsapp_number" 
                                        placeholder="e.g. +4922175958098"
                                    />
                                </div>
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Footer Copyright Text</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="far fa-copyright"></i></span>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="form.copyright_text" 
                                        placeholder="© 2026 Pizza Delicious. All Rights Reserved."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer Save Bar -->
                <div class="card-footer bg-light d-flex justify-content-between align-items-center py-3 px-4">
                    <span class="text-muted small">
                        <i class="fas fa-info-circle me-1"></i>
                        Settings update across both customer store and admin dashboard
                    </span>
                    <button 
                        class="btn btn-warning text-dark fw-bold px-4" 
                        @click="saveSettings"
                        :disabled="isSaving"
                    >
                        <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="fas fa-save me-1"></i>
                        {{ isSaving ? 'Saving Changes...' : 'Save Changes' }}
                    </button>
                </div>
            </div>
        </div>
    </AdminMaster>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AdminMaster from '@/components/admin/AdminMaster.vue'
import api from '@/utils/axios'
import { useSettingsStore } from '@/stores/settings'
import { loadStoreWhatsApp } from '@/utils/whatsapp'

const settingsStore = useSettingsStore()
const activeTab = ref('profile')
const isLoading = ref(false)
const isSaving = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const notificationPerm = ref('default')

const form = ref({
    restaurant_name: '',
    tagline: '',
    contact_phone: '',
    contact_email: '',
    store_address: '',
    opening_hours: '',
    is_store_open: true,
    delivery_fee: 50,
    free_delivery_min_amount: 1000,
    estimated_delivery_time: '30 - 45 Minutes',
    currency_symbol: '€',
    min_order_amount: 200,
    sound_notification_enabled: true,
    desktop_notification_enabled: true,
    facebook_url: '',
    instagram_url: '',
    whatsapp_number: '',
    copyright_text: '',
})

// Play Web Audio Chime test
const testSoundChime = () => {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) return
        const ctx = new AudioCtx()
        const now = ctx.currentTime

        // Note 1: E5 (659.25Hz)
        const osc1 = ctx.createOscillator()
        const gain1 = ctx.createGain()
        osc1.frequency.setValueAtTime(659.25, now)
        gain1.gain.setValueAtTime(0.3, now)
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
        osc1.connect(gain1)
        gain1.connect(ctx.destination)
        osc1.start(now)
        osc1.stop(now + 0.35)

        // Note 2: G#5 (830.61Hz)
        const osc2 = ctx.createOscillator()
        const gain2 = ctx.createGain()
        osc2.frequency.setValueAtTime(830.61, now + 0.15)
        gain2.gain.setValueAtTime(0.35, now + 0.15)
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
        osc2.connect(gain2)
        gain2.connect(ctx.destination)
        osc2.start(now + 0.15)
        osc2.stop(now + 0.55)

        // Note 3: B5 (987.77Hz)
        const osc3 = ctx.createOscillator()
        const gain3 = ctx.createGain()
        osc3.frequency.setValueAtTime(987.77, now + 0.3)
        gain3.gain.setValueAtTime(0.4, now + 0.3)
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.85)
        osc3.connect(gain3)
        gain3.connect(ctx.destination)
        osc3.start(now + 0.3)
        osc3.stop(now + 0.85)
    } catch (e) {
        console.warn('Audio test chime failed:', e)
    }
}

const loadSettings = async () => {
    isLoading.value = true
    try {
        const response = await api.get('v1/admin/settings').catch(() => api.get('v1/settings'))
        if (response.data?.data) {
            form.value = {
                ...form.value,
                ...response.data.data
            }
            settingsStore.applySettings(response.data.data)
        }
    } catch (e) {
        console.error('Failed to load settings:', e)
    } finally {
        isLoading.value = false
    }
}

const saveSettings = async () => {
    isSaving.value = true
    successMessage.value = ''
    errorMessage.value = ''

    try {
        const response = await api.post('v1/admin/settings', form.value)
        if (response.data?.data) {
            form.value = {
                ...form.value,
                ...response.data.data
            }
            settingsStore.applySettings(response.data.data)
            loadStoreWhatsApp(true)
            successMessage.value = 'Settings updated successfully!'
            // Auto hide success banner after 5s
            setTimeout(() => {
                successMessage.value = ''
            }, 5000)
        }
    } catch (error) {
        console.error('Failed to save settings:', error)
        errorMessage.value = error.response?.data?.message || 'Failed to save settings. Please try again.'
    } finally {
        isSaving.value = false
    }
}

onMounted(() => {
    if ('Notification' in window) {
        notificationPerm.value = Notification.permission
    }
    loadSettings()
})
</script>

<style scoped>
.nav-tabs .nav-link {
    color: #495057;
    border-bottom: 2px solid transparent !important;
    transition: all 0.2s ease;
}

.nav-tabs .nav-link:hover {
    color: #fac564;
    border-bottom: 2px solid rgba(250, 197, 100, 0.5) !important;
}

.nav-tabs .nav-link.active {
    color: #000000;
    font-weight: 700;
    border-bottom: 2px solid #fac564 !important;
    background: transparent;
}
</style>
