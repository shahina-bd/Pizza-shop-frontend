<template>
    <AdminMaster>
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i class="fas fa-box me-2 text-primary"></i>
                    Product Management
                </h2>

                <button class="btn btn-primary" @click="openModal()">
                    <i class="fas fa-plus me-1"></i>
                    Add New Product
                </button>
            </div>

            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Search</label>
                            <input type="text" class="form-control" placeholder="Search pizza / product..."
                                v-model="searchKeyword" @keyup.enter="searchProducts">
                        </div>

                        <div class="col-md-4">
                            <label class="form-label">Category</label>
                            <select class="form-select" v-model="selectedCategory">
                                <option value="">All Categories</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                    {{ cat.name }}
                                </option>
                            </select>
                        </div>

                        <div class="col-md-2">
                            <label class="form-label">&nbsp;</label>
                            <button class="btn btn-outline-primary w-100" @click="searchProducts">
                                <i class="fas fa-search me-1"></i>
                                Search
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-body p-0">
                    <div class="text-center p-5" v-if="isLoading">
                        <div class="spinner-border text-primary"></div>
                        <p class="mt-2">Loading...</p>
                    </div>

                    <div class="table-responsive" v-if="!isLoading">
                        <table class="table table-hover mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th style="width: 50px;">ID</th>
                                    <th style="width: 80px;">Image</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Extras</th>
                                    <th>Stock</th>
                                    <th>Status</th>
                                    <th style="width: 150px;">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="product in products" :key="product.id">
                                    <td>{{ product.id }}</td>

                                    <td>
                                        <img :src="getProductImage(product)" :alt="product.name" width="50" height="50"
                                            class="rounded border" style="object-fit: cover;" @error="handleImageError">
                                    </td>

                                    <td>{{ product.name }}</td>
                                    <td>{{ product.category?.name ?? 'N/A' }}</td>
                                    <td>{{ settingsStore.currencySymbol }} {{ product.price ?? product.selling_price ?? 0 }}</td>

                                    <td style="max-width: 240px;">
                                        <div v-if="Array.isArray(product.extras) && product.extras.length > 0" class="d-flex flex-wrap gap-1">
                                            <span
                                                v-for="extra in product.extras.slice(0, 4)"
                                                :key="extra.name"
                                                class="badge bg-warning text-dark"
                                            >
                                                {{ extra.name }} (+{{ settingsStore.currencySymbol }}{{ Number(extra.price).toFixed(2) }})
                                            </span>
                                            <span
                                                v-if="product.extras.length > 4"
                                                class="badge bg-light text-dark border"
                                            >
                                                +{{ product.extras.length - 4 }} more
                                            </span>
                                        </div>
                                        <span v-else class="text-muted small">None</span>
                                    </td>

                                    <td>
                                        <span class="badge"
                                            :class="Number(product.stock) > 0 ? 'bg-success' : 'bg-danger'">
                                            {{ product.stock ?? 0 }}
                                        </span>
                                    </td>

                                    <td>
                                        <span class="badge" :class="product.is_active ? 'bg-success' : 'bg-secondary'">
                                            {{ product.is_active ? 'Active' : 'Inactive' }}
                                        </span>
                                    </td>

                                    <td class="text-nowrap">
                                        <div class="admin-action-btns">
                                            <button class="btn btn-sm btn-info text-white admin-action-btn" @click="openModal(product)"
                                                title="Edit">
                                                <i class="fas fa-edit"></i><span>Edit</span>
                                            </button>

                                            <button class="btn btn-sm btn-danger admin-action-btn" @click="deleteProduct(product)"
                                                title="Delete">
                                                <i class="fas fa-trash"></i><span>Delete</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                                <tr v-if="products.length === 0">
                                    <td colspan="10" class="text-center text-muted py-4">
                                        <i class="fas fa-database fa-2x mb-2 d-block"></i>
                                        No products found
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center mt-4 px-3 pb-3">
                        <div class="text-muted">
                            Showing {{ products.length }} products
                        </div>
                    </div>

                    <div class="modal fade" id="productModal" tabindex="-1" data-bs-backdrop="static">
                        <div class="modal-dialog modal-lg">
                            <div class="modal-content">
                                <div class="modal-header">
                                    <h5 class="modal-title">
                                        <i class="fas fa-plus-circle me-2"></i>
                                        {{ isEditMode ? 'Edit Product' : 'Add New Product' }}
                                    </h5>

                                    <button type="button" class="btn-close" @click="closeModal"></button>
                                </div>

                                <div class="modal-body">
                                    <div v-if="errorMessage" class="alert alert-danger">
                                        {{ errorMessage }}
                                    </div>

                                    <form @submit.prevent="saveProduct">
                                        <div class="row">
                                            <div class="col-md-6 mb-3">
                                                <label class="form-label">
                                                    Pizza / Product Name <span class="text-danger">*</span>
                                                </label>
                                                <input type="text" class="form-control"
                                                    placeholder="e.g., Margherita Supreme" v-model="form.name">
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label">Slug</label>
                                                <input type="text" class="form-control"
                                                    placeholder="Auto generated from name" readonly>
                                                <small class="text-muted">Will be auto generated</small>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label">
                                                    Category <span class="text-danger">*</span>
                                                </label>
                                                <select class="form-select" v-model="form.category_id">
                                                    <option value="">Select Category</option>
                                                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                                        {{ cat.name }}
                                                    </option>
                                                </select>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label">Stock</label>
                                                <input type="number" class="form-control" min="0" v-model="form.stock">
                                            </div>

                                            <div class="col-md-4 mb-3">
                                                <label class="form-label">
                                                    Price ({{ settingsStore.currencySymbol }}) <span class="text-danger">*</span>
                                                </label>
                                                <input type="number" class="form-control" placeholder="0.00" min="0"
                                                    step="0.01" v-model="form.selling_price">
                                            </div>

                                            <div class="col-md-4 mb-3">
                                                <label class="form-label">Discount Price ({{ settingsStore.currencySymbol }})</label>
                                                <input type="number" class="form-control" placeholder="0.00" min="0"
                                                    step="0.01" v-model="form.discount_price">
                                            </div>

                                            <div class="col-md-4 mb-3">
                                                <label class="form-label">&nbsp;</label>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" id="is_featured"
                                                        v-model="form.is_featured">
                                                    <label class="form-check-label" for="is_featured">
                                                        Featured Product
                                                    </label>
                                                </div>
                                            </div>

                                            <div class="col-12 mb-3">
                                                <label class="form-label">Description</label>
                                                <textarea class="form-control" rows="3"
                                                    placeholder="Write product details..."
                                                    v-model="form.description"></textarea>
                                            </div>

                                            <div class="col-12 mb-3">
                                                <label class="form-label fw-semibold">Product Image</label>
                                                <div class="d-flex align-items-start gap-3">
                                                    <div
                                                        class="border rounded bg-light d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                                                        style="width: 92px; height: 92px;"
                                                    >
                                                        <img
                                                            v-if="imagePreviewUrl"
                                                            :src="imagePreviewUrl"
                                                            alt="Preview"
                                                            class="w-100 h-100"
                                                            style="object-fit: cover;"
                                                            @error="handleImageError"
                                                        />
                                                        <i v-else class="fas fa-image text-muted fa-2x"></i>
                                                    </div>

                                                    <div class="flex-grow-1">
                                                        <div class="input-group input-group-sm mb-2">
                                                            <input
                                                                ref="fileInputRef"
                                                                type="file"
                                                                class="form-control"
                                                                accept="image/jpeg,image/png,image/webp,image/gif"
                                                                @change="handleImageFileChange"
                                                            />
                                                            <button
                                                                v-if="selectedImageFile || form.image"
                                                                type="button"
                                                                class="btn btn-outline-secondary"
                                                                @click="clearSelectedImage"
                                                                title="Clear image"
                                                            >
                                                                <i class="fas fa-times"></i>
                                                            </button>
                                                        </div>
                                                        <input
                                                            type="text"
                                                            class="form-control form-control-sm"
                                                            placeholder="Or paste image URL (https://...)"
                                                            v-model.trim="form.image"
                                                            @input="onImageUrlInput"
                                                        />
                                                        <small class="text-muted d-block mt-1">
                                                            Upload JPG, PNG, WebP or GIF (max 5 MB), or paste an image link.
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="col-12 mb-3">
                                                <div class="d-flex justify-content-between align-items-center mb-2">
                                                    <label class="form-label mb-0 fw-semibold">
                                                        Extras (Optional Toppings)
                                                    </label>
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-outline-primary"
                                                        @click="addExtraRow"
                                                    >
                                                        <i class="fas fa-plus me-1"></i> Add Extra
                                                    </button>
                                                </div>

                                                <div
                                                    v-for="(extra, index) in form.extras"
                                                    :key="index"
                                                    class="row g-2 align-items-center mb-2"
                                                >
                                                    <div class="col-7">
                                                        <input
                                                            type="text"
                                                            class="form-control form-control-sm"
                                                            placeholder="Extra name (e.g. Bufala)"
                                                            v-model="extra.name"
                                                        >
                                                    </div>
                                                    <div class="col-4">
                                                        <div class="input-group input-group-sm">
                                                            <span class="input-group-text">+ {{ settingsStore.currencySymbol }}</span>
                                                            <input
                                                                type="number"
                                                                class="form-control"
                                                                placeholder="0.00"
                                                                min="0"
                                                                step="0.01"
                                                                v-model="extra.price"
                                                            >
                                                        </div>
                                                    </div>
                                                    <div class="col-1 text-end">
                                                        <button
                                                            type="button"
                                                            class="btn btn-sm btn-outline-danger"
                                                            @click="removeExtraRow(index)"
                                                            title="Remove Extra"
                                                        >
                                                            <i class="fas fa-times"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" id="is_active"
                                                        v-model="form.is_active">
                                                    <label class="form-check-label" for="is_active">
                                                        Active
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="modal-footer px-0 pb-0">
                                            <button type="button" class="btn btn-secondary" @click="closeModal">
                                                Cancel
                                            </button>

                                            <button type="submit" class="btn btn-primary" :disabled="isSaving">
                                                <i class="fas fa-save me-1"></i>

                                                <span v-if="isSaving">Saving...</span>
                                                <span v-else-if="isEditMode">Update Product</span>
                                                <span v-else>Save Product</span>
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </AdminMaster>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import api from '@/utils/axios'
import AdminMaster from '@/components/admin/AdminMaster.vue'

import { getProductImageUrl, handleImageError } from '@/utils/imageHelper'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const products = ref([])
const categories = ref([])

const isLoading = ref(false)
const isSaving = ref(false)

const searchKeyword = ref('')
const selectedCategory = ref('')

const isEditMode = ref(false)
const selectedProductId = ref(null)
const errorMessage = ref('')

const DEFAULT_EXTRAS = [
    { name: 'Bufala', price: 4.00 },
    { name: 'Burrata', price: 4.00 },
    { name: 'Lachs', price: 4.00 },
    { name: 'Parmaschinken', price: 4.00 },
    { name: 'Garnelen', price: 4.00 },
    { name: 'Funghi', price: 2.50 },
    { name: 'gekochterschinken', price: 2.50 },
    { name: 'Salame', price: 2.50 },
    { name: 'Spinat', price: 2.50 },
    { name: 'Gorgonzola', price: 2.50 },
]

const cloneDefaultExtras = () => DEFAULT_EXTRAS.map((e) => ({ ...e }))

const form = ref({
    name: '',
    category_id: '',
    description: '',
    selling_price: '',
    discount_price: '',
    stock: 0,
    image: '',
    extras: cloneDefaultExtras(),
    is_active: true,
    is_featured: false,
})

const addExtraRow = () => {
    form.value.extras.push({ name: '', price: 2.50 })
}

const removeExtraRow = (index) => {
    form.value.extras.splice(index, 1)
}

const getProductImage = (product) => {
    return getProductImageUrl(product)
}

const selectedImageFile = ref(null)
const imagePreviewUrl = ref('')
const fileInputRef = ref(null)

const handleImageFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
        errorMessage.value = 'Image file size must be 5 MB or less.'
        if (fileInputRef.value) fileInputRef.value.value = ''
        return
    }

    errorMessage.value = ''
    selectedImageFile.value = file
    imagePreviewUrl.value = URL.createObjectURL(file)
}

const onImageUrlInput = () => {
    if (form.value.image) {
        selectedImageFile.value = null
        if (fileInputRef.value) fileInputRef.value.value = ''
        imagePreviewUrl.value = form.value.image
    } else if (!selectedImageFile.value) {
        imagePreviewUrl.value = ''
    }
}

const clearSelectedImage = () => {
    selectedImageFile.value = null
    imagePreviewUrl.value = ''
    form.value.image = ''
    if (fileInputRef.value) fileInputRef.value.value = ''
}

const resetForm = () => {
    isEditMode.value = false
    selectedProductId.value = null
    errorMessage.value = ''
    selectedImageFile.value = null
    imagePreviewUrl.value = ''
    if (fileInputRef.value) fileInputRef.value.value = ''

    form.value = {
        name: '',
        category_id: '',
        description: '',
        selling_price: '',
        discount_price: '',
        stock: 0,
        image: '',
        extras: cloneDefaultExtras(),
        is_active: true,
        is_featured: false,
    }
}

const openModal = (product = null) => {
    resetForm()

    if (product) {
        isEditMode.value = true
        selectedProductId.value = product.id

        form.value = {
            name: product.name ?? '',
            category_id: product.category_id ?? '',
            description: product.description ?? '',
            selling_price: product.selling_price ?? product.price ?? '',
            discount_price: product.discount_price ?? '',
            stock: product.stock ?? 0,
            image: product.image ?? '',
            extras: Array.isArray(product.extras) && product.extras.length > 0
                ? product.extras.map((e) => ({ name: e.name, price: e.price }))
                : cloneDefaultExtras(),
            is_active: Boolean(product.is_active ?? product.status ?? true),
            is_featured: Boolean(product.is_featured),
        }

        imagePreviewUrl.value = product.image ? getProductImageUrl(product) : ''
    }

    const modalElement = document.getElementById('productModal')

    if (!modalElement) {
        return
    }

    const modal = Modal.getOrCreateInstance(modalElement)
    modal.show()
}

const closeModal = () => {
    const modalElement = document.getElementById('productModal')

    if (!modalElement) {
        return
    }

    const modal = Modal.getInstance(modalElement)

    if (modal) {
        modal.hide()
    }
}

const buildQueryUrl = () => {
    const params = new URLSearchParams()
    params.append('admin', '1')
    params.append('page', '1')

    if (searchKeyword.value) {
        params.append('search', searchKeyword.value)
    }

    if (selectedCategory.value) {
        params.append('category_id', selectedCategory.value)
    }

    return `v1/admin/pizzas?${params.toString()}`
}

const loadProducts = async () => {
    isLoading.value = true

    try {
        const response = await api.get('v1/admin/pizzas?admin=1')
        products.value = response.data.data ?? response.data
    } catch (error) {
        console.error('Product loading error:', error)
        products.value = []
    } finally {
        isLoading.value = false
    }
}

const searchProducts = async () => {
    isLoading.value = true

    try {
        const response = await api.get(buildQueryUrl())
        products.value = response.data.data ?? response.data
    } catch (error) {
        console.error('Search error:', error)
        products.value = []
    } finally {
        isLoading.value = false
    }
}

const saveProduct = async () => {
    errorMessage.value = ''

    if (!form.value.name) {
        errorMessage.value = 'Product name is required.'
        return
    }

    if (!form.value.category_id) {
        errorMessage.value = 'Category is required.'
        return
    }

    if (!form.value.selling_price) {
        errorMessage.value = 'Price is required.'
        return
    }

    isSaving.value = true

    const cleanedExtras = (form.value.extras || [])
        .filter((e) => e.name && String(e.name).trim() !== '')
        .map((e) => ({
            name: String(e.name).trim(),
            price: Number(e.price) || 0,
        }))

    const formData = new FormData()
    formData.append('name', form.value.name)
    formData.append('category_id', String(form.value.category_id))
    formData.append('description', form.value.description ?? '')
    formData.append('price', String(form.value.selling_price))
    formData.append('selling_price', String(form.value.selling_price))
    if (form.value.discount_price !== '' && form.value.discount_price !== null) {
        formData.append('discount_price', String(form.value.discount_price))
    }
    formData.append('stock', String(form.value.stock || 0))
    formData.append('extras', JSON.stringify(cleanedExtras))
    formData.append('status', form.value.is_active ? '1' : '0')
    formData.append('is_active', form.value.is_active ? '1' : '0')
    formData.append('is_featured', form.value.is_featured ? '1' : '0')

    if (selectedImageFile.value) {
        formData.append('image_file', selectedImageFile.value)
    } else {
        formData.append('image', form.value.image || '')
    }

    try {
        const requestConfig = {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }

        if (isEditMode.value && selectedProductId.value) {
            await api.post(`v1/admin/pizzas/${selectedProductId.value}`, formData, requestConfig)
            alert('Product updated successfully')
        } else {
            await api.post('v1/admin/pizzas', formData, requestConfig)
            alert('Product created successfully')
        }

        closeModal()
        resetForm()
        await loadProducts()
    } catch (error) {
        console.error('Save product error:', error)

        if (error.response?.data?.errors) {
            const firstError = Object.values(error.response.data.errors)[0]
            errorMessage.value = Array.isArray(firstError) ? firstError[0] : firstError
        } else if (error.response?.data?.message) {
            errorMessage.value = error.response.data.message
        } else {
            errorMessage.value = 'Something went wrong.'
        }
    } finally {
        isSaving.value = false
    }
}

const deleteProduct = async (product) => {
    const confirmed = confirm(`Are you sure you want to delete "${product.name}"?`)

    if (!confirmed) {
        return
    }

    try {
        await api.delete(`v1/admin/pizzas/${product.id}`)
        alert('Product deleted successfully')
        await loadProducts()
    } catch (error) {
        console.error('Delete product error:', error)

        if (error.response?.data?.message) {
            alert(error.response.data.message)
        } else {
            alert('Delete failed')
        }
    }
}

const loadCategories = async () => {
    try {
        const response = await api.get('v1/categories')
        categories.value = response.data.data ?? response.data
    } catch (error) {
        console.error('Categories loading error:', error)
        categories.value = []
    }
}

onMounted(() => {
    loadProducts()
    loadCategories()
})
</script>