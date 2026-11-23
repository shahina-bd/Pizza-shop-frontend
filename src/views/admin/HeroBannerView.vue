<template>
    <AdminMaster>
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i class="fas fa-photo-video me-2 text-primary"></i>
                    Hero Banner &amp; Video Management
                </h2>
                <a href="/" target="_blank" class="btn btn-outline-secondary">
                    <i class="fas fa-external-link-alt me-1"></i>
                    View Live Home Page
                </a>
            </div>

            <div v-if="successMessage" class="alert alert-success alert-dismissible fade show">
                <i class="fas fa-check-circle me-2"></i>
                {{ successMessage }}
                <button type="button" class="btn-close" @click="successMessage = ''"></button>
            </div>

            <div v-if="errorMessage" class="alert alert-danger alert-dismissible fade show">
                <i class="fas fa-exclamation-circle me-2"></i>
                {{ errorMessage }}
                <button type="button" class="btn-close" @click="errorMessage = ''"></button>
            </div>

            <!-- Live Preview Card -->
            <div class="card mb-4 border-0 shadow-sm overflow-hidden">
                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                    <span><i class="fas fa-eye me-2 text-warning"></i>Live Hero Section Preview</span>
                    <span class="badge bg-warning text-dark">Video Active</span>
                </div>
                <div class="p-4" :style="previewSectionStyle">
                    <div class="row align-items-center g-4">
                        <div class="col-lg-6 text-white">
                            <p style="font-family: 'Great Vibes', cursive; font-size: 2rem; color: #fac564; margin-bottom: 0.25rem;">
                                {{ form.subtitle || 'Delicious' }}
                            </p>
                            <h3 class="fw-bold text-uppercase mb-3" style="letter-spacing: 1.5px;">
                                {{ form.title || 'Italian Cuisine' }}
                            </h3>
                            <p class="text-white-50 mb-3" style="max-width: 420px; font-size: 0.9rem;">
                                {{ form.description }}
                            </p>
                            <div class="d-flex gap-2">
                                <span v-if="form.primary_button_text" class="btn btn-sm fw-semibold px-3 py-2" style="background: #fac564; color: #000; border-radius: 0;">
                                    {{ form.primary_button_text }}
                                </span>
                                <span v-if="form.secondary_button_text" class="btn btn-sm btn-outline-light px-3 py-2" style="border-radius: 0;">
                                    {{ form.secondary_button_text }}
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-6 text-center">
                            <div
                                class="mx-auto rounded-4 overflow-hidden shadow-lg"
                                style="max-width: 400px; border: 2px solid rgba(250, 197, 100, 0.4); background: #000;"
                            >
                                <video
                                    :key="previewVideoUrl"
                                    :src="previewVideoUrl"
                                    style="width: 100%; aspect-ratio: 16/10; object-fit: cover; display: block;"
                                    autoplay
                                    muted
                                    loop
                                    playsinline
                                    controls
                                ></video>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Edit Form -->
            <form @submit.prevent="saveHeroBanner">
                <div class="row g-4">
                    <!-- Left Column: Banner Text & Buttons -->
                    <div class="col-lg-6">
                        <div class="card shadow-sm h-100">
                            <div class="card-header bg-light fw-bold">
                                <i class="fas fa-edit me-2 text-primary"></i>
                                Hero Section Contents
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Subtitle (Gold Script Text)</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        v-model="form.subtitle"
                                        placeholder="e.g. Delicious"
                                    />
                                </div>

                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Main Heading Title</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        v-model="form.title"
                                        placeholder="e.g. Italian Cuisine"
                                        required
                                    />
                                </div>

                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Description</label>
                                    <textarea
                                        class="form-control"
                                        rows="3"
                                        v-model="form.description"
                                        placeholder="Enter hero description..."
                                    ></textarea>
                                </div>

                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label class="form-label fw-semibold">Primary Button Text</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            v-model="form.primary_button_text"
                                            placeholder="Order Now"
                                        />
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label fw-semibold">Primary Button Link</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            v-model="form.primary_button_link"
                                            placeholder="/cart"
                                        />
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label fw-semibold">Secondary Button Text</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            v-model="form.secondary_button_text"
                                            placeholder="View Menu"
                                        />
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label fw-semibold">Secondary Button Link</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            v-model="form.secondary_button_link"
                                            placeholder="/menu"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Video & Background Banner -->
                    <div class="col-lg-6">
                        <div class="card shadow-sm h-100">
                            <div class="card-header bg-light fw-bold">
                                <i class="fas fa-video me-2 text-primary"></i>
                                Hero Video &amp; Section Banner
                            </div>
                            <div class="card-body">
                                <!-- Video Upload & URL -->
                                <div class="p-3 bg-light rounded border mb-3">
                                    <label class="form-label fw-semibold text-primary mb-1">
                                        <i class="fas fa-video me-1"></i>
                                        Hero Video (Upload File or Paste URL)
                                    </label>
                                    <input
                                        type="file"
                                        class="form-control mb-2"
                                        accept="video/mp4,video/webm,video/ogg,video/quicktime"
                                        @change="onVideoFileChange"
                                    />
                                    <input
                                        type="text"
                                        class="form-control form-control-sm"
                                        v-model="form.video_url"
                                        placeholder="Or paste MP4 / YouTube video URL (https://...)"
                                    />
                                    <small class="text-muted d-block mt-1">
                                        Supports MP4, WebM, MOV files (up to 50MB) or direct video/YouTube links.
                                    </small>
                                </div>

                                <!-- Section Background Banner -->
                                <div class="p-3 bg-light rounded border">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label class="form-label fw-semibold mb-0">
                                            <i class="fas fa-panorama me-1 text-warning"></i>
                                            Section Background Banner (Optional)
                                        </label>
                                        <button
                                            v-if="form.banner_bg_url || bannerBgFile"
                                            type="button"
                                            class="btn btn-sm btn-outline-danger py-0"
                                            @click="resetBannerBg"
                                        >
                                            Use Default Wood Banner
                                        </button>
                                    </div>
                                    <input
                                        type="file"
                                        class="form-control mb-2"
                                        accept="image/*"
                                        @change="onBannerBgFileChange"
                                    />
                                    <input
                                        type="text"
                                        class="form-control form-control-sm"
                                        v-model="form.banner_bg_url"
                                        placeholder="Leave empty for default dark wood texture, or paste background image URL"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-12 d-flex justify-content-end gap-2">
                        <button
                            type="submit"
                            class="btn btn-primary px-4 py-2 fw-semibold"
                            :disabled="isSaving"
                        >
                            <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
                            <i v-else class="fas fa-save me-2"></i>
                            {{ isSaving ? 'Saving & Uploading...' : 'Save Hero Banner Changes' }}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </AdminMaster>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AdminMaster from '@/components/admin/AdminMaster.vue'
import api from '@/utils/axios'

const isSaving = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const videoFile = ref(null)
const imageFile = ref(null)
const bannerBgFile = ref(null)

const localVideoPreview = ref('')
const localImagePreview = ref('')
const localBannerBgPreview = ref('')

const form = ref({
    subtitle: 'Delicious',
    title: 'Italian Cuisine',
    description:
        'A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradise.',
    primary_button_text: 'Order Now',
    primary_button_link: '/cart',
    secondary_button_text: 'View Menu',
    secondary_button_link: '/menu',
    media_type: 'video',
    video_url: '',
    image_url: '',
    banner_bg_url: '',
})

const previewVideoUrl = computed(() => localVideoPreview.value || form.value.video_url)
const previewImageUrl = computed(
    () => localImagePreview.value || form.value.image_url
)

const previewSectionStyle = computed(() => {
    const bgUrl = localBannerBgPreview.value || form.value.banner_bg_url
    if (bgUrl) {
        return {
            backgroundImage: `linear-gradient(90deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.58) 50%, rgba(0, 0, 0, 0.48) 100%), url("${bgUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }
    }
    return {
        background:
            'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 50%, rgba(0,0,0,0.1) 100%), repeating-linear-gradient(90deg, #3b2314 0px, #2a180d 8px, #4a2e1a 16px, #3b2314 24px)',
    }
})

const onVideoFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
        videoFile.value = file
        localVideoPreview.value = URL.createObjectURL(file)
        form.value.media_type = 'video'
    }
}

const onImageFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
        imageFile.value = file
        localImagePreview.value = URL.createObjectURL(file)
    }
}

const onBannerBgFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
        bannerBgFile.value = file
        localBannerBgPreview.value = URL.createObjectURL(file)
    }
}

const resetBannerBg = () => {
    bannerBgFile.value = null
    localBannerBgPreview.value = ''
    form.value.banner_bg_url = ''
}

const loadHeroBanner = async () => {
    try {
        const response = await api.get('hero-banner')
        if (response.data?.data) {
            form.value = {
                ...form.value,
                ...response.data.data,
            }
            localStorage.setItem('pizza_hero_banner_cache', JSON.stringify(form.value))
        }
    } catch (error) {
        console.error('Failed to load hero banner:', error)
    }
}

const saveHeroBanner = async () => {
    isSaving.value = true
    successMessage.value = ''
    errorMessage.value = ''

    try {
        const formData = new FormData()
        Object.entries(form.value).forEach(([key, value]) => {
            formData.append(key, value ?? '')
        })

        if (videoFile.value) {
            formData.append('video_file', videoFile.value)
        }
        if (imageFile.value) {
            formData.append('image_file', imageFile.value)
        }
        if (bannerBgFile.value) {
            formData.append('banner_bg_file', bannerBgFile.value)
        }

        const response = await api.post('hero-banner', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })

        if (response.data?.data) {
            form.value = {
                ...form.value,
                ...response.data.data,
            }
            localStorage.setItem('pizza_hero_banner_cache', JSON.stringify(form.value))
            videoFile.value = null
            imageFile.value = null
            bannerBgFile.value = null
            localVideoPreview.value = ''
            localImagePreview.value = ''
            localBannerBgPreview.value = ''
        }

        successMessage.value = 'Hero banner, contents, and video updated successfully!'
    } catch (error) {
        console.error('Save hero banner error:', error)
        errorMessage.value =
            error.response?.data?.message || 'Failed to update hero banner. Please check your inputs.'
    } finally {
        isSaving.value = false
    }
}

onMounted(() => {
    loadHeroBanner()
})
</script>
