<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
    defineProps<{
        id: string
        label: string
        helperText?: string
        errorMessage?: string
        required?: boolean
    }>(),
    {
        helperText: undefined,
        errorMessage: undefined,
        required: false,
    },
)

const helperId = computed(() => `${props.id}-help`)
const errorId = computed(() => `${props.id}-error`)
const describedBy = computed(() => {
    const ids = []

    if (props.helperText) {
        ids.push(helperId.value)
    }

    if (props.errorMessage) {
        ids.push(errorId.value)
    }

    return ids.length > 0 ? ids.join(' ') : undefined
})

const controlProps = computed(() => ({
    id: props.id,
    'aria-describedby': describedBy.value,
    'aria-invalid': props.errorMessage ? 'true' : undefined,
    required: props.required,
}))
</script>

<template>
    <div class="form-field">
        <label class="form-field__label" :for="id">
            {{ label }}
            <span v-if="required" class="form-field__required" aria-hidden="true">*</span>
            <span v-if="required" class="sr-only"> (required)</span>
        </label>

        <slot :control-props="controlProps" />

        <p v-if="helperText" :id="helperId" class="form-field__description">
            {{ helperText }}
        </p>

        <p v-if="errorMessage" :id="errorId" class="form-field__error">
            <span class="form-field__error-prefix">Error:</span> {{ errorMessage }}
        </p>
    </div>
</template>

<style scoped>
.form-field {
    display: grid;
    min-width: 0;
    gap: var(--space-2);
}

.form-field__label {
    color: var(--semantic-text-primary);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
    line-height: var(--type-navigation-leading);
}

.form-field__required {
    color: var(--semantic-status-error);
}

.form-field__description,
.form-field__error {
    margin: 0;
    font-size: var(--type-metadata-size);
    line-height: var(--type-caption-leading);
}

.form-field__description {
    color: var(--semantic-text-primary);
}

.form-field__error,
.form-field__error-prefix {
    color: var(--semantic-status-error);
}

.form-field__error-prefix {
    font-weight: var(--type-subheading-weight);
}
</style>
