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
                            <p class="admin-subtitle text-muted mb-0 small">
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

                            <!-- Success Alert -->
                            <div v-if="successMessage" class="alert alert-success d-flex align-items-center py-2 px-3 mb-3 rounded-3 small">
                                <i class="fas fa-check-circle me-2 flex-shrink-0 fs-6"></i>
                                <div>{{ successMessage }}</div>
                            </div>

                            <form @submit.prevent="handleLogin" novalidate>
                                <!-- Mobile Number -->
                                <div class="mb-3">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label for="mobile" class="form-label text-light small fw-semibold mb-0">
                                            Admin Mobile <span class="text-warning">*</span>
                                        </label>
                                        <button 
                                            type="button" 
                                            @click="fillDefaultAdmin" 
                                            class="btn btn-link text-warning p-0 text-decoration-none small"
                                            style="font-size: 0.75rem;"
                                        >
                                            <i class="fas fa-magic me-1"></i>Fill Default
                                        </button>
                                    </div>
                                    <div class="input-group admin-input-group">
                                        <span class="input-group-text">
                                            <i class="fas fa-phone-alt"></i>
                                        </span>
                                        <input 
                                            type="tel" 
                                            class="form-control" 
                                            id="mobile" 
                                            v-model.trim="form.mobile"
                                            placeholder="01700000000" 
                                            required
                                            autocomplete="tel"
                                        />
                                    </div>
                                </div>

                                <!-- OTP Code -->
                                <div class="mb-4">
                                    <label for="otp" class="form-label text-light small fw-semibold">
                                        Security OTP <span class="text-warning">*</span>
                                    </label>
                                    <div class="input-group admin-input-group">
                                        <span class="input-group-text">
                                            <i class="fas fa-key"></i>
                                        </span>
                                        <input 
                                            type="text" 
                                            class="form-control" 
                                            id="otp" 
                                            v-model.trim="form.otp"
                                            placeholder="6-digit OTP" 
                                            maxlength="6" 
                                            required
                                            autocomplete="one-time-code"
                                        />
                                        <button 
                                            type="button" 
                                            class="btn btn-warning text-dark fw-bold px-3 btn-otp" 
                                            @click="sendOtp"
                                            :disabled="otpSending"
                                        >
                                            <span v-if="otpSending" class="spinner-border spinner-border-sm"></span>
                                            <span v-else>
                                                <i class="fas fa-paper-plane me-1"></i> Send OTP
                                            </span>
                                        </button>
                                    </div>
                                    <small class="text-muted d-block mt-1" style="font-size: 0.75rem;">
                                        Click "Send OTP" to receive or auto-fill your code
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/axios'

const router = useRouter()
const authStore = useAuthStore()

// Form Data
const form = ref({
    mobile: '01700000000',
    otp: ''
})

// State Management
const errorMessage = ref('')
const successMessage = ref('')
const otpSending = ref(false)
const loginLoading = ref(false)

const fillDefaultAdmin = () => {
    form.value.mobile = '01700000000'
}

// Function to send OTP
const sendOtp = async () => {
    if (!form.value.mobile) {
        errorMessage.value = 'Please provide a mobile number'
        return
    }

    otpSending.value = true
    errorMessage.value = ''
    successMessage.value = ''

    try {
        const response = await api.post('v1/send-otp', {
            mobile: form.value.mobile
        })

        if (response.data?.otp) {
            form.value.otp = String(response.data.otp)
            successMessage.value = `OTP sent! Code: ${response.data.otp} (auto-filled).`
        } else {
            successMessage.value = 'OTP has been sent. Please check your mobile or database.'
        }
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Failed to send OTP'
    } finally {
        otpSending.value = false
    }
}

// Function to handle Login
const handleLogin = async () => {
    if (!form.value.mobile || !form.value.otp) {
        errorMessage.value = 'Please provide both mobile number and OTP'
        return
    }

    loginLoading.value = true
    errorMessage.value = ''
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
