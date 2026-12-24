<script setup lang="ts">
import { computed, ref, watch, type CSSProperties } from 'vue'
import { ImageOff } from '@lucide/vue'

import type { ImageFocalPoint } from '@/types/image.types'

const props = withDefaults(
    defineProps<{
        src?: string | null
        srcSet?: string
        sizes?: string
        alt?: string
        width?: number
        height?: number
        aspectRatio?: number
        focalPoint?: ImageFocalPoint | null
        fit?: 'cover' | 'contain'
        loading?: 'eager' | 'lazy'
        fetchPriority?: 'high' | 'low' | 'auto'
        fallbackText?: string
    }>(),
    {
        src: undefined,
        srcSet: undefined,
        sizes: undefined,
        alt: '',
        width: undefined,
        height: undefined,
        aspectRatio: undefined,
        focalPoint: undefined,
        fit: 'contain',
        loading: 'lazy',
        fetchPriority: undefined,
        fallbackText: 'Photo unavailable',
    },
)

const emit = defineEmits<{
    load: [event: Event]
    error: [event: Event]
}>()

const hasFailed = ref(false)
const hasSource = computed(() => Boolean(props.src?.trim() || props.srcSet?.trim()))
const aspectRatio = computed(() => {
    if (props.aspectRatio && Number.isFinite(props.aspectRatio) && props.aspectRatio > 0) {
        return props.aspectRatio
    }

    if (props.width && props.height && props.width > 0 && props.height > 0) {
        return props.width / props.height
    }

    return 4 / 3
})

const objectPosition = computed(() => {
    const focalPoint = props.focalPoint

    if (
        !focalPoint ||
        !Number.isFinite(focalPoint.x) ||
        !Number.isFinite(focalPoint.y) ||
        focalPoint.x < 0 ||
        focalPoint.x > 1 ||
        focalPoint.y < 0 ||
        focalPoint.y > 1
    ) {
        return '50% 50%'
    }

    return `${focalPoint.x * 100}% ${focalPoint.y * 100}%`
})

const imageStyle = computed<CSSProperties>(() => ({
    objectFit: props.fit,
    objectPosition: objectPosition.value,
}))

watch(
    () => [props.src, props.srcSet],
    () => {
        hasFailed.value = false
    },
)

function handleError(event: Event) {
    hasFailed.value = true
    emit('error', event)
}
</script>

<template>
    <div class="base-image" :style="{ aspectRatio: String(aspectRatio) }">
        <img
            v-if="hasSource && !hasFailed"
            class="base-image__media"
            :src="src || undefined"
            :srcset="srcSet"
            :sizes="sizes"
            :alt="alt"
            :width="width"
            :height="height"
            :loading="loading"
            :fetchpriority="fetchPriority"
            decoding="async"
            :style="imageStyle"
            @load="emit('load', $event)"
            @error="handleError"
        />
        <div
            v-else
            class="base-image__fallback"
            :class="{ 'is-decorative': alt.length === 0 }"
            :role="alt.length > 0 ? 'img' : undefined"
            :aria-label="alt.length > 0 ? fallbackText : undefined"
            :aria-hidden="alt.length === 0 ? 'true' : undefined"
        >
            <ImageOff :size="24" aria-hidden="true" />
            <span>{{ fallbackText }}</span>
        </div>
    </div>
</template>

<style scoped>
.base-image {
    position: relative;
    display: block;
    width: 100%;
    overflow: hidden;
    background: var(--semantic-action-secondary);
}

.base-image__media,
.base-image__fallback {
    display: block;
    width: 100%;
    height: 100%;
}

.base-image__media {
    object-fit: contain;
}

.base-image__fallback {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: var(--space-2);
    padding: var(--space-4);
    color: var(--semantic-text-heading);
    font-size: var(--type-card-description-size);
    text-align: center;
}

.base-image__fallback.is-decorative {
    color: var(--semantic-text-heading);
}
</style>
