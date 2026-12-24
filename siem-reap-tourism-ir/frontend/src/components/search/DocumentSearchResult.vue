<script setup lang="ts">
import { computed } from 'vue'
import { FileText } from '@lucide/vue'

import EvidencePreview from '@/components/search/EvidencePreview.vue'
import type {
    BooleanDocumentSearchResult,
    RankedDocumentSearchResult,
    RetrievalMethod,
} from '@/types/search.types'

const props = defineProps<{
    result: BooleanDocumentSearchResult | RankedDocumentSearchResult
    method: RetrievalMethod
}>()

const score = computed(() => {
    if (props.method === 'boolean' || props.result.score === null) return null

    return {
        label: props.method === 'tfidf' ? 'Cosine similarity' : 'BM25 score',
        value: props.result.score.toFixed(4),
    }
})

const associatedDestinationCount = computed(() => new Set(props.result.destinationIds).size)
</script>

<template>
    <article class="document-search-result">
        <div class="document-search-result__icon" aria-hidden="true">
            <FileText :size="28" />
        </div>
        <div class="document-search-result__body">
            <h3 class="document-search-result__title">{{ result.document.title }}</h3>
            <p class="document-search-result__metadata">
                <span v-if="result.document.publisher">{{ result.document.publisher.name }}</span>
                <span v-if="result.document.documentType">{{ result.document.documentType }}</span>
                <span>Version {{ result.document.versionId }}</span>
                <span>
                    {{ associatedDestinationCount }}
                    {{
                        associatedDestinationCount === 1
                            ? 'associated destination'
                            : 'associated destinations'
                    }}
                </span>
            </p>
            <EvidencePreview :evidence="result.evidence" />
            <p v-if="score" class="document-search-result__score">
                {{ score.label }}: <strong>{{ score.value }}</strong>
            </p>
            <p v-if="result.rank !== null" class="document-search-result__rank">
                Retrieval rank {{ result.rank }}
            </p>
        </div>
    </article>
</template>

<style scoped>
.document-search-result {
    display: grid;
    min-width: 0;
    grid-template-columns: 2rem minmax(0, 1fr);
    gap: var(--space-4);
    padding-block: var(--space-5);
    border-bottom: 1px solid var(--semantic-border-decorative);
}

.document-search-result__icon {
    color: var(--semantic-text-secondary);
}

.document-search-result__body {
    display: grid;
    min-width: 0;
    gap: var(--space-2);
}

.document-search-result__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
    overflow-wrap: anywhere;
}

.document-search-result__metadata {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.document-search-result__access,
.document-search-result__source-label,
.document-search-result__score,
.document-search-result__rank {
    margin: 0;
}

.document-search-result__access,
.document-search-result__source-label,
.document-search-result__rank {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.document-search-result__evidence {
    display: grid;
    gap: var(--space-3);
    padding-left: var(--space-3);
    border-left: 2px solid var(--semantic-border-decorative);
}

.document-search-result__score {
    color: var(--semantic-text-primary);
    font-size: var(--type-metadata-size);
}

.document-search-result__source-link {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    font-weight: var(--type-subheading-weight);
}

@media (max-width: 39.999rem) {
    .document-search-result {
        grid-template-columns: 1.5rem minmax(0, 1fr);
        gap: var(--space-3);
    }
}
</style>
