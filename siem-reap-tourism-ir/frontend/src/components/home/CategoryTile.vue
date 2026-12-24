<script setup lang="ts">
import { computed, ref, type CSSProperties } from 'vue'
import { ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import type { DestinationCategoryPresentation } from '@/constants/destinationCategories'
import type { CategoryArtwork } from '@/types/category.types'

const props = defineProps<{
    category: DestinationCategoryPresentation
    artwork?: CategoryArtwork
}>()

const imageFailed = ref(false)
const gridStyle = computed<CSSProperties>(() => ({ gridArea: props.category.gridArea }))
const surfaceClass = computed(() => `category-tile--${props.category.surface}`)

function handleImageError() {
    imageFailed.value = true
}
</script>

<template>
    <RouterLink
        class="category-tile"
        :class="[surfaceClass, { 'category-tile--fallback': !artwork || imageFailed }]"
        :style="gridStyle"
        :to="{ name: 'explore', query: { category: category.canonicalValue } }"
        :aria-label="`${category.label}. ${category.description} Explore category.`"
    >
        <BaseImage
            class="category-tile__image"
            :src="artwork?.imageUrl"
            :alt="''"
            :focal-point="artwork?.focalPosition"
            fit="cover"
            fallback-text="Category illustration unavailable"
            :aspect-ratio="1.5"
            @error="handleImageError"
        />
        <span class="category-tile__arrow" aria-hidden="true">
            <ArrowUpRight :size="20" />
        </span>
        <span class="category-tile__content">
            <span class="category-tile__title">{{ category.label }}</span>
            <span class="category-tile__description">
                {{ category.description }}
            </span>
            <span class="category-tile__action">
                Explore category <ArrowUpRight :size="16" aria-hidden="true" />
            </span>
        </span>
    </RouterLink>
</template>

<style scoped>
.category-tile {
    position: relative;
    display: flex;
    min-width: 0;
    min-height: 12rem;
    align-items: flex-end;
    overflow: hidden;
    color: var(--palette-white);
    background: var(--semantic-surface-secondary);
    isolation: isolate;
    text-decoration: none;
}

.category-tile--sandstone {
    background-color: var(--palette-sandstone);
}

.category-tile--sage {
    background-color: var(--palette-sage);
}

.category-tile--ivory {
    background-color: var(--palette-ivory);
}

.category-tile--sky {
    background-color: var(--palette-sky);
}

.category-tile--sunshine {
    background-color: var(--palette-sunshine);
}

.category-tile--lotus {
    background-color: var(--palette-lotus);
}

.category-tile--sandstone .category-tile__image,
.category-tile--fallback.category-tile--sandstone .category-tile__image {
    background-color: var(--palette-sandstone);
}

.category-tile--sage .category-tile__image,
.category-tile--fallback.category-tile--sage .category-tile__image {
    background-color: var(--palette-sage);
}

.category-tile--ivory .category-tile__image,
.category-tile--fallback.category-tile--ivory .category-tile__image {
    background-color: var(--palette-ivory);
}

.category-tile--sky .category-tile__image,
.category-tile--fallback.category-tile--sky .category-tile__image {
    background-color: var(--palette-sky);
}

.category-tile--sunshine .category-tile__image,
.category-tile--fallback.category-tile--sunshine .category-tile__image {
    background-color: var(--palette-sunshine);
}

.category-tile--lotus .category-tile__image,
.category-tile--fallback.category-tile--lotus .category-tile__image {
    background-color: var(--palette-lotus);
}

.category-tile__image {
    position: absolute;
    z-index: 0;
    inset: 0;
    height: 100%;
}

.category-tile__image :deep(.base-image__media) {
    filter: none;
    transition:
        filter var(--duration-medium) var(--motion-ease-standard),
        transform var(--duration-medium) var(--motion-ease-standard);
}

.category-tile__arrow {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    color: var(--palette-white);
}

.category-tile__content {
    position: relative;
    z-index: 1;
    display: grid;
    width: 100%;
    gap: var(--space-2);
    padding: var(--space-4);
    background: rgb(25 60 45 / 78%);
    transition:
        background-color var(--duration-medium) var(--motion-ease-standard),
        color var(--duration-medium) var(--motion-ease-standard);
}

.category-tile__title {
    font-size: var(--type-h4-size);
    font-weight: var(--type-subheading-weight);
    line-height: var(--type-card-title-leading);
}

.category-tile__description,
.category-tile__action {
    display: none;
}

.category-tile__action {
    align-items: center;
    gap: var(--space-1);
    color: var(--semantic-link);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
}

.category-tile--fallback .category-tile__image :deep(.base-image__fallback) {
    background-color: inherit;
}

.category-tile--fallback {
    min-height: 15rem;
    align-items: stretch;
    color: var(--semantic-text-heading);
}

.category-tile--fallback .category-tile__content {
    align-content: center;
    padding: var(--space-6);
    background: transparent;
}

.category-tile--fallback .category-tile__description,
.category-tile--fallback .category-tile__action {
    display: flex;
}

.category-tile__arrow {
    z-index: 2;
}

.category-tile:focus-visible {
    z-index: 1;
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (hover: hover) {
    .category-tile:hover .category-tile__image :deep(.base-image__media),
    .category-tile:focus-visible .category-tile__image :deep(.base-image__media) {
        filter: blur(6px);
        transform: scale(var(--motion-card-image-scale));
    }

    .category-tile:hover .category-tile__content,
    .category-tile:focus-visible .category-tile__content {
        background: rgb(246 245 238 / 94%);
        color: var(--semantic-text-heading);
    }

    .category-tile:hover .category-tile__description,
    .category-tile:focus-visible .category-tile__description,
    .category-tile:hover .category-tile__action,
    .category-tile:focus-visible .category-tile__action {
        display: flex;
    }

    .category-tile__description {
        font-size: var(--type-card-description-size);
        line-height: var(--type-card-description-leading);
    }
}

@media (hover: none) {
    .category-tile__content {
        background: rgb(25 60 45 / 84%);
    }

    .category-tile__description,
    .category-tile__action {
        display: flex;
    }

    .category-tile__description {
        font-size: var(--type-card-description-size);
        line-height: var(--type-card-description-leading);
    }
}

@media (min-width: 48rem) {
    .category-tile {
        min-height: 14rem;
    }

    .category-tile__content {
        padding: var(--space-5);
    }

    .category-tile--fallback {
        min-height: 17rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .category-tile__image :deep(.base-image__media) {
        transition: none;
    }
}
</style>
