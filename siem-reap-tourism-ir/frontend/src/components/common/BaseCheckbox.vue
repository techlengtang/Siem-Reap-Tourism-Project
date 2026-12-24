<script setup lang="ts">
import { useId } from 'vue'

const props = withDefaults(
    defineProps<{
        id?: string
        label: string
        disabled?: boolean
        required?: boolean
    }>(),
    {
        id: undefined,
        disabled: false,
        required: false,
    },
)

const model = defineModel<boolean>({ default: false })
const generatedId = useId()
</script>

<template>
    <label class="base-checkbox" :class="{ 'is-disabled': props.disabled }">
        <input
            v-bind="$attrs"
            :id="props.id ?? generatedId"
            v-model="model"
            class="base-checkbox__control"
            type="checkbox"
            :disabled="props.disabled"
            :required="props.required"
        />
        <span class="base-checkbox__label">{{ props.label }}</span>
    </label>
</template>

<style scoped>
.base-checkbox {
    display: inline-flex;
    min-height: 2.75rem;
    min-width: 0;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-primary);
    cursor: pointer;
}

.base-checkbox__control {
    width: var(--icon-default-size);
    height: var(--icon-default-size);
    flex: 0 0 var(--icon-default-size);
    margin: 0;
    accent-color: var(--semantic-action-primary);
}

.base-checkbox__label {
    overflow-wrap: anywhere;
}

.base-checkbox.is-disabled {
    color: var(--semantic-text-disabled);
    cursor: not-allowed;
}

.base-checkbox__control:disabled {
    accent-color: var(--semantic-text-disabled);
}
</style>
