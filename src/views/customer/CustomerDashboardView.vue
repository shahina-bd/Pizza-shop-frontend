<template>
    <CustomerMaster>
        <section class="cd-page">
            <div class="container cd-container">
                <!-- Page Header -->
                <div class="cd-header">
                    <div>
                        <h1 class="cd-title">Customer Dashboard</h1>
                        <p class="cd-subtitle">
                            Welcome back, <span class="fw-semibold text-dark">{{ customerAuthStore.user?.name || 'Customer' }}</span>! Manage your profile and track recent orders.
                        </p>
                    </div>
                    <div class="d-flex gap-2">
                        <router-link :to="{ name: 'customer.orders' }" class="cd-btn-outline">
                            <i class="fas fa-list-alt"></i>
                            All Orders
                        </router-link>
                        <router-link to="/menu" class="cd-btn-primary">
                            <i class="fas fa-pizza-slice"></i>
                            Order Now
                        </router-link>
                    </div>
                </div>

                <div class="row g-4">
                    <!-- Profile Information Column -->
                    <div class="col-lg-4">
                        <div class="cd-card h-100">
                            <div class="cd-card-header">
                                <h2 class="cd-card-title">
                                    <i class="fas fa-user-circle me-2 text-warning"></i>
                                    Profile Information
                                </h2>
                            </div>
                            <div class="cd-card-body">
                                <!-- User Avatar Banner -->
                                <div class="cd-profile-summary">
                                    <div class="cd-avatar">
                                        {{ userInitial }}
                                    </div>
                                    <div class="cd-profile-meta">
                                        <h3 class="cd-profile-name">{{ customerAuthStore.user?.name || 'Customer' }}</h3>
                                        <span class="cd-profile-badge">
                                            <i class="fas fa-shield-alt me-1"></i> Customer Account
                                        </span>
                                    </div>
                                </div>

                                <div class="cd-info-list">
                                    <div class="cd-info-item">
                                        <div class="cd-info-icon">
                                            <i class="fas fa-phone"></i>
                                        </div>
                                        <div class="cd-info-text">
                                            <span class="cd-info-label">Mobile Number</span>
                                            <span class="cd-info-value">{{ customerAuthStore.user?.mobile || 'Not set' }}</span>
                                        </div>
                                    </div>

                                    <div class="cd-info-item">
                                        <div class="cd-info-icon">
                                            <i class="fas fa-envelope"></i>
                                        </div>
                                        <div class="cd-info-text">
                                            <span class="cd-info-label">Email Address</span>
                                            <span class="cd-info-value text-break">{{ customerAuthStore.user?.email || 'Not set' }}</span>
                                        </div>
                                    </div>

                                    <div class="cd-info-item">
                                        <div class="cd-info-icon">
                                            <i class="fas fa-map-marker-alt"></i>
                                        </div>
                                        <div class="cd-info-text">
                                            <span class="cd-info-label">Default Address</span>
                                            <span class="cd-info-value">{{ customerAuthStore.user?.address || 'Not set' }}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="cd-profile-footer mt-4">
                                    <router-link :to="{ name: 'customer.orders' }" class="cd-view-all-link">
                                        <span>View full order history</span>
                                        <i class="fas fa-arrow-right ms-1"></i>
                                    </router-link>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Recent Orders Column -->
                    <div class="col-lg-8">
                        <div class="cd-card">
                            <div class="cd-card-header d-flex justify-content-between align-items-center">
                                <h2 class="cd-card-title">
                                    <i class="fas fa-shopping-bag me-2 text-warning"></i>
                                    Recent Orders
                                </h2>
                                <router-link
                                    v-if="orders.length > 0"
                                    :to="{ name: 'customer.orders' }"
                                    class="cd-header-link"
                                >
                                    View All ({{ orders.length }})
                                    <i class="fas fa-chevron-right ms-1"></i>
                                </router-link>
                            </div>

                            <div class="cd-card-body p-0">
                                <div v-if="isLoading" class="cd-empty">
                                    <div class="spinner-border cd-spinner"></div>
                                    <p class="mt-2 mb-0">Loading orders...</p>
                                </div>

                                <div v-else-if="orders.length === 0" class="cd-empty">
                                    <i class="fas fa-receipt cd-empty-icon"></i>
                                    <p class="mb-2">You haven't placed any orders yet.</p>
                                    <router-link to="/menu" class="cd-btn-primary btn-sm">
                                        Explore Menu
                                    </router-link>
                                </div>

                                <div v-else class="table-responsive">
                                    <table class="cd-table">
                                        <thead>
                                            <tr>
                                                <th class="ps-cell">Order No</th>
                                                <th>Total</th>
                                                <th>Payment</th>
                                                <th>Status</th>
                                                <th>Date</th>
                                                <th class="pe-cell text-end">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="order in orders" :key="order.id">
                                                <td class="ps-cell">
                                                    <router-link
                                                        class="cd-order-id"
                                                        :to="{ name: 'customer.orders.show', params: { id: order.id } }"
                                                    >
                                                        #{{ order.id }}
                                                    </router-link>
                                                </td>
                                                <td>
                                                    <span class="cd-price">{{ settingsStore.currencySymbol }} {{ formatMoney(order.total) }}</span>
                                                    <span class="cd-muted-text" v-if="order.item_quantity">
                                                        {{ itemLabel(order.item_quantity) }}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span class="cd-badge" :class="paymentBadge(order.payment_status)">
                                                        <span class="cd-dot"></span>
                                                        {{ capitalize(order.payment_status) }}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span class="cd-badge" :class="statusBadge(order.status)">
                                                        <span class="cd-dot" :class="{ pulse: order.status === 'processing' }"></span>
                                                        {{ capitalize(order.status) }}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span class="cd-date">{{ formatDate(order.created_at) }}</span>
                                                    <span class="cd-muted-text">{{ formatTime(order.created_at) }}</span>
                                                </td>
                                                <td class="pe-cell text-end">
                                                    <router-link
                                                        class="cd-btn-view"
                                                        :to="{ name: 'customer.orders.show', params: { id: order.id } }"
                                                    >
                                                        View
                                                        <i class="fas fa-chevron-right"></i>
                                                    </router-link>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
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
import { ref, computed, onMounted } from 'vue'
import api from '@/utils/axios'
import CustomerMaster from '@/components/customer/CustomerMaster.vue'
import { useCustomerAuthStore } from '@/stores/customerAuth'
import { useSettingsStore } from '@/stores/settings'

const customerAuthStore = useCustomerAuthStore()
const settingsStore = useSettingsStore()

const orders = ref([])
const isLoading = ref(false)

const userInitial = computed(() => {
    const name = (customerAuthStore.user?.name || '').trim()
    return name ? name.charAt(0).toUpperCase() : 'U'
})

const loadOrders = async () => {
    isLoading.value = true

    try {
        const response = await api.get('v1/customer/orders')
        orders.value = response.data.data ?? response.data
    } catch (error) {
        console.error('Order loading error:', error)
        orders.value = []
    } finally {
        isLoading.value = false
    }
}

const formatDate = (date) => {
    if (!date) return '—'
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    })
}

const formatTime = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    })
}

const formatMoney = (value) => {
    return Number(value ?? 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

const itemLabel = (qty) => {
    const count = Number(qty ?? 0)
    return `${count} ${count === 1 ? 'item' : 'items'}`
}

const capitalize = (text) => {
    if (!text) return ''
    return text.charAt(0).toUpperCase() + text.slice(1)
}

const paymentBadge = (status) => {
    return ({
        paid: 'badge-green',
        pending: 'badge-amber',
        failed: 'badge-red',
    })[status] ?? 'badge-slate'
}

const statusBadge = (status) => {
    return ({
        pending: 'badge-amber',
        processing: 'badge-blue',
        completed: 'badge-green',
        cancelled: 'badge-red',
    })[status] ?? 'badge-slate'
}

onMounted(() => {
    loadOrders()
})
</script>

<style scoped>
.cd-page {
    background: #f8fafc;
    padding: 3rem 0 4rem;
    min-height: 75vh;
    color: #0f172a;
}

.cd-container {
    max-width: 1140px;
}

/* Header */
.cd-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 2rem;
}

.cd-title {
    font-size: 1.65rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
    margin: 0;
}

.cd-subtitle {
    font-size: 0.875rem;
    color: #64748b;
    margin: 0.35rem 0 0;
}

.cd-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1.15rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: #000;
    background: var(--pizza-gold, #fac564);
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    transition: background 0.2s ease, transform 0.15s ease;
    text-decoration: none;
}

.cd-btn-primary:hover {
    background: var(--pizza-gold-hover, #e8b04e);
    color: #000;
    transform: translateY(-1px);
}

.cd-btn-outline {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1.15rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: #334155;
    background: #fff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    transition: all 0.2s ease;
    text-decoration: none;
}

.cd-btn-outline:hover {
    background: #f1f5f9;
    color: #0f172a;
    border-color: #94a3b8;
}

/* Card */
.cd-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    overflow: hidden;
}

.cd-card-header {
    padding: 1.1rem 1.25rem;
    border-bottom: 1px solid #f1f5f9;
    background: #fff;
}

.cd-card-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #0f172a;
    margin: 0;
}

.cd-card-body {
    padding: 1.25rem;
}

.cd-header-link {
    font-size: 0.78rem;
    font-weight: 600;
    color: #b45309;
    text-decoration: none;
    transition: color 0.15s ease;
}

.cd-header-link:hover {
    color: #92400e;
    text-decoration: underline;
}

/* Profile Card */
.cd-profile-summary {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-bottom: 1.25rem;
    margin-bottom: 1.25rem;
    border-bottom: 1px solid #f1f5f9;
}

.cd-avatar {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--pizza-gold, #fac564) 0%, #e8b04e 100%);
    color: #000;
    font-weight: 700;
    font-size: 1.35rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(250, 197, 100, 0.35);
}

.cd-profile-meta {
    flex: 1;
    min-width: 0;
}

.cd-profile-name {
    font-size: 1.1rem;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
    line-height: 1.2;
}

.cd-profile-badge {
    display: inline-flex;
    align-items: center;
    font-size: 0.7rem;
    font-weight: 500;
    color: #059669;
    background: #ecfdf5;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    margin-top: 0.35rem;
}

/* Info List */
.cd-info-list {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
}

.cd-info-item {
    display: flex;
    gap: 0.85rem;
    align-items: flex-start;
}

.cd-info-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #b45309;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    flex-shrink: 0;
}

.cd-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.cd-info-label {
    font-size: 0.72rem;
    font-weight: 500;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}

.cd-info-value {
    font-size: 0.875rem;
    font-weight: 500;
    color: #1e293b;
    margin-top: 0.1rem;
}

.cd-profile-footer {
    padding-top: 0.75rem;
    border-top: 1px solid #f1f5f9;
}

.cd-view-all-link {
    display: inline-flex;
    align-items: center;
    font-size: 0.82rem;
    font-weight: 600;
    color: #b45309;
    text-decoration: none;
    transition: color 0.15s ease;
}

.cd-view-all-link:hover {
    color: #92400e;
    text-decoration: underline;
}

/* Orders Table */
.cd-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
}

.cd-table thead tr {
    background: rgba(248, 250, 252, 0.75);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
}

.cd-table th {
    padding: 0.85rem 1rem;
    font-size: 0.7rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
}

.cd-table td {
    padding: 0.95rem 1rem;
    vertical-align: middle;
    color: #475569;
    border-bottom: 1px solid #f1f5f9;
}

.cd-table tbody tr:last-child td {
    border-bottom: none;
}

.cd-table tbody tr {
    transition: background 0.15s ease;
}

.cd-table tbody tr:hover {
    background: rgba(248, 250, 252, 0.8);
}

.ps-cell {
    padding-left: 1.25rem !important;
}

.pe-cell {
    padding-right: 1.25rem !important;
}

.cd-order-id {
    font-weight: 700;
    color: #b45309;
    text-decoration: none;
}

.cd-order-id:hover {
    text-decoration: underline;
    color: #92400e;
}

.cd-price {
    display: block;
    font-weight: 700;
    color: #0f172a;
}

.cd-date {
    display: block;
    font-weight: 500;
    color: #1e293b;
}

.cd-muted-text {
    display: block;
    font-size: 0.72rem;
    color: #94a3b8;
}

/* Badges */
.cd-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    font-size: 0.72rem;
    font-weight: 500;
    border-radius: 999px;
    white-space: nowrap;
}

.cd-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
}

.cd-dot.pulse {
    animation: cdPulse 1.6s ease-in-out infinite;
}

@keyframes cdPulse {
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

/* View Button */
.cd-btn-view {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.38rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #92400e;
    background: #fef3c7;
    border-radius: 8px;
    text-decoration: none;
    transition: background 0.15s ease, color 0.15s ease;
}

.cd-btn-view:hover {
    background: #fde68a;
    color: #78350f;
}

.cd-btn-view i {
    font-size: 0.65rem;
}

/* Empty / Loading State */
.cd-empty {
    padding: 3rem 1.25rem;
    text-align: center;
    color: #64748b;
    font-size: 0.9rem;
}

.cd-empty-icon {
    font-size: 2rem;
    color: #cbd5e1;
    margin-bottom: 0.75rem;
    display: block;
}

.cd-spinner {
    color: var(--pizza-gold, #fac564);
}

@media (max-width: 991.98px) {
    .cd-header {
        flex-direction: column;
        align-items: flex-start;
    }
}
</style>
