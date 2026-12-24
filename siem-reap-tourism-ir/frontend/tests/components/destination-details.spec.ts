import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getBySlug } = vi.hoisted(() => ({ getBySlug: vi.fn() }))

vi.mock('@/services/destinationDetailsService', () => ({
    destinationDetailsService: { getBySlug },
}))

import DestinationGallery from '@/components/destination/DestinationGallery.vue'
import DestinationLocation from '@/components/destination/DestinationLocation.vue'
import DestinationVisitorInfo from '@/components/destination/DestinationVisitorInfo.vue'
import DestinationDetailsView from '@/views/DestinationDetailsView.vue'
import { getDestinationDetailsMock } from '@/mocks/destinationDetailsMockProvider'
import { ServiceError } from '@/services/apiError'
import type { DestinationDetailsResult } from '@/types/destination-details.types'

async function createDetailsRouter(initialPath = '/destinations/angkor-wat') {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { template: '<div />' } },
            { path: '/explore', name: 'explore', component: { template: '<div />' } },
            {
                path: '/destinations/:slug',
                name: 'destination-details',
                component: DestinationDetailsView,
            },
            {
                path: '/documents/:documentId',
                name: 'document-details',
                component: { template: '<div />' },
            },
        ],
    })
    await router.push(initialPath)
    await router.isReady()
    const wrapper = mount(DestinationDetailsView, { global: { plugins: [router] } })
    await flushPromises()
    return { router, wrapper }
}

describe('DestinationGallery', () => {
    const image = {
        id: 'photo-one',
        src: '/photo-one.webp',
        altText: 'A recorded destination photo',
        attribution: {
            sourcePageUrl: 'https://example.org/source',
            imageUrl: 'https://example.org/photo.webp',
            creator: 'Photo creator',
            licenseName: 'CC BY 4.0',
            licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
            attribution: 'Photo creator, CC BY 4.0',
            temporary: false,
        },
    }

    it('shows a single available photo without empty slots or gallery controls', () => {
        const wrapper = mount(DestinationGallery, {
            props: { destinationName: 'Example destination', images: [image] },
        })

        expect(wrapper.findAll('img')).toHaveLength(1)
        expect(wrapper.get('img').attributes('alt')).toBe('A recorded destination photo')
        expect(wrapper.find('.destination-gallery__trigger').exists()).toBe(false)
        expect(wrapper.text()).toContain('Photo creator')
        expect(wrapper.get('img').attributes('loading')).toBe('eager')
    })

    it('keeps the gallery geometry and an explicit fallback when no image is available', () => {
        const wrapper = mount(DestinationGallery, {
            props: { destinationName: 'Example destination', images: [] },
        })

        expect(wrapper.findAll('img')).toHaveLength(0)
        expect(wrapper.text()).toContain('Photo unavailable for Example destination')
        expect(wrapper.find('.destination-gallery__item').exists()).toBe(true)
    })

    it('opens a multi-photo gallery and provides keyboard-operable previous and next controls', async () => {
        document.body.innerHTML = ''
        const wrapper = mount(DestinationGallery, {
            props: {
                destinationName: 'Example destination',
                images: [image, { ...image, id: 'photo-two', src: '/photo-two.webp' }],
            },
        })

        await wrapper.get('button[aria-label^="Open photo 1"]').trigger('click')
        const dialog = document.body.querySelector('dialog')
        expect(dialog?.hasAttribute('open')).toBe(true)
        expect(dialog?.textContent).toContain('Photo 1 of 2')

        document.body
            .querySelector<HTMLButtonElement>(
                '.destination-gallery__dialog-controls button:last-child',
            )
            ?.click()
        await flushPromises()
        expect(dialog?.textContent).toContain('Photo 2 of 2')
        document.body
            .querySelector<HTMLButtonElement>(
                '.destination-gallery__dialog-controls button:first-child',
            )
            ?.click()
        await flushPromises()
        expect(dialog?.textContent).toContain('Photo 1 of 2')
        wrapper.unmount()
    })
})

describe('DestinationVisitorInfo', () => {
    it('keeps unknown admission and hours unavailable instead of showing free or open', () => {
        const wrapper = mount(DestinationVisitorInfo, { props: { information: null } })

        expect(wrapper.text()).toContain('Visitor information has not yet been recorded.')
        expect(wrapper.text()).not.toContain('Free admission')
        expect(wrapper.text()).not.toContain('Open all day')
    })

    it('shows free admission only when the provider explicitly records it', () => {
        const wrapper = mount(DestinationVisitorInfo, {
            props: { information: { admissionFee: { type: 'free' } } },
        })

        expect(wrapper.text()).toContain('Free admission')
    })
})

describe('DestinationLocation', () => {
    it('does not fabricate a map marker when coordinates are missing', async () => {
        const { destination } = await getDestinationDetailsMock(
            'preah-dak-traditional-noodle-village',
        )
        expect(destination).not.toBeNull()
        if (!destination) throw new Error('Expected fixture destination.')

        const wrapper = mount(DestinationLocation, {
            props: { destination, source: 'development-mock' },
        })

        expect(wrapper.text()).toContain('Siem Reap Province')
        expect(wrapper.text()).toContain('no coordinates are recorded')
        expect(wrapper.find('.destination-map').exists()).toBe(false)
    })
})

describe('DestinationDetailsView', () => {
    beforeEach(() => {
        getBySlug.mockReset()
    })

    it('renders one H1, real fixture fields, conditional anchors, sources state, and title metadata', async () => {
        getBySlug.mockImplementation((slug: string) => getDestinationDetailsMock(slug))
        const { wrapper } = await createDetailsRouter()
        await vi.waitFor(() => {
            expect(wrapper.text()).toContain('Development research record')
        })

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toBe('Angkor Wat')
        expect(wrapper.get('h1').text()).not.toContain('History')
        expect(wrapper.text()).toContain('An extensive Khmer sanctuary')
        expect(wrapper.text()).toContain('Visitor information has not yet been recorded.')
        expect(wrapper.text()).toContain('No verified supporting source references')
        expect(wrapper.text()).toContain('Photo credits are listed with their images')
        expect(wrapper.find('a[href="#history"]').exists()).toBe(false)
        expect(wrapper.find('a[href="#things-to-do"]').exists()).toBe(false)
        expect(wrapper.findAll('a[href^="https://commons.wikimedia.org/wiki/File:"]')).toHaveLength(
            1,
        )
        expect(document.title).toBe('Angkor Wat | Beyond Angkor')
        wrapper.unmount()
    })

    it('shows confirmed not-found separately from a failed or unavailable provider request', async () => {
        getBySlug.mockResolvedValue({
            destination: null,
            relatedDestinations: [],
            source: 'development-mock',
        })
        const missing = await createDetailsRouter('/destinations/not-a-record')
        expect(missing.wrapper.get('h1').text()).toBe('Destination not found')
        missing.wrapper.unmount()

        getBySlug.mockRejectedValue(
            new ServiceError({
                kind: 'config',
                message: 'Destination details are unavailable until the API contract is approved.',
            }),
        )
        const unavailable = await createDetailsRouter()
        expect(unavailable.wrapper.text()).toContain('Destination details are not available yet.')
        expect(unavailable.wrapper.text()).not.toContain('Destination not found')
        unavailable.wrapper.unmount()
    })

    it('presents an API 404 as a missing destination rather than a request failure', async () => {
        getBySlug.mockRejectedValue(
            new ServiceError({
                kind: 'http',
                httpStatus: 404,
                message: 'The requested information was not found.',
            }),
        )

        const { wrapper } = await createDetailsRouter()

        expect(wrapper.get('h1').text()).toBe('Destination not found')
        expect(wrapper.text()).not.toContain('Destination details could not be loaded.')
        expect(wrapper.find('button').exists()).toBe(false)

        wrapper.unmount()
    })

    it('retries a failed request and restores the previous Explore map query in its breadcrumb', async () => {
        window.history.replaceState(
            { back: '/explore?view=map&category=Natural%20Attraction&page=2' },
            '',
            '/',
        )
        getBySlug
            .mockRejectedValueOnce(
                new ServiceError({
                    kind: 'network',
                    message: 'The service is unreachable.',
                    retryable: true,
                }),
            )
            .mockImplementation((slug: string) => getDestinationDetailsMock(slug))

        const { wrapper } = await createDetailsRouter()
        expect(wrapper.text()).toContain('Destination details could not be loaded.')
        const retryButton = wrapper.findAll('button').find((button) => button.text() === 'Retry')
        await retryButton?.trigger('click')
        await flushPromises()

        expect(wrapper.get('h1').text()).toBe('Angkor Wat')
        const exploreLink = wrapper.findAll('a').find((link) => link.text() === 'Explore')
        expect(exploreLink?.attributes('href')).toContain('view=map')
        expect(exploreLink?.attributes('href')).toContain('page=2')
        wrapper.unmount()
        window.history.replaceState(null, '', '/')
    })

    it('discards a stale destination response after the route slug changes', async () => {
        const deferred: { resolve?: (value: DestinationDetailsResult) => void } = {}
        const firstRequest = new Promise<DestinationDetailsResult>((resolve) => {
            deferred.resolve = resolve
        })
        getBySlug
            .mockReturnValueOnce(firstRequest)
            .mockImplementation((slug: string) => getDestinationDetailsMock(slug))

        const { router, wrapper } = await createDetailsRouter()
        await router.push('/destinations/bayon-temple')
        await flushPromises()
        const latest = await getDestinationDetailsMock('bayon-temple')
        deferred.resolve?.(await getDestinationDetailsMock('angkor-wat'))
        await flushPromises()

        expect(wrapper.get('h1').text()).toBe(latest.destination?.nameEn)
        wrapper.unmount()
    })
})
