<script setup lang="ts">
import { ref } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'text'
type ButtonSize = 'small' | 'default' | 'large'

const props = withDefaults(
    defineProps<{
        variant?: ButtonVariant
        size?: ButtonSize
        type?: 'button' | 'submit' | 'reset'
        disabled?: boolean
        loading?: boolean
    }>(),
    {
        variant: 'primary',
        size: 'default',
        type: 'button',
        disabled: false,
        loading: false,
    },
)

const emit = defineEmits<{
    click: [event: MouseEvent]
}>()

const isPressed = ref(false)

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
        class="base-button"
        :class="[`base-button--${variant}`, `base-button--${size}`, { 'is-loading': loading }]"
        :type="type"
        :disabled="disabled"
        :aria-disabled="loading || undefined"
        :aria-busy="loading || undefined"
        :data-pressed="isPressed || undefined"
        @pointerdown="isPressed = true"
        @pointerup="isPressed = false"
        @pointerleave="isPressed = false"
        @blur="isPressed = false"
        @click="handleClick"
    >
        <span v-if="$slots.leading" class="base-button__icon" aria-hidden="true">
            <slot name="leading" />
        </span>
        <span class="base-button__label"><slot /></span>
        <span v-if="$slots.trailing" class="base-button__icon" aria-hidden="true">
            <slot name="trailing" />
        </span>
        <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    </button>
</template>

<style scoped>
.base-button {
    position: relative;
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    justify-content: center;
    gap: var(--button-content-gap);
    padding: var(--space-2) var(--button-inline-padding);
    border: 1px solid transparent;
    border-radius: var(--radius-button);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    line-height: var(--type-button-leading);
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    transition:
        color var(--duration-normal) var(--motion-ease-standard),
        background-color var(--duration-normal) var(--motion-ease-standard),
        border-color var(--duration-normal) var(--motion-ease-standard),
        transform var(--duration-normal) var(--motion-ease-standard);
}

.base-button--primary {
    color: var(--button-primary-foreground);
    background: var(--button-primary-background);
}

.base-button--primary:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--semantic-action-primary-hover);
}

.base-button--primary:active:not(:disabled, [aria-disabled='true']) {
    background: var(--semantic-action-primary-pressed);
}

.base-button--secondary {
    color: var(--button-secondary-foreground);
    background: var(--button-secondary-background);
}

.base-button--secondary:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--semantic-action-secondary-hover);
}

.base-button--outline {
    border-color: var(--semantic-border-functional);
    color: var(--semantic-action-primary);
    background: var(--semantic-surface-primary);
}

.base-button--outline:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--palette-outline-hover);
}

.base-button--ghost,
.base-button--text {
    color: var(--semantic-action-primary);
    background: transparent;
}

.base-button--ghost:hover:not(:disabled, [aria-disabled='true']),
.base-button--text:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--semantic-surface-secondary);
}

.base-button--small {
    min-height: var(--button-small-height);
    padding-block: var(--space-1);
    padding-inline: var(--space-4);
}

.base-button--default {
    min-height: var(--button-height);
}

.base-button--large {
    min-height: var(--button-large-height);
}

.base-button:active:not(:disabled, [aria-disabled='true']),
.base-button[data-pressed] {
    transform: scale(var(--motion-button-pressed-scale));
}

.base-button:disabled {
    border-color: transparent;
    color: var(--semantic-text-disabled);
    background: var(--semantic-action-disabled);
    cursor: not-allowed;
}

.base-button--outline:disabled {
    border-color: var(--semantic-text-disabled);
}

.base-button[aria-disabled='true'] {
    cursor: progress;
}

.base-button__label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
}

.base-button__icon {
    display: inline-grid;
    width: var(--icon-default-size);
    height: var(--icon-default-size);
    flex: 0 0 var(--icon-default-size);
    place-items: center;
}

.base-button__icon :deep(svg) {
    width: 100%;
    height: 100%;
}

.base-button.is-loading > :not(.base-button__spinner) {
    opacity: 0;
}

.base-button__spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: button-spin 800ms linear infinite;
    transform: translate(-50%, -50%);
}

@keyframes button-spin {
    to {
        transform: translate(-50%, -50%) rotate(360deg);
    }
}

@media (max-width: 63.999rem) {
    .base-button--small {
        min-height: 2.75rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .base-button__spinner {
        animation: none;
    }
}
</style>
