<template>
    <CustomerMaster>
        <div class="pizza-auth-page py-5">
            <div class="container py-lg-4">
                <div class="row justify-content-center align-items-center">
                    <div class="col-lg-7 col-md-9 col-sm-11">
                        <!-- Registration Card -->
                        <div class="pizza-auth-card shadow-lg">
                            <!-- Card Header / Brand -->
                            <div class="text-center pt-4 pb-2 px-4">
                                <div class="brand-badge-circle mx-auto mb-3">
                                    <i class="fas fa-user-plus"></i>
                                </div>
                                <h3 class="auth-title mb-1">Create an Account</h3>
                                <p class="auth-subtitle text-muted mb-0">
                                    Join Pizza Delicious to enjoy fast ordering, live tracking &amp; exclusive deals
                                </p>
                            </div>

                            <!-- Card Body -->
                            <div class="card-body p-4 pt-3">
                                <!-- Error Alert -->
                                <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center py-2 px-3 mb-4 rounded-3">
                                    <i class="fas fa-exclamation-circle me-2 fs-5 flex-shrink-0"></i>
                                    <div class="small fw-semibold">{{ errorMessage }}</div>
                                </div>

                                <form @submit.prevent="handleRegister" novalidate>
                                    <div class="row g-3">
                                        <!-- Full Name -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold">
                                                Full Name <span class="text-warning">*</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-user"></i>
                                                </span>
                                                <input 
                                                    type="text" 
                                                    class="form-control" 
                                                    placeholder="e.g. John Doe" 
                                                    v-model="form.name" 
                                                    required 
                                                    autocomplete="name"
                                                />
                                            </div>
                                        </div>

                                        <!-- Mobile Number -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold">
                                                Mobile Number <span class="text-warning">*</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-phone-alt"></i>
                                                </span>
                                                <input 
                                                    type="tel" 
                                                    class="form-control" 
                                                    placeholder="e.g. 017XXXXXXXX" 
                                                    v-model="form.mobile" 
                                                    required 
                                                    autocomplete="tel"
                                                />
                                            </div>
                                        </div>

                                        <!-- Email Address (Optional) -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold d-flex justify-content-between">
                                                <span>Email Address</span>
                                                <span class="text-muted" style="font-size: 0.72rem;">Optional</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-envelope"></i>
                                                </span>
                                                <input 
                                                    type="email" 
                                                    class="form-control" 
                                                    placeholder="john@example.com" 
                                                    v-model="form.email" 
                                                    autocomplete="email"
                                                />
                                            </div>
                                        </div>

                                        <!-- Delivery Address -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold d-flex justify-content-between">
                                                <span>Delivery Address</span>
                                                <span class="text-muted" style="font-size: 0.72rem;">Optional</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-map-marker-alt"></i>
                                                </span>
                                                <input 
                                                    type="text" 
                                                    class="form-control" 
                                                    placeholder="House, Road, Area, City" 
                                                    v-model="form.address" 
                                                    autocomplete="street-address"
                                                />
                                            </div>
                                        </div>

                                        <!-- Password -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold">
                                                Password <span class="text-warning">*</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-lock"></i>
                                                </span>
                                                <input 
                                                    :type="showPassword ? 'text' : 'password'" 
                                                    class="form-control" 
                                                    placeholder="At least 6 characters" 
                                                    v-model="form.password" 
                                                    required 
                                                    minlength="6"
                                                    autocomplete="new-password"
                                                />
                                                <button 
                                                    type="button" 
                                                    class="input-group-text toggle-password-btn" 
                                                    @click="showPassword = !showPassword"
                                                    tabindex="-1"
                                                >
                                                    <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                                                </button>
                                            </div>
                                        </div>

                                        <!-- Confirm Password -->
                                        <div class="col-md-6">
                                            <label class="form-label text-light small fw-semibold">
                                                Confirm Password <span class="text-warning">*</span>
                                            </label>
                                            <div class="input-group auth-input-group">
                                                <span class="input-group-text">
                                                    <i class="fas fa-shield-alt"></i>
                                                </span>
                                                <input 
                                                    :type="showConfirmPassword ? 'text' : 'password'" 
                                                    class="form-control" 
                                                    placeholder="Re-enter password" 
                                                    v-model="form.password_confirmation" 
                                                    required 
                                                    autocomplete="new-password"
                                                />
                                                <button 
                                                    type="button" 
                                                    class="input-group-text toggle-password-btn" 
                                                    @click="showConfirmPassword = !showConfirmPassword"
                                                    tabindex="-1"
                                                >
                                                    <i :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                                                </button>
                                            </div>
                                            <div v-if="passwordMismatch" class="text-danger small mt-1">
                                                <i class="fas fa-times-circle me-1"></i> Passwords do not match
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Submit Button -->
                                    <button 
                                        type="submit" 
                                        class="btn btn-pizza-gold w-100 py-2 mt-4 fw-bold d-flex align-items-center justify-content-center" 
                                        :disabled="isLoading || passwordMismatch"
                                    >
                                        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                                        <i v-else class="fas fa-check-circle me-2"></i>
                                        {{ isLoading ? 'Creating Account...' : 'Complete Registration' }}
                                    </button>
                                </form>

                                <!-- Benefits Row -->
                                <div class="auth-perks mt-4 pt-3 border-top border-secondary border-opacity-25">
                                    <div class="row g-2 text-center text-muted small">
                                        <div class="col-4">
                                            <i class="fas fa-tag text-warning d-block mb-1 fs-6"></i>
                                            <span>Member Discounts</span>
                                        </div>
                                        <div class="col-4">
                                            <i class="fas fa-history text-warning d-block mb-1 fs-6"></i>
                                            <span>Order History</span>
                                        </div>
                                        <div class="col-4">
                                            <i class="fas fa-heart text-warning d-block mb-1 fs-6"></i>
                                            <span>Save Favorites</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Card Footer -->
                            <div class="card-footer bg-transparent border-top border-secondary border-opacity-25 py-3 text-center">
                                <span class="text-muted small">Already have an account? </span>
                                <router-link 
                                    :to="{ name: 'customer.login', query: route.query }"
                                    class="text-warning fw-bold text-decoration-none hover-underline small"
                                >
                                    Sign In Instead &rarr;
                                </router-link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </CustomerMaster>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import CustomerMaster from '@/components/customer/CustomerMaster.vue'
import { useCustomerAuthStore } from '@/stores/customerAuth'

const router = useRouter()
const route = useRoute()
const customerAuthStore = useCustomerAuthStore()

const isLoading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const form = ref({
    name: '',
    mobile: '',
    email: '',
    address: '',
    password: '',
    password_confirmation: '',
})

const passwordMismatch = computed(() => {
    return form.value.password && 
           form.value.password_confirmation && 
           form.value.password !== form.value.password_confirmation
})

const handleRegister = async () => {
    errorMessage.value = ''

    if (!form.value.name.trim()) {
        errorMessage.value = 'Please enter your full name.'
        return
    }

    if (!form.value.mobile.trim()) {
        errorMessage.value = 'Please enter your mobile number.'
        return
    }

    if (!form.value.password || form.value.password.length < 6) {
        errorMessage.value = 'Password must be at least 6 characters long.'
        return
    }

    if (form.value.password !== form.value.password_confirmation) {
        errorMessage.value = 'Password confirmation does not match.'
        return
    }

    isLoading.value = true

    try {
        await customerAuthStore.register(form.value)
        const redirectTo = route.query.redirect || '/'
        router.push(redirectTo)
    } catch (error) {
        if (error.response?.data?.errors) {
            const firstError = Object.values(error.response.data.errors)[0]
            errorMessage.value = Array.isArray(firstError) ? firstError[0] : firstError
        } else {
            errorMessage.value = error.response?.data?.message || 'Registration failed. Please check your details.'
        }
    } finally {
        isLoading.value = false
    }
}
</script>

<style scoped>
.pizza-auth-page {
    background: radial-gradient(circle at 50% 20%, rgba(250, 197, 100, 0.12) 0%, rgba(18, 18, 18, 0.98) 75%),
                #121212;
    min-height: calc(100vh - 120px);
}

.pizza-auth-card {
    background: rgba(26, 26, 26, 0.95);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(250, 197, 100, 0.25);
    border-radius: 16px;
    overflow: hidden;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.pizza-auth-card:hover {
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.6), 0 0 20px rgba(250, 197, 100, 0.15);
}

.brand-badge-circle {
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

.auth-title {
    color: #ffffff;
    font-weight: 700;
    letter-spacing: 0.5px;
}

.auth-subtitle {
    font-size: 0.88rem;
}

.auth-input-group {
    background: #242424;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    overflow: hidden;
    transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.auth-input-group:focus-within {
    border-color: #fac564;
    box-shadow: 0 0 0 3px rgba(250, 197, 100, 0.2);
}

.auth-input-group .input-group-text {
    background: transparent;
    border: none;
    color: #fac564;
    font-size: 0.95rem;
    padding-left: 14px;
    padding-right: 10px;
}

.auth-input-group .form-control {
    background: transparent;
    border: none;
    color: #ffffff;
    font-size: 0.95rem;
    padding: 11px 12px;
}

.auth-input-group .form-control::placeholder {
    color: rgba(255, 255, 255, 0.35);
}

.auth-input-group .form-control:focus {
    box-shadow: none;
    background: transparent;
    color: #ffffff;
}

.toggle-password-btn {
    background: transparent !important;
    border: none !important;
    color: rgba(255, 255, 255, 0.5) !important;
    cursor: pointer;
    transition: color 0.2s ease;
}

.toggle-password-btn:hover {
    color: #fac564 !important;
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

.hover-underline:hover {
    text-decoration: underline !important;
}

.auth-perks span {
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.65);
}
</style>
