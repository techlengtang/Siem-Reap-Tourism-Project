<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseSelect from '@/components/common/BaseSelect.vue'
import type { SelectOption } from '@/types/form.types'
import {
    booleanSetOperation,
    EDUCATIONAL_DOCUMENTS,
    EDUCATIONAL_TERMS,
    educationalDocumentFrequency,
    educationalPostings,
    type BooleanSetOperation,
} from '@/utils/methodologyExamples'

const selectedTerm = ref('temple')
const firstBooleanTerm = ref('temple')
const secondBooleanTerm = ref('history')
const booleanOperation = ref<BooleanSetOperation>('and')
const vocabularyOptions: SelectOption<string>[] = EDUCATIONAL_TERMS.map((term) => ({
    value: term,
    label: term,
}))
const operationOptions: SelectOption<BooleanSetOperation>[] = [
    { value: 'and', label: 'AND · intersection' },
    { value: 'or', label: 'OR · union' },
    { value: 'and-not', label: 'AND NOT · set difference' },
]

const postings = computed(() => educationalPostings(selectedTerm.value))
const booleanResults = computed(() =>
    booleanSetOperation(firstBooleanTerm.value, secondBooleanTerm.value, booleanOperation.value),
)
const highlightedDocuments = computed(() =>
    EDUCATIONAL_DOCUMENTS.map(({ id, text }) => ({
        id,
        tokens: text.split(' ').map((token) => ({ token, matches: token === selectedTerm.value })),
    })),
)
</script>

<template>
    <div class="index-demo">
        <div class="index-demo__lookup">
            <label for="methodology-term">Select an exact vocabulary term</label>
            <BaseSelect id="methodology-term" v-model="selectedTerm" :options="vocabularyOptions" />
            <dl class="index-demo__facts">
                <div>
                    <dt>Selected term</dt>
                    <dd>
                        <code>{{ selectedTerm }}</code>
                    </dd>
                </div>
                <div>
                    <dt>Document frequency</dt>
                    <dd>{{ educationalDocumentFrequency(selectedTerm) }}</dd>
                </div>
                <div>
                    <dt>Postings</dt>
                    <dd>{{ postings.join(', ') || 'No matching documents' }}</dd>
                </div>
            </dl>
            <p>
                Document frequency is derived from the four examples below. Matching uses exact
                terms in this teaching corpus only.
            </p>
        </div>

        <ol class="index-demo__documents" aria-label="Illustrative documents with term matches">
            <li v-for="document in highlightedDocuments" :key="document.id">
                <code class="index-demo__document-id">{{ document.id }}</code>
                <span>
                    <template
                        v-for="(entry, index) in document.tokens"
                        :key="`${entry.token}-${index}`"
                    >
                        <mark v-if="entry.matches">{{ entry.token }}</mark>
                        <span v-else>{{ entry.token }}</span>
                        <span v-if="index < document.tokens.length - 1"> </span>
                    </template>
                </span>
                <span class="index-demo__match-status">
                    {{ postings.includes(document.id) ? 'Matches selected term' : 'No match' }}
                </span>
            </li>
        </ol>

        <section class="index-demo__boolean" aria-labelledby="methodology-boolean-demo-title">
            <div>
                <p class="methodology-demo__eyebrow">Boolean set operations</p>
                <h3 id="methodology-boolean-demo-title">Combine two postings lists</h3>
                <p>
                    NOT is a complement relative to this example’s four-document universe. AND NOT
                    demonstrates subtracting the second set from the first.
                </p>
            </div>
            <div class="index-demo__boolean-controls">
                <label for="methodology-boolean-first">First term</label>
                <BaseSelect
                    id="methodology-boolean-first"
                    v-model="firstBooleanTerm"
                    :options="vocabularyOptions"
                />
                <label for="methodology-boolean-operation">Set operation</label>
                <BaseSelect
                    id="methodology-boolean-operation"
                    v-model="booleanOperation"
                    :options="operationOptions"
                />
                <label for="methodology-boolean-second">Second term</label>
                <BaseSelect
                    id="methodology-boolean-second"
                    v-model="secondBooleanTerm"
                    :options="vocabularyOptions"
                />
                <p class="index-demo__boolean-result">
                    Matching example documents:
                    <strong>{{ booleanResults.join(', ') || 'None' }}</strong>
                </p>
            </div>
            <p class="index-demo__precedence">
                In Boolean expressions, the documented precedence is <strong>NOT</strong>, then
                <strong>AND</strong>, then <strong>OR</strong>. Parentheses can change grouping.
                This small set-operation control is not the project’s Boolean query parser.
            </p>
        </section>
    </div>
</template>

<style scoped>
.index-demo {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: var(--space-6);
}

.index-demo__lookup,
.index-demo__boolean {
    min-width: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-primary);
}

.index-demo label {
    display: block;
    margin-bottom: var(--space-2);
    color: var(--semantic-text-primary);
    font-weight: 600;
}

.index-demo p {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.index-demo__facts {
    display: grid;
    gap: var(--space-3);
    margin: var(--space-5) 0 0;
}

.index-demo__facts dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.index-demo__facts dd {
    margin: 0;
    color: var(--semantic-text-primary);
    font-weight: 600;
    overflow-wrap: anywhere;
}

.index-demo__documents {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
}

.index-demo__documents li {
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr);
    gap: var(--space-2) var(--space-3);
    align-items: start;
    padding-block: var(--space-3);
    border-bottom: 1px solid var(--semantic-border-decorative);
    color: var(--semantic-text-primary);
}

.index-demo__document-id {
    color: var(--semantic-link);
}

.index-demo mark {
    color: var(--semantic-text-primary);
    background: var(--semantic-evidence-highlight);
    font-weight: 700;
}

.index-demo__match-status {
    grid-column: 2;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.index-demo__boolean {
    grid-column: 1 / -1;
}

.index-demo__boolean h3 {
    margin: var(--space-1) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.methodology-demo__eyebrow {
    margin: 0;
    color: var(--semantic-link) !important;
    font-size: var(--type-metadata-size);
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}

.index-demo__boolean-controls {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-3);
    align-items: end;
    margin-top: var(--space-5);
}

.index-demo__boolean-result,
.index-demo__precedence {
    grid-column: 1 / -1;
}

@media (max-width: 64rem) {
    .index-demo {
        grid-template-columns: minmax(0, 1fr);
    }

    .index-demo__boolean {
        grid-column: auto;
    }
}

@media (max-width: 40rem) {
    .index-demo__boolean-controls {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
