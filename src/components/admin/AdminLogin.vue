<template>
    <div class="admin-login-page d-flex align-items-center justify-content-center min-vh-100 py-5">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-4 col-md-6 col-sm-9">
                    <div class="admin-login-card shadow-lg">
                        <!-- Header -->
                        <div class="text-center pt-4 pb-2 px-4">
                            <div class="admin-badge-circle mx-auto mb-3">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <h3 class="admin-title mb-1">Admin Portal</h3>
                            <p class="admin-subtitle mb-0 small">
                                Secure access for store management &amp; orders
                            </p>
                        </div>

                        <!-- Body -->
                        <div class="card-body p-4 pt-3">
                            <!-- Error Alert -->
                            <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center py-2 px-3 mb-3 rounded-3 small">
                                <i class="fas fa-exclamation-triangle me-2 flex-shrink-0 fs-6"></i>
                                <div>{{ errorMessage }}</div>
                            </div>

                            <!-- Warning Alert (SMS gateway not configured fallback) -->
                            <div v-if="warningMessage" class="alert alert-warning d-flex align-items-center py-2 px-3 mb-3 rounded-3 small">
                                <i class="fas fa-info-circle me-2 flex-shrink-0 fs-6"></i>
                                <div>{{ warningMessage }}</div>
                            </div>

                            <!-- Success Alert -->
                            <div v-if="successMessage" class="alert alert-success d-flex align-items-center py-2 px-3 mb-3 rounded-3 small">
                                <i class="fas fa-envelope-open-text me-2 flex-shrink-0 fs-6"></i>
                                <div>{{ successMessage }}</div>
                            </div>

                            <form @submit.prevent="handleLogin" novalidate>
                                <!-- Mobile Number or Email -->
                                <div class="mb-3">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label for="mobile" class="form-label text-light small fw-semibold mb-0">
                                            Admin Mobile or Email <span class="text-warning">*</span>
                                        </label>
                                    </div>
                                    <div class="input-group admin-input-group">
                                        <span class="input-group-text">
                                            <i class="fas fa-user-shield"></i>
                                        </span>
                                        <input 
                                            type="text" 
                                            class="form-control" 
                                            id="mobile" 
                                            v-model.trim="form.mobile"
                                            placeholder="Enter mobile number or email" 
                                            required
                                            autocomplete="username"
                                        />
                                    </div>
                                    <small class="admin-helper-text d-block mt-1">
                                        Enter your registered admin mobile number or email to receive a 6-digit OTP
                                    </small>
                                </div>

                                <!-- OTP Code -->
                                <div class="mb-4">
                                    <label for="otp" class="form-label text-light small fw-semibold">
                                        Verification OTP <span class="text-warning">*</span>
                                    </label>
                                    <div class="input-group admin-input-group">
                                        <span class="input-group-text">
                                            <i class="fas fa-key"></i>
                                        </span>
                                        <input 
                                            ref="otpInputRef"
                                            type="text" 
                                            inputmode="numeric"
                                            class="form-control" 
                                            id="otp" 
                                            v-model.trim="form.otp"
                                            placeholder="6-digit OTP code" 
                                            maxlength="6" 
                                            required
                                            autocomplete="one-time-code"
                                        />
                                        <button 
                                            type="button" 
                                            class="btn btn-warning text-dark fw-bold px-3 btn-otp" 
                                            @click="sendOtp"
                                            :disabled="otpSending || resendCountdown > 0"
                                        >
                                            <span v-if="otpSending" class="spinner-border spinner-border-sm"></span>
                                            <span v-else-if="resendCountdown > 0">
                                                Resend ({{ resendCountdown }}s)
                                            </span>
                                            <span v-else>
                                                <i class="fas fa-paper-plane me-1"></i> Send OTP
                                            </span>
                                        </button>
                                    </div>
                                    <small class="admin-helper-text d-block mt-1">
                                        Click "Send OTP" to receive your 6-digit login code by email
                                    </small>
                                </div>

                                <!-- Login Button -->
                                <button 
                                    type="submit" 
                                    class="btn btn-pizza-gold w-100 py-2 fw-bold d-flex align-items-center justify-content-center" 
                                    :disabled="loginLoading"
                                >
                                    <span v-if="loginLoading" class="spinner-border spinner-border-sm me-2"></span>
                                    <i v-else class="fas fa-sign-in-alt me-2"></i>
                                    {{ loginLoading ? 'Authenticating...' : 'Enter Admin Panel' }}
                                </button>
                            </form>
                        </div>

                        <!-- Card Footer -->
                        <div class="card-footer bg-transparent border-top border-secondary border-opacity-25 py-3 text-center">
                            <router-link to="/" class="text-muted small text-decoration-none hover-gold">
                                <i class="fas fa-arrow-left me-1"></i> Return to Restaurant Website
                            </router-link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/axios'

const router = useRouter()
const authStore = useAuthStore()

// Form Data
const form = ref({
    mobile: '',
    otp: ''
})

// State Management
const otpInputRef = ref(null)
const errorMessage = ref('')
const warningMessage = ref('')
const successMessage = ref('')
const otpSending = ref(false)
const loginLoading = ref(false)
const resendCountdown = ref(0)
let countdownTimer = null

const startResendTimer = (seconds = 60) => {
    if (countdownTimer) clearInterval(countdownTimer)
    resendCountdown.value = seconds
    countdownTimer = setInterval(() => {
        if (resendCountdown.value > 1) {
            resendCountdown.value -= 1
        } else {
            resendCountdown.value = 0
            clearInterval(countdownTimer)
            countdownTimer = null
        }
    }, 1000)
}

onBeforeUnmount(() => {
    if (countdownTimer) clearInterval(countdownTimer)
})

// Function to send OTP via Email (and optional SMS)
const sendOtp = async () => {
    if (!form.value.mobile) {
        errorMessage.value = 'Please enter your registered admin mobile number or email.'
        return
    }

    otpSending.value = true
    errorMessage.value = ''
    warningMessage.value = ''
    successMessage.value = ''

    try {
        const response = await api.post('v1/send-otp', {
            mobile: form.value.mobile
        })

        const data = response.data || {}
        const waitSeconds = Number(data.resend_after) || 60
        startResendTimer(waitSeconds)

        if (data.email_sent || data.sms_sent) {
            form.value.otp = ''
            successMessage.value =
                data.message || `6-digit OTP sent to ${data.masked_email || data.masked_mobile}. Check your inbox!`
        } else if (data.otp) {
            // Fallback when SMTP is not yet configured in laravel/.env
            form.value.otp = String(data.otp)
            warningMessage.value = `Email SMTP not configured in laravel/.env yet. Temporary OTP: ${data.otp}`
        } else {
            successMessage.value = data.message || 'OTP sent. Please check your email inbox.'
        }

        await nextTick()
        otpInputRef.value?.focus()
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Failed to send OTP. Please try again.'
    } finally {
        otpSending.value = false
    }
}

// Function to handle Login
const handleLogin = async () => {
    if (!form.value.mobile || !form.value.otp) {
        errorMessage.value = 'Please provide both mobile/email and 6-digit OTP.'
        return
    }

    loginLoading.value = true
    errorMessage.value = ''
    warningMessage.value = ''
    successMessage.value = ''

    try {
        const success = await authStore.login({
            mobile: form.value.mobile,
            otp: String(form.value.otp).trim()
        })

        if (success) {
            await router.push('/admin/dashboard')
        } else {
            errorMessage.value = 'Invalid mobile number or OTP. Please try again.'
        }
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Invalid or expired OTP. Please try again.'
    } finally {
        loginLoading.value = false
    }
}
</script>

<style scoped>
.admin-login-page {
    background: radial-gradient(circle at 50% 10%, rgba(250, 197, 100, 0.12) 0%, rgba(18, 18, 18, 0.98) 80%),
                #101010;
}

.admin-login-card {
    background: rgba(26, 26, 26, 0.96);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(250, 197, 100, 0.25);
    border-radius: 16px;
    overflow: hidden;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.admin-login-card:hover {
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.6), 0 0 20px rgba(250, 197, 100, 0.15);
}

.admin-badge-circle {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: rgba(250, 197, 100, 0.15);
    border: 2px solid #fac564;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fac564;
    font-size: 26px;
    box-shadow: 0 0 15px rgba(250, 197, 100, 0.3);
}

.admin-title {
    color: #ffffff;
    font-weight: 700;
    letter-spacing: 0.5px;
}

.admin-subtitle {
    color: rgba(255, 255, 255, 0.62);
}

.admin-helper-text {
    color: rgba(255, 255, 255, 0.52);
    font-size: 0.74rem;
}

.admin-input-group {
    background: #242424;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    overflow: hidden;
    transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.admin-input-group:focus-within {
    border-color: #fac564;
    box-shadow: 0 0 0 3px rgba(250, 197, 100, 0.2);
}

.admin-input-group .input-group-text {
    background: transparent;
    border: none;
    color: #fac564;
    font-size: 0.95rem;
    padding-left: 14px;
    padding-right: 10px;
}

.admin-input-group .form-control {
    background: transparent;
    border: none;
    color: #ffffff;
    font-size: 0.95rem;
    padding: 11px 12px;
}

.admin-input-group .form-control::placeholder {
    color: rgba(255, 255, 255, 0.35);
}

.admin-input-group .form-control:focus {
    box-shadow: none;
    background: transparent;
    color: #ffffff;
}

.btn-otp {
    font-size: 0.82rem;
    letter-spacing: 0.5px;
    border: none;
}

.btn-otp:hover {
    background: #e8b04e !important;
}

.btn-pizza-gold {
    background: #fac564;
    color: #1a1a1a;
    border: none;
    border-radius: 10px;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    font-size: 0.92rem;
    transition: all 0.3s ease;
}

.btn-pizza-gold:hover:not(:disabled) {
    background: #e8b04e;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 6px 18px rgba(250, 197, 100, 0.35);
}

.btn-pizza-gold:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.hover-gold:hover {
    color: #fac564 !important;
}
</style>
