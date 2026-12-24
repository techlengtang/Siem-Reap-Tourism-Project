<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LiveAnnouncer from '@/components/common/LiveAnnouncer.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import DestinationCard from '@/components/destination/DestinationCard.vue'
import { ServiceError } from '@/services/apiError'
import { createFeaturedDestinationsService } from '@/services/featuredDestinationsService'

import type { FeaturedDestinationsResult } from '@/types/featuredDestination.types'

const service = createFeaturedDestinationsService()
const result = ref<FeaturedDestinationsResult | null>(null)
const errorMessage = ref('')
const isLoading = ref(true)
const liveMessage = ref('')
const canRetry = ref(false)
const destinations = computed(() => result.value?.items.slice(0, 6) ?? [])
const isDemo = computed(() => result.value?.source === 'development-mock')
let activeController: AbortController | undefined
let requestSequence = 0

async function loadDestinations() {
    activeController?.abort()
    const controller = new AbortController()
    activeController = controller
    const currentSequence = ++requestSequence

    isLoading.value = true
    errorMessage.value = ''
    canRetry.value = false

    try {
        const response = await service.getFeatured(controller.signal)

        if (controller.signal.aborted || currentSequence !== requestSequence) return

        result.value = {
            ...response,
            items: response.items.slice(0, 6),
        }
        liveMessage.value = isDemo.value
            ? `Showing ${destinations.value.length} development demonstration destinations. They are not verified.`
            : `${destinations.value.length} featured destinations loaded.`

        if (destinations.value.length === 0) {
            liveMessage.value = 'No featured destinations are available.'
        }
    } catch (error) {
        if (controller.signal.aborted || currentSequence !== requestSequence) return

        const serviceError =
            error instanceof ServiceError
                ? error
                : new ServiceError({
                      kind: 'unexpected',
                      message: 'Featured destinations could not be loaded.',
                  })

        errorMessage.value = serviceError.message
        canRetry.value = serviceError.retryable
        liveMessage.value = serviceError.message
        result.value = null
    } finally {
        if (!controller.signal.aborted && currentSequence === requestSequence) {
            isLoading.value = false
        }
    }
}

onMounted(() => {
    void loadDestinations()
})

onBeforeUnmount(() => {
    requestSequence += 1
    activeController?.abort()
})
</script>

<template>
    <section class="featured-destinations" aria-labelledby="featured-destinations-title">
        <PageContainer>
            <header class="featured-destinations__header">
                <p class="featured-destinations__eyebrow">Find your next adventure</p>
                <h2 id="featured-destinations-title" class="featured-destinations__title">
                    Places worth discovering.
                </h2>
                <p class="featured-destinations__description">
                    Explore the remarkable places that make Siem Reap more than just a destination.
                </p>
            </header>

            <div
                v-if="isLoading"
                class="featured-destinations__grid"
                role="status"
                aria-label="Loading featured destinations"
                aria-busy="true"
            >
                <article v-for="index in 6" :key="index" class="featured-destinations__skeleton">
                    <BaseSkeleton shape="image" :aspect-ratio="4 / 3" />
                    <BaseSkeleton shape="text" width="7rem" />
                    <BaseSkeleton shape="text" width="70%" />
                </article>
            </div>

            <EmptyState
                v-else-if="result && destinations.length === 0"
                title="No featured destinations yet"
                description="Verified destination records will appear here when available."
            />

            <ErrorState
                v-else-if="errorMessage"
                title="Featured destinations are unavailable"
                :description="errorMessage"
                :retry-label="canRetry ? 'Try again' : undefined"
                @retry="loadDestinations"
            />

            <template v-else-if="result">
                <div class="featured-destinations__grid">
                    <DestinationCard
                        v-for="destination in destinations"
                        :key="destination.slug"
                        :destination="destination"
                    />
                </div>
            </template>

            <RouterLink class="featured-destinations__explore" :to="{ name: 'explore' }">
                <span>Explore all destinations</span>
                <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
            <LiveAnnouncer :message="liveMessage" />
        </PageContainer>
    </section>
</template>

<style scoped>
.featured-destinations {
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-story);
}

.featured-destinations__header {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-12);
    text-align: center;
}

.featured-destinations__eyebrow,
.featured-destinations__description {
    margin: 0;
}

.featured-destinations__eyebrow {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.featured-destinations__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.featured-destinations__description {
    max-width: var(--layout-max-reading);
    color: var(--semantic-text-secondary);
}

.featured-destinations__grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
}

.featured-destinations__skeleton {
    display: grid;
    gap: var(--space-3);
}

.featured-destinations__explore {
    display: flex;
    width: fit-content;
    min-height: var(--button-height);
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin: var(--space-8) auto 0;
    color: var(--semantic-link);
    font-weight: var(--type-button-weight);
    text-underline-offset: 0.2em;
}

.featured-destinations__explore:focus-visible,
.featured-destinations__credits a:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (min-width: 48rem) {
    .featured-destinations__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-6);
    }
}

@media (min-width: 64rem) {
    .featured-destinations__grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--space-8);
    }
}
</style>
