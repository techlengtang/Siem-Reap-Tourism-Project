<script setup lang="ts">
import { computed } from 'vue'
import BaseToast from '@/components/common/BaseToast.vue'
import { useToast } from '@/composables/toastService'

const { messages, dismissToast } = useToast()
const visibleMessages = computed(() => messages.value.slice(0, 3))
</script>

<template>
    <ol v-if="visibleMessages.length" class="toast-viewport" aria-label="Notifications">
        <BaseToast
            v-for="toast in visibleMessages"
            :key="toast.id"
            :status="toast.status"
            :title="toast.title"
            :message="toast.message"
            @dismiss="dismissToast(toast.id)"
        />
    </ol>
</template>

<style scoped>
.toast-viewport {
    position: fixed;
    z-index: 1000;
    right: max(var(--space-5), env(safe-area-inset-right));
    bottom: max(var(--space-5), env(safe-area-inset-bottom));
    display: flex;
    width: min(calc(100vw - 2 * var(--space-5)), 26rem);
    flex-direction: column;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
}

@media (max-width: 47.999rem) {
    .toast-viewport {
        right: max(var(--space-4), env(safe-area-inset-right));
        bottom: max(var(--space-4), env(safe-area-inset-bottom));
        left: max(var(--space-4), env(safe-area-inset-left));
        width: auto;
    }
}
</style>
