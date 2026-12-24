import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import PrivacyView from '@/views/PrivacyView.vue'
import TermsView from '@/views/TermsView.vue'

const emptyView = { template: '<div />' }

function createTestRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/privacy', name: 'privacy', component: PrivacyView },
            { path: '/terms', name: 'terms', component: TermsView },
            { path: '/about', name: 'about', component: emptyView },
        ],
    })
}

async function mountDocument(
    path: '/privacy' | '/terms',
    view: typeof PrivacyView | typeof TermsView,
) {
    const router = createTestRouter()
    await router.push(path)
    await router.isReady()
    const wrapper = mount(view, { global: { plugins: [router] } })
    await flushPromises()

    return { router, wrapper }
}

describe('public information documents', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it.each([
        ['/privacy', PrivacyView],
        ['/terms', TermsView],
    ] as const)('%s has one H1 and matching section navigation', async (path, view) => {
        const { wrapper } = await mountDocument(path, view)

        expect(wrapper.findAll('h1')).toHaveLength(1)

        const sectionIds = wrapper
            .findAll('.information-document__section')
            .map((section) => section.attributes('id'))
        expect(new Set(sectionIds).size).toBe(sectionIds.length)

        const tocTargets = wrapper
            .findAll('a[href*="#"]')
            .map((link) => link.attributes('href')?.split('#').at(-1))
        expect(new Set(tocTargets)).toEqual(new Set(sectionIds))

        wrapper.unmount()
    })

    it('keeps mobile section navigation collapsed until requested and closes it after navigation', async () => {
        const { router, wrapper } = await mountDocument('/privacy', PrivacyView)
        const details = wrapper.get('.information-document__mobile-toc')

        expect((details.element as HTMLDetailsElement).open).toBe(false)
        await details.get('summary').trigger('click')
        expect((details.element as HTMLDetailsElement).open).toBe(true)

        await details.get('a[href$="#information-we-handle"]').trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.hash).toBe('#information-we-handle')
        expect((details.element as HTMLDetailsElement).open).toBe(false)

        wrapper.unmount()
    })

    it('updates the current section with IntersectionObserver and disconnects on unmount', async () => {
        class TestIntersectionObserver {
            static instance: TestIntersectionObserver | null = null
            readonly observedElements: Element[] = []
            readonly disconnect = vi.fn()
            private readonly callback: IntersectionObserverCallback

            constructor(callback: IntersectionObserverCallback) {
                this.callback = callback
                TestIntersectionObserver.instance = this
            }

            observe(element: Element) {
                this.observedElements.push(element)
            }

            notify(element: Element) {
                const entry = {
                    target: element,
                    isIntersecting: true,
                    boundingClientRect: { top: 10 },
                } as IntersectionObserverEntry
                this.callback([entry], this as unknown as IntersectionObserver)
            }
        }

        vi.stubGlobal('IntersectionObserver', TestIntersectionObserver)
        const { wrapper } = await mountDocument('/privacy', PrivacyView)
        const observer = TestIntersectionObserver.instance
        const target = wrapper.get('#search-and-browsing').element

        expect(observer?.observedElements).toContain(target)
        observer?.notify(target)
        await flushPromises()
        expect(
            wrapper
                .get('.information-document__desktop-toc a[href$="#search-and-browsing"]')
                .attributes('aria-current'),
        ).toBe('location')

        wrapper.unmount()
        expect(observer?.disconnect).toHaveBeenCalledOnce()
    })

    it('restores the prior meta description when the document is unmounted', async () => {
        const meta = document.createElement('meta')
        meta.name = 'description'
        meta.content = 'Existing site description'
        document.head.append(meta)

        const { wrapper } = await mountDocument('/terms', TermsView)
        expect(meta.content).toContain('academic purpose')

        wrapper.unmount()
        expect(meta.content).toBe('Existing site description')
        meta.remove()
    })

    it('links the two documents to each other and to About', async () => {
        const privacy = await mountDocument('/privacy', PrivacyView)
        expect(privacy.wrapper.get('.information-document__related').text()).toContain(
            'Read the Terms of Use',
        )
        expect(privacy.wrapper.get('.information-document__related').text()).toContain(
            'About the project',
        )
        privacy.wrapper.unmount()

        const terms = await mountDocument('/terms', TermsView)
        expect(terms.wrapper.get('.information-document__related').text()).toContain(
            'Read the Privacy Policy',
        )
        terms.wrapper.unmount()
    })

    it('states the current account and future-capability limits without promising anonymity', async () => {
        const privacy = await mountDocument('/privacy', PrivacyView)
        const privacyText = privacy.wrapper.text()
        expect(privacyText).toContain('do not need to register')
        expect(privacyText).toContain('does not mean every visit is anonymous')
        expect(privacyText).toContain('does not use localStorage, sessionStorage or IndexedDB')
        expect(privacyText).toContain('not yet operational')
        privacy.wrapper.unmount()

        const terms = await mountDocument('/terms', TermsView)
        expect(terms.wrapper.text()).toContain('not an official tourism authority')
        expect(terms.wrapper.text()).toContain('not operational in the production application')
        terms.wrapper.unmount()
    })
})
