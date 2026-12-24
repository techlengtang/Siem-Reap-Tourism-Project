<script setup lang="ts">
import { computed } from 'vue'

import BaseSelect from '@/components/common/BaseSelect.vue'
import FormField from '@/components/common/FormField.vue'
import type { SelectOption } from '@/types/form.types'
import type {
    RetrievalMethod,
    SearchFilterOptions,
    SearchFilters as SearchFilterValues,
    SearchResultType,
    SearchSort,
} from '@/types/search.types'

const props = defineProps<{
    idPrefix: string
    filters: SearchFilterValues
    sort: SearchSort
    method: RetrievalMethod
    resultType: SearchResultType
    options: SearchFilterOptions
}>()

const emit = defineEmits<{
    'update:filters': [filters: SearchFilterValues]
    'update:sort': [sort: SearchSort]
}>()

function optionsWithUnknownValue(
    values: readonly SelectOption<string>[],
    selected: string | null,
    fieldLabel: string,
): SelectOption<string>[] {
    if (!selected || values.some((option) => option.value === selected)) return [...values]

    return [{ value: selected, label: `Selected ${fieldLabel} unavailable` }, ...values]
}

function updateFilter(field: keyof SearchFilterValues, value: string | null) {
    emit('update:filters', { ...props.filters, [field]: value })
}

function updateSort(value: SearchSort | null) {
    if (value) emit('update:sort', value)
}

const sortOptions = computed<SelectOption<SearchSort>[]>(() => {
    const options: SelectOption<SearchSort>[] = [
        {
            value: 'relevance',
            label: props.method === 'boolean' ? 'Alphabetical' : 'Relevance',
        },
    ]

    if (props.method !== 'boolean') {
        options.push({ value: 'name_asc', label: 'Name A–Z' })
    }
    options.push({ value: 'name_desc', label: 'Name Z–A' })

    if (props.resultType === 'destinations') {
        options.push({ value: 'most_matching_documents', label: 'Most matching documents' })
    }

    return options
})

const emptyOptionGroups = computed(() =>
    [
        { label: 'categories', options: props.options.categoryId },
        { label: 'districts', options: props.options.districtId },
        { label: 'publishers', options: props.options.publisherId },
        { label: 'document types', options: props.options.documentTypeId },
    ]
        .filter((group) => group.options.length === 0)
        .map((group) => group.label),
)
</script>

<template>
    <div class="search-filter-fields">
        <FormField :id="`${props.idPrefix}-category`" label="Category">
            <template #default="{ controlProps }">
                <BaseSelect
                    v-bind="controlProps"
                    :model-value="props.filters.categoryId"
                    :options="
                        optionsWithUnknownValue(
                            props.options.categoryId,
                            props.filters.categoryId,
                            'category',
                        )
                    "
                    placeholder="Any category"
                    :disabled="props.options.categoryId.length === 0"
                    @update:model-value="updateFilter('categoryId', $event)"
                />
            </template>
        </FormField>
        <FormField :id="`${props.idPrefix}-district`" label="District">
            <template #default="{ controlProps }">
                <BaseSelect
                    v-bind="controlProps"
                    :model-value="props.filters.districtId"
                    :options="
                        optionsWithUnknownValue(
                            props.options.districtId,
                            props.filters.districtId,
                            'district',
                        )
                    "
                    placeholder="Any district"
                    :disabled="props.options.districtId.length === 0"
                    @update:model-value="updateFilter('districtId', $event)"
                />
            </template>
        </FormField>
        <FormField :id="`${props.idPrefix}-publisher`" label="Publisher">
            <template #default="{ controlProps }">
                <BaseSelect
                    v-bind="controlProps"
                    :model-value="props.filters.publisherId"
                    :options="
                        optionsWithUnknownValue(
                            props.options.publisherId,
                            props.filters.publisherId,
                            'publisher',
                        )
                    "
                    placeholder="Any publisher"
                    :disabled="props.options.publisherId.length === 0"
                    @update:model-value="updateFilter('publisherId', $event)"
                />
            </template>
        </FormField>
        <FormField :id="`${props.idPrefix}-document-type`" label="Document type">
            <template #default="{ controlProps }">
                <BaseSelect
                    v-bind="controlProps"
                    :model-value="props.filters.documentTypeId"
                    :options="
                        optionsWithUnknownValue(
                            props.options.documentTypeId,
                            props.filters.documentTypeId,
                            'document type',
                        )
                    "
                    placeholder="Any document type"
                    :disabled="props.options.documentTypeId.length === 0"
                    @update:model-value="updateFilter('documentTypeId', $event)"
                />
            </template>
        </FormField>
        <FormField :id="`${props.idPrefix}-sort`" label="Sort results">
            <template #default="{ controlProps }">
                <BaseSelect
                    v-bind="controlProps"
                    :model-value="props.sort"
                    :options="sortOptions"
                    @update:model-value="updateSort"
                />
            </template>
        </FormField>
        <p v-if="emptyOptionGroups.length > 0" class="search-filter-fields__unavailable">
            Options unavailable for {{ emptyOptionGroups.join(', ') }}.
        </p>
    </div>
</template>

<style scoped>
.search-filter-fields {
    display: grid;
    min-width: 0;
    gap: var(--space-4);
}

.search-filter-fields__unavailable {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}
</style>
