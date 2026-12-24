<script setup lang="ts">
import type { SearchResultType } from '@/types/search.types'

const props = defineProps<{ modelValue: SearchResultType }>()

const emit = defineEmits<{
    'update:modelValue': [value: SearchResultType]
}>()
</script>

<template>
    <fieldset class="result-mode-selector">
        <legend>Show results as</legend>
        <label
            v-for="mode in [
                { value: 'destinations', label: 'Destinations' },
                { value: 'documents', label: 'Documents' },
            ] as const"
            :key="mode.value"
            class="result-mode-selector__option"
            :class="{ 'is-selected': props.modelValue === mode.value }"
        >
            <input
                type="radio"
                name="search-result-mode"
                :value="mode.value"
                :checked="props.modelValue === mode.value"
                @change="emit('update:modelValue', mode.value)"
            />
            {{ mode.label }}
        </label>
    </fieldset>
</template>

<style scoped>
.result-mode-selector {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
    margin: 0;
    padding: 0;
    border: 0;
}

.result-mode-selector legend {
    width: 100%;
    margin-bottom: var(--space-1);
    color: var(--semantic-text-primary);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
}

.result-mode-selector__option {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-primary);
    cursor: pointer;
}

.result-mode-selector__option input {
    width: 1.125rem;
    height: 1.125rem;
    margin: 0;
    accent-color: var(--semantic-action-primary);
}

.result-mode-selector__option input:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

.result-mode-selector__option.is-selected {
    color: var(--semantic-text-heading);
    font-weight: var(--type-subheading-weight);
}
</style>
