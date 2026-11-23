<template>
    <CustomerMaster>
        <div class="pizza-auth-page py-5">
            <div class="container py-lg-4">
                <div class="row justify-content-center align-items-center">
                    <div class="col-lg-5 col-md-7 col-sm-10">
                        <!-- Login Card -->
                        <div class="pizza-auth-card shadow-lg">
                            <!-- Card Header / Brand -->
                            <div class="text-center pt-4 pb-2 px-4">
                                <div class="brand-badge-circle mx-auto mb-3">
                                    <i class="fas fa-pizza-slice"></i>
                                </div>
                                <h3 class="auth-title mb-1">Welcome Back</h3>
                                <p class="auth-subtitle text-muted mb-0">
                                    Sign in to order your favorite artisan pizzas
                                </p>
                            </div>

                            <!-- Card Body -->
                            <div class="card-body p-4 pt-3">
                                <!-- Error Alert -->
                                <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center py-2 px-3 mb-4 rounded-3">
                                    <i class="fas fa-exclamation-circle me-2 fs-5"></i>
                                    <div class="small fw-semibold">{{ errorMessage }}</div>
                                </div>

                                <form @submit.prevent="handleLogin" novalidate>
                                    <!-- Mobile Number -->
                                    <div class="mb-3">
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
                                                placeholder="e.g. 01700000000" 
                                                v-model="form.mobile" 
                                                required 
                                                autocomplete="tel"
                                            />
                                        </div>
                                    </div>

                                    <!-- Password -->
                                    <div class="mb-3">
                                        <div class="d-flex justify-content-between align-items-center mb-1">
                                            <label class="form-label text-light small fw-semibold mb-0">
                                                Password <span class="text-warning">*</span>
                                            </label>
                                        </div>
                                        <div class="input-group auth-input-group">
                                            <span class="input-group-text">
                                                <i class="fas fa-lock"></i>
                                            </span>
                                            <input 
                                                :type="showPassword ? 'text' : 'password'" 
                                                class="form-control" 
                                                placeholder="Enter your password" 
                                                v-model="form.password" 
                                                required 
                                                autocomplete="current-password"
                                            />
                                            <button 
                                                type="button" 
                                                class="input-group-text toggle-password-btn" 
                                                @click="showPassword = !showPassword"
                                                tabindex="-1"
                                                title="Toggle password visibility"
                                            >
                                                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Submit Button -->
                                    <button 
                                        type="submit" 
                                        class="btn btn-pizza-gold w-100 py-2 mt-2 fw-bold d-flex align-items-center justify-content-center" 
                                        :disabled="isLoading"
                                    >
                                        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                                        <i v-else class="fas fa-sign-in-alt me-2"></i>
                                        {{ isLoading ? 'Signing In...' : 'Sign In' }}
                                    </button>
                                </form>

                                <!-- Benefits Row -->
                                <div class="auth-perks mt-4 pt-3 border-top border-secondary border-opacity-25">
                                    <div class="row g-2 text-center text-muted small">
                                        <div class="col-4">
                                            <i class="fas fa-shipping-fast text-warning d-block mb-1 fs-6"></i>
                                            <span>Fast Delivery</span>
                                        </div>
                                        <div class="col-4">
                                            <i class="fas fa-shield-alt text-warning d-block mb-1 fs-6"></i>
                                            <span>Secure Pay</span>
                                        </div>
                                        <div class="col-4">
                                            <i class="fas fa-fire text-warning d-block mb-1 fs-6"></i>
                                            <span>Hot &amp; Fresh</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Card Footer -->
                            <div class="card-footer bg-transparent border-top border-secondary border-opacity-25 py-3 text-center">
                                <span class="text-muted small">Don't have an account yet? </span>
                                <router-link 
                                    :to="{ name: 'customer.register', query: route.query }"
                                    class="text-warning fw-bold text-decoration-none hover-underline small"
                                >
                                    Create an Account &rarr;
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
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import CustomerMaster from '@/components/customer/CustomerMaster.vue'
import { useCustomerAuthStore } from '@/stores/customerAuth'

const router = useRouter()
const route = useRoute()
const customerAuthStore = useCustomerAuthStore()

const isLoading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)

const form = ref({
    mobile: '',
    password: '',
})

const handleLogin = async () => {
    errorMessage.value = ''

    if (!form.value.mobile.trim()) {
        errorMessage.value = 'Please enter your mobile number.'
        return
    }

    if (!form.value.password) {
        errorMessage.value = 'Please enter your password.'
        return
    }

    isLoading.value = true

    try {
        await customerAuthStore.login(form.value)
        const redirectTo = route.query.redirect || '/'
        router.push(redirectTo)
    } catch (error) {
        errorMessage.value = error.response?.data?.message || 'Invalid mobile number or password.'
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
