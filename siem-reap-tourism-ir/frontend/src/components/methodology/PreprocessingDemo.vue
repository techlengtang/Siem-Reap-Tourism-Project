<script setup lang="ts">
import { computed, reactive } from 'vue'

import BaseButton from '@/components/common/BaseButton.vue'
import {
    countOriginalWords,
    ILLUSTRATIVE_STEM_MAPPINGS,
    PREPROCESSING_EXAMPLE_SENTENCE,
    PREPROCESSING_STOP_WORDS,
    preprocessExampleSentence,
} from '@/utils/methodologyExamples'

const defaults = {
    lowercase: false,
    removePunctuation: false,
    removeStopWords: false,
    illustrateStemming: false,
}
const options = reactive({ ...defaults })
const tokens = computed(() => preprocessExampleSentence(PREPROCESSING_EXAMPLE_SENTENCE, options))

function reset() {
    Object.assign(options, defaults)
}
</script>

<template>
    <div class="preprocessing-demo">
        <div class="preprocessing-demo__controls">
            <fieldset>
                <legend>Choose illustrative preprocessing steps</legend>
                <label>
                    <input v-model="options.lowercase" type="checkbox" />
                    Lowercase
                </label>
                <label>
                    <input v-model="options.removePunctuation" type="checkbox" />
                    Remove punctuation
                </label>
                <label>
                    <input v-model="options.removeStopWords" type="checkbox" />
                    Remove example stop words
                </label>
                <label>
                    <input v-model="options.illustrateStemming" type="checkbox" />
                    Apply fixed example mappings
                </label>
            </fieldset>
            <p class="preprocessing-demo__note">
                Stop words: <code>{{ PREPROCESSING_STOP_WORDS.join(', ') }}</code>. Stemming uses
                fixed teaching examples, not a stemming library:
                <code>{{
                    Object.entries(ILLUSTRATIVE_STEM_MAPPINGS)
                        .map(([from, to]) => `${from} → ${to}`)
                        .join('; ')
                }}</code>.
            </p>
        </div>

        <div class="preprocessing-demo__result">
            <p class="preprocessing-demo__label">Original sentence</p>
            <p class="preprocessing-demo__sentence">{{ PREPROCESSING_EXAMPLE_SENTENCE }}</p>
            <p class="preprocessing-demo__label">Processed tokens</p>
            <ul class="preprocessing-demo__tokens" aria-label="Processed tokens">
                <li v-for="(token, index) in tokens" :key="`${token}-${index}`">
                    <code>{{ token }}</code>
                </li>
                <li v-if="tokens.length === 0">No tokens remain with these options.</li>
            </ul>
            <p class="preprocessing-demo__counts">
                Original word count:
                <strong>{{ countOriginalWords(PREPROCESSING_EXAMPLE_SENTENCE) }}</strong>
                <span aria-hidden="true"> · </span>
                Resulting token count: <strong>{{ tokens.length }}</strong>
            </p>
            <BaseButton variant="secondary" @click="reset">Reset steps</BaseButton>
        </div>
    </div>
</template>

<style scoped>
.preprocessing-demo {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    gap: var(--space-8);
    align-items: start;
}

.preprocessing-demo fieldset {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: var(--space-5);
    border: 1px solid var(--semantic-border-decorative);
}

.preprocessing-demo legend {
    padding-inline: var(--space-2);
    color: var(--semantic-text-heading);
    font-weight: 600;
}

.preprocessing-demo label {
    display: flex;
    min-height: 2.75rem;
    align-items: center;
    gap: var(--space-3);
    color: var(--semantic-text-primary);
}

.preprocessing-demo input {
    width: 1.125rem;
    height: 1.125rem;
    accent-color: var(--semantic-action-primary);
}

.preprocessing-demo__note,
.preprocessing-demo__sentence,
.preprocessing-demo__counts {
    margin: var(--space-4) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.preprocessing-demo__result {
    min-width: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-primary);
}

.preprocessing-demo__label {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-metadata-size);
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}

.preprocessing-demo__sentence + .preprocessing-demo__label {
    margin-top: var(--space-5);
}

.preprocessing-demo__tokens {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin: var(--space-3) 0 0;
    padding: 0;
    list-style: none;
}

.preprocessing-demo__tokens code {
    display: inline-block;
    padding: var(--space-1) var(--space-2);
    background: var(--semantic-surface-pale-sage);
}

.preprocessing-demo__counts {
    margin-bottom: var(--space-4);
}

.preprocessing-demo__note code {
    overflow-wrap: anywhere;
}

@media (max-width: 48rem) {
    .preprocessing-demo {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-5);
    }
}
</style>
