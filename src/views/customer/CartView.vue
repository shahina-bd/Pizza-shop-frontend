<template>
    <CustomerMaster>
        <section class="cart-page">
            <div class="container cart-container">
                <!-- Page Breadcrumb & Header -->
                <div class="cart-header">
                    <div>
                        <div class="cart-pill-tag">
                            <i class="fas fa-shopping-basket"></i>
                            Review &amp; Checkout
                        </div>
                        <h1 class="cart-title">Your Shopping Cart</h1>
                        <p class="cart-subtitle" v-if="cartStore.items.length > 0">
                            You have {{ cartStore.totalItems }} {{ cartStore.totalItems === 1 ? 'item' : 'items' }} in your cart. Review items and complete delivery details below.
                        </p>
                    </div>

                    <div class="cart-header-actions" v-if="cartStore.items.length > 0">
                        <router-link to="/menu" class="cart-btn-outline">
                            <i class="fas fa-plus"></i>
                            Add More Items
                        </router-link>
                        <button type="button" class="cart-btn-text text-danger" @click="handleClearCart" title="Empty your cart">
                            <i class="far fa-trash-alt"></i>
                            Clear Cart
                        </button>
                    </div>
                </div>

                <!-- Empty Cart State -->
                <div v-if="cartStore.items.length === 0" class="cart-card cart-empty-state">
                    <div class="cart-empty-icon-wrap">
                        <i class="fas fa-pizza-slice cart-empty-icon"></i>
                    </div>
                    <h2 class="cart-empty-title">Your Cart is Empty</h2>
                    <p class="cart-empty-desc">
                        Looks like you haven't added any pizzas or drinks yet. Explore our delicious artisanal menu and craft your perfect meal!
                    </p>
                    <router-link to="/menu" class="cart-btn-primary cart-btn-lg">
                        <i class="fas fa-utensils"></i>
                        Explore Our Menu
                    </router-link>
                </div>

                <!-- Cart Content Grid -->
                <div class="row g-4" v-else>
                    <!-- Left Column: Items & Shipping Form -->
                    <div class="col-lg-8">
                        <!-- 1. Cart Items Card -->
                        <div class="cart-card mb-4">
                            <div class="cart-card-header">
                                <div class="d-flex align-items-center gap-2">
                                    <h2 class="cart-card-title">Order Items</h2>
                                    <span class="cart-count-badge">{{ cartStore.totalItems }}</span>
                                </div>
                                <span class="cart-muted-sm">Freshly prepared to order</span>
                            </div>

                            <div class="cart-items-list">
                                <div
                                    class="cart-item-row"
                                    v-for="item in cartStore.items"
                                    :key="item.cartKey || item.id"
                                >
                                    <!-- Pizza Image -->
                                    <div class="cart-item-img-wrap">
                                        <img
                                            :src="item.image || getProductImageUrl(item)"
                                            :alt="item.name"
                                            class="cart-item-img"
                                            @error="handleImageError"
                                        />
                                    </div>

                                    <!-- Pizza Info -->
                                    <div class="cart-item-details">
                                        <div class="cart-item-header">
                                            <h3 class="cart-item-name">{{ item.name }}</h3>
                                            <button
                                                type="button"
                                                class="cart-item-remove-btn"
                                                @click="cartStore.removeItem(item.cartKey || item.id)"
                                                title="Remove item"
                                            >
                                                <i class="far fa-trash-alt"></i>
                                            </button>
                                        </div>

                                        <div class="cart-item-price-unit">
                                            ৳ {{ formatMoney(item.price) }} <span class="cart-muted-xs">each</span>
                                        </div>

                                        <!-- Extras Chips -->
                                        <div v-if="item.extras && item.extras.length > 0" class="cart-extras-wrap">
                                            <span class="cart-extras-label">Extras:</span>
                                            <span
                                                v-for="extra in item.extras"
                                                :key="extra.name"
                                                class="cart-extra-chip"
                                            >
                                                <i class="fas fa-plus"></i>
                                                {{ extra.name }}
                                                <small>(+৳{{ formatMoney(extra.price) }})</small>
                                            </span>
                                        </div>

                                        <!-- Quantity Stepper & Subtotal -->
                                        <div class="cart-item-footer">
                                            <div class="cart-stepper">
                                                <button
                                                    type="button"
                                                    class="cart-stepper-btn"
                                                    @click="cartStore.decreaseQuantity(item.cartKey || item.id)"
                                                    aria-label="Decrease quantity"
                                                >
                                                    <i class="fas fa-minus"></i>
                                                </button>
                                                <span class="cart-stepper-val">{{ item.quantity }}</span>
                                                <button
                                                    type="button"
                                                    class="cart-stepper-btn"
                                                    @click="cartStore.increaseQuantity(item.cartKey || item.id)"
                                                    aria-label="Increase quantity"
                                                >
                                                    <i class="fas fa-plus"></i>
                                                </button>
                                            </div>

                                            <div class="cart-item-subtotal">
                                                <span class="cart-muted-xs">Subtotal:</span>
                                                <span class="cart-subtotal-val">
                                                    ৳ {{ formatMoney(Number(item.price) * item.quantity) }}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Cart Trust Footer -->
                            <div class="cart-card-footer">
                                <div class="cart-trust-inline">
                                    <i class="fas fa-shield-alt text-warning"></i>
                                    <span>Made with fresh stone-ground dough &amp; 100% premium mozzarella.</span>
                                </div>
                            </div>
                        </div>

                        <!-- 2. Shipping & Contact Information Card -->
                        <div class="cart-card">
                            <div class="cart-card-header">
                                <div class="d-flex align-items-center gap-2">
                                    <i class="fas fa-map-marker-alt text-amber-500"></i>
                                    <h2 class="cart-card-title">Delivery &amp; Contact Details</h2>
                                </div>
                                <span class="cart-badge-step">Step 2 of 2</span>
                            </div>

                            <div class="cart-card-body">
                                <!-- Auth notice if guest -->
                                <div v-if="!customerAuthStore.isAuthenticated" class="cart-auth-notice mb-4">
                                    <i class="fas fa-user-circle"></i>
                                    <div class="flex-grow-1">
                                        <strong>Already have an account?</strong>
                                        <span>Log in for saved addresses and loyalty points.</span>
                                    </div>
                                    <router-link
                                        :to="{ name: 'customer.login', query: { redirect: route.fullPath } }"
                                        class="cart-btn-sm-primary"
                                    >
                                        Log In
                                    </router-link>
                                </div>

                                <!-- Validation / API Error Banner -->
                                <div v-if="errorMessage" class="cart-error-alert mb-4">
                                    <i class="fas fa-exclamation-triangle"></i>
                                    <div>
                                        <strong>Cannot complete checkout</strong>
                                        <p class="mb-0">{{ errorMessage }}</p>
                                    </div>
                                </div>

                                <div class="row g-3">
                                    <!-- Full Name -->
                                    <div class="col-md-6">
                                        <label class="cart-form-label">
                                            Full Name <span class="text-danger">*</span>
                                        </label>
                                        <div class="cart-input-wrap">
                                            <i class="far fa-user cart-input-icon"></i>
                                            <input
                                                type="text"
                                                class="cart-form-control"
                                                v-model="checkoutForm.customer_name"
                                                placeholder="e.g. John Doe"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <!-- Phone Number -->
                                    <div class="col-md-6">
                                        <label class="cart-form-label">
                                            Phone Number <span class="text-danger">*</span>
                                        </label>
                                        <div class="cart-input-wrap">
                                            <i class="fas fa-phone-alt cart-input-icon"></i>
                                            <input
                                                type="tel"
                                                class="cart-form-control"
                                                v-model="checkoutForm.customer_phone"
                                                placeholder="e.g. 01712345678"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <!-- Email Address -->
                                    <div class="col-12">
                                        <label class="cart-form-label">
                                            Email Address <span class="text-danger">*</span>
                                        </label>
                                        <div class="cart-input-wrap">
                                            <i class="far fa-envelope cart-input-icon"></i>
                                            <input
                                                type="email"
                                                class="cart-form-control"
                                                v-model="checkoutForm.customer_email"
                                                placeholder="e.g. john@example.com"
                                                required
                                            />
                                        </div>
                                        <small class="cart-muted-xs mt-1 d-block">We'll send order receipts and delivery updates here.</small>
                                    </div>

                                    <!-- Delivery Address -->
                                    <div class="col-12">
                                        <label class="cart-form-label">
                                            Delivery Address <span class="text-danger">*</span>
                                        </label>
                                        <div class="cart-input-wrap align-items-start">
                                            <i class="fas fa-home cart-input-icon mt-3"></i>
                                            <textarea
                                                class="cart-form-control cart-textarea"
                                                rows="3"
                                                v-model="checkoutForm.shipping_address"
                                                placeholder="House/Apartment #, Road #, Area, City..."
                                                required
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>

                                <!-- Payment Method Selector -->
                                <div class="mt-4 pt-3 border-top">
                                    <label class="cart-form-label mb-2">
                                        Choose Payment Method <span class="text-danger">*</span>
                                    </label>

                                    <div class="cart-payment-methods">
                                        <!-- SSLCommerz -->
                                        <div
                                            class="cart-payment-option"
                                            :class="{ active: checkoutForm.payment_method === 'sslcommerz' }"
                                            @click="checkoutForm.payment_method = 'sslcommerz'"
                                        >
                                            <div class="cart-radio-circle">
                                                <div class="cart-radio-dot" v-if="checkoutForm.payment_method === 'sslcommerz'"></div>
                                            </div>
                                            <div class="cart-payment-icon-wrap">
                                                <i class="fas fa-credit-card"></i>
                                            </div>
                                            <div class="cart-payment-details">
                                                <div class="d-flex align-items-center gap-2">
                                                    <span class="cart-payment-title">Online Payment (SSLCommerz)</span>
                                                    <span class="cart-badge-recommended">Instant</span>
                                                </div>
                                                <p class="cart-payment-desc">
                                                    Cards (Visa, Mastercard), bKash, Nagad, Rocket, &amp; Net Banking.
                                                </p>
                                            </div>
                                        </div>

                                        <!-- Cash On Delivery -->
                                        <div
                                            class="cart-payment-option"
                                            :class="{ active: checkoutForm.payment_method === 'cod' }"
                                            @click="checkoutForm.payment_method = 'cod'"
                                        >
                                            <div class="cart-radio-circle">
                                                <div class="cart-radio-dot" v-if="checkoutForm.payment_method === 'cod'"></div>
                                            </div>
                                            <div class="cart-payment-icon-wrap">
                                                <i class="fas fa-money-bill-wave"></i>
                                            </div>
                                            <div class="cart-payment-details">
                                                <span class="cart-payment-title">Cash On Delivery (COD)</span>
                                                <p class="cart-payment-desc">
                                                    Pay in cash directly to our rider when your hot pizza is delivered.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Sticky Summary & Checkout -->
                    <div class="col-lg-4">
                        <div class="cart-summary-sticky">
                            <div class="cart-card">
                                <div class="cart-card-header">
                                    <h2 class="cart-card-title">Order Summary</h2>
                                </div>

                                <div class="cart-card-body">
                                    <!-- Summary Breakdown -->
                                    <div class="cart-summary-row">
                                        <span class="cart-summary-label">Items Subtotal ({{ cartStore.totalItems }})</span>
                                        <span class="cart-summary-val">৳ {{ formatMoney(cartStore.totalAmount) }}</span>
                                    </div>

                                    <div class="cart-summary-row">
                                        <span class="cart-summary-label">Delivery Fee</span>
                                        <span class="cart-summary-val text-success fw-bold">FREE</span>
                                    </div>

                                    <div class="cart-summary-row">
                                        <span class="cart-summary-label">Estimated Delivery Time</span>
                                        <span class="cart-summary-val">
                                            <i class="far fa-clock text-amber-500 me-1"></i>
                                            30–45 mins
                                        </span>
                                    </div>

                                    <!-- Promo Code Accordion / Input -->
                                    <div class="cart-promo-box mt-3 mb-3">
                                        <div class="input-group input-group-sm">
                                            <input
                                                type="text"
                                                class="form-control cart-promo-input"
                                                placeholder="Promo or discount code"
                                                v-model="promoCode"
                                            />
                                            <button
                                                class="btn btn-outline-secondary cart-promo-btn"
                                                type="button"
                                                @click="applyPromo"
                                            >
                                                Apply
                                            </button>
                                        </div>
                                        <small v-if="promoMessage" :class="promoValid ? 'text-success' : 'text-danger'" class="d-block mt-1 ps-1">
                                            {{ promoMessage }}
                                        </small>
                                    </div>

                                    <div class="cart-summary-divider"></div>

                                    <!-- Grand Total -->
                                    <div class="cart-total-row">
                                        <div>
                                            <span class="cart-total-label">Total Amount</span>
                                            <span class="cart-tax-note">All taxes &amp; VAT included</span>
                                        </div>
                                        <div class="cart-total-amount">
                                            ৳ {{ formatMoney(cartStore.totalAmount) }}
                                        </div>
                                    </div>

                                    <!-- Primary Checkout CTA -->
                                    <button
                                        type="button"
                                        class="cart-btn-primary cart-checkout-btn w-100 mt-4"
                                        @click="confirmOrder"
                                        :disabled="isCheckingOut || cartStore.items.length === 0"
                                    >
                                        <span v-if="isCheckingOut" class="d-flex align-items-center justify-content-center gap-2">
                                            <span class="spinner-border spinner-border-sm" role="status"></span>
                                            Processing Order...
                                        </span>
                                        <span v-else class="d-flex align-items-center justify-content-center gap-2">
                                            <i class="fas fa-lock"></i>
                                            Place Order • ৳ {{ formatMoney(cartStore.totalAmount) }}
                                        </span>
                                    </button>

                                    <!-- Trust Badges -->
                                    <div class="cart-guarantees mt-4">
                                        <div class="cart-guarantee-item">
                                            <i class="fas fa-shield-alt text-success"></i>
                                            <span>256-bit SSL encrypted secure payment</span>
                                        </div>
                                        <div class="cart-guarantee-item">
                                            <i class="fas fa-motorcycle text-primary"></i>
                                            <span>Hot &amp; fresh delivery straight from the oven</span>
                                        </div>
                                        <div class="cart-guarantee-item">
                                            <i class="fas fa-headset text-warning"></i>
                                            <span>Real-time tracking &amp; instant phone support</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </CustomerMaster>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/utils/axios'
import { useCartStore } from '@/stores/cart'
import { useCustomerAuthStore } from '@/stores/customerAuth'
import CustomerMaster from '@/components/customer/CustomerMaster.vue'
import { getProductImageUrl, handleImageError } from '@/utils/imageHelper'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const customerAuthStore = useCustomerAuthStore()

const isCheckingOut = ref(false)
const errorMessage = ref('')

const promoCode = ref('')
const promoMessage = ref('')
const promoValid = ref(false)

const checkoutForm = ref({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    payment_method: 'sslcommerz',
})

onMounted(() => {
    if (customerAuthStore.user) {
        checkoutForm.value.customer_name = customerAuthStore.user.name ?? ''
        checkoutForm.value.customer_email = customerAuthStore.user.email ?? ''
        checkoutForm.value.customer_phone = customerAuthStore.user.mobile ?? ''
        checkoutForm.value.shipping_address = customerAuthStore.user.address ?? ''
    }
})

const formatMoney = (value) =>
    Number(value ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const handleClearCart = () => {
    if (window.confirm('Are you sure you want to remove all items from your cart?')) {
        cartStore.clearCart()
    }
}

const applyPromo = () => {
    if (!promoCode.value.trim()) {
        promoMessage.value = 'Please enter a coupon code.'
        promoValid.value = false
        return
    }
    // Informative UX
    promoMessage.value = 'No active discount applies to this coupon code.'
    promoValid.value = false
}

const confirmOrder = async () => {
    errorMessage.value = ''

    if (!customerAuthStore.isAuthenticated) {
        router.push({
            name: 'customer.login',
            query: {
                redirect: route.fullPath,
            },
        })
        return
    }

    if (!checkoutForm.value.customer_name.trim()) {
        errorMessage.value = 'Customer full name is required.'
        return
    }

    if (!checkoutForm.value.customer_phone.trim()) {
        errorMessage.value = 'Customer phone number is required.'
        return
    }

    if (!checkoutForm.value.customer_email.trim()) {
        errorMessage.value = 'Customer email address is required.'
        return
    }

    if (!checkoutForm.value.shipping_address.trim()) {
        errorMessage.value = 'Shipping delivery address is required.'
        return
    }

    if (cartStore.items.length === 0) {
        errorMessage.value = 'Your cart is empty. Please add items to proceed.'
        return
    }

    isCheckingOut.value = true

    try {
        const payload = {
            user_id: customerAuthStore.user.id ?? '',
            customer_name: checkoutForm.value.customer_name.trim(),
            customer_email: checkoutForm.value.customer_email.trim(),
            customer_phone: checkoutForm.value.customer_phone.trim(),
            address: checkoutForm.value.shipping_address.trim(),
            payment_method: checkoutForm.value.payment_method,

            items: cartStore.items.map(item => ({
                pizza_id: item.id,
                quantity: item.quantity,
                extras: item.extras ?? [],
            })),
        }

        const response = await api.post('v1/customer/checkout', payload)

        if (response.data.payment_url) {
            window.location.href = response.data.payment_url
            return
        }

        cartStore.clearCart()
        router.push({
            name: 'order.success',
            query: { order: response.data.order_id },
        })
    } catch (error) {
        if (error.response?.data?.errors) {
            const firstError = Object.values(error.response.data.errors)[0]
            errorMessage.value = Array.isArray(firstError) ? firstError[0] : firstError
        } else {
            errorMessage.value = error.response?.data?.message || 'Checkout failed. Please try again.'
        }
    } finally {
        isCheckingOut.value = false
    }
}
</script>

<style scoped>
.cart-page {
    background: #f8fafc;
    padding: 2.5rem 0 5rem;
    min-height: 75vh;
    color: #0f172a;
}

.cart-container {
    max-width: 1140px;
}

/* Header */
.cart-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.25rem;
    margin-bottom: 2rem;
}

.cart-pill-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #92400e;
    background: #fef3c7;
    border-radius: 999px;
    margin-bottom: 0.5rem;
}

.cart-title {
    font-size: 1.85rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
}

.cart-subtitle {
    font-size: 0.925rem;
    color: #64748b;
    margin: 0.35rem 0 0;
}

.cart-header-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.cart-btn-outline {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: #0f172a;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    transition: all 0.2s ease;
    text-decoration: none;
}

.cart-btn-outline:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
}

.cart-btn-text {
    background: transparent;
    border: none;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    padding: 0.55rem 0.75rem;
    border-radius: 8px;
    transition: background 0.15s ease;
}

.cart-btn-text:hover {
    background: #fef2f2;
}

/* Base Card */
.cart-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    overflow: hidden;
}

.cart-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.4rem;
    border-bottom: 1px solid #f1f5f9;
    background: #fff;
}

.cart-card-title {
    font-size: 1.05rem;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
}

.cart-card-body {
    padding: 1.4rem;
}

.cart-card-footer {
    padding: 0.85rem 1.4rem;
    background: #fafaf9;
    border-top: 1px solid #f1f5f9;
}

.cart-count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.15rem 0.55rem;
    font-size: 0.75rem;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border-radius: 999px;
}

.cart-badge-step {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    background: #f1f5f9;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
}

.cart-muted-sm {
    font-size: 0.825rem;
    color: #94a3b8;
}

.cart-muted-xs {
    font-size: 0.75rem;
    color: #94a3b8;
}

/* Empty State */
.cart-empty-state {
    padding: 4.5rem 1.5rem;
    text-align: center;
    max-width: 600px;
    margin: 2rem auto;
}

.cart-empty-icon-wrap {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: #fffbeb;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
    box-shadow: 0 0 0 8px rgba(254, 243, 199, 0.4);
}

.cart-empty-icon {
    font-size: 2.2rem;
    color: var(--pizza-gold, #fac564);
}

.cart-empty-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 0.6rem;
}

.cart-empty-desc {
    font-size: 0.95rem;
    color: #64748b;
    max-width: 440px;
    margin: 0 auto 1.8rem;
    line-height: 1.5;
}

/* Primary Button */
.cart-btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.7rem 1.4rem;
    font-size: 0.925rem;
    font-weight: 700;
    color: #000;
    background: var(--pizza-gold, #fac564);
    border: none;
    border-radius: 10px;
    box-shadow: 0 2px 4px rgba(250, 197, 100, 0.3);
    transition: all 0.2s ease;
    cursor: pointer;
    text-decoration: none;
}

.cart-btn-primary:hover:not(:disabled) {
    background: var(--pizza-gold-hover, #e8b04e);
    color: #000;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(250, 197, 100, 0.4);
}

.cart-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

.cart-btn-lg {
    padding: 0.85rem 1.8rem;
    font-size: 1rem;
}

.cart-btn-sm-primary {
    display: inline-flex;
    align-items: center;
    padding: 0.35rem 0.8rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: #000;
    background: var(--pizza-gold, #fac564);
    border-radius: 6px;
    text-decoration: none;
    transition: background 0.15s ease;
    white-space: nowrap;
}

.cart-btn-sm-primary:hover {
    background: var(--pizza-gold-hover, #e8b04e);
    color: #000;
}

/* Cart Item Rows */
.cart-items-list {
    divide-y: 1px solid #f1f5f9;
}

.cart-item-row {
    display: flex;
    gap: 1.25rem;
    padding: 1.25rem 1.4rem;
    border-bottom: 1px solid #f1f5f9;
    align-items: flex-start;
    transition: background 0.15s ease;
}

.cart-item-row:last-child {
    border-bottom: none;
}

.cart-item-row:hover {
    background: #fafaf9;
}

.cart-item-img-wrap {
    flex-shrink: 0;
    width: 78px;
    height: 78px;
    border-radius: 12px;
    overflow: hidden;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
}

.cart-item-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.cart-item-details {
    flex: 1;
    min-width: 0;
}

.cart-item-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
}

.cart-item-name {
    font-size: 1rem;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
}

.cart-item-remove-btn {
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 0.25rem 0.4rem;
    border-radius: 6px;
    font-size: 0.9rem;
    transition: all 0.15s ease;
}

.cart-item-remove-btn:hover {
    color: #ef4444;
    background: #fee2e2;
}

.cart-item-price-unit {
    font-size: 0.85rem;
    color: #64748b;
    margin-top: 0.15rem;
}

/* Extras chips */
.cart-extras-wrap {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.5rem;
}

.cart-extras-label {
    font-size: 0.72rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
}

.cart-extra-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.15rem 0.55rem;
    font-size: 0.72rem;
    font-weight: 600;
    color: #92400e;
    background: #fffbeb;
    border-radius: 999px;
    border: 1px solid rgba(245, 158, 11, 0.25);
}

.cart-extra-chip small {
    color: #b45309;
}

/* Stepper and Subtotal Footer */
.cart-item-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 0.9rem;
    padding-top: 0.6rem;
    border-top: 1px dashed #f1f5f9;
}

.cart-stepper {
    display: inline-flex;
    align-items: center;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    overflow: hidden;
}

.cart-stepper-btn {
    width: 32px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    color: #475569;
    font-size: 0.75rem;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
}

.cart-stepper-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
}

.cart-stepper-val {
    min-width: 36px;
    text-align: center;
    font-size: 0.875rem;
    font-weight: 700;
    color: #0f172a;
}

.cart-item-subtotal {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
}

.cart-subtotal-val {
    font-size: 1.05rem;
    font-weight: 800;
    color: #0f172a;
}

.cart-trust-inline {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: #64748b;
}

/* Form Styles */
.cart-form-label {
    display: block;
    font-size: 0.825rem;
    font-weight: 600;
    color: #334155;
    margin-bottom: 0.4rem;
}

.cart-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
}

.cart-input-icon {
    position: absolute;
    left: 14px;
    color: #94a3b8;
    font-size: 0.9rem;
    pointer-events: none;
}

.cart-form-control {
    width: 100%;
    padding: 0.65rem 0.9rem 0.65rem 2.5rem;
    font-size: 0.9rem;
    color: #0f172a;
    background: #fff;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.cart-form-control:focus {
    outline: none;
    border-color: var(--pizza-gold, #fac564);
    box-shadow: 0 0 0 3px rgba(250, 197, 100, 0.25);
}

.cart-textarea {
    resize: vertical;
    min-height: 85px;
}

/* Auth banner */
.cart-auth-notice {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.85rem 1.1rem;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 10px;
    font-size: 0.85rem;
    color: #1e40af;
}

.cart-auth-notice i {
    font-size: 1.4rem;
    color: #3b82f6;
}

.cart-auth-notice div {
    display: flex;
    flex-direction: column;
}

.cart-auth-notice span {
    color: #475569;
    font-size: 0.8rem;
}

/* Error banner */
.cart-error-alert {
    display: flex;
    align-items: flex-start;
    gap: 0.8rem;
    padding: 0.85rem 1.1rem;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 10px;
    color: #991b1b;
    font-size: 0.85rem;
}

.cart-error-alert i {
    font-size: 1.1rem;
    color: #dc2626;
    margin-top: 0.15rem;
}

/* Payment Methods */
.cart-payment-methods {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.cart-payment-option {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.15rem;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    background: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
}

.cart-payment-option:hover {
    border-color: #cbd5e1;
    background: #fafaf9;
}

.cart-payment-option.active {
    border-color: var(--pizza-gold, #fac564);
    background: #fffdf7;
    box-shadow: 0 0 0 3px rgba(250, 197, 100, 0.2);
}

.cart-radio-circle {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: border-color 0.2s ease;
}

.cart-payment-option.active .cart-radio-circle {
    border-color: var(--pizza-gold, #fac564);
}

.cart-radio-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--pizza-gold, #fac564);
}

.cart-payment-icon-wrap {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    color: #475569;
    flex-shrink: 0;
    transition: all 0.2s ease;
}

.cart-payment-option.active .cart-payment-icon-wrap {
    background: #fff3d6;
    color: #b45309;
}

.cart-payment-details {
    flex: 1;
}

.cart-payment-title {
    font-size: 0.925rem;
    font-weight: 700;
    color: #0f172a;
}

.cart-badge-recommended {
    display: inline-block;
    padding: 0.15rem 0.45rem;
    font-size: 0.7rem;
    font-weight: 700;
    color: #065f46;
    background: #d1fae5;
    border-radius: 999px;
}

.cart-payment-desc {
    font-size: 0.8rem;
    color: #64748b;
    margin: 0.2rem 0 0;
    line-height: 1.35;
}

/* Sticky Summary */
.cart-summary-sticky {
    position: sticky;
    top: 96px;
}

.cart-summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.45rem 0;
    font-size: 0.9rem;
    color: #475569;
}

.cart-summary-val {
    color: #0f172a;
    font-weight: 600;
}

.cart-summary-divider {
    height: 1px;
    background: #e2e8f0;
    margin: 1rem 0;
    border: none;
}

.cart-promo-box {
    background: #f8fafc;
    padding: 0.65rem;
    border-radius: 9px;
    border: 1px dashed #cbd5e1;
}

.cart-promo-input {
    font-size: 0.825rem;
    border-radius: 6px 0 0 6px;
}

.cart-promo-btn {
    font-size: 0.825rem;
    font-weight: 600;
}

.cart-total-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 0.25rem 0;
}

.cart-total-label {
    display: block;
    font-size: 1.05rem;
    font-weight: 700;
    color: #0f172a;
}

.cart-tax-note {
    display: block;
    font-size: 0.75rem;
    color: #94a3b8;
}

.cart-total-amount {
    font-size: 1.5rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.02em;
}

.cart-checkout-btn {
    font-size: 1rem;
    padding: 0.85rem 1.25rem;
}

/* Guarantees */
.cart-guarantees {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding-top: 1rem;
    border-top: 1px solid #f1f5f9;
}

.cart-guarantee-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.8rem;
    color: #64748b;
}

.cart-guarantee-item i {
    font-size: 0.95rem;
    width: 16px;
    text-align: center;
}

@media (max-width: 767.98px) {
    .cart-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .cart-item-row {
        flex-direction: column;
    }

    .cart-item-img-wrap {
        width: 100%;
        height: 140px;
    }

    .cart-item-details {
        width: 100%;
    }

    .cart-summary-sticky {
        position: static;
    }
}
</style>
