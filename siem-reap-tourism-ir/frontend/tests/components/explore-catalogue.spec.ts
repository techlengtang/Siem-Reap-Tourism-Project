import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import ExploreCatalogueView from '@/views/ExploreCatalogueView.vue'
import type { CatalogueDestination } from '@/types/catalogue.types'

const mocks = vi.hoisted(() => ({
    updateQuery: vi.fn(),
    updateView: vi.fn(),
    loadMore: vi.fn(),
    store: {
        query: { page: 1 },
        items: [] as CatalogueDestination[],
        totalItems: 24,
        hasNext: false,
        isLoading: false,
        isLoadingMore: false,
        error: null,
        moreError: null,
        source: null as 'development-mock' | 'api' | null,
        load: vi.fn(),
        loadMore: vi.fn(),
    },
    query: {
        value: {
            name: '',
            category: null,
            district: null,
            sort: 'curated',
            page: 1,
            limit: 12,
            view: 'grid',
        },
    },
}))

vi.mock('@/composables/useCatalogueQueryState', () => ({
    useCatalogueQueryState: () => ({
        query: mocks.query,
        updateQuery: mocks.updateQuery,
        updateView: mocks.updateView,
        loadMore: mocks.loadMore,
    }),
}))

vi.mock('@/stores/useCatalogueStore', () => ({
    useCatalogueStore: () => mocks.store,
}))

const emptyView = { template: '<div />' }

function createRouterForExplore() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/explore', name: 'explore', component: ExploreCatalogueView },
            { path: '/destinations/:slug', name: 'destination-details', component: emptyView },
            { path: '/', name: 'home', component: emptyView },
        ],
    })
}

async function mountExplore(
    initialPath = '/explore',
    source: 'development-mock' | null = 'development-mock',
    items: CatalogueDestination[] = [],
) {
    mocks.store.items = items
    mocks.store.totalItems = 24
    mocks.store.source = source
    mocks.store.error = null
    mocks.store.moreError = null
    mocks.store.hasNext = false
    mocks.query.value = {
        name: '',
        category: null,
        district: null,
        sort: 'curated',
        page: 1,
        limit: 12,
        view: 'grid',
    }
    mocks.updateQuery.mockClear()
    mocks.loadMore.mockClear()

    const router = createRouterForExplore()
    await router.push(initialPath)
    await router.isReady()
    const wrapper = mount(ExploreCatalogueView, { global: { plugins: [router] } })
    await flushPromises()
    return { router, wrapper }
}

describe('Explore catalogue interface', () => {
    it('renders the catalogue heading and all canonical category choices', async () => {
        const { wrapper } = await mountExplore()

        expect(wrapper.get('h1').text()).toBe('Explore Siem Reap.')
        expect(wrapper.findAll('.category-selector__item')).toHaveLength(10)
        expect(wrapper.text()).not.toContain(
            'Preliminary destination candidates for development review',
        )
        expect(wrapper.find('.explore-content').attributes('style')).toBeUndefined()
        wrapper.unmount()
    })

    it('updates the exact canonical category and debounced name query', async () => {
        vi.useFakeTimers()
        const { wrapper } = await mountExplore()

        await wrapper.get('.category-selector__item:nth-child(3)').trigger('click')
        expect(mocks.updateQuery).toHaveBeenCalledWith({ category: 'Natural Attraction' })

        await wrapper.get('input[placeholder="Find a destination"]').setValue('  waterfall  ')
        await vi.advanceTimersByTimeAsync(250)
        expect(mocks.updateQuery).toHaveBeenCalledWith({ name: 'waterfall' }, true)
        vi.useRealTimers()
        wrapper.unmount()
    })

    it('opens advanced district filters without a visible Cancel action', async () => {
        const { wrapper } = await mountExplore()

        await wrapper.get('.catalogue-toolbar .base-button').trigger('click')
        await flushPromises()

        expect(document.body.textContent).toContain('Advanced filters')
        expect(document.body.textContent).toContain('District')
        expect(document.body.textContent).not.toMatch(/\bCancel\b/)
        wrapper.unmount()
    })

    it('requests map mode through URL state while keeping map code unloaded in Grid mode', async () => {
        const { wrapper } = await mountExplore()

        await wrapper.get('.view-switch button:nth-child(2)').trigger('click')

        expect(mocks.updateView).toHaveBeenCalledWith('map')
        expect(wrapper.find('.destination-map-test').exists()).toBe(false)
        wrapper.unmount()
    })

    it('keeps map mode unavailable when no catalogue provider is active', async () => {
        const { wrapper } = await mountExplore('/explore?view=map', null)

        expect(wrapper.text()).toContain('Map view is unavailable')
        expect(wrapper.text()).toContain('Continue to grid')
        wrapper.unmount()
    })

    it('shows the selected map destination preview, dismisses it and opens its exact detail route', async () => {
        const destination: CatalogueDestination = {
            id: 'DEST001',
            slug: 'angkor-wat',
            nameEn: 'Angkor Wat',
            category: 'Temple and Archaeological Site',
            categoryLabel: 'Temples & Archaeology',
            district: null,
            coverImage: {
                src: 'https://example.org/angkor-wat.webp',
                altText: 'Angkor Wat temple complex',
                width: 800,
                height: 600,
            },
            coordinates: { latitude: 13.412472, longitude: 103.866083 },
            coordinateVerification: 'preliminary',
        }
        const { router, wrapper } = await mountExplore('/explore?view=map', 'development-mock', [
            destination,
        ])

        await wrapper.get('.map-location-action').trigger('click')
        expect(wrapper.get('.map-preview h2').text()).toBe('Angkor Wat')
        expect(wrapper.get('.map-preview img').attributes('alt')).toBe('Angkor Wat temple complex')

        await wrapper.get('.map-preview__dismiss').trigger('click')
        expect(wrapper.find('.map-preview').exists()).toBe(false)

        await wrapper.get('.map-location-action').trigger('click')
        await wrapper.get('.map-preview a').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('destination-details')
        expect(router.currentRoute.value.params.slug).toBe('angkor-wat')
        wrapper.unmount()
    })
})
