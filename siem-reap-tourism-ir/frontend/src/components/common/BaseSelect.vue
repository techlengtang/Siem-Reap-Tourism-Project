<script setup lang="ts" generic="T extends string | number = string">
import { ChevronDown } from '@lucide/vue'
import { defineComponent, h, useAttrs, useId } from 'vue'

import type { SelectOption } from '@/types/form.types'

const props = withDefaults(
    defineProps<{
        id?: string
        options: readonly SelectOption<T>[]
        placeholder?: string
        disabled?: boolean
        required?: boolean
        invalid?: boolean
    }>(),
    {
        id: undefined,
        placeholder: undefined,
        disabled: false,
        required: false,
        invalid: false,
    },
)

const model = defineModel<T | null>({ default: null })
const generatedId = useId()
const attrs = useAttrs()

const SelectTriggerButton = defineComponent({
    name: 'SelectTriggerButton',
    setup() {
        return () =>
            h('button', { class: 'base-select__button', type: 'button', tabindex: -1 }, [
                h('selectedcontent', { class: 'base-select__selected-content' }),
                h(ChevronDown, {
                    class: 'base-select__chevron',
                    size: 20,
                    'aria-hidden': 'true',
                    focusable: 'false',
                }),
            ])
    },
})

function getForwardedInvalid(): 'true' | 'false' | 'grammar' | 'spelling' | undefined {
    const value = attrs['aria-invalid']

    if (value === 'true' || value === 'false' || value === 'grammar' || value === 'spelling') {
        return value
    }

    return value === true ? 'true' : undefined
}
</script>

<template>
    <select
        v-bind="$attrs"
        :id="props.id ?? generatedId"
        v-model="model"
        class="base-select"
        :disabled="props.disabled"
        :required="props.required"
        :aria-invalid="props.invalid ? 'true' : getForwardedInvalid()"
    >
        <component :is="SelectTriggerButton" />
        <option v-if="props.placeholder" :value="null" disabled>
            {{ props.placeholder }}
        </option>
        <option
            v-for="option in props.options"
            :key="`${typeof option.value}:${option.value}`"
            :value="option.value"
            :disabled="option.disabled"
        >
            {{ option.label }}
        </option>
    </select>
</template>

<style scoped>
.base-select {
    display: block;
    width: 100%;
    min-width: 0;
    min-height: var(--input-height);
    padding: var(--space-2) var(--space-3);
    border: var(--input-border-width) solid var(--semantic-text-secondary);
    border-radius: var(--radius-input);
    color: var(--semantic-text-primary);
    background-color: var(--semantic-surface-primary);
    font-size: var(--type-search-input-size);
    line-height: var(--type-body-leading);
}

.base-select:hover:not(:disabled, [aria-invalid='true']) {
    border-color: var(--semantic-border-functional);
}

.base-select:focus {
    border-color: var(--semantic-border-functional);
}

.base-select:open:not(:disabled, [aria-invalid='true']) {
    border-color: var(--semantic-border-functional);
}

.base-select:focus-visible {
    border-color: var(--semantic-border-functional);
    outline: none;
}

.base-select[aria-invalid='true'],
.base-select[aria-invalid='true']:hover,
.base-select[aria-invalid='true']:focus {
    border-color: var(--semantic-status-error);
}

.base-select:disabled {
    border-color: var(--semantic-text-disabled);
    color: var(--semantic-text-disabled);
    background-color: var(--semantic-action-disabled);
    cursor: not-allowed;
}

/* Keep a native-select fallback where customizable picker CSS is unavailable. */
@supports (appearance: base-select) {
    .base-select,
    .base-select::picker(select) {
        appearance: base-select;
    }

    .base-select {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0;
        cursor: pointer;
    }

    .base-select :deep(.base-select__button) {
        display: flex;
        width: 100%;
        min-width: 0;
        min-height: inherit;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-3);
        border: 0;
        color: inherit;
        background: transparent;
        font: inherit;
        text-align: left;
        cursor: inherit;
    }

    .base-select :deep(.base-select__selected-content) {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .base-select :deep(.base-select__chevron) {
        width: var(--icon-default-size);
        height: var(--icon-default-size);
        flex: 0 0 var(--icon-default-size);
        transition: transform var(--duration-normal) var(--motion-ease-standard);
    }

    .base-select::picker-icon {
        display: none;
    }

    .base-select::picker(select) {
        width: anchor-size(width);
        max-height: min(20rem, 50vh);
        overflow-y: auto;
        margin-block-start: var(--space-1);
        padding: var(--space-1);
        border: 1px solid var(--semantic-border-functional);
        border-radius: var(--radius-input);
        color: var(--semantic-text-primary);
        background: var(--semantic-surface-primary);
        opacity: 0;
        transform: translateY(-0.25rem) scale(0.99);
        transition:
            opacity var(--duration-normal) var(--motion-ease-standard),
            transform var(--duration-normal) var(--motion-ease-standard),
            display var(--duration-normal),
            overlay var(--duration-normal);
        transition-behavior: allow-discrete;
    }

    .base-select:open :deep(.base-select__chevron) {
        transform: rotate(180deg);
    }

    .base-select:open::picker(select) {
        opacity: 1;
        transform: translateY(0) scale(1);
    }

    .base-select option {
        display: flex;
        min-height: 2.75rem;
        align-items: center;
        padding: var(--space-2) var(--space-3);
        border-radius: var(--radius-button);
        color: var(--semantic-text-primary);
        background: var(--semantic-surface-primary);
        cursor: pointer;
    }

    .base-select option:hover,
    .base-select option:focus {
        color: var(--semantic-text-heading);
        background: var(--semantic-surface-secondary);
    }

    .base-select option:checked {
        color: var(--palette-white);
        background: var(--semantic-action-primary);
        font-weight: var(--type-subheading-weight);
    }

    .base-select option::checkmark {
        color: var(--palette-white);
    }

    .base-select option:disabled {
        color: var(--semantic-text-disabled);
        cursor: not-allowed;
    }

    @starting-style {
        .base-select:open::picker(select) {
            opacity: 0;
            transform: translateY(-0.25rem) scale(0.99);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .base-select :deep(.base-select__chevron),
        .base-select::picker(select) {
            transition: none;
        }
    }
}
</style>
