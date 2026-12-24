import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import CategoryDiscovery from '@/components/home/CategoryDiscovery.vue'
import { ILLUSTRATED_DESTINATION_CATEGORIES } from '@/constants/destinationCategories'
import { categoryArtwork } from '@/mocks/categoryArtworkMockProvider'

const mocks = vi.hoisted(() => ({
    getDevelopmentCategoryArtwork: vi.fn(),
}))

vi.mock('@/services/categoryArtworkService', () => ({
    getDevelopmentCategoryArtwork: mocks.getDevelopmentCategoryArtwork,
}))

const emptyView = { template: '<div />' }

function createTestRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/explore', name: 'explore', component: emptyView },
        ],
    })
}

async function mountCategoryDiscovery(artwork: typeof categoryArtwork | Record<string, never>) {
    mocks.getDevelopmentCategoryArtwork.mockResolvedValue(artwork)
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(CategoryDiscovery, { global: { plugins: [router] } })
    await flushPromises()

    return { router, wrapper }
}

describe('category discovery', () => {
    it('maps the eight canonical categories to the approved display labels and copy', () => {
        expect(
            ILLUSTRATED_DESTINATION_CATEGORIES.map(({ canonicalValue, label }) => [
                canonicalValue,
                label,
            ]),
        ).toEqual([
            ['Temple and Archaeological Site', 'Temples & Archaeology'],
            ['Natural Attraction', 'Nature'],
            ['Historical Landmark', 'Historical Landmarks'],
            ['Museum and Cultural Heritage', 'Museums & Heritage'],
            ['Village and Community Tourism', 'Villages & Communities'],
            ['Market and Shopping', 'Markets & Shopping'],
            ['Religious Site', 'Religious Sites'],
            ['Arts and Cultural Experience', 'Arts & Culture'],
        ])
        expect(ILLUSTRATED_DESTINATION_CATEGORIES.every(({ description }) => description)).toBe(
            true,
        )
    })

    it('renders eight illustrated navigation tiles and one separate Other link', async () => {
        const { wrapper } = await mountCategoryDiscovery(categoryArtwork)
        const links = wrapper.findAll('a')

        expect(links).toHaveLength(9)
        expect(wrapper.findAll('.category-tile')).toHaveLength(8)
        expect(wrapper.text()).toContain('Explore other attractions')
        expect(new Set(links.map((link) => link.attributes('href'))).size).toBe(9)
        expect(wrapper.find('nav').attributes('aria-label')).toBe('Explore destination categories')
    })

    it('navigates using the canonical category value and exposes each link name', async () => {
        const { router, wrapper } = await mountCategoryDiscovery(categoryArtwork)
        const natureLink = wrapper
            .findAll('.category-tile')
            .find((link) => link.text().includes('Nature'))

        expect(natureLink?.attributes('aria-label')).toContain(
            'Discover waterfalls, forests and peaceful natural landscapes.',
        )
        await natureLink?.trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('explore')
        expect(router.currentRoute.value.query.category).toBe('Natural Attraction')
    })

    it('navigates the separate Other Attractions link with the canonical Other value', async () => {
        const { router, wrapper } = await mountCategoryDiscovery(categoryArtwork)

        await wrapper.find('.category-discovery__other').trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('explore')
        expect(router.currentRoute.value.query.category).toBe('Other')
    })

    it('keeps category descriptions and navigation available when artwork is missing or fails', async () => {
        const { wrapper } = await mountCategoryDiscovery({})

        expect(wrapper.find('.category-tile--fallback').exists()).toBe(true)
        expect(wrapper.find('.category-tile__description').text()).toContain('ancient temples')

        mocks.getDevelopmentCategoryArtwork.mockResolvedValue({
            'Temple and Archaeological Site': categoryArtwork['Temple and Archaeological Site'],
        })
        const second = createTestRouter()
        await second.push('/')
        await second.isReady()
        const failedImageWrapper = mount(CategoryDiscovery, {
            global: { plugins: [second] },
        })
        await flushPromises()
        await failedImageWrapper.find('.category-tile__image img').trigger('error')

        expect(failedImageWrapper.find('.category-tile--fallback').exists()).toBe(true)
        expect(failedImageWrapper.find('.category-tile').attributes('href')).toContain('/explore')
        expect(failedImageWrapper.text()).toContain('Explore category')
    })

    it('keeps all temporary image sources and attribution metadata in development fixtures', () => {
        const entries = Object.values(categoryArtwork)

        expect(entries).toHaveLength(8)
        expect(
            entries.every(
                (entry) =>
                    entry?.temporary === true &&
                    entry.imageUrl.startsWith(
                        'https://thumb.wikimedia.org/wikipedia/commons/thumb/',
                    ) &&
                    entry.sourcePageUrl.startsWith('https://commons.wikimedia.org/') &&
                    entry.creator.length > 0 &&
                    entry.attributionText.length > 0 &&
                    entry.licenseUrl.startsWith('https://') &&
                    entry.imageDescription.length > 0,
            ),
        ).toBe(true)
    })
})
