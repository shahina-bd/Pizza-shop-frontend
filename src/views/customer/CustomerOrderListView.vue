<template>
    <CustomerMaster>
        <section class="oh-page">
            <div class="container oh-container">
                <!-- Header -->
                <div class="oh-header">
                    <div>
                        <h1 class="oh-title">Order History</h1>
                        <p class="oh-subtitle">
                            Check the status of recent orders and view order details.
                        </p>
                    </div>
                    <router-link to="/menu" class="oh-btn-primary">
                        <i class="fas fa-shopping-bag"></i>
                        Continue Shopping
                    </router-link>
                </div>

                <!-- Summary Cards -->
                <div class="oh-stats">
                    <div class="oh-stat-card">
                        <span class="oh-stat-label">Total Orders</span>
                        <p class="oh-stat-value">{{ stats.total }}</p>
                    </div>
                    <div class="oh-stat-card">
                        <span class="oh-stat-label">Pending Orders</span>
                        <p class="oh-stat-value text-amber">{{ stats.pending }}</p>
                    </div>
                    <div class="oh-stat-card">
                        <span class="oh-stat-label">Completed</span>
                        <p class="oh-stat-value text-green">{{ stats.completed }}</p>
                    </div>
                    <div class="oh-stat-card">
                        <span class="oh-stat-label">Total Spent</span>
                        <p class="oh-stat-value">{{ settingsStore.currencySymbol }} {{ formatMoney(stats.total_spent) }}</p>
                    </div>
                </div>

                <!-- Table Card -->
                <div class="oh-card">
                    <!-- Tabs + Search -->
                    <div class="oh-toolbar">
                        <div class="oh-tabs">
                            <button
                                v-for="tab in tabs"
                                :key="tab.value"
                                type="button"
                                class="oh-tab"
                                :class="{ active: activeStatus === tab.value }"
                                @click="changeStatus(tab.value)"
                            >
                                {{ tab.label }} ({{ tab.count }})
                            </button>
                        </div>

                        <div class="oh-search">
                            <i class="fas fa-search oh-search-icon"></i>
                            <input
                                v-model="searchTerm"
                                type="text"
                                inputmode="numeric"
                                placeholder="Search order ID..."
                                @input="onSearchInput"
                            />
                        </div>
                    </div>

                    <!-- Loading -->
                    <div v-if="isLoading" class="oh-empty">
                        <div class="spinner-border oh-spinner"></div>
                        <p class="mt-2 mb-0">Loading orders...</p>
                    </div>

                    <!-- Empty -->
                    <div v-else-if="orders.length === 0" class="oh-empty">
                        <i class="fas fa-receipt oh-empty-icon"></i>
                        <p class="mb-0">
                            {{ hasFilters ? 'No orders match your filters.' : 'You have no orders yet.' }}
                        </p>
                    </div>

                    <!-- Table -->
                    <div v-else class="table-responsive">
                        <table class="oh-table">
                            <thead>
                                <tr>
                                    <th class="ps-cell">Order ID</th>
                                    <th>Date</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Order Status</th>
                                    <th class="pe-cell text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="order in orders" :key="order.id">
                                    <td class="ps-cell">
                                        <router-link
                                            class="oh-order-id"
                                            :to="{ name: 'customer.orders.show', params: { id: order.id } }"
                                        >
                                            #{{ order.id }}
                                        </router-link>
                                    </td>
                                    <td>
                                        <span class="oh-primary-text">{{ formatDate(order.created_at) }}</span>
                                        <span class="oh-muted-text">{{ formatTime(order.created_at) }}</span>
                                    </td>
                                    <td>
                                        <span class="oh-price">{{ settingsStore.currencySymbol }} {{ formatMoney(order.total) }}</span>
                                        <span class="oh-muted-text">{{ itemLabel(order.item_quantity) }}</span>
                                    </td>
                                    <td>
                                        <span class="oh-badge" :class="paymentBadge(order.payment_status)">
                                            <span class="oh-dot"></span>
                                            {{ capitalize(order.payment_status) }}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="oh-badge" :class="statusBadge(order.status)">
                                            <span class="oh-dot" :class="{ pulse: order.status === 'processing' }"></span>
                                            {{ capitalize(order.status) }}
                                        </span>
                                    </td>
                                    <td class="pe-cell text-end">
                                        <router-link
                                            class="oh-btn-view"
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

                    <!-- Pagination -->
                    <div v-if="!isLoading && lastPage > 1" class="oh-pagination">
                        <span class="oh-muted-text m-0">Page {{ currentPage }} of {{ lastPage }}</span>
                        <div class="d-flex gap-2">
                            <button
                                type="button"
                                class="oh-page-btn"
                                :disabled="currentPage === 1"
                                @click="loadOrders(currentPage - 1)"
                            >
                                <i class="fas fa-chevron-left me-1"></i> Previous
                            </button>
                            <button
                                type="button"
                                class="oh-page-btn"
                                :disabled="currentPage === lastPage"
                                @click="loadOrders(currentPage + 1)"
                            >
                                Next <i class="fas fa-chevron-right ms-1"></i>
                            </button>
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
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const orders = ref([])
const isLoading = ref(false)
const currentPage = ref(1)
const lastPage = ref(1)
const activeStatus = ref('')
const searchTerm = ref('')
let searchTimer = null

const stats = ref({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
    cancelled: 0,
    total_spent: 0,
})

const tabs = computed(() => [
    { value: '', label: 'All Orders', count: stats.value.total },
    { value: 'pending', label: 'Pending', count: stats.value.pending },
    { value: 'processing', label: 'Processing', count: stats.value.processing },
    { value: 'completed', label: 'Completed', count: stats.value.completed },
    { value: 'cancelled', label: 'Cancelled', count: stats.value.cancelled },
])

const hasFilters = computed(() => activeStatus.value !== '' || searchTerm.value.trim() !== '')

const loadOrders = async (page = 1) => {
    isLoading.value = true

    try {
        const params = { page }
        if (activeStatus.value) params.status = activeStatus.value
        if (searchTerm.value.trim()) params.search = searchTerm.value.trim()

        const response = await api.get('v1/customer/orders', { params })
        const data = response.data

        orders.value = data.data ?? []
        currentPage.value = data.current_page ?? 1
        lastPage.value = data.last_page ?? 1

        if (data.stats) {
            stats.value = { ...stats.value, ...data.stats }
        }
    } catch (error) {
        console.error('Order loading error:', error)
        orders.value = []
    } finally {
        isLoading.value = false
    }
}

const changeStatus = (status) => {
    activeStatus.value = status
    loadOrders(1)
}

const onSearchInput = () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadOrders(1), 400)
}

const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const formatTime = (date) =>
    new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

const formatMoney = (value) =>
    Number(value ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const itemLabel = (qty) => {
    const count = Number(qty ?? 0)
    return `${count} ${count === 1 ? 'item' : 'items'}`
}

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
    loadOrders()
})
</script>

<style scoped>
.oh-page {
    background: #f8fafc;
    padding: 3rem 0 4rem;
    min-height: 70vh;
    color: #0f172a;
}

.oh-container {
    max-width: 1140px;
}

/* Header */
.oh-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.oh-title {
    font-size: 1.6rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
    margin: 0;
}

.oh-subtitle {
    font-size: 0.875rem;
    color: #64748b;
    margin: 0.25rem 0 0;
}

.oh-btn-primary {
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

.oh-btn-primary:hover {
    background: var(--pizza-gold-hover, #e8b04e);
    color: #000;
}

/* Stats */
.oh-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.oh-stat-card {
    background: #fff;
    padding: 1rem 1.1rem;
    border: 1px solid rgba(226, 232, 240, 0.8);
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.oh-stat-label {
    font-size: 0.75rem;
    font-weight: 500;
    color: #64748b;
}

.oh-stat-value {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0f172a;
    margin: 0.25rem 0 0;
}

.text-amber {
    color: #d97706;
}

.text-green {
    color: #059669;
}

/* Card */
.oh-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    overflow: hidden;
}

.oh-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 1rem;
    border-bottom: 1px solid #f1f5f9;
    background: rgba(248, 250, 252, 0.6);
}

.oh-tabs {
    display: flex;
    gap: 0.35rem;
    overflow-x: auto;
}

.oh-tab {
    white-space: nowrap;
    padding: 0.4rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: #475569;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s ease;
}

.oh-tab:hover {
    color: #0f172a;
}

.oh-tab.active {
    font-weight: 600;
    color: #92400e;
    background: #fff;
    border-color: #e2e8f0;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
}

.oh-search {
    position: relative;
    width: 100%;
    max-width: 260px;
}

.oh-search input {
    width: 100%;
    padding: 0.45rem 0.75rem 0.45rem 2rem;
    font-size: 0.8rem;
    color: #0f172a;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.oh-search input:focus {
    border-color: var(--pizza-gold, #fac564);
    box-shadow: 0 0 0 3px rgba(250, 197, 100, 0.25);
}

.oh-search-icon {
    position: absolute;
    left: 0.7rem;
    top: 50%;
    transform: translateY(-50%);
    font-size: 0.75rem;
    color: #94a3b8;
}

/* Table */
.oh-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
}

.oh-table thead tr {
    background: rgba(248, 250, 252, 0.75);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
}

.oh-table th {
    padding: 0.85rem 1rem;
    font-size: 0.7rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
}

.oh-table td {
    padding: 1rem;
    vertical-align: middle;
    color: #475569;
    border-bottom: 1px solid #f1f5f9;
}

.oh-table tbody tr:last-child td {
    border-bottom: none;
}

.oh-table tbody tr {
    transition: background 0.15s ease;
}

.oh-table tbody tr:hover {
    background: rgba(248, 250, 252, 0.8);
}

.ps-cell {
    padding-left: 1.5rem !important;
}

.pe-cell {
    padding-right: 1.5rem !important;
}

.oh-order-id {
    font-weight: 700;
    color: #b45309;
}

.oh-order-id:hover {
    text-decoration: underline;
    color: #92400e;
}

.oh-primary-text {
    display: block;
    font-weight: 500;
    color: #1e293b;
}

.oh-price {
    display: block;
    font-weight: 700;
    color: #0f172a;
}

.oh-muted-text {
    display: block;
    font-size: 0.75rem;
    color: #94a3b8;
}

/* Badges */
.oh-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 999px;
    white-space: nowrap;
}

.oh-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
}

.oh-dot.pulse {
    animation: ohPulse 1.6s ease-in-out infinite;
}

@keyframes ohPulse {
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

/* View button */
.oh-btn-view {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.4rem 0.8rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #92400e;
    background: #fef3c7;
    border-radius: 8px;
    transition: background 0.15s ease;
}

.oh-btn-view:hover {
    background: #fde68a;
    color: #78350f;
}

.oh-btn-view i {
    font-size: 0.65rem;
}

/* Empty / loading */
.oh-empty {
    padding: 3.5rem 1rem;
    text-align: center;
    color: #64748b;
    font-size: 0.9rem;
}

.oh-empty-icon {
    font-size: 2rem;
    color: #cbd5e1;
    margin-bottom: 0.75rem;
    display: block;
}

.oh-spinner {
    color: var(--pizza-gold, #fac564);
}

/* Pagination */
.oh-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.85rem 1.5rem;
    border-top: 1px solid #f1f5f9;
}

.oh-page-btn {
    padding: 0.4rem 0.8rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #334155;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
}

.oh-page-btn:hover:not(:disabled) {
    background: #f8fafc;
}

.oh-page-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

@media (max-width: 767.98px) {
    .oh-stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .oh-search {
        max-width: none;
    }
}
</style>
