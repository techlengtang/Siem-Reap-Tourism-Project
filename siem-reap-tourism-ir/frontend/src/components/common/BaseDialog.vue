<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { X } from '@lucide/vue'

import BaseIconButton from '@/components/common/BaseIconButton.vue'
import { acquireOverlay, releaseOverlay, restoreOverlayFocus } from '@/composables/overlayLifecycle'

const props = withDefaults(
    defineProps<{
        open: boolean
        title: string
        description?: string
        dismissible?: boolean
        presentation?: 'dialog' | 'bottom-sheet'
    }>(),
    { description: undefined, dismissible: true, presentation: 'dialog' },
)

const emit = defineEmits<{
    'update:open': [value: boolean]
    closed: []
}>()

const dialogElement = ref<HTMLDialogElement | null>(null)
const closeButton = ref<InstanceType<typeof BaseIconButton> | null>(null)
const owner = Symbol('base-dialog')
let returnFocus: HTMLElement | null = null
let hasOverlay = false

const titleId = `dialog-title-${useId()}`
const descriptionId = `dialog-description-${useId()}`

async function showDialog() {
    await nextTick()
    const dialog = dialogElement.value
    if (!dialog || !props.open || hasOverlay) return

    if (!acquireOverlay(owner)) {
        emit('update:open', false)
        return
    }

    hasOverlay = true
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')

    await nextTick()
    closeButton.value?.$el?.focus?.()
}

function closeDialog() {
    const dialog = dialogElement.value
    if (!dialog || !hasOverlay) return

    if (dialog.open && typeof dialog.close === 'function') dialog.close()
    else dialog.removeAttribute('open')

    finishClose()
}

function finishClose() {
    if (!hasOverlay) return

    hasOverlay = false
    releaseOverlay(owner)
    restoreOverlayFocus(returnFocus)
    returnFocus = null
    emit('closed')
}

function requestClose() {
    if (props.dismissible) emit('update:open', false)
}

function handleCancel(event: Event) {
    event.preventDefault()
    requestClose()
}

function handleBackdropClick(event: MouseEvent) {
    if (props.dismissible && event.target === dialogElement.value) requestClose()
}

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) void showDialog()
        else closeDialog()
    },
    { immediate: true, flush: 'post' },
)

onBeforeUnmount(() => {
    const dialog = dialogElement.value
    if (dialog?.open && typeof dialog.close === 'function') dialog.close()
    else dialog?.removeAttribute('open')
    finishClose()
})
</script>

<template>
    <Teleport to="body">
        <dialog
            ref="dialogElement"
            class="base-dialog"
            :class="`base-dialog--${presentation}`"
            :aria-labelledby="titleId"
            :aria-describedby="description ? descriptionId : undefined"
            @cancel="handleCancel"
            @close="finishClose"
            @click="handleBackdropClick"
        >
            <div class="base-dialog__surface">
                <header class="base-dialog__header">
                    <div>
                        <h2 :id="titleId">{{ title }}</h2>
                        <p v-if="description" :id="descriptionId">{{ description }}</p>
                    </div>
                    <BaseIconButton
                        v-if="dismissible"
                        ref="closeButton"
                        class="base-dialog__close"
                        label="Close dialog"
                        @click="requestClose"
                    >
                        <X :size="20" />
                    </BaseIconButton>
                </header>
                <div class="base-dialog__content"><slot /></div>
                <footer v-if="$slots.footer" class="base-dialog__footer">
                    <slot name="footer" />
                </footer>
            </div>
        </dialog>
    </Teleport>
</template>

<style scoped>
.base-dialog {
    position: fixed;
    inset: 0;
    width: min(calc(100% - 2 * var(--space-4)), var(--layout-max-dialog));
    max-width: var(--layout-max-dialog);
    max-height: min(85dvh, 48rem);
    margin: auto;
    overflow: auto;
    padding: 0;
    border: 0;
    border-radius: var(--radius-dialog);
    color: var(--semantic-text-primary);
    background: transparent;
    opacity: 0;
    transform: translateY(var(--space-2));
    transition:
        opacity var(--duration-normal) var(--motion-ease-standard),
        transform var(--duration-normal) var(--motion-ease-standard),
        display var(--duration-normal) allow-discrete,
        overlay var(--duration-normal) allow-discrete;
}

.base-dialog[open] {
    opacity: 1;
    transform: translateY(0);
    transition-duration:
        var(--duration-medium), var(--duration-medium), var(--duration-normal),
        var(--duration-normal);
}

@starting-style {
    .base-dialog[open] {
        opacity: 0;
        transform: translateY(var(--space-2));
    }
}

.base-dialog::backdrop {
    background: color-mix(in srgb, var(--palette-forest) 45%, transparent);
    opacity: 0;
    transition: opacity var(--duration-normal) var(--motion-ease-standard);
}

.base-dialog[open]::backdrop {
    opacity: 1;
}

.base-dialog__surface {
    overflow: auto;
    border-radius: var(--radius-dialog);
    background: var(--semantic-surface-primary);
}

.base-dialog__header,
.base-dialog__footer {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-5);
}

.base-dialog__header h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.base-dialog__header p {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
}

.base-dialog__content {
    max-height: min(55dvh, 32rem);
    overflow: auto;
    padding: 0 var(--space-5) var(--space-5);
}

.base-dialog__footer {
    position: sticky;
    bottom: 0;
    border-top: 1px solid var(--semantic-border-decorative);
    background: var(--semantic-surface-primary);
}

.base-dialog--bottom-sheet {
    inset: auto 0 0;
    width: 100%;
    max-width: none;
    max-height: 85dvh;
    margin: 0;
    border-radius: var(--radius-dialog) var(--radius-dialog) 0 0;
    transform: translateY(100%);
    transition-duration:
        var(--duration-medium), var(--duration-medium), var(--duration-medium),
        var(--duration-medium);
}

.base-dialog--bottom-sheet[open] {
    transform: translateY(0);
    transition-duration:
        var(--duration-slow), var(--duration-slow), var(--duration-medium), var(--duration-medium);
}

@starting-style {
    .base-dialog--bottom-sheet[open] {
        transform: translateY(100%);
    }
}

.base-dialog--bottom-sheet .base-dialog__surface {
    max-height: 85dvh;
    padding-bottom: env(safe-area-inset-bottom);
    border-radius: var(--radius-dialog) var(--radius-dialog) 0 0;
}

.base-dialog--bottom-sheet .base-dialog__content {
    max-height: calc(85dvh - 12rem);
}

@media (prefers-reduced-motion: reduce) {
    .base-dialog,
    .base-dialog::backdrop {
        transition-duration: 0ms;
    }
}
</style>
