import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import CulturalStory from '@/components/home/CulturalStory.vue'
import MapDiscoverySection from '@/components/home/MapDiscoverySection.vue'
import TrustSection from '@/components/home/TrustSection.vue'

vi.mock('@/services/culturalStoryArtworkService', () => ({
    getDevelopmentCulturalStoryArtwork: vi.fn().mockResolvedValue({
        imageUrl: 'https://example.invalid/story.jpg',
        imageDescription: 'A paddy field near Siem Reap.',
        focalPosition: { x: 0.5, y: 0.5 },
    }),
}))

const placeholderView = { template: '<div />' }

function createRouterForSections() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/explore', name: 'explore', component: placeholderView },
            { path: '/about', name: 'about', component: placeholderView },
        ],
    })
}

describe('homepage editorial sections', () => {
    it('shows the cultural story and links to the existing Explore route', async () => {
        const router = createRouterForSections()
        const wrapper = mount(CulturalStory, { global: { plugins: [router] } })
        await flushPromises()

        expect(wrapper.get('h2').text()).toBe("There's more beyond Angkor.")
        expect(wrapper.get('img').attributes('src')).toBe('https://example.invalid/story.jpg')
        expect(wrapper.get('a').attributes('href')).toBe('/explore')

        wrapper.unmount()
    })

    it('uses the development-only local story artwork without claiming its provenance', async () => {
        const { culturalStoryArtwork } = await import('@/mocks/culturalStoryArtworkMockProvider')

        expect(culturalStoryArtwork.imageUrl).toContain('image')
        expect(culturalStoryArtwork.temporary).toBe(true)
        expect(culturalStoryArtwork.sourcePageUrl).toBeNull()
        expect(culturalStoryArtwork.creator).toBeNull()
        expect(culturalStoryArtwork.licenseName).toBeNull()
    })

    it('uses the shared image fallback when no development artwork is available', async () => {
        const { getDevelopmentCulturalStoryArtwork } =
            await import('@/services/culturalStoryArtworkService')
        vi.mocked(getDevelopmentCulturalStoryArtwork).mockResolvedValueOnce(null)

        const router = createRouterForSections()
        const wrapper = mount(CulturalStory, { global: { plugins: [router] } })
        await flushPromises()

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.text()).toContain('Countryside photography will be added')

        wrapper.unmount()
    })

    it('keeps the map unavailable in API mode and does not link to Explore', () => {
        vi.stubEnv('VITE_DATA_MODE', 'api')
        const wrapper = mount(MapDiscoverySection)

        expect(wrapper.get('h2').text()).toBe('A new adventure around every corner.')
        expect(wrapper.get('.map-discovery__availability').text()).toContain('coming soon')
        expect(wrapper.find('a').exists()).toBe(false)

        wrapper.unmount()
        vi.unstubAllEnvs()
    })

    it('links to map view only when development mock mode is explicitly enabled', async () => {
        vi.stubEnv('VITE_DATA_MODE', 'mock')
        const router = createRouterForSections()
        const wrapper = mount(MapDiscoverySection, { global: { plugins: [router] } })

        expect(wrapper.get('a').attributes('href')).toBe('/explore?view=map')
        await wrapper.get('a').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.query.view).toBe('map')

        wrapper.unmount()
        vi.unstubAllEnvs()
    })

    it('presents purpose-based trust information and links to About', () => {
        const router = createRouterForSections()
        const wrapper = mount(TrustSection, { global: { plugins: [router] } })

        expect(wrapper.findAll('article')).toHaveLength(3)
        expect(wrapper.text()).toContain('The project aims to make the origins')
        expect(wrapper.get('a').attributes('href')).toBe('/about')

        wrapper.unmount()
    })
})
