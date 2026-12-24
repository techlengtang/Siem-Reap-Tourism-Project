import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import FeaturedDestinations from '@/components/home/FeaturedDestinations.vue'
import { ServiceError } from '@/services/apiError'
import { getFeaturedDestinationsMock } from '@/mocks/featuredDestinationsMockProvider'

import type { FeaturedDestinationsResult } from '@/types/featuredDestination.types'

const mocks = vi.hoisted(() => ({
    getFeatured: vi.fn(),
}))

vi.mock('@/services/featuredDestinationsService', () => ({
    createFeaturedDestinationsService: () => ({ getFeatured: mocks.getFeatured }),
}))

const emptyView = { template: '<div />' }

function createTestRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/explore', name: 'explore', component: emptyView },
            { path: '/destinations/:slug', name: 'destination-details', component: emptyView },
        ],
    })
}

async function mountFeaturedDestinations() {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(FeaturedDestinations, { global: { plugins: [router] } })
    await flushPromises()

    return { router, wrapper }
}

describe('featured destination development fixtures', () => {
    it('contains six labeled demo records with HTTPS Commons photo sources and attribution', async () => {
        const result = await getFeaturedDestinationsMock()

        expect(result.source).toBe('development-mock')
        expect(result.items.map((destination) => destination.nameEn)).toEqual([
            'Angkor Wat',
            'Phnom Kulen',
            'Kampong Phluk',
            'Banteay Srei',
            'Angkor National Museum',
            'Tonle Sap',
        ])
        expect(result.items.map(({ detailsAvailable }) => detailsAvailable)).toEqual([
            true,
            false,
            true,
            false,
            true,
            false,
        ])
        expect(
            result.items.every(
                (destination) =>
                    destination.coverImage?.src?.startsWith('https://') &&
                    destination.photoAttribution?.sourcePageUrl.startsWith(
                        'https://commons.wikimedia.org/',
                    ) &&
                    destination.photoAttribution.photographer &&
                    destination.photoAttribution.licenseUrl.startsWith('https://'),
            ),
        ).toBe(true)
    })
})

describe('FeaturedDestinations', () => {
    it('renders at most six available records and labels them as unverified demo content', async () => {
        const response = await getFeaturedDestinationsMock()
        mocks.getFeatured.mockResolvedValue({
            ...response,
            items: [...response.items, ...response.items],
        } satisfies FeaturedDestinationsResult)

        const { wrapper } = await mountFeaturedDestinations()

        expect(wrapper.findAll('.destination-card')).toHaveLength(6)
        expect(wrapper.text()).not.toContain('Development mockup')
        expect(wrapper.find('details').exists()).toBe(false)
        wrapper.unmount()
    })

    it('renders the empty state when the provider returns no records', async () => {
        mocks.getFeatured.mockResolvedValue({ items: [], source: 'api' })

        const { wrapper } = await mountFeaturedDestinations()

        expect(wrapper.text()).toContain('No featured destinations yet')
        expect(wrapper.findAll('.destination-card')).toHaveLength(0)
        wrapper.unmount()
    })

    it('keeps the loading state until the provider responds', async () => {
        let resolveResponse: (response: FeaturedDestinationsResult) => void = () => undefined
        mocks.getFeatured.mockReturnValue(
            new Promise<FeaturedDestinationsResult>((resolve) => {
                resolveResponse = resolve
            }),
        )
        const router = createTestRouter()
        await router.push('/')
        await router.isReady()
        const wrapper = mount(FeaturedDestinations, { global: { plugins: [router] } })

        expect(wrapper.get('[aria-busy="true"]').findAll('.base-skeleton')).toHaveLength(18)
        resolveResponse({ items: [], source: 'api' })
        await flushPromises()
        expect(wrapper.text()).toContain('No featured destinations yet')
        wrapper.unmount()
    })

    it('renders fewer than six provider records without inventing additional cards', async () => {
        const response = await getFeaturedDestinationsMock()
        mocks.getFeatured.mockResolvedValue({
            items: response.items.slice(0, 2),
            source: 'api',
        })

        const { wrapper } = await mountFeaturedDestinations()

        expect(wrapper.findAll('.destination-card')).toHaveLength(2)
        expect(wrapper.text()).not.toContain('Demonstration content')
        wrapper.unmount()
    })

    it('renders a provider error and offers a retry only when the error is retryable', async () => {
        mocks.getFeatured
            .mockRejectedValueOnce(
                new ServiceError({
                    kind: 'network',
                    message: 'The service is unreachable.',
                    retryable: true,
                }),
            )
            .mockResolvedValueOnce({ items: [], source: 'api' })

        const { wrapper } = await mountFeaturedDestinations()

        expect(wrapper.text()).toContain('The service is unreachable.')
        await wrapper.get('.base-button').trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain('No featured destinations yet')
        expect(mocks.getFeatured).toHaveBeenCalledTimes(2)
        wrapper.unmount()
    })

    it('navigates destination titles and the section action to their existing named routes', async () => {
        const response = await getFeaturedDestinationsMock()
        mocks.getFeatured.mockResolvedValue(response)

        const { router, wrapper } = await mountFeaturedDestinations()
        await wrapper.get('.destination-card__title-link').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('destination-details')
        expect(router.currentRoute.value.params.slug).toBe('angkor-wat')

        await wrapper.get('.featured-destinations__explore').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('explore')
        wrapper.unmount()
    })

    it('does not link featured records whose exact identity is absent from the details catalogue', async () => {
        const response = await getFeaturedDestinationsMock()
        mocks.getFeatured.mockResolvedValue(response)

        const { wrapper } = await mountFeaturedDestinations()
        const titleLinks = wrapper.findAll('.destination-card__title-link')

        expect(titleLinks.map((link) => link.text().trim())).toEqual([
            'Angkor Wat',
            'Kampong Phluk',
            'Angkor National Museum',
        ])
        expect(wrapper.text()).toContain('Phnom Kulen')
        expect(wrapper.text()).toContain('Banteay Srei')
        expect(wrapper.text()).toContain('Tonle Sap')
        wrapper.unmount()
    })
})
