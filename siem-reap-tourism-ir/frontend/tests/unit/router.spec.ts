import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import appRouter from '@/router'
import { FOOTER_GROUPS } from '@/constants/navigation'
import { routes } from '@/router/routes'

// jsdom does not implement scrolling; route title behavior is the subject of this suite.
vi.stubGlobal('scrollTo', vi.fn())

function isolatedRouter() {
    return createRouter({ history: createMemoryHistory(), routes })
}

describe('foundation routes', () => {
    it('registers public and informational routes', () => {
        const router = isolatedRouter()
        expect(router.getRoutes().map((route) => route.name)).toEqual(
            expect.arrayContaining([
                'home',
                'explore',
                'destination-details',
                'search',
                'compare',
                'documents',
                'document-details',
                'about',
                'methodology',
                'evaluation',
                'sources',
                'privacy',
                'terms',
                'credits',
                'not-found',
            ]),
        )

        expect(router.resolve('/privacy').meta).toMatchObject({
            title: 'Privacy Policy',
            description: expect.stringContaining('information is handled'),
        })
        expect(router.resolve('/terms').meta).toMatchObject({
            title: 'Terms of Use',
            description: expect.stringContaining('academic purpose'),
        })
        expect(router.resolve('/credits').meta).toMatchObject({
            title: 'Credits',
            description: expect.stringContaining('creative resources'),
        })
        expect(String(router.resolve('/credits').matched.at(-1)?.components?.default)).toContain(
            'CreditsView.vue',
        )
    })

    it('resolves dynamic and encoded parameters without claiming a real record', () => {
        const router = isolatedRouter()
        const destination = router.resolve({
            name: 'destination-details',
            params: { slug: 'technical id' },
        })
        expect(destination.path).toBe('/destinations/technical%20id')
        expect(destination.params.slug).toBe('technical id')
        expect(String(destination.matched.at(-1)?.components?.default)).toContain(
            'DestinationDetailsView.vue',
        )

        const document = router.resolve({
            name: 'document-details',
            params: { documentId: 'test/id' },
        })
        expect(document.path).toContain('test%2Fid')
    })

    it('preserves map query state and document fragments', () => {
        const router = isolatedRouter()
        expect(router.resolve('/explore?view=map').query.view).toBe('map')
        expect(router.resolve('/documents/technical-id?version=v1#passage-p1')).toMatchObject({
            query: { version: 'v1' },
            hash: '#passage-p1',
        })
    })

    it('resolves unknown URLs to the catch-all route', () => {
        expect(isolatedRouter().resolve('/unknown/technical/path').name).toBe('not-found')
        expect(isolatedRouter().resolve('/favorites').name).toBe('not-found')
    })

    it('resolves the Sources page as a lazy public information route', () => {
        const route = isolatedRouter().resolve('/about/sources')

        expect(route.name).toBe('sources')
        expect(String(route.matched.at(-1)?.components?.default)).toContain('SourcesView.vue')
    })

    it('resolves Methodology to its dedicated lazy public information page', () => {
        const route = isolatedRouter().resolve('/about/methodology')

        expect(route.name).toBe('methodology')
        expect(route.meta).toMatchObject({
            title: 'Methodology',
            description: expect.stringContaining('retrieval methods'),
        })
        expect(String(route.matched.at(-1)?.components?.default)).toContain('MethodologyView.vue')
    })

    it('resolves Search as a lazy page while preserving its route metadata', () => {
        const route = isolatedRouter().resolve('/search')

        expect(route.name).toBe('search')
        expect(route.meta.title).toBe('Search')
        expect(String(route.matched.at(-1)?.components?.default)).toContain('SearchView.vue')
    })

    it('resolves Compare to its dedicated lazy page', () => {
        const route = isolatedRouter().resolve('/compare')

        expect(route.name).toBe('compare')
        expect(route.meta.title).toBe('Compare Retrieval Methods')
        expect(String(route.matched.at(-1)?.components?.default)).toContain('CompareView.vue')
    })

    it('resolves the document library separately from the versioned document reader', () => {
        const router = isolatedRouter()
        const library = router.resolve('/documents')
        const reader = router.resolve('/documents/example-document')

        expect(library.meta.title).toBe('Supporting Documents')
        expect(String(library.matched.at(-1)?.components?.default)).toContain(
            'DocumentLibraryView.vue',
        )
        expect(String(reader.matched.at(-1)?.components?.default)).toContain(
            'DocumentReaderView.vue',
        )
    })

    it('resolves the footer Privacy and Terms links to their public pages', () => {
        const router = isolatedRouter()
        const resources = FOOTER_GROUPS.find((group) => group.title === 'Resources')
        const privacyLink = resources?.links.find((link) => link.label === 'Privacy')
        const termsLink = resources?.links.find((link) => link.label === 'Terms')

        if (!privacyLink || !termsLink) {
            throw new Error('Footer Privacy and Terms links must be configured')
        }

        expect(router.resolve(privacyLink.to).path).toBe('/privacy')
        expect(router.resolve(termsLink.to).path).toBe('/terms')
        const creditsLink = resources?.links.find((link) => link.label === 'Credits')
        if (!creditsLink) throw new Error('Footer Credits link must be configured')
        expect(router.resolve(creditsLink.to).path).toBe('/credits')
    })

    it('updates the document title after navigation', async () => {
        const description = document.createElement('meta')
        description.name = 'description'
        document.head.append(description)

        await appRouter.push('/about')
        expect(document.title).toBe('About Us | Beyond Angkor')
        await appRouter.push('/privacy')
        expect(document.title).toBe('Privacy Policy | Beyond Angkor')
        expect(description.content).toContain('information is handled')
        await appRouter.push('/terms')
        expect(document.title).toBe('Terms of Use | Beyond Angkor')
        expect(description.content).toContain('academic purpose')
        await appRouter.push('/credits')
        expect(document.title).toBe('Credits | Beyond Angkor')
        expect(description.content).toContain('creative resources')
        await appRouter.push('/about/sources')
        expect(document.title).toBe('Sources | Beyond Angkor')
        expect(description.content).toContain('how sources are selected')
        await appRouter.push('/explore')
        await appRouter.isReady()
        expect(document.title).toBe('Explore Siem Reap | Beyond Angkor')
        expect(description.content).toContain('Discover Siem Reap beyond Angkor')
        await appRouter.push('/')
        expect(document.title).toBe('Beyond Angkor')

        description.remove()
    }, 10_000)
})
