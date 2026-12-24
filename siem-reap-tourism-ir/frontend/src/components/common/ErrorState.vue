<script setup lang="ts">
import { useId } from 'vue'
import { CircleAlert } from '@lucide/vue'

import BaseButton from '@/components/common/BaseButton.vue'

defineProps<{
    title: string
    description?: string
    retryLabel?: string
}>()

const emit = defineEmits<{
    retry: []
}>()

const titleId = `error-state-title-${useId()}`
const descriptionId = `error-state-description-${useId()}`
</script>

<template>
    <section
        class="error-state"
        role="alert"
        :aria-labelledby="titleId"
        :aria-describedby="description ? descriptionId : undefined"
    >
        <CircleAlert class="error-state__icon" :size="24" aria-hidden="true" />
        <h2 :id="titleId" class="error-state__title">{{ title }}</h2>
        <p v-if="description" :id="descriptionId" class="error-state__description">
            {{ description }}
        </p>
        <div v-if="$slots.action" class="error-state__action"><slot name="action" /></div>
        <BaseButton
            v-else-if="retryLabel"
            class="error-state__action"
            variant="outline"
            @click="emit('retry')"
        >
            {{ retryLabel }}
        </BaseButton>
    </section>
</template>

<style scoped>
.error-state {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    padding: var(--space-8);
    border-radius: var(--radius-input);
    color: var(--semantic-status-error);
    background: var(--semantic-status-error-surface);
    text-align: center;
}

.error-state__icon {
    color: var(--semantic-status-error);
}

.error-state__title {
    margin: 0;
    color: var(--semantic-text-primary);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.error-state__description {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-primary);
}

.error-state__action {
    margin-top: var(--space-2);
}
</style>
