<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        label: string
        type?: 'button' | 'submit' | 'reset'
        disabled?: boolean
        loading?: boolean
    }>(),
    {
        type: 'button',
        disabled: false,
        loading: false,
    },
)

const emit = defineEmits<{
    click: [event: MouseEvent]
}>()

function handleClick(event: MouseEvent) {
    if (props.loading) {
        event.preventDefault()
        return
    }

    emit('click', event)
}
</script>

<template>
    <button
        class="base-icon-button"
        :type="type"
        :disabled="disabled"
        :aria-label="label"
        :aria-disabled="loading || undefined"
        :aria-busy="loading || undefined"
        @click="handleClick"
    >
        <span class="base-icon-button__icon" aria-hidden="true"><slot /></span>
        <span v-if="loading" class="base-icon-button__spinner" aria-hidden="true" />
    </button>
</template>

<style scoped>
.base-icon-button {
    position: relative;
    display: inline-grid;
    width: var(--icon-control-size);
    height: var(--icon-control-size);
    flex: 0 0 var(--icon-control-size);
    place-items: center;
    border: 0;
    border-radius: var(--radius-button);
    color: var(--semantic-action-primary);
    background: transparent;
    cursor: pointer;
    transition:
        color var(--duration-normal) var(--motion-ease-standard),
        background-color var(--duration-normal) var(--motion-ease-standard),
        transform var(--duration-normal) var(--motion-ease-standard);
}

.base-icon-button:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--semantic-surface-secondary);
}

.base-icon-button:active:not(:disabled, [aria-disabled='true']) {
    transform: scale(var(--motion-button-pressed-scale));
}

.base-icon-button:disabled {
    color: var(--semantic-text-disabled);
    background: var(--semantic-action-disabled);
    cursor: not-allowed;
}

.base-icon-button[aria-disabled='true'] {
    cursor: progress;
}

.base-icon-button__icon {
    display: grid;
    width: var(--icon-default-size);
    height: var(--icon-default-size);
    place-items: center;
}

.base-icon-button__icon :deep(svg) {
    width: 100%;
    height: 100%;
}

.base-icon-button__spinner {
    position: absolute;
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: icon-button-spin 800ms linear infinite;
}

@keyframes icon-button-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .base-icon-button__spinner {
        animation: none;
    }
}
</style>
