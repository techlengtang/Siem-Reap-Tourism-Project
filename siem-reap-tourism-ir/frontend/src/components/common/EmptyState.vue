<script setup lang="ts">
import { useId } from 'vue'

defineProps<{
    title: string
    description?: string
}>()

const titleId = `empty-state-title-${useId()}`
</script>

<template>
    <section class="empty-state" :aria-labelledby="titleId">
        <div v-if="$slots.icon" class="empty-state__icon" aria-hidden="true">
            <slot name="icon" />
        </div>
        <h2 :id="titleId" class="empty-state__title">{{ title }}</h2>
        <p v-if="description" class="empty-state__description">{{ description }}</p>
        <div v-if="$slots.action" class="empty-state__action"><slot name="action" /></div>
    </section>
</template>

<style scoped>
.empty-state {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    padding-block: var(--space-8);
    text-align: center;
}

.empty-state__icon {
    display: grid;
    min-width: var(--icon-control-size);
    min-height: var(--icon-control-size);
    place-items: center;
    color: var(--semantic-text-secondary);
}

.empty-state__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.empty-state__description {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-secondary);
}

.empty-state__action {
    margin-top: var(--space-2);
}
</style>
