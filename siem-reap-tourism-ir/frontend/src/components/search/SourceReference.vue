<script setup lang="ts">
import { computed } from 'vue'

import type { SearchDisplayPermission } from '@/types/search.types'

const props = defineProps<{
    title: string
    url: string | null
    displayPermission: SearchDisplayPermission
}>()

const safeUrl = computed(() => {
    if (!props.url || props.displayPermission === 'restricted') return null

    try {
        const parsed = new URL(props.url)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null
    } catch {
        return null
    }
})
</script>

<template>
    <p class="source-reference">
        <span v-if="props.displayPermission === 'restricted'">Source access is restricted.</span>
        <a v-else-if="safeUrl" :href="safeUrl" target="_blank" rel="noopener noreferrer">
            Open original source: {{ props.title }}
            <span class="sr-only">(opens in a new tab)</span>
        </a>
        <span v-else>Original source link unavailable.</span>
    </p>
</template>

<style scoped>
.source-reference {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}

.source-reference a {
    color: var(--semantic-link);
    text-underline-offset: 0.15em;
}
</style>
