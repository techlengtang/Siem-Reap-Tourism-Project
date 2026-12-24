<script setup lang="ts" generic="T extends string | number = string">
import { useId } from 'vue'

const props = withDefaults(
    defineProps<{
        id?: string
        name: string
        value: T
        label: string
        disabled?: boolean
    }>(),
    {
        id: undefined,
        disabled: false,
    },
)

const model = defineModel<T | null>({ default: null })
const generatedId = useId()
</script>

<template>
    <label class="base-radio" :class="{ 'is-disabled': props.disabled }">
        <input
            v-bind="$attrs"
            :id="props.id ?? generatedId"
            v-model="model"
            class="base-radio__control"
            type="radio"
            :name="props.name"
            :value="props.value"
            :disabled="props.disabled"
        />
        <span class="base-radio__label">{{ props.label }}</span>
    </label>
</template>

<style scoped>
.base-radio {
    display: inline-flex;
    min-height: 2.75rem;
    min-width: 0;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-primary);
    cursor: pointer;
}

.base-radio__control {
    width: var(--icon-default-size);
    height: var(--icon-default-size);
    flex: 0 0 var(--icon-default-size);
    margin: 0;
    accent-color: var(--semantic-action-primary);
}

.base-radio__label {
    overflow-wrap: anywhere;
}

.base-radio.is-disabled {
    color: var(--semantic-text-disabled);
    cursor: not-allowed;
}

.base-radio__control:disabled {
    accent-color: var(--semantic-text-disabled);
}
</style>
