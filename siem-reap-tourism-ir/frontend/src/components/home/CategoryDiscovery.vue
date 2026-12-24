<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import PageContainer from '@/components/common/PageContainer.vue'
import CategoryTile from '@/components/home/CategoryTile.vue'
import {
    ILLUSTRATED_DESTINATION_CATEGORIES,
    OTHER_DESTINATION_CATEGORY,
} from '@/constants/destinationCategories'
import { getDevelopmentCategoryArtwork } from '@/services/categoryArtworkService'

import type { CategoryArtworkMap } from '@/types/category.types'

const artwork = ref<CategoryArtworkMap>({})

onMounted(async () => {
    try {
        artwork.value = await getDevelopmentCategoryArtwork()
    } catch {
        artwork.value = {}
    }
})
</script>

<template>
    <section class="category-discovery" aria-labelledby="category-discovery-title">
        <PageContainer>
            <header class="category-discovery__header">
                <p class="category-discovery__eyebrow">Adventure your way</p>
                <h2 id="category-discovery-title" class="category-discovery__title">
                    Discover your kind of adventure.
                </h2>
                <p class="category-discovery__description">
                    Find the places that match your interests.
                </p>
            </header>

            <nav class="category-discovery__grid" aria-label="Explore destination categories">
                <CategoryTile
                    v-for="category in ILLUSTRATED_DESTINATION_CATEGORIES"
                    :key="category.canonicalValue"
                    :category="category"
                    :artwork="artwork[category.canonicalValue]"
                />
            </nav>

            <RouterLink
                class="category-discovery__other"
                :to="{
                    name: 'explore',
                    query: { category: OTHER_DESTINATION_CATEGORY.canonicalValue },
                }"
            >
                <span>Explore other attractions</span>
                <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
        </PageContainer>
    </section>
</template>

<style scoped>
.category-discovery {
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-story);
}

.category-discovery__header {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-8);
    text-align: center;
}

.category-discovery__eyebrow,
.category-discovery__title,
.category-discovery__description {
    margin: 0;
}

.category-discovery__eyebrow {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.category-discovery__title {
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.category-discovery__description {
    max-width: var(--layout-max-reading);
    color: var(--semantic-text-secondary);
}

.category-discovery__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
        'temples temples'
        'nature landmarks'
        'museums villages'
        'markets markets'
        'religious arts';
    grid-auto-rows: minmax(12rem, auto);
    gap: var(--space-3);
}

.category-discovery__other {
    display: flex;
    width: fit-content;
    min-height: var(--button-height);
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin: var(--space-6) auto 0;
    color: var(--semantic-link);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    text-underline-offset: 0.2em;
}

.category-discovery__other:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (min-width: 48rem) {
    .category-discovery__header {
        margin-bottom: var(--space-12);
    }

    .category-discovery__grid {
        grid-template-areas:
            'temples temples'
            'nature landmarks'
            'museums villages'
            'markets markets'
            'religious arts';
        grid-auto-rows: minmax(14rem, auto);
        gap: var(--space-6);
    }
}

@media (min-width: 64rem) {
    .category-discovery__grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-template-areas:
            'temples temples nature landmarks'
            'museums villages villages landmarks'
            'markets markets religious arts';
        grid-auto-rows: minmax(13rem, auto);
        gap: var(--space-4);
    }
}

@media (max-width: 24rem) {
    .category-discovery__grid {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas:
            'temples'
            'nature'
            'landmarks'
            'museums'
            'villages'
            'markets'
            'religious'
            'arts';
    }
}
</style>
