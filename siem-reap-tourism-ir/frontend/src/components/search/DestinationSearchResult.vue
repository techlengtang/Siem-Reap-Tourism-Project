<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import EvidencePreview from '@/components/search/EvidencePreview.vue'
import type {
    BooleanDestinationSearchResult,
    RankedDestinationSearchResult,
    RetrievalMethod,
} from '@/types/search.types'

const props = defineProps<{
    result: BooleanDestinationSearchResult | RankedDestinationSearchResult
    method: RetrievalMethod
    destinationRoute?: RouteLocationRaw | null
}>()

const score = computed(() => {
    if (props.method === 'boolean' || props.result.score === null) return null

    return {
        label: props.method === 'tfidf' ? 'Cosine similarity' : 'BM25 score',
        value: props.result.score.toFixed(4),
    }
})
</script>

<template>
    <article class="search-result search-result--destination">
        <div class="search-result__image">
            <BaseImage
                :src="result.destination.coverImage?.src"
                :src-set="result.destination.coverImage?.srcSet"
                :sizes="result.destination.coverImage?.sizes"
                :alt="result.destination.coverImage?.altText ?? ''"
                :width="result.destination.coverImage?.width"
                :height="result.destination.coverImage?.height"
                :focal-point="result.destination.coverImage?.focalPoint"
                :aspect-ratio="4 / 3"
                fit="cover"
                loading="lazy"
            />
        </div>
        <div class="search-result__body">
            <p v-if="result.destination.category" class="search-result__eyebrow">
                {{ result.destination.category.name }}
            </p>
            <h3 class="search-result__title">{{ result.destination.nameEn }}</h3>
            <p v-if="result.destination.nameKm" class="search-result__khmer" lang="km">
                {{ result.destination.nameKm }}
            </p>
            <p v-if="result.destination.district" class="search-result__location">
                {{ result.destination.district.name }}
            </p>
            <p v-if="result.destination.summary" class="search-result__summary">
                {{ result.destination.summary }}
            </p>
            <p class="search-result__count">
                {{ result.matchingDocumentCount }}
                {{
                    result.matchingDocumentCount === 1 ? 'matching document' : 'matching documents'
                }}
            </p>
            <EvidencePreview :evidence="result.evidence" />
            <p v-if="score" class="search-result__score">
                {{ score.label }}: <strong>{{ score.value }}</strong>
            </p>
            <p v-if="result.rank !== null" class="search-result__rank">
                Retrieval rank {{ result.rank }}
            </p>
            <RouterLink
                v-if="destinationRoute"
                class="search-result__action"
                :to="destinationRoute"
            >
                View destination
            </RouterLink>
        </div>
    </article>
</template>

<style scoped>
.search-result {
    display: grid;
    min-width: 0;
    grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr);
    gap: var(--space-5);
    padding-block: var(--space-5);
    border-bottom: 1px solid var(--semantic-border-decorative);
}

.search-result__image {
    min-width: 0;
    align-self: start;
}

.search-result__body {
    display: grid;
    min-width: 0;
    align-content: start;
    gap: var(--space-2);
}

.search-result__eyebrow,
.search-result__khmer,
.search-result__location,
.search-result__summary,
.search-result__count,
.search-result__source-label,
.search-result__score,
.search-result__rank {
    margin: 0;
}

.search-result__eyebrow,
.search-result__location,
.search-result__count,
.search-result__rank {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.search-result__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    font-weight: var(--type-heading-weight);
    line-height: var(--type-section-leading);
    overflow-wrap: anywhere;
    text-decoration: none;
}

a.search-result__title:hover,
a.search-result__action:hover {
    text-decoration: underline;
}

.search-result__khmer {
    color: var(--semantic-text-secondary);
    font-family: var(--font-family-khmer);
}

.search-result__summary {
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.search-result__evidence {
    display: grid;
    gap: var(--space-3);
    padding-left: var(--space-3);
    border-left: 2px solid var(--semantic-border-decorative);
}

.search-result__source-label {
    margin-bottom: var(--space-1);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.search-result__score {
    color: var(--semantic-text-primary);
    font-size: var(--type-metadata-size);
}

.search-result__action {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    font-weight: var(--type-subheading-weight);
}

@media (max-width: 47.999rem) {
    .search-result {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-3);
    }

    .search-result__image {
        width: min(100%, 28rem);
    }
}
</style>
