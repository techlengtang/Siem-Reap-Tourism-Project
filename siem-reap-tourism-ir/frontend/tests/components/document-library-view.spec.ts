import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_DOCUMENT_LIBRARY_QUERY } from '@/types/document-library.types'
import type { DocumentLibraryResponse } from '@/types/document-library.types'
import { documentLibraryService } from '@/services/documentLibraryService'
import DocumentLibraryView from '@/views/DocumentLibraryView.vue'

const sampleResponse: DocumentLibraryResponse = {
    items: [
        {
            id: 'DOC-01',
            versionId: 'DOC-01-V1',
            title: 'A sample source document',
            publisher: null,
            author: null,
            sourceUrl: null,
            canonicalUrl: null,
            documentType: 'report',
            format: null,
            language: 'en',
            publicationDate: null,
            retrievedAt: null,
            verifiedAt: null,
            description: 'A restricted description that must not be displayed',
            wordCount: null,
            passageCount: null,
            verificationStatus: 'pending',
            accessStatus: 'unknown',
            indexingStatus: 'pending',
            displayPermission: 'restricted',
            indexingPermitted: null,
            ragPermitted: null,
            destinationIds: ['DEST-OPAQUE-01'],
        },
    ],
    pagination: {
        page: 1,
        limit: 20,
        totalItems: 1,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
    },
}

async function mountLibrary(initialPath = '/documents') {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
            { path: '/documents', name: 'documents', component: DocumentLibraryView },
            {
                path: '/documents/:documentId',
                name: 'document-details',
                component: { template: '<div>Reader route</div>' },
            },
            { path: '/search', name: 'search', component: { template: '<div>Search route</div>' } },
        ],
    })
    await router.push(initialPath)
    await router.isReady()
    const wrapper = mount(DocumentLibraryView, { global: { plugins: [router] } })
    await flushPromises()
    return { wrapper, router }
}

describe('DocumentLibraryView', () => {
    afterEach(() => vi.restoreAllMocks())

    it('browses metadata, shows permission and identity states, and has no reader or ranking action', async () => {
        const list = vi.spyOn(documentLibraryService, 'list').mockResolvedValue(sampleResponse)
        vi.spyOn(documentLibraryService, 'getFilterOptions').mockResolvedValue({
            publishers: [],
            documentTypes: [],
            destinations: [],
            formats: [],
        })
        const { wrapper } = await mountLibrary()

        expect(list).toHaveBeenCalledWith(DEFAULT_DOCUMENT_LIBRARY_QUERY, expect.any(AbortSignal))
        expect(wrapper.text()).toContain('A sample source document')
        expect(wrapper.text()).toContain('Display permission')
        expect(wrapper.text()).toContain('DEST-OPAQUE-01')
        expect(wrapper.find('.document-list-item__reader-link').exists()).toBe(false)
        expect(wrapper.text()).not.toContain('A restricted description')
        expect(wrapper.text()).not.toContain('View document')
        expect(wrapper.text()).not.toContain('score')
        expect(wrapper.find('a[href*="DOC-01"]').exists()).toBe(false)
    })

    it('labels generic reader navigation as the latest public version when version number is absent', async () => {
        vi.spyOn(documentLibraryService, 'list').mockResolvedValue({
            ...sampleResponse,
            items: [{ ...sampleResponse.items[0]!, displayPermission: 'link_only' }],
        })
        vi.spyOn(documentLibraryService, 'getFilterOptions').mockResolvedValue({
            publishers: [],
            documentTypes: [],
            destinations: [],
            formats: [],
        })
        const { wrapper, router } = await mountLibrary()
        const link = wrapper.get('.document-list-item__reader-link')
        expect(link.text()).toBe('Open latest publicly available version')
        expect(
            router.resolve({ name: 'document-details', params: { documentId: 'DOC-01' } }).path,
        ).toBe('/documents/DOC-01')
    })

    it('hands metadata queries to Search in documents mode without running retrieval in the library', async () => {
        const list = vi.spyOn(documentLibraryService, 'list').mockResolvedValue(sampleResponse)
        vi.spyOn(documentLibraryService, 'getFilterOptions').mockResolvedValue({
            publishers: [],
            documentTypes: [],
            destinations: [],
            formats: [],
        })
        const { wrapper, router } = await mountLibrary('/documents?q=heritage')

        const handoff = wrapper
            .findAll('button')
            .find((button) => button.text().includes('Search document content'))
        if (!handoff) throw new Error('Expected the document content Search handoff')
        await handoff.trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('search')
        expect(router.currentRoute.value.query).toEqual({ q: 'heritage', type: 'documents' })
        expect(list).toHaveBeenCalledTimes(1)
    })

    it('restores direct URL filters and applies changes with pagination reset', async () => {
        const list = vi.spyOn(documentLibraryService, 'list').mockResolvedValue(sampleResponse)
        vi.spyOn(documentLibraryService, 'getFilterOptions').mockResolvedValue({
            publishers: [{ value: 'publisher-opaque', label: 'A publisher' }],
            documentTypes: [],
            destinations: [],
            formats: [],
        })
        const { wrapper, router } = await mountLibrary(
            '/documents?q=heritage&publisher=publisher-opaque&sort=name_asc&page=2',
        )

        expect(list).toHaveBeenCalledWith(
            expect.objectContaining({
                q: 'heritage',
                publisherId: 'publisher-opaque',
                sort: 'name_asc',
                page: 2,
            }),
            expect.any(AbortSignal),
        )
        await wrapper.get('#document-publisher').setValue('publisher-opaque')
        await wrapper.get('#document-sort').setValue('recent_verified')
        expect((wrapper.get('#document-sort').element as HTMLSelectElement).value).toBe(
            'recent_verified',
        )
        await wrapper.get('form.document-library__filters').trigger('submit')
        await flushPromises()

        expect(router.currentRoute.value.query).toMatchObject({
            q: 'heritage',
            publisher: 'publisher-opaque',
            sort: 'recent_verified',
        })
        expect(router.currentRoute.value.query.page).toBeUndefined()
        expect(list).toHaveBeenLastCalledWith(
            expect.objectContaining({ page: 1, sort: 'recent_verified' }),
            expect.any(AbortSignal),
        )
    })
})
