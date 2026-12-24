import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { documentReaderService } from '@/services/documentReaderService'
import { createDocumentReaderMockProvider } from '@/mocks/documentReaderMockProvider'
import DocumentReaderView from '@/views/DocumentReaderView.vue'

async function mountReader(path: string) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
            {
                path: '/documents',
                name: 'documents',
                component: { template: '<div>Documents</div>' },
            },
            {
                path: '/documents/:documentId',
                name: 'document-details',
                component: DocumentReaderView,
            },
            {
                path: '/destinations/:slug',
                name: 'destination-details',
                component: { template: '<div>Destination</div>' },
            },
        ],
    })
    await router.push(path)
    await router.isReady()
    const wrapper = mount(DocumentReaderView, { global: { plugins: [router] } })
    await flushPromises()
    return { wrapper, router }
}

describe('DocumentReaderView', () => {
    afterEach(() => vi.restoreAllMocks())

    it('loads an exact version, safely renders original text, and separates technical content', async () => {
        const provider = createDocumentReaderMockProvider()
        vi.spyOn(documentReaderService, 'getDocument').mockImplementation(provider.getDocument)
        vi.spyOn(documentReaderService, 'getVersions').mockImplementation(provider.getVersions)
        vi.spyOn(documentReaderService, 'getPassages').mockImplementation(provider.getPassages)
        vi.spyOn(documentReaderService, 'getTechnical').mockImplementation(provider.getTechnical)
        const { wrapper, router } = await mountReader('/documents/FIXTURE-DOC-01?version=2&q=Khmer')

        expect(wrapper.get('h1').text()).toBe('Synthetic reader demonstration 1')
        expect(wrapper.text()).toContain('Original extracted text')
        expect(wrapper.text()).toContain(
            '<script>synthetic text is rendered as text, never as markup</script>',
        )
        expect(wrapper.find('script').exists()).toBe(false)

        await wrapper.get('[role="tab"]:nth-child(2)').trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain('25 passages')
        expect(wrapper.find('[aria-label="Passage pages"]').exists()).toBe(true)
        expect(wrapper.text()).toContain('Original text character offsets')
        expect(wrapper.text()).toContain('end exclusive')

        await wrapper.get('[role="tab"]:nth-child(3)').trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain('Preprocessed representation')
        expect(wrapper.text()).toContain('Synthetic technical demonstration')

        await wrapper.get('#reader-version').setValue('1')
        await flushPromises()
        expect(router.currentRoute.value.query).toEqual({ q: 'Khmer', version: '1' })
        expect(wrapper.text()).toContain('Local document text is not available for display.')
    })

    it('suppresses restricted content and never substitutes an unavailable version', async () => {
        const provider = createDocumentReaderMockProvider()
        vi.spyOn(documentReaderService, 'getDocument').mockImplementation(provider.getDocument)
        vi.spyOn(documentReaderService, 'getVersions').mockImplementation(provider.getVersions)
        const { wrapper: restricted } = await mountReader('/documents/FIXTURE-DOC-03?version=2')
        expect(restricted.text()).toContain('Document access is restricted')
        expect(restricted.text()).not.toContain('Synthetic reader content')
        expect(restricted.text()).not.toContain('example.invalid')

        const getDocument = vi
            .spyOn(documentReaderService, 'getDocument')
            .mockImplementation(provider.getDocument)
        const { wrapper: unavailable } = await mountReader('/documents/FIXTURE-DOC-01?version=99')
        await flushPromises()
        expect(unavailable.text()).toContain('Version 99 is unavailable')
        expect(getDocument).toHaveBeenLastCalledWith(
            { documentId: 'FIXTURE-DOC-01', versionNumber: 99 },
            expect.any(AbortSignal),
        )
    })

    it('resolves an exact passage deep link from outside the first passage page', async () => {
        const provider = createDocumentReaderMockProvider()
        vi.spyOn(documentReaderService, 'getDocument').mockImplementation(provider.getDocument)
        vi.spyOn(documentReaderService, 'getVersions').mockImplementation(provider.getVersions)
        vi.spyOn(documentReaderService, 'getPassage').mockImplementation(provider.getPassage)
        vi.spyOn(documentReaderService, 'getPassages').mockImplementation(provider.getPassages)
        window.matchMedia = vi.fn().mockReturnValue({ matches: true })
        HTMLElement.prototype.scrollIntoView = vi.fn()
        const { wrapper } = await mountReader('/documents/FIXTURE-DOC-01?version=2#passage-P025')
        await flushPromises()
        expect(wrapper.text()).toContain('Passage 25')
        expect(wrapper.find('#passage-P025').exists()).toBe(true)
    })

    it('aborts the previous document request and ignores its late response after navigation', async () => {
        const provider = createDocumentReaderMockProvider()
        let resolveFirst:
            ((value: Awaited<ReturnType<typeof provider.getDocument>>) => void) | undefined
        let firstSignal: AbortSignal | undefined
        vi.spyOn(documentReaderService, 'getDocument').mockImplementation((request, signal) => {
            if (request.documentId === 'FIXTURE-DOC-04') {
                firstSignal = signal
                return new Promise((resolve) => {
                    resolveFirst = resolve
                })
            }
            return provider.getDocument(request, signal)
        })
        vi.spyOn(documentReaderService, 'getVersions').mockImplementation(provider.getVersions)

        const router = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
                {
                    path: '/documents',
                    name: 'documents',
                    component: { template: '<div>Documents</div>' },
                },
                {
                    path: '/documents/:documentId',
                    name: 'document-details',
                    component: DocumentReaderView,
                },
            ],
        })
        await router.push('/documents/FIXTURE-DOC-04')
        await router.isReady()
        const wrapper = mount(DocumentReaderView, { global: { plugins: [router] } })
        await flushPromises()

        await router.push('/documents/FIXTURE-DOC-01?version=2')
        await flushPromises()
        expect(firstSignal?.aborted).toBe(true)
        resolveFirst?.(
            await provider.getDocument({ documentId: 'FIXTURE-DOC-04', versionNumber: 1 }),
        )
        await flushPromises()
        expect(wrapper.get('h1').text()).toBe('Synthetic reader demonstration 1')
        expect(wrapper.text()).not.toContain('Synthetic reader demonstration 4')
    })
})
