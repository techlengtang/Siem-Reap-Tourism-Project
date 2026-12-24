import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import SearchView from '@/views/SearchView.vue'
import { SEARCH_MOCK_FILTER_OPTIONS, createSearchMockProvider } from '@/mocks/searchMockProvider'
import { ServiceError } from '@/services/apiError'
import { searchService } from '@/services/searchService'

async function mountSearch(initialPath = '/search') {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/search', name: 'search', component: SearchView },
            { path: '/explore', name: 'explore', component: SearchView },
            { path: '/documents/:documentId', name: 'document-details', component: SearchView },
        ],
    })
    await router.push(initialPath)
    await router.isReady()
    const wrapper = mount(SearchView, { global: { plugins: [createPinia(), router] } })
    await flushPromises()

    return { wrapper, router }
}

describe('SearchView route integration', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        const provider = createSearchMockProvider()
        vi.spyOn(searchService, 'search').mockImplementation((request, signal) =>
            provider.search(request, signal),
        )
        vi.spyOn(searchService, 'getFilterOptions').mockResolvedValue(SEARCH_MOCK_FILTER_OPTIONS)
    })

    it('restores a direct URL once and submits draft edits only on Search', async () => {
        const { wrapper, router } = await mountSearch('/search?q=fixture%3Aall')

        expect(searchService.search).toHaveBeenCalledTimes(1)
        expect(wrapper.get('#search-query').element).toHaveProperty('value', 'fixture:all')
        expect(wrapper.text()).toContain('Results for “fixture:all”')

        await wrapper.get('input[value="boolean"]').setValue(true)
        expect(searchService.search).toHaveBeenCalledTimes(1)
        await wrapper.get('form[role="search"]').trigger('submit')
        await flushPromises()

        expect(router.currentRoute.value.query).toMatchObject({
            q: 'fixture:all',
            method: 'boolean',
        })
        expect(searchService.search).toHaveBeenCalledTimes(2)
        expect(searchService.search).toHaveBeenLastCalledWith(
            expect.objectContaining({ method: 'boolean' }),
            expect.any(AbortSignal),
        )
    })

    it('keeps Boolean helper edits local until submitted', async () => {
        const { wrapper } = await mountSearch('/search?q=fixture%3Aall&method=boolean')

        expect(searchService.search).toHaveBeenCalledTimes(1)
        await wrapper.get('button[aria-label="Insert AND operator"]').trigger('click')
        expect(searchService.search).toHaveBeenCalledTimes(1)
        expect(wrapper.get('#search-query').element).toHaveProperty('value', 'fixture:all AND ')
    })

    it('applies filters and result mode through URL state and loads the matching request', async () => {
        const { wrapper, router } = await mountSearch('/search?q=fixture%3Aall')

        await wrapper.get('#desktop-search-filter-category').setValue('fixture-category-nature')
        expect(searchService.search).toHaveBeenCalledTimes(1)
        const applyButton = wrapper
            .findAll('button')
            .find((button) => button.text().includes('Apply filters'))
        if (!applyButton) throw new Error('Expected the filter apply action')
        await applyButton.trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.query.category).toBe('fixture-category-nature')
        expect(searchService.search).toHaveBeenCalledTimes(2)
        expect(searchService.search).toHaveBeenLastCalledWith(
            expect.objectContaining({
                filters: expect.objectContaining({ categoryId: 'fixture-category-nature' }),
                page: 1,
            }),
            expect.any(AbortSignal),
        )

        await wrapper.get('input[value="documents"]').setValue(true)
        await flushPromises()
        expect(router.currentRoute.value.query.type).toBe('documents')
        expect(searchService.search).toHaveBeenCalledTimes(3)
    })

    it('distinguishes a successful empty result from unavailable production service', async () => {
        const empty = await mountSearch('/search?q=fixture%3Aempty')
        expect(empty.wrapper.text()).toContain('No matching results')
        expect(empty.wrapper.text()).toContain('No results for “fixture:empty”')
        expect(empty.wrapper.text()).not.toContain('Search is unavailable')
        empty.wrapper.unmount()

        vi.spyOn(searchService, 'search').mockRejectedValueOnce(
            new ServiceError({ kind: 'config', message: 'private config' }),
        )
        const unavailable = await mountSearch('/search?q=fixture%3Aunavailable')
        expect(unavailable.wrapper.text()).toContain('Search is unavailable')
        expect(unavailable.wrapper.text()).not.toContain('private config')
    })

    it('switches modes without refetching Search or submitting a question', async () => {
        const { wrapper, router } = await mountSearch('/search?q=fixture%3Aall')
        expect(searchService.search).toHaveBeenCalledTimes(1)

        await wrapper.get('.search-mode button:nth-child(2)').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.query).toMatchObject({ q: 'fixture:all', mode: 'ask' })
        expect(wrapper.findAll('.search-mode button')[1]?.attributes('aria-pressed')).toBe('true')
        expect(searchService.search).toHaveBeenCalledTimes(1)

        await wrapper.get('.search-mode button:nth-child(1)').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.query.mode).toBeUndefined()
        expect(searchService.search).toHaveBeenCalledTimes(1)
    })

    it('does not run traditional Search for a direct Ask URL', async () => {
        const { wrapper, router } = await mountSearch('/search?mode=ask&q=fixture%3Aall')

        expect(router.currentRoute.value.query.mode).toBe('ask')
        expect(wrapper.findAll('.search-mode button')[1]?.attributes('aria-pressed')).toBe('true')
        expect(searchService.search).not.toHaveBeenCalled()
        expect(wrapper.get('[aria-pressed="true"]').text()).toContain('Ask Angkor')
    })

    it('preserves unsubmitted Search drafts across mode changes', async () => {
        const { wrapper, router } = await mountSearch('/search')
        await wrapper.get('#search-query').setValue('draft query')
        await wrapper.get('input[value="boolean"]').setValue(true)

        await wrapper.get('.search-mode button:nth-child(2)').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.query.mode).toBe('ask')
        expect(searchService.search).not.toHaveBeenCalled()

        await wrapper.get('.search-mode button:nth-child(1)').trigger('click')
        await flushPromises()
        expect(wrapper.get('#search-query').element).toHaveProperty('value', 'draft query')
        expect(wrapper.get('input[value="boolean"]').element).toHaveProperty('checked', true)
        expect(searchService.search).not.toHaveBeenCalled()
    })
})
