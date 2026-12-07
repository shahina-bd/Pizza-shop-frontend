<template>
    <CustomerMaster>
        <section class="od-page">
            <div class="container od-container">
                <!-- Breadcrumb / Back -->
                <router-link :to="{ name: 'customer.orders' }" class="od-back">
                    <i class="fas fa-arrow-left"></i>
                    Back to Order History
                </router-link>

                <!-- Loading -->
                <div v-if="isLoading" class="od-card od-empty">
                    <div class="spinner-border od-spinner"></div>
                    <p class="mt-2 mb-0">Loading order...</p>
                </div>

                <!-- Not found -->
                <div v-else-if="!order" class="od-card od-empty">
                    <i class="fas fa-receipt od-empty-icon"></i>
                    <p class="mb-3">Order not found.</p>
                    <router-link :to="{ name: 'customer.orders' }" class="od-btn-primary">
                        View all orders
                    </router-link>
                </div>

                <template v-else>
                    <!-- Header -->
                    <div class="od-header">
                        <div>
                            <div class="d-flex align-items-center flex-wrap gap-2">
                                <h1 class="od-title">Order #{{ order.id }}</h1>
                                <span class="od-badge" :class="statusBadge(order.status)">
                                    <span class="od-dot" :class="{ pulse: order.status === 'processing' }"></span>
                                    {{ capitalize(order.status) }}
                                </span>
                            </div>
                            <p class="od-subtitle">
                                Placed on {{ formatDate(order.created_at) }} at {{ formatTime(order.created_at) }}
                            </p>
                        </div>
                        <router-link to="/menu" class="od-btn-primary">
                            <i class="fas fa-redo"></i>
                            Order Again
                        </router-link>
                    </div>

                    <!-- Progress tracker -->
                    <div class="od-card od-tracker-card">
                        <div v-if="order.status === 'cancelled'" class="od-cancelled">
                            <i class="fas fa-times-circle"></i>
                            <div>
                                <strong>This order was cancelled.</strong>
                                <span>If you were charged, the amount will be refunded.</span>
                            </div>
                        </div>
                        <div v-else class="od-tracker">
                            <div
                                v-for="(step, index) in steps"
                                :key="step.key"
                                class="od-step"
                                :class="{
                                    done: index < currentStepIndex,
                                    current: index === currentStepIndex,
                                }"
                            >
                                <div class="od-step-icon">
                                    <i :class="index < currentStepIndex ? 'fas fa-check' : step.icon"></i>
                                </div>
                                <div class="od-step-text">
                                    <span class="od-step-label">{{ step.label }}</span>
                                    <span class="od-step-desc">{{ step.desc }}</span>
                                </div>
                                <div v-if="index < steps.length - 1" class="od-step-line"></div>
                            </div>
                        </div>
                    </div>

                    <div class="row g-4">
                        <!-- Items -->
                        <div class="col-lg-8">
                            <div class="od-card">
                                <div class="od-card-header">
                                    <h2 class="od-card-title">Order Items</h2>
                                    <span class="od-muted">{{ itemCountLabel }}</span>
                                </div>

                                <ul class="od-items">
                                    <li v-for="item in order.items" :key="item.id" class="od-item">
                                        <img
                                            :src="getProductImageUrl(item.pizza)"
                                            :alt="item.pizza?.name ?? 'Pizza'"
                                            class="od-item-img"
                                            @error="handleImageError"
                                        />
                                        <div class="od-item-info">
                                            <span class="od-item-name">
                                                {{ item.pizza?.name ?? 'Pizza (no longer available)' }}
                                            </span>
                                            <span class="od-muted">
                                                {{ settingsStore.currencySymbol }} {{ formatMoney(item.price) }} × {{ item.quantity }}
                                            </span>
                                            <div v-if="item.extras && item.extras.length" class="od-extras">
                                                <span v-for="extra in item.extras" :key="extra.name" class="od-extra-chip">
                                                    + {{ extra.name }}
                                                    <small>{{ settingsStore.currencySymbol }}{{ formatMoney(extra.price) }}</small>
                                                </span>
                                            </div>
                                        </div>
                                        <span class="od-item-total">
                                            {{ settingsStore.currencySymbol }} {{ formatMoney(Number(item.price) * Number(item.quantity)) }}
                                        </span>
                                    </li>
                                </ul>

                                <div class="od-totals">
                                    <div class="od-total-row">
                                        <span>Subtotal</span>
                                        <span>{{ settingsStore.currencySymbol }} {{ formatMoney(itemsSubtotal) }}</span>
                                    </div>
                                    <div class="od-total-row od-grand">
                                        <span>Total</span>
                                        <span>{{ settingsStore.currencySymbol }} {{ formatMoney(order.total) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Sidebar -->
                        <div class="col-lg-4">
                            <div class="od-card mb-4">
                                <div class="od-card-header">
                                    <h2 class="od-card-title">Payment</h2>
                                </div>
                                <div class="od-card-body">
                                    <div class="od-info-row">
                                        <span class="od-info-label">Status</span>
                                        <span class="od-badge" :class="paymentBadge(order.payment_status)">
                                            <span class="od-dot"></span>
                                            {{ capitalize(order.payment_status) }}
                                        </span>
                                    </div>
                                    <div class="od-info-row">
                                        <span class="od-info-label">Amount</span>
                                        <span class="od-info-value fw-bold">{{ settingsStore.currencySymbol }} {{ formatMoney(order.total) }}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="od-card">
                                <div class="od-card-header">
                                    <h2 class="od-card-title">Customer &amp; Delivery</h2>
                                </div>
                                <div class="od-card-body">
                                    <div class="od-contact">
                                        <i class="fas fa-user"></i>
                                        <div>
                                            <span class="od-info-label">Name</span>
                                            <span class="od-info-value">{{ order.user?.name || '—' }}</span>
                                        </div>
                                    </div>
                                    <div class="od-contact">
                                        <i class="fas fa-phone"></i>
                                        <div>
                                            <span class="od-info-label">Phone</span>
                                            <span class="od-info-value">{{ order.user?.mobile || '—' }}</span>
                                        </div>
                                    </div>
                                    <div class="od-contact">
                                        <i class="fas fa-envelope"></i>
                                        <div>
                                            <span class="od-info-label">Email</span>
                                            <span class="od-info-value text-break">{{ order.user?.email || '—' }}</span>
                                        </div>
                                    </div>
                                    <div class="od-contact">
                                        <i class="fas fa-map-marker-alt"></i>
                                        <div>
                                            <span class="od-info-label">Delivery Address</span>
                                            <span class="od-info-value">{{ order.address || '—' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </section>
    </CustomerMaster>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/utils/axios'
import CustomerMaster from '@/components/customer/CustomerMaster.vue'
import { getProductImageUrl, handleImageError } from '@/utils/imageHelper'
import { useSettingsStore } from '@/stores/settings'

const route = useRoute()
const settingsStore = useSettingsStore()

const order = ref(null)
const isLoading = ref(false)

const steps = [
    { key: 'pending', label: 'Order Placed', desc: 'We received your order', icon: 'fas fa-receipt' },
    { key: 'processing', label: 'Preparing', desc: 'Your pizza is being made', icon: 'fas fa-fire' },
    { key: 'completed', label: 'Completed', desc: 'Delivered / picked up', icon: 'fas fa-flag-checkered' },
]

const currentStepIndex = computed(() => {
    const index = steps.findIndex((s) => s.key === order.value?.status)
    if (order.value?.status === 'completed') return steps.length
    return index === -1 ? 0 : index
})

const itemsSubtotal = computed(() =>
    (order.value?.items ?? []).reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    )
)

const itemCountLabel = computed(() => {
    const count = (order.value?.items ?? []).reduce((sum, item) => sum + Number(item.quantity), 0)
    return `${count} ${count === 1 ? 'item' : 'items'}`
})

const loadOrder = async () => {
    isLoading.value = true

    try {
        const response = await api.get(`v1/customer/orders/${route.params.id}`)
        order.value = response.data.order
    } catch (error) {
        console.error('Order details error:', error)
        order.value = null
    } finally {
        isLoading.value = false
    }
}

const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const formatTime = (date) =>
    new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

const formatMoney = (value) =>
    Number(value ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const capitalize = (text) => {
    if (!text) return ''
    return text.charAt(0).toUpperCase() + text.slice(1)
}

const paymentBadge = (status) =>
    ({
        paid: 'badge-green',
        pending: 'badge-amber',
        failed: 'badge-red',
    })[status] ?? 'badge-slate'

const statusBadge = (status) =>
    ({
        pending: 'badge-amber',
        processing: 'badge-blue',
        completed: 'badge-green',
        cancelled: 'badge-red',
    })[status] ?? 'badge-slate'

onMounted(() => {
    loadOrder()
})
</script>

<style scoped>
.od-page {
    background: #f8fafc;
    padding: 2.5rem 0 4rem;
    min-height: 70vh;
    color: #0f172a;
}

.od-container {
    max-width: 1140px;
}

.od-back {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    font-weight: 500;
    color: #64748b;
    margin-bottom: 1.25rem;
    transition: color 0.15s ease;
}

.od-back:hover {
    color: #0f172a;
}

/* Header */
.od-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.od-title {
    font-size: 1.6rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
    margin: 0;
}

.od-subtitle {
    font-size: 0.875rem;
    color: #64748b;
    margin: 0.35rem 0 0;
}

.od-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 1.1rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #000;
    background: var(--pizza-gold, #fac564);
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    transition: background 0.2s ease;
}

.od-btn-primary:hover {
    background: var(--pizza-gold-hover, #e8b04e);
    color: #000;
}

/* Cards */
.od-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    overflow: hidden;
}

.od-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #f1f5f9;
}

.od-card-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #0f172a;
    margin: 0;
}

.od-card-body {
    padding: 1rem 1.25rem;
}

.od-muted {
    font-size: 0.8rem;
    color: #94a3b8;
}

/* Tracker */
.od-tracker-card {
    padding: 1.5rem 1.25rem;
    margin-bottom: 1.5rem;
}

.od-tracker {
    display: flex;
    gap: 0.5rem;
}

.od-step {
    position: relative;
    flex: 1;
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
}

.od-step-icon {
    position: relative;
    z-index: 1;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    color: #94a3b8;
    background: #f1f5f9;
    border: 2px solid #e2e8f0;
    transition: all 0.2s ease;
}

.od-step.done .od-step-icon {
    color: #fff;
    background: #10b981;
    border-color: #10b981;
}

.od-step.current .od-step-icon {
    color: #000;
    background: var(--pizza-gold, #fac564);
    border-color: var(--pizza-gold, #fac564);
    box-shadow: 0 0 0 4px rgba(250, 197, 100, 0.25);
}

.od-step-text {
    display: flex;
    flex-direction: column;
    padding-top: 0.15rem;
}

.od-step-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: #94a3b8;
}

.od-step.done .od-step-label,
.od-step.current .od-step-label {
    color: #0f172a;
}

.od-step-desc {
    font-size: 0.75rem;
    color: #94a3b8;
}

.od-step-line {
    position: absolute;
    top: 18px;
    left: 46px;
    right: 8px;
    height: 2px;
    background: #e2e8f0;
    z-index: 0;
    display: none;
}

.od-cancelled {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    color: #b91c1c;
}

.od-cancelled i {
    font-size: 1.6rem;
}

.od-cancelled div {
    display: flex;
    flex-direction: column;
    font-size: 0.85rem;
}

.od-cancelled span {
    color: #64748b;
}

/* Items */
.od-items {
    list-style: none;
    margin: 0;
    padding: 0;
}

.od-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #f1f5f9;
}

.od-item:last-child {
    border-bottom: none;
}

.od-item-img {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    object-fit: cover;
    border-radius: 10px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
}

.od-item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
}

.od-item-name {
    font-size: 0.95rem;
    font-weight: 600;
    color: #0f172a;
}

.od-extras {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.35rem;
}

.od-extra-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.15rem 0.55rem;
    font-size: 0.72rem;
    font-weight: 500;
    color: #92400e;
    background: #fffbeb;
    border-radius: 999px;
    box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.2);
}

.od-extra-chip small {
    color: #b45309;
    opacity: 0.8;
}

.od-item-total {
    font-size: 0.95rem;
    font-weight: 700;
    color: #0f172a;
    white-space: nowrap;
}

/* Totals */
.od-totals {
    padding: 1rem 1.25rem;
    background: rgba(248, 250, 252, 0.7);
    border-top: 1px solid #f1f5f9;
}

.od-total-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
    color: #475569;
    padding: 0.25rem 0;
}

.od-total-row.od-grand {
    margin-top: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px dashed #e2e8f0;
    font-size: 1.1rem;
    font-weight: 700;
    color: #0f172a;
}

/* Sidebar info */
.od-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4rem 0;
}

.od-info-label {
    display: block;
    font-size: 0.75rem;
    font-weight: 500;
    color: #64748b;
}

.od-info-value {
    display: block;
    font-size: 0.875rem;
    color: #0f172a;
}

.od-contact {
    display: flex;
    gap: 0.85rem;
    padding: 0.6rem 0;
}

.od-contact + .od-contact {
    border-top: 1px solid #f1f5f9;
}

.od-contact > i {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    color: #b45309;
    background: #fffbeb;
    border-radius: 8px;
}

/* Badges */
.od-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 999px;
    white-space: nowrap;
}

.od-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
}

.od-dot.pulse {
    animation: odPulse 1.6s ease-in-out infinite;
}

@keyframes odPulse {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.35;
    }
}

.badge-amber {
    background: #fffbeb;
    color: #b45309;
    box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.2);
}

.badge-blue {
    background: #eff6ff;
    color: #1d4ed8;
    box-shadow: inset 0 0 0 1px rgba(29, 78, 216, 0.2);
}

.badge-green {
    background: #ecfdf5;
    color: #047857;
    box-shadow: inset 0 0 0 1px rgba(5, 150, 105, 0.2);
}

.badge-red {
    background: #fef2f2;
    color: #b91c1c;
    box-shadow: inset 0 0 0 1px rgba(220, 38, 38, 0.2);
}

.badge-slate {
    background: #f8fafc;
    color: #475569;
    box-shadow: inset 0 0 0 1px rgba(71, 85, 105, 0.2);
}

/* Empty / loading */
.od-empty {
    padding: 3.5rem 1rem;
    text-align: center;
    color: #64748b;
}

.od-empty-icon {
    display: block;
    font-size: 2rem;
    color: #cbd5e1;
    margin-bottom: 0.75rem;
}

.od-spinner {
    color: var(--pizza-gold, #fac564);
}

@media (min-width: 768px) {
    .od-step-line {
        display: block;
    }

    .od-step-text {
        position: relative;
        z-index: 1;
        background: #fff;
        padding-right: 0.5rem;
    }

    .od-step.done .od-step-line {
        background: #10b981;
    }
}

@media (max-width: 767.98px) {
    .od-tracker {
        flex-direction: column;
        gap: 1rem;
    }

    .od-item {
        flex-wrap: wrap;
    }

    .od-item-total {
        width: 100%;
        text-align: right;
    }
}
</style>
