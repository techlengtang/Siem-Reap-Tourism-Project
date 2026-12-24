<script setup lang="ts">
import { Binary, ChartNoAxesColumn, Check, ListOrdered } from '@lucide/vue'

import type { RetrievalMethod } from '@/types/search.types'

const props = defineProps<{ modelValue: RetrievalMethod }>()

const emit = defineEmits<{
    'update:modelValue': [method: RetrievalMethod]
}>()

const methods = [
    {
        id: 'boolean',
        name: 'Boolean',
        descriptor: 'Logical matching',
        icon: Binary,
        accent: 'var(--semantic-algorithm-boolean)',
    },
    {
        id: 'tfidf',
        name: 'TF-IDF',
        descriptor: 'Cosine similarity',
        icon: ChartNoAxesColumn,
        accent: 'var(--semantic-algorithm-tfidf)',
    },
    {
        id: 'bm25',
        name: 'BM25',
        descriptor: 'Relevance ranking',
        icon: ListOrdered,
        accent: 'var(--semantic-algorithm-bm25)',
    },
] as const satisfies ReadonlyArray<{
    id: RetrievalMethod
    name: string
    descriptor: string
    icon: typeof Binary
    accent: string
}>

const explanations: Record<RetrievalMethod, string> = {
    boolean: 'Finds documents that match logical expressions using AND, OR and NOT.',
    tfidf: 'Ranks documents by cosine similarity between TF-IDF query and document vectors.',
    bm25: 'Ranks documents using term frequency, term rarity and document length.',
}
</script>

<template>
    <div class="algorithm-selector">
        <fieldset class="algorithm-selector__group">
            <legend>Retrieval method</legend>
            <div class="algorithm-selector__options">
                <label
                    v-for="method in methods"
                    :key="method.id"
                    class="algorithm-selector__option"
                    :class="{ 'is-selected': props.modelValue === method.id }"
                >
                    <input
                        class="algorithm-selector__radio"
                        type="radio"
                        name="retrieval-method"
                        :value="method.id"
                        :checked="props.modelValue === method.id"
                        @change="emit('update:modelValue', method.id)"
                    />
                    <component
                        :is="method.icon"
                        class="algorithm-selector__icon"
                        :style="{ color: method.accent }"
                        :size="24"
                        aria-hidden="true"
                    />
                    <span class="algorithm-selector__copy">
                        <span class="algorithm-selector__name">{{ method.name }}</span>
                        <span class="algorithm-selector__descriptor">{{ method.descriptor }}</span>
                    </span>
                    <Check
                        v-if="props.modelValue === method.id"
                        class="algorithm-selector__selected-indicator"
                        :size="20"
                        :stroke-width="2.5"
                        aria-hidden="true"
                    />
                </label>
            </div>
        </fieldset>
        <p class="algorithm-selector__explanation" aria-live="polite">
            {{ explanations[props.modelValue] }}
        </p>
    </div>
</template>

<style scoped>
.algorithm-selector__group {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    border: 0;
}

.algorithm-selector__group legend {
    margin-bottom: var(--space-3);
    color: var(--semantic-text-primary);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
}

.algorithm-selector__options {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-3);
}

.algorithm-selector__option {
    position: relative;
    display: flex;
    min-height: 5.5rem;
    min-width: 0;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--semantic-text-secondary);
    border-radius: var(--radius-button);
    color: var(--semantic-text-heading);
    background: var(--semantic-surface-primary);
    cursor: pointer;
    transition:
        background-color var(--duration-normal) var(--motion-ease-standard),
        border-color var(--duration-normal) var(--motion-ease-standard);
}

.algorithm-selector__option:hover {
    border-color: var(--semantic-border-functional);
}

.algorithm-selector__option.is-selected {
    border-color: var(--semantic-action-primary);
    background: var(--semantic-surface-secondary);
}

.algorithm-selector__option:has(.algorithm-selector__radio:focus-visible) {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

.algorithm-selector__radio {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.algorithm-selector__icon {
    flex: 0 0 auto;
}

.algorithm-selector__copy {
    display: grid;
    min-width: 0;
    gap: var(--space-1);
}

.algorithm-selector__name {
    font-weight: var(--type-heading-weight);
}

.algorithm-selector__descriptor {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}

.algorithm-selector__selected-indicator {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
    color: var(--semantic-action-primary);
}

.algorithm-selector__explanation {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

@media (max-width: 47.999rem) {
    .algorithm-selector__options {
        grid-template-columns: 1fr;
    }
}

@media (prefers-reduced-motion: reduce) {
    .algorithm-selector__option {
        transition: none;
    }
}
</style>
