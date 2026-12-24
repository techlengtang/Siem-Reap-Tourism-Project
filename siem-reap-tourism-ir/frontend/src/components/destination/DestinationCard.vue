<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import type { DestinationCardModel } from '@/types/destination.types'

defineProps<{
    destination: DestinationCardModel
}>()
</script>

<template>
    <article class="destination-card">
        <div class="destination-card__image">
            <BaseImage
                :src="destination.coverImage?.src"
                :src-set="destination.coverImage?.srcSet"
                :sizes="destination.coverImage?.sizes"
                :alt="destination.coverImage?.altText ?? ''"
                :width="destination.coverImage?.width"
                :height="destination.coverImage?.height"
                :focal-point="destination.coverImage?.focalPoint"
                :aspect-ratio="4 / 3"
                fit="cover"
                loading="lazy"
            />
        </div>
        <div class="destination-card__content">
            <p v-if="destination.categoryLabel" class="destination-card__category">
                {{ destination.categoryLabel }}
            </p>
            <RouterLink
                v-if="destination.slug.trim() && destination.detailsAvailable !== false"
                class="destination-card__title-link"
                :to="{ name: 'destination-details', params: { slug: destination.slug } }"
            >
                <h3 class="destination-card__title">{{ destination.nameEn }}</h3>
                <span class="destination-card__arrow" aria-hidden="true">
                    <ArrowUpRight :size="16" />
                </span>
            </RouterLink>
            <h3 v-else class="destination-card__title">{{ destination.nameEn }}</h3>
            <p class="destination-card__name-km" lang="km">
                {{ destination.nameKm ?? '\u00a0' }}
            </p>
            <p v-if="destination.summary" class="destination-card__summary">
                {{ destination.summary }}
            </p>
            <p v-if="destination.locationLabel" class="destination-card__location">
                {{ destination.locationLabel }}
            </p>
        </div>
    </article>
</template>

<style scoped>
.destination-card {
    display: grid;
    min-width: 0;
    gap: var(--card-content-gap);
}

.destination-card__image {
    overflow: hidden;
}

.destination-card__image :deep(.base-image__media) {
    transition: transform var(--duration-slow) var(--motion-ease-standard);
}

.destination-card:hover .destination-card__image :deep(.base-image__media),
.destination-card:focus-within .destination-card__image :deep(.base-image__media) {
    transform: scale(var(--motion-card-image-scale));
}

.destination-card__content {
    display: grid;
    min-width: 0;
    gap: var(--space-2);
}

.destination-card__category,
.destination-card__name-km,
.destination-card__summary,
.destination-card__location {
    margin: 0;
}

.destination-card__category,
.destination-card__location {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
    line-height: var(--type-caption-leading);
}

.destination-card__title-link {
    display: flex;
    width: 100%;
    max-width: 100%;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-heading);
    text-decoration: none;
}

.destination-card__title-link:hover .destination-card__title {
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.destination-card__title {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-card-title-size);
    font-weight: var(--type-heading-weight);
    line-height: var(--type-card-title-leading);
    overflow-wrap: normal;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.destination-card__arrow {
    display: inline-flex;
    flex: 0 0 auto;
    margin-top: 0;
    transition: transform var(--duration-normal) var(--motion-ease-standard);
}

.destination-card__title-link:hover .destination-card__arrow,
.destination-card__title-link:focus-visible .destination-card__arrow {
    transform: translate(3px, -3px);
}

.destination-card__name-km {
    min-width: 0;
    min-height: 1.6em;
    overflow: hidden;
    color: var(--semantic-text-primary);
    font-family: var(--font-family-khmer);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.destination-card__summary {
    display: -webkit-box;
    overflow: hidden;
    color: var(--semantic-text-secondary);
    font-size: var(--type-card-description-size);
    font-weight: var(--type-body-weight);
    line-height: var(--type-card-description-leading);
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    min-height: 3.2em;
}

@media (prefers-reduced-motion: reduce) {
    .destination-card__image :deep(.base-image__media),
    .destination-card__arrow {
        transition-duration: 0ms;
    }

    .destination-card:hover .destination-card__image :deep(.base-image__media),
    .destination-card:focus-within .destination-card__image :deep(.base-image__media) {
        transform: none;
    }
}
</style>
