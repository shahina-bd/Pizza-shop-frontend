<template>
    <AdminMaster>
        <div class="container-fluid p-0">
            <!-- Header -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 class="mb-1">
                        <i class="fas fa-tags me-2 text-warning"></i>
                        Category Management
                    </h2>
                    <p class="text-muted small mb-0">Organize and manage pizza categories</p>
                </div>

                <button class="btn btn-warning text-dark fw-semibold" @click="openModal()">
                    <i class="fas fa-plus me-1"></i>
                    Add New Category
                </button>
            </div>

            <!-- Stats & Filter Row -->
            <div class="row g-3 mb-4">
                <div class="col-md-4">
                    <div class="card shadow-sm border-0 bg-warning bg-opacity-10 h-100">
                        <div class="card-body d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted mb-1">Total Categories</h6>
                                <h3 class="mb-0 fw-bold text-dark">{{ categories.length }}</h3>
                            </div>
                            <div class="bg-warning text-dark rounded-circle p-3">
                                <i class="fas fa-tags fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-md-8">
                    <div class="card shadow-sm border-0 h-100">
                        <div class="card-body d-flex align-items-center">
                            <div class="input-group">
                                <span class="input-group-text bg-light border-end-0">
                                    <i class="fas fa-search text-muted"></i>
                                </span>
                                <input
                                    type="text"
                                    class="form-control border-start-0"
                                    placeholder="Search category by name..."
                                    v-model="searchKeyword"
                                    @input="filterCategories"
                                />
                                <button 
                                    v-if="searchKeyword" 
                                    class="btn btn-outline-secondary" 
                                    type="button" 
                                    @click="clearSearch"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Categories Table Card -->
            <div class="card shadow-sm border-0">
                <div class="card-body p-0">
                    <div v-if="isLoading" class="text-center p-5">
                        <div class="spinner-border text-warning" role="status"></div>
                        <p class="mt-2 text-muted">Loading categories...</p>
                    </div>

                    <div v-else-if="filteredCategories.length === 0" class="text-center p-5">
                        <i class="fas fa-folder-open fa-3x text-muted mb-3"></i>
                        <h5 class="text-dark">No Categories Found</h5>
                        <p class="text-muted small">Click "Add New Category" to create your first pizza category.</p>
                        <button class="btn btn-outline-warning text-dark btn-sm" @click="openModal()">
                            <i class="fas fa-plus me-1"></i> Add Category
                        </button>
                    </div>

                    <div v-else class="table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th style="width: 70px;">ID</th>
                                    <th style="width: 90px;">Image</th>
                                    <th>Category Name</th>
                                    <th class="text-center" style="width: 150px;">Associated Pizzas</th>
                                    <th class="text-center" style="width: 160px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="cat in filteredCategories" :key="cat.id">
                                    <td class="fw-bold text-muted">#{{ cat.id }}</td>
                                    <td>
                                        <div 
                                            class="rounded border d-flex align-items-center justify-content-center bg-light overflow-hidden" 
                                            style="width: 55px; height: 55px;"
                                        >
                                            <img
                                                v-if="cat.image"
                                                :src="cat.image"
                                                :alt="cat.name"
                                                class="w-100 h-100"
                                                style="object-fit: cover;"
                                                @error="handleImageError($event)"
                                            />
                                            <i v-else class="fas fa-pizza-slice text-muted fa-lg"></i>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="fw-bold text-dark fs-6">{{ cat.name }}</div>
                                        <small class="text-muted">Slug: {{ slugify(cat.name) }}</small>
                                    </td>
                                    <td class="text-center">
                                        <span class="badge bg-light text-dark border px-3 py-2">
                                            <i class="fas fa-pizza-slice text-warning me-1"></i>
                                            {{ cat.pizzas_count ?? 0 }} Pizzas
                                        </span>
                                    </td>
                                    <td class="text-center">
                                        <div class="btn-group btn-group-sm">
                                            <button
                                                class="btn btn-outline-primary"
                                                title="Edit Category"
                                                @click="openModal(cat)"
                                            >
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button
                                                class="btn btn-outline-danger"
                                                title="Delete Category"
                                                @click="deleteCategory(cat)"
                                            >
                                                <i class="fas fa-trash-alt"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Add / Edit Category Modal -->
            <div
                class="modal fade"
                id="categoryModal"
                tabindex="-1"
                aria-labelledby="categoryModalLabel"
                aria-hidden="true"
            >
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content shadow border-0">
                        <div class="modal-header bg-dark text-white">
                            <h5 class="modal-title" id="categoryModalLabel">
                                <i class="fas fa-tags me-2 text-warning"></i>
                                {{ isEditMode ? 'Edit Category' : 'Add New Category' }}
                            </h5>
                            <button
                                type="button"
                                class="btn-close btn-close-white"
                                @click="closeModal"
                            ></button>
                        </div>

                        <form @submit.prevent="saveCategory">
                            <div class="modal-body p-4">
                                <div v-if="errorMessage" class="alert alert-danger py-2 mb-3 small">
                                    <i class="fas fa-exclamation-circle me-1"></i>
                                    {{ errorMessage }}
                                </div>

                                <!-- Category Name -->
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">
                                        Category Name <span class="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        placeholder="e.g. Vegetarian, Meat Lovers, Italian Classic"
                                        v-model="form.name"
                                        required
                                    />
                                </div>

                                <!-- Image Type Selection -->
                                <div class="mb-3">
                                    <label class="form-label fw-semibold d-flex justify-content-between">
                                        <span>Category Image (Optional)</span>
                                        <span class="text-muted small">Upload or URL</span>
                                    </label>

                                    <!-- Upload Image File -->
                                    <div class="mb-2">
                                        <input
                                            type="file"
                                            class="form-control"
                                            accept="image/*"
                                            @change="onFileChange"
                                        />
                                        <small class="text-muted">Choose an image from your device</small>
                                    </div>

                                    <!-- OR Image URL -->
                                    <div class="input-group">
                                        <span class="input-group-text bg-light"><i class="fas fa-link"></i></span>
                                        <input
                                            type="url"
                                            class="form-control"
                                            placeholder="Or paste image URL (https://...)"
                                            v-model="form.image"
                                        />
                                    </div>
                                </div>

                                <!-- Live Image Preview -->
                                <div v-if="previewImage" class="mt-3 text-center">
                                    <div class="small text-muted mb-1">Preview:</div>
                                    <img
                                        :src="previewImage"
                                        alt="Preview"
                                        class="rounded border shadow-sm"
                                        style="max-width: 160px; max-height: 120px; object-fit: cover;"
                                    />
                                    <div class="mt-1">
                                        <button
                                            type="button"
                                            class="btn btn-link btn-sm text-danger text-decoration-none py-0"
                                            @click="removeImage"
                                        >
                                            <i class="fas fa-times me-1"></i> Remove Image
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div class="modal-footer bg-light">
                                <button
                                    type="button"
                                    class="btn btn-outline-secondary"
                                    @click="closeModal"
                                    :disabled="isSaving"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    class="btn btn-warning text-dark fw-semibold"
                                    :disabled="isSaving"
                                >
                                    <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
                                    <i v-else class="fas fa-save me-1"></i>
                                    {{ isEditMode ? 'Update Category' : 'Create Category' }}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </AdminMaster>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import AdminMaster from '@/components/admin/AdminMaster.vue'
import api from '@/utils/axios'

const categories = ref([])
const searchKeyword = ref('')
const isLoading = ref(false)
const isSaving = ref(false)
const errorMessage = ref('')

const isEditMode = ref(false)
const selectedCategoryId = ref(null)

const form = ref({
    name: '',
    image: '',
})

const selectedFile = ref(null)
const localFilePreview = ref('')

let modalInstance = null

const previewImage = computed(() => {
    return localFilePreview.value || form.value.image || ''
})

const slugify = (text) => {
    if (!text) return ''
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
}

const filteredCategories = computed(() => {
    if (!searchKeyword.value.trim()) {
        return categories.value
    }
    const keyword = searchKeyword.value.toLowerCase().trim()
    return categories.value.filter((cat) =>
        cat.name?.toLowerCase().includes(keyword)
    )
})

const filterCategories = () => {
    // Handled by computed
}

const clearSearch = () => {
    searchKeyword.value = ''
}

const handleImageError = (event) => {
    event.target.style.display = 'none'
    if (event.target.parentElement) {
        event.target.parentElement.innerHTML = '<i class="fas fa-pizza-slice text-muted fa-lg"></i>'
    }
}

const onFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
        selectedFile.value = file
        localFilePreview.value = URL.createObjectURL(file)
    }
}

const removeImage = () => {
    selectedFile.value = null
    localFilePreview.value = ''
    form.value.image = ''
}

const resetForm = () => {
    isEditMode.value = false
    selectedCategoryId.value = null
    errorMessage.value = ''
    form.value = {
        name: '',
        image: '',
    }
    selectedFile.value = null
    localFilePreview.value = ''
}

const openModal = (category = null) => {
    resetForm()

    if (category) {
        isEditMode.value = true
        selectedCategoryId.value = category.id
        form.value = {
            name: category.name || '',
            image: category.image || '',
        }
    }

    const modalEl = document.getElementById('categoryModal')
    if (modalEl) {
        modalInstance = Modal.getOrCreateInstance(modalEl)
        modalInstance.show()
    }
}

const closeModal = () => {
    if (modalInstance) {
        modalInstance.hide()
    } else {
        const modalEl = document.getElementById('categoryModal')
        if (modalEl) {
            const instance = Modal.getInstance(modalEl)
            if (instance) instance.hide()
        }
    }
}

const loadCategories = async () => {
    isLoading.value = true
    try {
        // Try admin route first, then fallback to public categories route
        const response = await api.get('v1/admin/categories').catch(() => api.get('v1/categories'))
        const data = response.data
        categories.value = Array.isArray(data) ? data : (data.data ?? [])
    } catch (error) {
        console.error('Failed to load categories:', error)
        categories.value = []
    } finally {
        isLoading.value = false
    }
}

const saveCategory = async () => {
    errorMessage.value = ''

    if (!form.value.name.trim()) {
        errorMessage.value = 'Category name is required.'
        return
    }

    isSaving.value = true

    try {
        const formData = new FormData()
        formData.append('name', form.value.name.trim())

        if (form.value.image) {
            formData.append('image', form.value.image.trim())
        }

        if (selectedFile.value) {
            formData.append('image_file', selectedFile.value)
        }

        if (isEditMode.value && selectedCategoryId.value) {
            // For editing: POST with FormData works seamlessly with PHP/Laravel
            formData.append('_method', 'PUT')
            await api.post(`v1/admin/categories/${selectedCategoryId.value}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            }).catch(() => {
                return api.put(`v1/admin/categories/${selectedCategoryId.value}`, {
                    name: form.value.name.trim(),
                    image: form.value.image,
                })
            })
        } else {
            // For creating new category
            await api.post('v1/admin/categories', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            }).catch(() => {
                return api.post('v1/categories', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                })
            })
        }

        closeModal()
        resetForm()
        await loadCategories()
    } catch (error) {
        console.error('Save category error:', error)
        if (error.response?.data?.errors) {
            const firstError = Object.values(error.response.data.errors)[0]
            errorMessage.value = Array.isArray(firstError) ? firstError[0] : firstError
        } else if (error.response?.data?.message) {
            errorMessage.value = error.response.data.message
        } else {
            errorMessage.value = 'Failed to save category. Please try again.'
        }
    } finally {
        isSaving.value = false
    }
}

const deleteCategory = async (category) => {
    const count = category.pizzas_count ?? 0
    let warning = `Are you sure you want to delete "${category.name}"?`
    if (count > 0) {
        warning += `\n\nWarning: This category currently has ${count} associated pizza(s).`
    }

    if (!confirm(warning)) return

    try {
        await api.delete(`v1/admin/categories/${category.id}`).catch(() => api.delete(`v1/categories/${category.id}`))
        await loadCategories()
    } catch (error) {
        console.error('Delete category error:', error)
        alert(error.response?.data?.message || 'Failed to delete category.')
    }
}

onMounted(() => {
    loadCategories()
})
</script>

<style scoped>
.table th {
    font-weight: 600;
}
</style>
