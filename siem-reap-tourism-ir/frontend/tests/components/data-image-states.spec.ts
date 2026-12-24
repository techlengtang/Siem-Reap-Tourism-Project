import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LiveAnnouncer from '@/components/common/LiveAnnouncer.vue'
import DestinationCard from '@/components/destination/DestinationCard.vue'
import type { DestinationCardModel } from '@/types/destination.types'

describe('BaseImage', () => {
    it('renders responsive attributes, intrinsic dimensions, alt text, and native loading behavior', () => {
        const wrapper = mount(BaseImage, {
            props: {
                src: '/approved/photo.webp',
                srcSet: '/approved/photo-small.webp 480w, /approved/photo.webp 960w',
                sizes: '(min-width: 64rem) 40rem, 100vw',
                alt: 'Informative approved image',
                width: 960,
                height: 720,
                loading: 'eager',
                fetchPriority: 'high',
                aspectRatio: 4 / 3,
            },
        })
        const image = wrapper.get('img')

        expect(image.attributes('src')).toBe('/approved/photo.webp')
        expect(image.attributes('srcset')).toContain('480w')
        expect(image.attributes('sizes')).toBe('(min-width: 64rem) 40rem, 100vw')
        expect(image.attributes('alt')).toBe('Informative approved image')
        expect(image.attributes('width')).toBe('960')
        expect(image.attributes('height')).toBe('720')
        expect(image.attributes('loading')).toBe('eager')
        expect(image.attributes('fetchpriority')).toBe('high')
    })

    it('supports a responsive-only srcset without fabricating a source URL', () => {
        const wrapper = mount(BaseImage, {
            props: { srcSet: '/local/small.webp 480w, /local/large.webp 960w' },
        })

        expect(wrapper.get('img').attributes('src')).toBeUndefined()
        expect(wrapper.get('img').attributes('srcset')).toContain('960w')
    })

    it('renders an accessible fallback when the source is missing', () => {
        const wrapper = mount(BaseImage, {
            props: { alt: 'Unavailable informative photograph' },
        })

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Photo unavailable')
        expect(wrapper.text()).toContain('Photo unavailable')
        expect(wrapper.get('.base-image').attributes('style')).toContain('aspect-ratio')
    })

    it('keeps a decorative fallback out of the accessibility tree', () => {
        const wrapper = mount(BaseImage)

        expect(wrapper.get('.base-image__fallback').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('[role="img"]').exists()).toBe(false)
    })

    it('replaces a failed image with one fallback and emits the native error', async () => {
        const wrapper = mount(BaseImage, {
            props: { src: '/local/failure-demo.webp', alt: 'Demonstration image' },
        })

        await wrapper.get('img').trigger('error')

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Photo unavailable')
        expect(wrapper.emitted('error')).toHaveLength(1)
    })

    it('resets the error fallback when the source changes', async () => {
        const wrapper = mount(BaseImage, {
            props: { src: '/local/old.webp', alt: 'Updated image' },
        })

        await wrapper.get('img').trigger('error')
        expect(wrapper.find('img').exists()).toBe(false)
        await wrapper.setProps({ src: '/local/new.webp' })

        expect(wrapper.get('img').attributes('src')).toBe('/local/new.webp')
    })

    it('emits actual load events and applies only normalized focal points', async () => {
        const wrapper = mount(BaseImage, {
            props: { src: '/local/photo.webp', focalPoint: { x: 0.25, y: 0.7 } },
        })

        await wrapper.get('img').trigger('load')
        expect(wrapper.emitted('load')).toHaveLength(1)
        expect(wrapper.get('img').attributes('style')).toContain('25% 70%')

        await wrapper.setProps({ focalPoint: { x: 1.5, y: 0.4 } })
        expect(wrapper.get('img').attributes('style')).toContain('50% 50%')
    })
})

describe('DestinationCard', () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { render: () => h('div') } },
            {
                path: '/destinations/:slug',
                name: 'destination-details',
                component: { render: () => h('div') },
            },
        ],
    })

    const model: DestinationCardModel = {
        slug: 'demonstration-place',
        nameEn: 'Demonstration Destination A',
        nameKm: 'ទីតាំងសាកល្បង',
        categoryLabel: 'Demonstration category',
        locationLabel: 'Demonstration location',
        summary: 'Preview-only content, not factual tourism information.',
        coverImage: {
            src: '/local/demonstration.webp',
            altText: 'Approved image description supplied by metadata',
            width: 800,
            height: 600,
            focalPoint: { x: 0.5, y: 0.4 },
        },
    }

    it('renders supplied presentation fields and uses the destination details route', () => {
        const wrapper = mount(DestinationCard, {
            props: { destination: model },
            global: { plugins: [router] },
        })

        expect(wrapper.get('h3').text()).toBe(model.nameEn)
        expect(wrapper.get('[lang="km"]').text()).toBe(model.nameKm)
        expect(wrapper.text()).toContain(model.categoryLabel)
        expect(wrapper.text()).toContain(model.locationLabel)
        expect(wrapper.text()).toContain(model.summary)
        expect(wrapper.get('a').attributes('href')).toBe('/destinations/demonstration-place')
        expect(wrapper.findAll('a')).toHaveLength(1)
        expect(wrapper.get('img').attributes('alt')).toBe(model.coverImage?.altText)
        expect(wrapper.get('img').attributes('loading')).toBe('lazy')
    })

    it('shows a safe missing-image state without inventing optional metadata', () => {
        const wrapper = mount(DestinationCard, {
            props: {
                destination: {
                    slug: 'without-image',
                    nameEn: 'Demonstration Destination B',
                },
            },
            global: { plugins: [router] },
        })

        expect(wrapper.text()).toContain('Photo unavailable')
        expect(wrapper.text()).not.toContain('verified')
        expect(wrapper.text()).not.toContain('Siem Reap')
        expect(wrapper.find('.destination-card__summary').exists()).toBe(false)
        expect(wrapper.find('.destination-card__location').exists()).toBe(false)
    })

    it('preserves long names and does not create a route for a missing slug', () => {
        const longName = 'Demonstration title preserved in full for narrow layouts'
        const wrapper = mount(DestinationCard, {
            props: { destination: { slug: '   ', nameEn: longName } },
            global: { plugins: [router] },
        })

        expect(wrapper.get('h3').text()).toBe(longName)
        expect(wrapper.find('a').exists()).toBe(false)
    })
})

describe('BaseSkeleton', () => {
    it.each(['text', 'rectangle', 'image'] as const)(
        'renders the %s shape as decorative content',
        (shape) => {
            const wrapper = mount(BaseSkeleton, { props: { shape } })

            expect(wrapper.classes()).toContain(`base-skeleton--${shape}`)
            expect(wrapper.attributes('aria-hidden')).toBe('true')
        },
    )

    it('accepts dimensions and an image aspect ratio from its loading container', () => {
        const wrapper = mount(BaseSkeleton, {
            props: { shape: 'image', width: '18rem', height: '12rem', aspectRatio: 1.5 },
        })

        expect(wrapper.attributes('style')).toContain('width: 18rem')
        expect(wrapper.attributes('style')).toContain('height: 12rem')
        expect(wrapper.attributes('style')).toContain('aspect-ratio: 1.5')
    })
})

describe('EmptyState', () => {
    it('associates its title and optional explanatory text', () => {
        const wrapper = mount(EmptyState, {
            props: { title: 'No destinations found.', description: 'Try a different query.' },
        })

        expect(wrapper.get('section').attributes('aria-labelledby')).toBe(
            wrapper.get('h2').attributes('id'),
        )
        expect(wrapper.get('h2').text()).toBe('No destinations found.')
        expect(wrapper.text()).toContain('Try a different query.')
    })

    it('renders optional decorative icon and action content', async () => {
        const wrapper = mount(EmptyState, {
            props: { title: 'Empty result' },
            slots: {
                icon: '<svg></svg>',
                action: '<button type="button">Clear filters</button>',
            },
        })

        expect(wrapper.get('.empty-state__icon').attributes('aria-hidden')).toBe('true')
        expect(wrapper.text()).toContain('Clear filters')
        await wrapper.get('button').trigger('click')
    })
})

describe('ErrorState', () => {
    it('presents an error semantically and exposes only supplied safe copy', () => {
        const wrapper = mount(ErrorState, {
            props: {
                title: 'Unable to load information',
                description: "We couldn't load this information. Please try again.",
            },
        })

        expect(wrapper.attributes('role')).toBe('alert')
        expect(wrapper.attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'))
        expect(wrapper.attributes('aria-describedby')).toBe(wrapper.get('p').attributes('id'))
        expect(wrapper.text()).not.toContain('stack trace')
    })

    it('emits retry only after an explicit user activation', async () => {
        const wrapper = mount(ErrorState, {
            props: { title: 'Request failed', retryLabel: 'Try again' },
        })

        expect(wrapper.emitted('retry')).toBeUndefined()
        await wrapper.get('button').trigger('click')
        expect(wrapper.emitted('retry')).toHaveLength(1)
    })

    it('allows the consumer to supply a recovery action without a retry default', () => {
        const wrapper = mount(ErrorState, {
            props: { title: 'Unavailable information', retryLabel: 'Try again' },
            slots: { action: '<a href="/recovery">Return to search</a>' },
        })

        expect(wrapper.text()).toContain('Return to search')
        expect(wrapper.text()).not.toContain('Try again')
    })
})

describe('LiveAnnouncer', () => {
    it('uses a polite status region for ordinary announcements', () => {
        const wrapper = mount(LiveAnnouncer, {
            props: { message: 'Three results loaded.' },
        })

        expect(wrapper.attributes('role')).toBe('status')
        expect(wrapper.attributes('aria-live')).toBe('polite')
        expect(wrapper.attributes('aria-atomic')).toBe('true')
        expect(wrapper.text()).toContain('Three results loaded.')
    })

    it('uses assertive alert semantics only when explicitly requested', () => {
        const wrapper = mount(LiveAnnouncer, {
            props: { message: 'The request failed.', politeness: 'assertive' },
        })

        expect(wrapper.attributes('role')).toBe('alert')
        expect(wrapper.attributes('aria-live')).toBe('assertive')
    })
})
