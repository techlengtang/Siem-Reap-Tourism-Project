import { describe, expect, it } from 'vitest'

import { createDocumentLibraryMockProvider } from '@/mocks/documentLibraryMockProvider'
import { createDocumentLibraryApiProvider } from '@/services/providers/documentLibraryApiProvider'
import { createDocumentLibraryService } from '@/services/documentLibraryService'
import { ServiceError } from '@/services/apiError'
import { DEFAULT_DOCUMENT_LIBRARY_QUERY } from '@/types/document-library.types'

describe('document library providers', () => {
    it('filters source fixture metadata, returns options from known values, and keeps source data unchanged', async () => {
        const provider = createDocumentLibraryMockProvider()
        const options = await provider.getFilterOptions()
        const query = {
            ...DEFAULT_DOCUMENT_LIBRARY_QUERY,
            q: '  fixture  ',
            publisherId: options.publishers[0]?.value ?? null,
        }

        const result = await provider.list(query)

        expect(options.publishers.length).toBeGreaterThan(0)
        expect(result.items.length).toBeGreaterThan(0)
        expect(result.items.every((item) => item.title.toLowerCase().includes('fixture'))).toBe(
            true,
        )
        expect(result.items.every((item) => item.publisher?.id === query.publisherId)).toBe(true)
        expect(result.pagination.limit).toBe(20)
        expect((await provider.list(DEFAULT_DOCUMENT_LIBRARY_QUERY)).items).toHaveLength(13)
    })

    it('returns a successful empty page when metadata filters have no matches', async () => {
        const provider = createDocumentLibraryMockProvider()
        const result = await provider.list({ ...DEFAULT_DOCUMENT_LIBRARY_QUERY, q: 'no-match' })

        expect(result.items).toEqual([])
        expect(result.pagination.totalItems).toBe(0)
        expect(result.pagination.totalPages).toBe(0)
    })

    it('sorts deterministically and paginates an injected test-only catalogue', async () => {
        const source = (
            await createDocumentLibraryMockProvider().list(DEFAULT_DOCUMENT_LIBRARY_QUERY)
        ).items
        const expanded = Array.from({ length: 25 }, (_, index) => ({
            ...source[index % source.length],
            id: `test-document-${String(index).padStart(2, '0')}`,
            versionId: `test-version-${String(index).padStart(2, '0')}`,
            title: `Document ${String(25 - index).padStart(2, '0')}`,
        }))
        const provider = createDocumentLibraryMockProvider(expanded)
        const firstPage = await provider.list(DEFAULT_DOCUMENT_LIBRARY_QUERY)
        const secondPage = await provider.list({ ...DEFAULT_DOCUMENT_LIBRARY_QUERY, page: 2 })
        const ascending = await provider.list({
            ...DEFAULT_DOCUMENT_LIBRARY_QUERY,
            sort: 'name_asc',
        })

        expect(firstPage.items).toHaveLength(20)
        expect(secondPage.items).toHaveLength(5)
        expect(firstPage.pagination.hasNext).toBe(true)
        expect(secondPage.pagination.hasPrevious).toBe(true)
        expect(ascending.items[0]?.title).toBe('Document 01')
        expect(expanded[0]?.title).toBe('Document 25')
    })

    it('keeps the proposed production endpoint honestly unavailable without falling back', async () => {
        const provider = createDocumentLibraryApiProvider()

        await expect(provider.list(DEFAULT_DOCUMENT_LIBRARY_QUERY)).rejects.toMatchObject({
            kind: 'config',
        } satisfies Partial<ServiceError>)
        await expect(provider.getFilterOptions()).resolves.toEqual({
            publishers: [],
            documentTypes: [],
            destinations: [],
            formats: [],
        })
    })

    it('does not load mock records for production API mode or production mock configuration', async () => {
        const productionApi = createDocumentLibraryService({
            apiBaseUrl: '/api/v1',
            dataMode: 'api',
            isProduction: true,
        })
        const rejectedProductionMock = createDocumentLibraryService({
            apiBaseUrl: '/api/v1',
            dataMode: 'mock',
            isProduction: true,
        })

        await expect(productionApi.list(DEFAULT_DOCUMENT_LIBRARY_QUERY)).rejects.toMatchObject({
            kind: 'config',
        })
        await expect(
            rejectedProductionMock.list(DEFAULT_DOCUMENT_LIBRARY_QUERY),
        ).rejects.toMatchObject({ kind: 'config' })
    })
})
