<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseBottomSheet from '@/components/common/BaseBottomSheet.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import SearchFilterFields from '@/components/search/SearchFilterFields.vue'
import type {
    RetrievalMethod,
    SearchFilterOptions,
    SearchFilters as SearchFilterValues,
    SearchResultType,
    SearchSort,
} from '@/types/search.types'

const props = defineProps<{
    appliedFilters: SearchFilterValues
    draftFilters: SearchFilterValues
    draftSort: SearchSort
    method: RetrievalMethod
    resultType: SearchResultType
    options: SearchFilterOptions
}>()

const emit = defineEmits<{
    'update:draftFilters': [filters: SearchFilterValues]
    'update:draftSort': [sort: SearchSort]
    apply: [filters: SearchFilterValues, sort: SearchSort]
    cancel: []
    'remove-filter': [field: keyof SearchFilterValues]
}>()

const mobileOpen = ref(false)
const closeReason = ref<'apply' | 'cancel' | null>(null)

const activeFilters = computed(() => {
    const fields: Array<{
        key: keyof SearchFilterValues
        label: string
        value: string | null
        options: SearchFilterOptions[keyof SearchFilterValues]
    }> = [
        {
            key: 'categoryId',
            label: 'Category',
            value: props.appliedFilters.categoryId,
            options: props.options.categoryId,
        },
        {
            key: 'districtId',
            label: 'District',
            value: props.appliedFilters.districtId,
            options: props.options.districtId,
        },
        {
            key: 'publisherId',
            label: 'Publisher',
            value: props.appliedFilters.publisherId,
            options: props.options.publisherId,
        },
        {
            key: 'documentTypeId',
            label: 'Document type',
            value: props.appliedFilters.documentTypeId,
            options: props.options.documentTypeId,
        },
    ]

    return fields.flatMap((field) => {
        if (!field.value) return []

        return [
            {
                key: field.key,
                label: `${field.label}: ${
                    field.options.find((option) => option.value === field.value)?.label ??
                    'selection unavailable'
                }`,
            },
        ]
    })
})

function clearDraft() {
    emit('update:draftFilters', {
        categoryId: null,
        districtId: null,
        publisherId: null,
        documentTypeId: null,
    })
    emit('update:draftSort', 'relevance')
}

function applyFilters() {
    emit('apply', props.draftFilters, props.draftSort)
    if (mobileOpen.value) {
        closeReason.value = 'apply'
        mobileOpen.value = false
    }
}

function closeMobile() {
    closeReason.value = 'cancel'
    mobileOpen.value = false
}

function handleMobileOpenChange(open: boolean) {
    if (!open && mobileOpen.value && closeReason.value === null) {
        closeReason.value = 'cancel'
    }
    mobileOpen.value = open
}

function handleMobileClosed() {
    if (closeReason.value !== 'apply') emit('cancel')
    closeReason.value = null
}
</script>

<template>
    <aside class="search-filters" aria-label="Search filters">
        <div class="search-filters__desktop">
            <h2>Filters</h2>
            <SearchFilterFields
                id-prefix="desktop-search-filter"
                :filters="props.draftFilters"
                :sort="props.draftSort"
                :method="props.method"
                :result-type="props.resultType"
                :options="props.options"
                @update:filters="emit('update:draftFilters', $event)"
                @update:sort="emit('update:draftSort', $event)"
            />
            <div class="search-filters__actions">
                <BaseButton variant="outline" @click="clearDraft">Clear all</BaseButton>
                <BaseButton @click="applyFilters">Apply filters</BaseButton>
            </div>
        </div>

        <div class="search-filters__mobile">
            <BaseButton variant="outline" @click="mobileOpen = true">Filters and sort</BaseButton>
            <BaseBottomSheet
                :open="mobileOpen"
                title="Filters and sorting"
                description="Choose options, then apply them together."
                @update:open="handleMobileOpenChange"
                @closed="handleMobileClosed"
            >
                <SearchFilterFields
                    id-prefix="mobile-search-filter"
                    :filters="props.draftFilters"
                    :sort="props.draftSort"
                    :method="props.method"
                    :result-type="props.resultType"
                    :options="props.options"
                    @update:filters="emit('update:draftFilters', $event)"
                    @update:sort="emit('update:draftSort', $event)"
                />
                <template #footer>
                    <BaseButton variant="outline" @click="clearDraft">Clear all</BaseButton>
                    <BaseButton variant="outline" @click="closeMobile">Cancel</BaseButton>
                    <BaseButton @click="applyFilters">Apply filters</BaseButton>
                </template>
            </BaseBottomSheet>
        </div>

        <ul
            v-if="activeFilters.length > 0"
            class="search-filters__active"
            aria-label="Active filters"
        >
            <li v-for="filter in activeFilters" :key="filter.key">
                <span>{{ filter.label }}</span>
                <BaseButton
                    variant="text"
                    size="small"
                    :aria-label="`Remove ${filter.label}`"
                    @click="emit('remove-filter', filter.key)"
                >
                    Remove
                </BaseButton>
            </li>
        </ul>
    </aside>
</template>

<style scoped>
.search-filters {
    min-width: 0;
}

.search-filters__desktop {
    display: grid;
    gap: var(--space-4);
}

.search-filters__desktop h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.search-filters__mobile {
    display: none;
}

.search-filters__actions {
    display: grid;
    gap: var(--space-2);
}

.search-filters__active {
    display: grid;
    gap: var(--space-2);
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
}

.search-filters__active li {
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

@media (max-width: 47.999rem) {
    .search-filters__desktop {
        display: none;
    }

    .search-filters__mobile {
        display: block;
    }
}
</style>
