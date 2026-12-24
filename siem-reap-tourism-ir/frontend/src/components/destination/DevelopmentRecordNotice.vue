<script setup lang="ts">
import type { DestinationDetails } from '@/types/destination-details.types'

defineProps<{
    destination: DestinationDetails
}>()
</script>

<template>
    <p v-if="destination.isDemonstrationFixture" class="development-record-notice">
        Development research record. Information is preliminary and has not been independently
        verified.
    </p>
</template>

<style scoped>
.development-record-notice {
    margin: calc(-1 * var(--space-4)) 0 0;
    padding: var(--space-3) var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-story);
    line-height: var(--type-body-leading);
}
</style>
