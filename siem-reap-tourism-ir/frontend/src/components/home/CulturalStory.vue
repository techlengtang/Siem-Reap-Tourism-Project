<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import { getDevelopmentCulturalStoryArtwork } from '@/services/culturalStoryArtworkService'
import type { CulturalStoryArtwork } from '@/types/culturalStory.types'

const artwork = ref<CulturalStoryArtwork | null>(null)

onMounted(async () => {
    try {
        artwork.value = await getDevelopmentCulturalStoryArtwork()
    } catch {
        artwork.value = null
    }
})
</script>

<template>
    <section class="cultural-story" aria-labelledby="cultural-story-title">
        <PageContainer>
            <div class="cultural-story__layout">
                <BaseImage
                    class="cultural-story__image"
                    :src="artwork?.imageUrl"
                    :alt="artwork?.imageDescription ?? ''"
                    :focal-point="artwork?.focalPosition"
                    :aspect-ratio="4 / 3"
                    fit="cover"
                    fallback-text="Countryside photography will be added when approved for production."
                />

                <div class="cultural-story__content">
                    <p class="cultural-story__eyebrow">Beyond the familiar</p>
                    <h2 id="cultural-story-title" class="cultural-story__title">
                        There's more beyond Angkor.
                    </h2>
                    <p class="cultural-story__description">
                        Beyond the ancient temples, Siem Reap is a place of living traditions,
                        peaceful landscapes, creative communities and everyday stories.
                    </p>
                    <p class="cultural-story__description">
                        Take a different path and discover another side of Cambodia.
                    </p>
                    <RouterLink class="cultural-story__link" :to="{ name: 'explore' }">
                        <span>Discover beyond the temples</span>
                        <ArrowRight :size="18" aria-hidden="true" />
                    </RouterLink>
                </div>
            </div>
        </PageContainer>
    </section>
</template>

<style scoped>
.cultural-story {
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-story);
}

.cultural-story__layout {
    display: grid;
    align-items: center;
    gap: var(--space-8);
}

.cultural-story__image {
    width: 100%;
    max-width: 30rem;
}

.cultural-story__image :deep(.base-image) {
    background: transparent;
}

.cultural-story__content {
    display: grid;
    justify-items: start;
    gap: var(--space-4);
}

.cultural-story__eyebrow,
.cultural-story__title,
.cultural-story__description {
    margin: 0;
}

.cultural-story__eyebrow {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.cultural-story__title {
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.cultural-story__description {
    color: var(--semantic-text-secondary);
}

.cultural-story__link {
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-link);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    text-underline-offset: 0.2em;
}

.cultural-story__link:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (min-width: 48rem) {
    .cultural-story__layout {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-12);
    }
}
</style>
