<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertCircle, CheckCircle, Info, TriangleAlert, X } from '@lucide/vue'
import BaseIconButton from '@/components/common/BaseIconButton.vue'
import type { ToastStatus } from '@/types/toast.types'

const props = defineProps<{
    status: ToastStatus
    message: string
    title?: string
}>()

const emit = defineEmits<{
    dismiss: []
}>()

const icon = computed(
    () =>
        ({
            success: CheckCircle,
            information: Info,
            warning: TriangleAlert,
            error: AlertCircle,
        })[props.status],
)
const statusLabel = computed(
    () =>
        ({
            success: 'Success',
            information: 'Information',
            warning: 'Warning',
            error: 'Error',
        })[props.status],
)
const remaining = ref(props.status === 'success' ? 4000 : null)
const hovered = ref(false)
const focused = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let startedAt = 0

function clearTimer() {
    if (timer) clearTimeout(timer)
    timer = undefined
}

function startTimer() {
    clearTimer()
    if (remaining.value === null || hovered.value || focused.value || remaining.value <= 0) return
    startedAt = Date.now()
    timer = setTimeout(() => emit('dismiss'), remaining.value)
}

function pauseTimer() {
    if (!timer) return
    remaining.value = Math.max(0, (remaining.value ?? 0) - (Date.now() - startedAt))
    clearTimer()
}

function resumeTimer() {
    if (!hovered.value && !focused.value) startTimer()
}

function handlePointerEnter() {
    hovered.value = true
    pauseTimer()
}

function handlePointerLeave() {
    hovered.value = false
    resumeTimer()
}

function handleFocusIn() {
    focused.value = true
    pauseTimer()
}

function handleFocusOut(event: FocusEvent) {
    const nextTarget = event.relatedTarget
    if (
        nextTarget instanceof Node &&
        event.currentTarget instanceof HTMLElement &&
        event.currentTarget.contains(nextTarget)
    ) {
        return
    }

    focused.value = false
    resumeTimer()
}

watch(
    () => props.status,
    (status) => {
        remaining.value = status === 'success' ? 4000 : null
        startTimer()
    },
)

onMounted(startTimer)
onBeforeUnmount(clearTimer)
</script>

<template>
    <li
        class="base-toast"
        :class="`base-toast--${status}`"
        :role="status === 'error' ? 'alert' : 'status'"
        :aria-live="status === 'error' ? 'assertive' : 'polite'"
        aria-atomic="true"
        @mouseenter="handlePointerEnter"
        @mouseleave="handlePointerLeave"
        @focusin="handleFocusIn"
        @focusout="handleFocusOut"
    >
        <span class="sr-only">{{ statusLabel }}:</span>
        <component :is="icon" class="base-toast__status-icon" :size="20" aria-hidden="true" />
        <div class="base-toast__copy">
            <p v-if="title" class="base-toast__title">{{ title }}</p>
            <p class="base-toast__message">{{ message }}</p>
        </div>
        <BaseIconButton label="Dismiss notification" @click="emit('dismiss')">
            <X :size="20" />
        </BaseIconButton>
    </li>
</template>

<style scoped>
.base-toast {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    width: min(100%, 26rem);
    padding: var(--space-4);
    border: 1px solid currentColor;
    border-radius: var(--radius-input);
}

.base-toast--success {
    color: var(--semantic-status-success);
    background: var(--semantic-status-success-surface);
}
.base-toast--information {
    color: var(--semantic-status-info);
    background: var(--semantic-status-info-surface);
}
.base-toast--warning {
    color: var(--semantic-status-warning);
    background: var(--semantic-status-warning-surface);
}
.base-toast--error {
    color: var(--semantic-status-error);
    background: var(--semantic-status-error-surface);
}

.base-toast__status-icon {
    flex: 0 0 auto;
    margin-top: var(--space-1);
}

.base-toast__copy {
    min-width: 0;
    flex: 1;
}

.base-toast__title,
.base-toast__message {
    margin: 0;
    overflow-wrap: anywhere;
}

.base-toast__title {
    font-weight: var(--type-subheading-weight);
}
.base-toast__message {
    color: var(--semantic-text-primary);
}
</style>
