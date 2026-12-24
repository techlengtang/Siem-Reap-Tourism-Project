<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

import BaseButton from '@/components/common/BaseButton.vue'
import BaseDialog from '@/components/common/BaseDialog.vue'
import BaseImage from '@/components/common/BaseImage.vue'
import type { DestinationDetailImage } from '@/types/destination-details.types'

const props = defineProps<{
    destinationName: string
    images: DestinationDetailImage[]
}>()

const galleryOpen = ref(false)
const currentIndex = ref(0)
const currentImage = computed(() => props.images[currentIndex.value] ?? null)
const hasMultipleImages = computed(() => props.images.length > 1)
const isDevelopmentBuild = import.meta.env.DEV

function safeHttpsUrl(value: string): string | null {
    try {
        const url = new URL(value)
        return url.protocol === 'https:' ? url.href : null
    } catch {
        return null
    }
}

function openGallery(index: number) {
    if (!hasMultipleImages.value) return
    currentIndex.value = index
    galleryOpen.value = true
}

function showPrevious() {
    currentIndex.value = (currentIndex.value - 1 + props.images.length) % props.images.length
}

function showNext() {
    currentIndex.value = (currentIndex.value + 1) % props.images.length
}
</script>

<template>
    <div class="destination-gallery" :class="{ 'has-multiple': hasMultipleImages }">
        <figure v-if="images.length === 0" class="destination-gallery__item">
            <BaseImage
                :alt="`Photo unavailable for ${destinationName}`"
                :fallback-text="`Photo unavailable for ${destinationName}`"
                :aspect-ratio="4 / 3"
                fit="cover"
                loading="eager"
            />
        </figure>
        <figure v-for="(image, index) in images" :key="image.id" class="destination-gallery__item">
            <button
                v-if="hasMultipleImages"
                class="destination-gallery__trigger"
                type="button"
                :aria-label="`Open photo ${index + 1} of ${images.length} for ${destinationName}`"
                @click="openGallery(index)"
            >
                <BaseImage
                    :src="image.src"
                    :src-set="image.srcSet"
                    :sizes="image.sizes"
                    :alt="image.altText ?? ''"
                    :width="image.width"
                    :height="image.height"
                    :focal-point="image.focalPoint"
                    :aspect-ratio="image.width && image.height ? image.width / image.height : 4 / 3"
                    fit="cover"
                    loading="lazy"
                />
            </button>
            <BaseImage
                v-else
                :src="image.src"
                :src-set="image.srcSet"
                :sizes="image.sizes"
                :alt="image.altText ?? ''"
                :width="image.width"
                :height="image.height"
                :focal-point="image.focalPoint"
                :aspect-ratio="image.width && image.height ? image.width / image.height : 4 / 3"
                fit="cover"
                loading="eager"
            />
            <figcaption v-if="image.attribution" class="destination-gallery__caption">
                <span v-if="isDevelopmentBuild && image.attribution.temporary">
                    Temporary development photo.
                </span>
                Image by
                <a
                    v-if="safeHttpsUrl(image.attribution.sourcePageUrl)"
                    :href="image.attribution.sourcePageUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {{ image.attribution.creator }}
                </a>
                <span v-else>{{ image.attribution.creator }}</span>
                under
                <a
                    v-if="safeHttpsUrl(image.attribution.licenseUrl)"
                    :href="image.attribution.licenseUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {{ image.attribution.licenseName }}
                </a>
                <span v-else>{{ image.attribution.licenseName }}</span>.
            </figcaption>
        </figure>

        <BaseDialog
            :open="galleryOpen"
            :title="`${destinationName} photo gallery`"
            :description="currentImage?.caption ?? undefined"
            @update:open="galleryOpen = $event"
        >
            <figure v-if="currentImage" class="destination-gallery__dialog-figure">
                <BaseImage
                    :src="currentImage.src"
                    :src-set="currentImage.srcSet"
                    :sizes="currentImage.sizes"
                    :alt="currentImage.altText ?? ''"
                    :width="currentImage.width"
                    :height="currentImage.height"
                    :focal-point="currentImage.focalPoint"
                    :aspect-ratio="
                        currentImage.width && currentImage.height
                            ? currentImage.width / currentImage.height
                            : 4 / 3
                    "
                    fit="contain"
                    loading="eager"
                />
                <figcaption class="destination-gallery__position" aria-live="polite">
                    Photo {{ currentIndex + 1 }} of {{ images.length }}
                </figcaption>
            </figure>
            <div class="destination-gallery__dialog-controls">
                <BaseButton variant="outline" @click="showPrevious">
                    <template #leading><ChevronLeft :size="18" /></template>
                    Previous photo
                </BaseButton>
                <BaseButton variant="outline" @click="showNext">
                    Next photo
                    <template #trailing><ChevronRight :size="18" /></template>
                </BaseButton>
            </div>
        </BaseDialog>
    </div>
</template>

<style scoped>
.destination-gallery {
    display: grid;
    min-width: 0;
    gap: var(--space-3);
}

.destination-gallery.has-multiple {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
}

.destination-gallery__item {
    min-width: 0;
    margin: 0;
}

.destination-gallery.has-multiple .destination-gallery__item:first-child {
    grid-row: span 2;
}

.destination-gallery__trigger {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: zoom-in;
}

.destination-gallery__trigger:focus-visible {
    outline: 3px solid var(--semantic-focus-light);
    outline-offset: 4px;
}

.destination-gallery__caption,
.destination-gallery__position {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-caption-leading);
}

.destination-gallery__caption a {
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.destination-gallery__dialog-figure {
    margin: 0;
}

.destination-gallery__dialog-figure :deep(.base-image) {
    max-height: 55dvh;
}

.destination-gallery__dialog-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-2);
    margin-block-start: var(--space-4);
}

@media (max-width: 47.999rem) {
    .destination-gallery.has-multiple {
        gap: var(--space-2);
    }
}
</style>
