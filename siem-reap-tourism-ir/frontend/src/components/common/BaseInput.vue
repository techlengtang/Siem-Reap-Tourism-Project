<script setup lang="ts">
import { X } from '@lucide/vue'
import { ref, useAttrs, useId } from 'vue'

import BaseIconButton from '@/components/common/BaseIconButton.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
    defineProps<{
        id?: string
        type?: 'text' | 'search'
        placeholder?: string
        clearLabel?: string
        disabled?: boolean
        readonly?: boolean
        required?: boolean
        invalid?: boolean
    }>(),
    {
        id: undefined,
        type: 'text',
        placeholder: undefined,
        clearLabel: 'Clear search input',
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
    },
)

const model = defineModel<string>({ default: '' })
const generatedId = useId()
const attrs = useAttrs()
const inputElement = ref<HTMLInputElement | null>(null)

function getForwardedInvalid(): 'true' | 'false' | 'grammar' | 'spelling' | undefined {
    const value = attrs['aria-invalid']

    if (value === 'true' || value === 'false' || value === 'grammar' || value === 'spelling') {
        return value
    }

    return value === true ? 'true' : undefined
}

function clearSearch() {
    model.value = ''
    inputElement.value?.focus()
}

function getSelection() {
    const input = inputElement.value

    return {
        start: input?.selectionStart ?? model.value.length,
        end: input?.selectionEnd ?? model.value.length,
    }
}

function focusAndSelect(start: number, end = start) {
    inputElement.value?.focus()
    inputElement.value?.setSelectionRange(start, end)
}

defineExpose({ focusAndSelect, getSelection })
</script>

<template>
    <div
        class="base-input-control"
        :class="{
            'is-invalid': props.invalid || getForwardedInvalid() === 'true',
            'is-disabled': props.disabled,
            'is-readonly': props.readonly,
        }"
    >
        <input
            :id="props.id ?? generatedId"
            ref="inputElement"
            v-model="model"
            v-bind="$attrs"
            class="base-input"
            :type="props.type"
            :placeholder="props.placeholder"
            :disabled="props.disabled"
            :readonly="props.readonly"
            :required="props.required"
            :aria-invalid="props.invalid ? 'true' : getForwardedInvalid()"
        />
        <BaseIconButton
            v-if="props.type === 'search' && model.length > 0 && !props.disabled && !props.readonly"
            class="base-input-control__clear"
            :label="props.clearLabel"
            @click="clearSearch"
        >
            <X :size="20" />
        </BaseIconButton>
    </div>
</template>

<style scoped>
.base-input-control {
    display: flex;
    width: 100%;
    min-width: 0;
    min-height: var(--input-height);
    align-items: center;
    padding-inline: var(--space-3);
    border: var(--input-border-width) solid var(--semantic-text-secondary);
    border-radius: var(--radius-input);
    background: var(--semantic-surface-primary);
    transition:
        border-color var(--duration-normal) var(--motion-ease-standard),
        background-color var(--duration-normal) var(--motion-ease-standard);
}

.base-input-control:hover:not(.is-disabled, .is-readonly) {
    border-color: var(--semantic-border-functional);
}

.base-input-control:focus-within {
    border-color: var(--semantic-border-functional);
}

.base-input-control.is-invalid,
.base-input-control.is-invalid:hover,
.base-input-control.is-invalid:focus-within {
    border-color: var(--semantic-status-error);
}

.base-input-control.is-disabled {
    border-color: var(--semantic-text-disabled);
    background: var(--semantic-action-disabled);
}

.base-input-control.is-readonly {
    background: var(--semantic-surface-secondary);
}

.base-input {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: calc(var(--input-height) - var(--input-border-width) - var(--input-border-width));
    padding: var(--space-2) 0;
    border: 0;
    border-radius: var(--radius-input);
    outline: none;
    color: var(--semantic-text-primary);
    background: transparent;
    font-size: var(--type-search-input-size);
    font-weight: var(--type-body-weight);
    line-height: var(--type-body-leading);
}

.base-input::placeholder {
    color: var(--semantic-text-secondary);
    opacity: 1;
}

.base-input:hover:not(:disabled, :read-only) {
    outline: none;
}

.base-input:focus-visible {
    outline: none;
}

.base-input:disabled {
    color: var(--semantic-text-disabled);
    cursor: not-allowed;
}

.base-input:read-only {
    cursor: text;
}

.base-input[type='search']::-webkit-search-cancel-button,
.base-input[type='search']::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
}

.base-input-control :deep(.base-input-control__clear:focus-visible) {
    outline: none;
    outline-offset: 0;
}
</style>
