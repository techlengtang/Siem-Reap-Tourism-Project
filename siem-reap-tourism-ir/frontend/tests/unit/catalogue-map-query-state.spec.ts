import { flushPromises } from '@vue/test-utils'
import { createApp, defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia } from 'pinia'

import { useCatalogueQueryState } from '@/composables/useCatalogueQueryState'
import { useCatalogueStore } from '@/stores/useCatalogueStore'
import type { CataloguePage, CatalogueQuery } from '@/types/catalogue.types'

const api = vi.hoisted(() => ({ getPage: vi.fn() }))

vi.mock('@/services/destinationCatalogueService', () => ({
    destinationCatalogueService: { getPage: api.getPage },
}))

describe('Explore map URL state', () => {
    beforeEach(() => {
        api.getPage.mockReset()
    })

    it('restores catalogue filters and accumulated pages for direct map URLs', async () => {
        api.getPage.mockImplementation(async (query: CatalogueQuery): Promise<CataloguePage> => ({
            items: [
                {
                    id: `destination-${query.page}`,
                    slug: `destination-${query.page}`,
                    nameEn: `Destination ${query.page}`,
                    category: 'Natural Attraction',
                    district: { id: 'district-puok', name: 'Puok' },
                    coverImage: null,
                },
            ],
            page: query.page,
            limit: 12,
            totalItems: 13,
            totalPages: 2,
            hasNext: query.page === 1,
            source: 'development-mock',
        }))

        const router = createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/explore', name: 'explore', component: { template: '<div />' } }],
        })
        await router.push(
            '/explore?q=waterfall&category=Natural%20Attraction&district=Puok&sort=name_asc&page=2&view=map',
        )
        await router.isReady()

        let catalogueState: ReturnType<typeof useCatalogueQueryState> | undefined
        const Harness = defineComponent({
            setup() {
                catalogueState = useCatalogueQueryState()
                return () => h('div')
            },
        })
        const app = createApp(Harness)
        const pinia = createPinia()
        app.use(pinia)
        app.use(router)
        app.mount(document.createElement('div'))
        await flushPromises()

        expect(api.getPage).toHaveBeenCalledTimes(2)
        expect(api.getPage.mock.calls.map(([query]) => query.page)).toEqual([1, 2])
        expect(router.currentRoute.value.query).toMatchObject({
            q: 'waterfall',
            category: 'Natural Attraction',
            district: 'Puok',
            sort: 'name_asc',
            page: '2',
            view: 'map',
        })

        const store = useCatalogueStore(pinia)
        expect(store.items.map((destination) => destination.id)).toEqual([
            'destination-1',
            'destination-2',
        ])

        await catalogueState?.updateView('grid')
        await flushPromises()
        expect(router.currentRoute.value.query).toMatchObject({
            q: 'waterfall',
            category: 'Natural Attraction',
            district: 'Puok',
            sort: 'name_asc',
            page: '2',
        })
        expect(router.currentRoute.value.query.view).toBeUndefined()
        expect(api.getPage).toHaveBeenCalledTimes(2)

        await catalogueState?.updateView('map')
        await flushPromises()
        expect(router.currentRoute.value.query.view).toBe('map')
        expect(api.getPage).toHaveBeenCalledTimes(2)

        await router.back()
        await flushPromises()
        expect(router.currentRoute.value.query.view).toBeUndefined()
        expect(store.items.map((destination) => destination.id)).toEqual([
            'destination-1',
            'destination-2',
        ])
        expect(api.getPage).toHaveBeenCalledTimes(2)

        app.unmount()
    })
})
