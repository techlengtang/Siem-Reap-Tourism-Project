import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SearchFilterFields from '@/components/search/SearchFilterFields.vue'
import SearchFilters from '@/components/search/SearchFilters.vue'
import { SEARCH_MOCK_FILTER_OPTIONS } from '@/mocks/searchMockProvider'
import type { SearchFilters as FilterValues } from '@/types/search.types'

const noFilters: FilterValues = {
    categoryId: null,
    districtId: null,
    publisherId: null,
    documentTypeId: null,
}

describe('SearchFilterFields', () => {
    it('uses the nullable single-value contract and emits typed filter drafts', async () => {
        const wrapper = mount(SearchFilterFields, {
            props: {
                idPrefix: 'test-filter',
                filters: noFilters,
                sort: 'relevance',
                method: 'bm25',
                resultType: 'destinations',
                options: SEARCH_MOCK_FILTER_OPTIONS,
            },
        })

        expect(wrapper.findAll('select')).toHaveLength(5)
        await wrapper.get('#test-filter-category').setValue('fixture-category-nature')

        expect(wrapper.emitted('update:filters')?.[0]).toEqual([
            { ...noFilters, categoryId: 'fixture-category-nature' },
        ])
    })

    it('shows alphabetical Boolean ordering and only destination-supported matching-document sort', async () => {
        const wrapper = mount(SearchFilterFields, {
            props: {
                idPrefix: 'test-sort',
                filters: noFilters,
                sort: 'relevance',
                method: 'boolean',
                resultType: 'destinations',
                options: SEARCH_MOCK_FILTER_OPTIONS,
            },
        })

        const sortSelect = wrapper.get('#test-sort-sort')
        expect(sortSelect.text()).toContain('Alphabetical')
        expect(sortSelect.text()).toContain('Most matching documents')
        expect(sortSelect.text()).not.toContain('Name A–Z')

        await wrapper.setProps({ resultType: 'documents' })
        expect(sortSelect.text()).not.toContain('Most matching documents')
    })

    it('preserves unknown selected identifiers and reports missing option groups', () => {
        const wrapper = mount(SearchFilterFields, {
            props: {
                idPrefix: 'unknown-filter',
                filters: { ...noFilters, categoryId: 'existing-unknown-id' },
                sort: 'relevance',
                method: 'bm25',
                resultType: 'destinations',
                options: {
                    categoryId: [],
                    districtId: [],
                    publisherId: [],
                    documentTypeId: [],
                },
            },
        })

        expect((wrapper.get('#unknown-filter-category').element as HTMLSelectElement).value).toBe(
            'existing-unknown-id',
        )
        expect(wrapper.get('#unknown-filter-category').attributes('disabled')).toBeDefined()
        expect(wrapper.text()).toContain('Options unavailable for categories')
        expect(wrapper.text()).toContain('document types')
    })
})

describe('SearchFilters', () => {
    it('keeps filter drafts controlled and applies them as a single update', async () => {
        const wrapper = mount(SearchFilters, {
            props: {
                appliedFilters: noFilters,
                draftFilters: noFilters,
                draftSort: 'relevance',
                method: 'bm25',
                resultType: 'destinations',
                options: SEARCH_MOCK_FILTER_OPTIONS,
            },
        })

        await wrapper
            .get('.search-filters__desktop #desktop-search-filter-category')
            .setValue('fixture-category-nature')
        expect(wrapper.emitted('update:draftFilters')?.[0]).toEqual([
            { ...noFilters, categoryId: 'fixture-category-nature' },
        ])

        const nextDraft = { ...noFilters, categoryId: 'fixture-category-nature' }
        await wrapper.setProps({ draftFilters: nextDraft })
        const applyButton = wrapper
            .findAll('.search-filters__desktop button')
            .find((button) => button.text().includes('Apply filters'))
        expect(applyButton).toBeDefined()
        await applyButton?.trigger('click')
        expect(wrapper.emitted('apply')?.[0]).toEqual([nextDraft, 'relevance'])
    })

    it('offers individual removal for applied filters without discarding other fields', async () => {
        const applied: FilterValues = {
            ...noFilters,
            categoryId: 'fixture-category-nature',
            districtId: 'fixture-district-sample',
        }
        const wrapper = mount(SearchFilters, {
            props: {
                appliedFilters: applied,
                draftFilters: applied,
                draftSort: 'relevance',
                method: 'bm25',
                resultType: 'destinations',
                options: SEARCH_MOCK_FILTER_OPTIONS,
            },
        })

        await wrapper
            .get('button[aria-label="Remove Category: Natural Attraction"]')
            .trigger('click')
        expect(wrapper.emitted('remove-filter')).toEqual([['categoryId']])
    })

    it('provides a mobile filter entry point backed by the existing bottom sheet', () => {
        const wrapper = mount(SearchFilters, {
            props: {
                appliedFilters: noFilters,
                draftFilters: noFilters,
                draftSort: 'relevance',
                method: 'bm25',
                resultType: 'destinations',
                options: SEARCH_MOCK_FILTER_OPTIONS,
            },
        })

        expect(wrapper.text()).toContain('Filters and sort')
        expect(wrapper.findComponent({ name: 'BaseBottomSheet' }).exists()).toBe(true)
    })
})
