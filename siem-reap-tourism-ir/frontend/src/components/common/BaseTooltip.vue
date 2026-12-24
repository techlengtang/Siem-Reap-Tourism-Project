<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

withDefaults(
    defineProps<{
        content: string
        placement?: 'top' | 'bottom'
    }>(),
    { placement: 'top' },
)

const id = `tooltip-${useId()}`
const hovered = ref(false)
const focused = ref(false)
const dismissed = ref(false)
const visible = computed(() => !dismissed.value && (hovered.value || focused.value))

watch([hovered, focused], ([isHovered, isFocused], [wasHovered, wasFocused]) => {
    if (!wasHovered && !wasFocused && (isHovered || isFocused)) dismissed.value = false
})

function dismiss() {
    dismissed.value = true
}
</script>

<template>
    <span
        class="base-tooltip"
        @pointerenter="hovered = true"
        @pointerleave="hovered = false"
        @focusin="focused = true"
        @focusout="focused = false"
        @keydown.esc.stop.prevent="dismiss"
    >
        <slot name="trigger" :trigger-attrs="{ 'aria-describedby': id }" />
        <span
            :id="id"
            class="base-tooltip__content"
            :class="[`base-tooltip__content--${placement}`, { 'is-visible': visible }]"
            role="tooltip"
            :aria-hidden="!visible"
        >
            {{ content }}
        </span>
    </span>
</template>

<style scoped>
.base-tooltip {
    position: relative;
    display: inline-flex;
    max-width: 100%;
}

.base-tooltip__content {
    position: absolute;
    z-index: 2;
    left: 50%;
    width: max-content;
    max-width: min(20rem, calc(100vw - 2 * var(--space-4)));
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-button);
    color: var(--palette-white);
    background: var(--palette-forest);
    font-size: var(--type-metadata-size);
    line-height: var(--type-caption-leading);
    overflow-wrap: anywhere;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, var(--space-1));
    transition:
        opacity var(--duration-fast) var(--motion-ease-standard),
        transform var(--duration-fast) var(--motion-ease-standard),
        visibility var(--duration-fast);
    visibility: hidden;
}

.base-tooltip__content--top {
    bottom: calc(100% + var(--space-2));
}
.base-tooltip__content--bottom {
    top: calc(100% + var(--space-2));
    transform: translate(-50%, calc(-1 * var(--space-1)));
}
.base-tooltip__content.is-visible {
    opacity: 1;
    pointer-events: auto;
    transform: translate(-50%, 0);
    visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
    .base-tooltip__content {
        transition-duration: 0ms;
    }
}
</style>
