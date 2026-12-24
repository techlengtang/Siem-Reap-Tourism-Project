<script setup lang="ts">
import type { SearchResponse } from '@/types/search.types'

defineProps<{ response: SearchResponse }>()

function methodLabel(method: SearchResponse['method']): string {
    if (method === 'boolean') return 'Boolean Retrieval'
    if (method === 'tfidf') return 'TF-IDF with Cosine Similarity'
    return 'BM25'
}

function orderingLabel(response: SearchResponse): string {
    if (response.ordering === 'name_asc') {
        return response.method === 'boolean' ? 'Unranked, alphabetical A–Z.' : 'Alphabetical A–Z.'
    }
    if (response.ordering === 'name_desc') {
        return response.method === 'boolean' ? 'Unranked, alphabetical Z–A.' : 'Alphabetical Z–A.'
    }
    if (response.ordering === 'matching_documents_desc') {
        return 'Descending number of matching documents.'
    }
    return response.method === 'tfidf' ? 'Descending cosine similarity.' : 'Descending BM25 score.'
}
</script>

<template>
    <details class="query-processing-details">
        <summary>How these results were retrieved</summary>
        <dl>
            <div>
                <dt>Submitted query</dt>
                <dd>{{ response.query }}</dd>
            </div>
            <div>
                <dt>Method</dt>
                <dd>{{ methodLabel(response.method) }}</dd>
            </div>
            <div>
                <dt>Ordering</dt>
                <dd>{{ orderingLabel(response) }}</dd>
            </div>
            <div v-if="response.processedTerms.length > 0">
                <dt>Processed terms</dt>
                <dd>{{ response.processedTerms.join(', ') }}</dd>
            </div>
            <div v-if="response.booleanExpression">
                <dt>Boolean expression</dt>
                <dd>{{ response.booleanExpression }}</dd>
            </div>
            <div>
                <dt>Corpus version</dt>
                <dd>{{ response.corpusVersion ?? 'Not supplied' }}</dd>
            </div>
            <div>
                <dt>Index version</dt>
                <dd>{{ response.indexVersion ?? 'Not supplied' }}</dd>
            </div>
            <div>
                <dt>Preprocessing version</dt>
                <dd>{{ response.preprocessingVersion ?? 'Not supplied' }}</dd>
            </div>
            <div>
                <dt>Retrieval time</dt>
                <dd v-if="response.retrievalTimeMs !== null">{{ response.retrievalTimeMs }} ms</dd>
                <dd v-else>Not supplied</dd>
            </div>
        </dl>
        <p v-if="response.method === 'boolean'">
            Boolean Retrieval returns matching results without a relevance score. The displayed
            order is not a relevance ranking.
        </p>
        <p v-else-if="response.method === 'tfidf'">
            Cosine similarity is a method-specific score, not a percentage or probability.
        </p>
        <p v-else>BM25 values are raw method-specific scores, not percentages or probabilities.</p>
    </details>
</template>

<style scoped>
.query-processing-details {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.query-processing-details summary {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    cursor: pointer;
    font-weight: var(--type-subheading-weight);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.query-processing-details dl {
    display: grid;
    gap: var(--space-2);
    margin: var(--space-3) 0;
}

.query-processing-details dl > div {
    display: grid;
    grid-template-columns: minmax(8rem, 0.35fr) minmax(0, 1fr);
    gap: var(--space-3);
}

.query-processing-details dt {
    color: var(--semantic-text-primary);
    font-weight: var(--type-subheading-weight);
}

.query-processing-details dd,
.query-processing-details p {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
}

.query-processing-details p {
    line-height: var(--type-body-leading);
}

@media (max-width: 39.999rem) {
    .query-processing-details dl > div {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-1);
    }
}
</style>
