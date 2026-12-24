<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'

const props = withDefaults(
    defineProps<{
        currentPage: number
        totalPages: number
        disabled?: boolean
        label?: string
    }>(),
    { disabled: false, label: 'Pagination' },
)

const emit = defineEmits<{
    'page-change': [page: number]
}>()

const pageItems = computed(() => {
    const total = Math.max(0, Math.floor(props.totalPages))
    if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

    const current = Math.min(Math.max(1, Math.floor(props.currentPage)), total)
    const pages = new Set([1, total, current - 1, current, current + 1])
    const ordered = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
    const items: Array<number | 'ellipsis'> = []

    ordered.forEach((page, index) => {
        if (index > 0 && page - ordered[index - 1] > 1) items.push('ellipsis')
        items.push(page)
    })

    return items
})

const normalizedCurrent = computed(() =>
    Math.min(Math.max(1, Math.floor(props.currentPage)), Math.max(1, Math.floor(props.totalPages))),
)

function changePage(page: number) {
    const total = Math.max(0, Math.floor(props.totalPages))
    if (!props.disabled && page >= 1 && page <= total && page !== props.currentPage) {
        emit('page-change', page)
    }
}
</script>

<template>
    <nav v-if="totalPages > 0" class="base-pagination" :aria-label="label">
        <BaseButton
            class="base-pagination__edge"
            variant="outline"
            size="small"
            :disabled="disabled || normalizedCurrent <= 1"
            :aria-label="`Go to previous page`"
            @click="changePage(normalizedCurrent - 1)"
        >
            Previous
        </BaseButton>
        <ol class="base-pagination__pages">
            <li v-for="(page, index) in pageItems" :key="`${page}-${index}`">
                <span
                    v-if="page === 'ellipsis'"
                    class="base-pagination__ellipsis"
                    aria-hidden="true"
                    >…</span
                >
                <button
                    v-else
                    class="base-pagination__page"
                    :class="{ 'is-current': page === normalizedCurrent }"
                    type="button"
                    :disabled="disabled"
                    :aria-label="`Go to page ${page}`"
                    :aria-current="page === normalizedCurrent ? 'page' : undefined"
                    @click="changePage(page)"
                >
                    {{ page }}
                </button>
            </li>
        </ol>
        <BaseButton
            class="base-pagination__edge"
            variant="outline"
            size="small"
            :disabled="disabled || normalizedCurrent >= totalPages"
            aria-label="Go to next page"
            @click="changePage(normalizedCurrent + 1)"
        >
            Next
        </BaseButton>
    </nav>
</template>

<style scoped>
.base-pagination,
.base-pagination__pages {
    display: flex;
    align-items: center;
    gap: var(--space-2);
}

.base-pagination__pages {
    min-width: 0;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    list-style: none;
}

.base-pagination__page,
.base-pagination__ellipsis {
    display: inline-grid;
    min-width: 44px;
    min-height: 44px;
    place-items: center;
    padding: var(--space-2);
}

.base-pagination__page {
    border: 1px solid transparent;
    border-radius: var(--radius-button);
    color: var(--semantic-text-primary);
    background: transparent;
    cursor: pointer;
}

.base-pagination__page:hover:not(:disabled) {
    background: var(--semantic-surface-secondary);
}

.base-pagination__page.is-current {
    color: var(--palette-white);
    background: var(--semantic-action-primary);
}

.base-pagination__page:disabled {
    color: var(--semantic-text-disabled);
    cursor: not-allowed;
}

.base-pagination__ellipsis {
    color: var(--semantic-text-secondary);
}

@media (max-width: 30rem) {
    .base-pagination {
        flex-wrap: wrap;
    }

    .base-pagination__edge {
        flex: 1 1 auto;
    }
}
</style>
