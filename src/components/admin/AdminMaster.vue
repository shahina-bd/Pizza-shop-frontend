<template>
    <div class="container-fluid p-0 position-relative">

        <!-- Top Navigation -->
        <nav class="navbar navbar-dark bg-dark px-3 sticky-top">
            <div class="container-fluid">
                <a class="navbar-brand d-flex align-items-center" href="#">
                    <i class="fas fa-pizza-slice me-2 text-warning"></i>
                    <span>Ecommerce Admin</span>
                </a>

                <div class="d-flex align-items-center">
                    <!-- Enable Sound/Push Button (if permission not yet granted) -->
                    <button 
                        v-if="notificationPermission !== 'granted'" 
                        @click="requestPermission"
                        class="btn btn-outline-warning btn-sm me-3"
                        title="Click to enable sound and desktop order notifications"
                    >
                        <i class="fas fa-bell me-1"></i>
                        Enable Alerts
                    </button>

                    <!-- Order Notification Bell with Counter -->
                    <div class="dropdown me-3">
                        <button 
                            class="btn btn-outline-light btn-sm position-relative" 
                            type="button" 
                            @click="toggleNotificationDropdown"
                            title="Order Notifications"
                        >
                            <i class="fas fa-bell"></i>
                            <span 
                                v-if="newOrderCount > 0" 
                                class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                            >
                                {{ newOrderCount }}
                                <span class="visually-hidden">unread orders</span>
                            </span>
                        </button>

                        <!-- Notification Dropdown Menu -->
                        <ul 
                            v-if="showDropdown" 
                            class="dropdown-menu dropdown-menu-end shadow show mt-2 p-0" 
                            style="min-width: 300px; max-height: 400px; overflow-y: auto;"
                        >
                            <li class="dropdown-header bg-light py-2 px-3 d-flex justify-content-between align-items-center">
                                <span class="fw-bold text-dark">
                                    <i class="fas fa-bell me-1 text-primary"></i> Order Alerts
                                </span>
                                <span v-if="newOrderCount > 0" class="badge bg-danger rounded-pill">
                                    {{ newOrderCount }} new
                                </span>
                            </li>
                            <li v-if="notificationList.length === 0" class="p-3 text-center text-muted small">
                                No new orders received yet.
                            </li>
                            <li v-for="order in notificationList" :key="order.latest_order_id" class="border-bottom">
                                <a 
                                    href="#" 
                                    class="dropdown-item py-2 px-3 text-wrap" 
                                    @click.prevent="viewOrder(order.latest_order_id)"
                                >
                                    <div class="d-flex justify-content-between align-items-start mb-1">
                                        <strong class="text-primary">Order #{{ order.latest_order_id }}</strong>
                                        <span class="badge bg-warning text-dark text-capitalize">{{ order.status || 'pending' }}</span>
                                    </div>
                                    <div class="small text-dark fw-semibold">{{ order.customer_name }}</div>
                                    <div class="small text-muted d-flex justify-content-between mt-1">
                                        <span>Total: {{ settingsStore.currencySymbol }}{{ order.total }}</span>
                                        <span>Just now</span>
                                    </div>
                                </a>
                            </li>
                            <li class="p-2 text-center bg-light">
                                <button class="btn btn-link btn-sm text-decoration-none py-0" @click="goToOrders">
                                    View All Orders &rarr;
                                </button>
                            </li>
                        </ul>
                    </div>

                    <!-- User Name -->
                    <span class="navbar-text text-white me-3">
                        <i class="fas fa-user-circle me-1"></i>
                        {{ authStore.user?.name || 'Admin' }}
                    </span>

                    <!-- Logout -->
                    <button @click="handleLogout" class="btn btn-outline-light btn-sm">
                        <i class="fas fa-sign-out-alt me-1"></i>
                        Logout
                    </button>
                </div>
            </div>
        </nav>

        <!-- Floating Live Order Toast Alert -->
        <div 
            v-if="activeToast" 
            class="toast-container position-fixed top-0 end-0 p-3" 
            style="z-index: 10000; margin-top: 60px;"
        >
            <div class="toast show shadow-lg border-0 bg-white" role="alert" style="min-width: 320px;">
                <div class="toast-header bg-danger text-white d-flex justify-content-between">
                    <div class="d-flex align-items-center">
                        <i class="fas fa-pizza-slice me-2 fs-5 text-warning animate-bounce"></i>
                        <strong class="me-auto">🍕 New Order Received!</strong>
                    </div>
                    <button 
                        type="button" 
                        class="btn-close btn-close-white" 
                        @click="activeToast = null"
                    ></button>
                </div>
                <div class="toast-body p-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h5 class="mb-0 text-dark fw-bold">Order #{{ activeToast.latest_order_id }}</h5>
                        <span class="badge bg-success fs-6">{{ settingsStore.currencySymbol }}{{ activeToast.total }}</span>
                    </div>
                    <p class="mb-2 text-muted small">
                        <i class="fas fa-user me-1"></i> Customer: <strong>{{ activeToast.customer_name }}</strong>
                    </p>
                    <div class="d-flex gap-2 mt-3">
                        <button @click="viewOrder(activeToast.latest_order_id)" class="btn btn-sm btn-primary flex-grow-1">
                            <i class="fas fa-eye me-1"></i> Open Order
                        </button>
                        <button @click="activeToast = null" class="btn btn-sm btn-outline-secondary">
                            Dismiss
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-0">
            <!-- Sidebar -->
            <div class="col-md-2 bg-light min-vh-100 p-0 border-end">
                <div class="list-group list-group-flush">
                    <router-link to="/admin/dashboard" class="list-group-item list-group-item-action">
                        <i class="fas fa-tachometer-alt me-2 text-primary"></i> Dashboard
                    </router-link>
                    <router-link v-if="authStore.canManageProductsOrders" to="/admin/hero-banner" class="list-group-item list-group-item-action">
                        <i class="fas fa-photo-video me-2 text-info"></i> Hero Banner
                    </router-link>
                    <router-link v-if="authStore.canManageProductsOrders" to="/admin/product-manage" class="list-group-item list-group-item-action">
                        <i class="fas fa-box me-2 text-success"></i> Product
                    </router-link>
                    <router-link v-if="authStore.isAdmin || authStore.canManageProductsOrders" to="/admin/categories" class="list-group-item list-group-item-action">
                        <i class="fas fa-tags me-2 text-warning"></i> Category
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/users" class="list-group-item list-group-item-action">
                        <i class="fas fa-users me-2 text-dark"></i> Users
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/permissions/create" class="list-group-item list-group-item-action">
                        <i class="fas fa-shield-alt me-2 text-danger"></i> Permissions
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/roles" class="list-group-item list-group-item-action">
                        <i class="fas fa-users-cog me-2 text-primary"></i> Roles
                    </router-link>
                    <router-link v-if="authStore.canManageProductsOrders" to="/admin/orders" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
                        <div>
                            <i class="fas fa-shopping-cart me-2 text-success"></i> Order
                        </div>
                        <span v-if="newOrderCount > 0" class="badge bg-danger rounded-pill">
                            {{ newOrderCount }}
                        </span>
                    </router-link>
                    
                    <div v-if="authStore.isAdmin" class="list-group-item bg-secondary bg-opacity-10">
                        <small class="text-muted fw-bold">REPORTS</small>
                    </div>
                    <router-link v-if="authStore.isAdmin" to="/admin/reports/sales" class="list-group-item list-group-item-action">
                        <i class="fas fa-chart-line me-2 text-primary"></i> Sales
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/reports/products" class="list-group-item list-group-item-action">
                        <i class="fas fa-box me-2 text-info"></i> Products
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/reports/customers" class="list-group-item list-group-item-action">
                        <i class="fas fa-users me-2 text-warning"></i> Customers
                    </router-link>
                    <router-link v-if="authStore.isAdmin" to="/admin/reports/orders" class="list-group-item list-group-item-action">
                        <i class="fas fa-receipt me-2 text-success"></i> Orders
                    </router-link>

                    <div v-if="authStore.isAdmin" class="list-group-item bg-secondary bg-opacity-10">
                        <small class="text-muted fw-bold">CONFIGURATION</small>
                    </div>
                    <router-link v-if="authStore.isAdmin" to="/admin/settings" class="list-group-item list-group-item-action">
                        <i class="fas fa-sliders-h me-2 text-warning"></i> Settings
                    </router-link>
                </div>
            </div>

            <!-- Page Content -->
            <div class="col-md-10 p-4">
                <slot></slot>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { useRouter } from 'vue-router'
import api from '@/utils/axios'

const authStore = useAuthStore()
const settingsStore = useSettingsStore()
const router = useRouter()

// Notification State
const notificationPermission = ref('default')
const showDropdown = ref(false)
const newOrderCount = ref(0)
const notificationList = ref([])
const activeToast = ref(null)
const lastSeenOrderId = ref(0)

let pollingTimer = null

// Play notification sound: tries custom MP3 file first, falls back to Web Audio chime
const playOrderChime = () => {
    // 1. Try playing custom audio file if placed in /sounds/order-notification.mp3
    try {
        const audio = new Audio('/sounds/order-notification.mp3')
        const playPromise = audio.play()
        if (playPromise !== undefined) {
            playPromise.then(() => {
                // Audio file played successfully
            }).catch(() => {
                // Autoplay blocked or file missing -> fall back to Web Audio API
                playWebAudioChime()
            })
            return
        }
    } catch (e) {
        // Fall back to Web Audio API
    }
    playWebAudioChime()
}

// Built-in 3-tone chime via Web Audio API (Zero external file dependencies)
const playWebAudioChime = () => {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) return
        const ctx = new AudioCtx()

        const now = ctx.currentTime
        // Note 1: E5 (659.25Hz)
        const osc1 = ctx.createOscillator()
        const gain1 = ctx.createGain()
        osc1.type = 'sine'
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
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(830.61, now + 0.15)
        gain2.gain.setValueAtTime(0.35, now + 0.15)
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
        osc2.connect(gain2)
        gain2.connect(ctx.destination)
        osc2.start(now + 0.15)
        osc2.stop(now + 0.55)

        // Note 3: B5 (987.77Hz - high bell)
        const osc3 = ctx.createOscillator()
        const gain3 = ctx.createGain()
        osc3.type = 'sine'
        osc3.frequency.setValueAtTime(987.77, now + 0.3)
        gain3.gain.setValueAtTime(0.4, now + 0.3)
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.85)
        osc3.connect(gain3)
        gain3.connect(ctx.destination)
        osc3.start(now + 0.3)
        osc3.stop(now + 0.85)
    } catch (e) {
        console.warn('Audio chime could not play:', e)
    }
}

// Request Desktop Notification Permission
const requestPermission = async () => {
    if ('Notification' in window) {
        try {
            const perm = await Notification.requestPermission()
            notificationPermission.value = perm
            if (perm === 'granted') {
                playOrderChime()
            }
        } catch (e) {
            console.warn('Notification permission error:', e)
        }
    }
}

// Fire Native Desktop Notification
const triggerBrowserNotification = (order) => {
    if ('Notification' in window && Notification.permission === 'granted') {
        try {
            const notif = new Notification(`🍕 New Order #${order.latest_order_id} Received!`, {
                body: `${order.customer_name} placed an order of ${settingsStore.currencySymbol}${order.total}`,
                icon: '/favicon.ico',
                tag: `order-${order.latest_order_id}`
            })
            notif.onclick = () => {
                window.focus()
                viewOrder(order.latest_order_id)
            }
        } catch (e) {
            console.warn('Native notification error:', e)
        }
    }
}

// Check for new orders from backend
const checkForNewOrders = async () => {
    if (!authStore.isAuthenticated) return

    try {
        const response = await api.get('v1/admin/orders/latest-notification')
        const data = response.data

        if (data && data.has_order && data.latest_order_id) {
            const latestId = Number(data.latest_order_id)

            // Initial load: save latest order ID without triggering alarm
            if (lastSeenOrderId.value === 0) {
                lastSeenOrderId.value = latestId
                return
            }

            // New order placed!
            if (latestId > lastSeenOrderId.value) {
                lastSeenOrderId.value = latestId
                newOrderCount.value++
                notificationList.value.unshift(data)

                // 1. Play audible chime
                playOrderChime()

                // 2. Show floating toast on admin screen
                activeToast.value = data

                // 3. Fire desktop notification
                triggerBrowserNotification(data)

                // 4. Notify open order views to auto-refresh table
                window.dispatchEvent(new CustomEvent('new-order-received', { detail: data }))

                // Auto hide toast after 10 seconds
                setTimeout(() => {
                    if (activeToast.value && activeToast.value.latest_order_id === latestId) {
                        activeToast.value = null
                    }
                }, 10000)
            }
        }
    } catch (e) {
        // Silently fail on network hiccups
    }
}

const toggleNotificationDropdown = () => {
    showDropdown.value = !showDropdown.value
    if (showDropdown.value) {
        newOrderCount.value = 0
    }
}

const viewOrder = (orderId) => {
    activeToast.value = null
    showDropdown.value = false
    newOrderCount.value = 0
    router.push('/admin/orders')
}

const goToOrders = () => {
    activeToast.value = null
    showDropdown.value = false
    newOrderCount.value = 0
    router.push('/admin/orders')
}

const handleLogout = async () => {
    if (pollingTimer) clearInterval(pollingTimer)
    await authStore.logout()
    router.push('/admin/login')
}

onMounted(() => {
    if ('Notification' in window) {
        notificationPermission.value = Notification.permission
    }

    // Check immediately, then poll every 8 seconds
    checkForNewOrders()
    pollingTimer = setInterval(checkForNewOrders, 8000)
})

onUnmounted(() => {
    if (pollingTimer) clearInterval(pollingTimer)
})
</script>

<style scoped>
.animate-bounce {
    animation: bounce 1s infinite alternate;
}

@keyframes bounce {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-4px);
    }
}
</style>
