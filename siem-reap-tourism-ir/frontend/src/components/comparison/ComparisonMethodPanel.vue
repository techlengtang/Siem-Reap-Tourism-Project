<script setup lang="ts">
import { computed } from 'vue'

import ErrorState from '@/components/common/ErrorState.vue'
import DocumentSearchResult from '@/components/search/DocumentSearchResult.vue'
import type { ComparisonMethodResult } from '@/types/comparison.types'

const props = defineProps<{
    result: ComparisonMethodResult
    label: string
}>()

const documentResults = computed(
    () => props.result.response?.results.filter((item) => item.resultType === 'documents') ?? [],
)
</script>

<template>
    <section class="method-panel" :aria-label="`${label} results`">
        <header class="method-panel__header" :class="`method-panel__header--${result.method}`">
            <h2>{{ label }}</h2>
            <p v-if="result.response">{{ result.response.totalDocuments }} matching documents</p>
        </header>
        <ErrorState
            v-if="result.error"
            :title="`${label} unavailable`"
            :description="result.error"
        />
        <template v-else-if="documentResults.length">
            <DocumentSearchResult
                v-for="item in documentResults"
                :key="item.position"
                :result="item"
                :method="result.method"
            />
        </template>
        <p v-else class="method-panel__empty">No matching documents.</p>
        <p
            v-if="result.response?.method === 'boolean' && result.response.booleanExpression"
            class="method-panel__expression"
        >
            Boolean expression: {{ result.response.booleanExpression }}
        </p>
    </section>
</template>

<style scoped>
.method-panel {
    min-width: 0;
}
.method-panel__header {
    padding: var(--space-4);
}
.method-panel__header h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}
.method-panel__header p,
.method-panel__empty,
.method-panel__expression {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
}
.method-panel__header--boolean {
    border-top: 3px solid var(--palette-boolean);
    background: var(--semantic-surface-secondary);
}
.method-panel__header--tfidf {
    border-top: 3px solid var(--palette-tfidf);
    background: var(--semantic-surface-secondary);
}
.method-panel__header--bm25 {
    border-top: 3px solid var(--palette-leaf);
    background: var(--semantic-surface-secondary);
}
</style>
