<script setup lang="ts">
import { computed } from 'vue'

import type { SearchHighlightSpan } from '@/types/search.types'

const props = defineProps<{
    text: string | null
    highlights: SearchHighlightSpan[]
}>()

const segments = computed(() => {
    if (props.text === null) return []

    const characters = Array.from(props.text)
    const spans = [...props.highlights].sort((first, second) => first.start - second.start)
    const parts: Array<{ text: string; highlighted: boolean }> = []
    let cursor = 0

    for (const span of spans) {
        if (
            !Number.isInteger(span.start) ||
            !Number.isInteger(span.end) ||
            span.start < cursor ||
            span.start < 0 ||
            span.end <= span.start ||
            span.end > characters.length
        ) {
            return [{ text: props.text, highlighted: false }]
        }

        if (span.start > cursor) {
            parts.push({ text: characters.slice(cursor, span.start).join(''), highlighted: false })
        }
        parts.push({ text: characters.slice(span.start, span.end).join(''), highlighted: true })
        cursor = span.end
    }

    if (cursor < characters.length) {
        parts.push({ text: characters.slice(cursor).join(''), highlighted: false })
    }

    if (parts.length === 0 && characters.length > 0) {
        parts.push({ text: characters.join(''), highlighted: false })
    }

    return parts
})
</script>

<template>
    <p v-if="props.text !== null" class="search-snippet">
        <template v-for="(segment, index) in segments" :key="`${index}-${segment.text}`">
            <mark v-if="segment.highlighted">{{ segment.text }}</mark>
            <template v-else>{{ segment.text }}</template>
        </template>
    </p>
</template>

<style scoped>
.search-snippet {
    margin: 0;
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}

.search-snippet mark {
    color: inherit;
    background: var(--semantic-evidence-highlight);
}
</style>
