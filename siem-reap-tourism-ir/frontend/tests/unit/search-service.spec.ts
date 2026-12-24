
import { describe, expect, it } from 'vitest'

import { createSearchApiProvider } from '@/services/providers/searchApiProvider'
import { createSearchService } from '@/services/searchService'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type { PublicEnv } from '@/config/env'

const mockConfig = {
    apiBaseUrl: '/api/v1',
    dataMode: 'mock',
    isProduction: false,
} satisfies PublicEnv

const apiConfig: PublicEnv = { ...mockConfig, dataMode: 'api' }

describe('search providers', () => {
    it.each(['boolean', 'tfidf', 'bm25'] as const)(
        'returns deterministic, explicitly prefixed development fixtures for %s',
        async (method) => {
            const provider = createSearchService(mockConfig)
            const request = { ...DEFAULT_SEARCH_REQUEST, query: 'fixture:all', method }

            const first = await provider.search(request)
            const second = await provider.search(request)

            expect(first).toEqual(second)
            expect(first.results.length).toBeGreaterThan(0)
            expect(first.method).toBe(method)

            if (method === 'boolean') {
                expect(
                    first.results.every((result) => result.score === null && result.rank === null),
                ).toBe(true)
            } else {
                expect(first.results.every((result) => typeof result.score === 'number')).toBe(true)
            }
        },
    )

    it('supports destination and document fixture modes plus a successful empty response', async () => {
        const provider = createSearchService(mockConfig)

        const destinations = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
        })

        const documents = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            resultType: 'documents',
        })

        const empty = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:empty',
        })

        expect(destinations.results).toHaveLength(10)
        expect(destinations.totalDestinations).toBe(12)
        expect(destinations.totalDocuments).toBe(13)
        expect(documents.results).toHaveLength(10)

        expect(
            new Set(
                documents.results.flatMap((result) =>
                    result.resultType === 'documents' ? [result.document.id] : [],
                ),
            ).size,
        ).toBe(10)

        expect(empty.results).toEqual([])
        expect(empty.pagination.totalItems).toBe(0)
    })

    it('returns deterministic later pages without repeating fixture records', async () => {
        const provider = createSearchService(mockConfig)

        const first = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            resultType: 'documents',
        })

        const second = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            resultType: 'documents',
            page: 2,
        })

        const firstIds = first.results.flatMap((result) =>
            result.resultType === 'documents' ? [result.document.id] : [],
        )

        const secondIds = second.results.flatMap((result) =>
            result.resultType === 'documents' ? [result.document.id] : [],
        )

        expect(firstIds).toHaveLength(10)
        expect(secondIds).toHaveLength(3)
        expect(firstIds.some((id) => secondIds.includes(id))).toBe(false)
        expect(second.pagination.hasPrevious).toBe(true)
    })

    it('applies fixture category, district and pagination before returning a page', async () => {
        const provider = createSearchService(mockConfig)

        const page = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            filters: {
                categoryId: 'fixture-category-nature',
                districtId: 'fixture-district-sample',
                publisherId: null,
                documentTypeId: null,
            },
        })

        expect(page.results).toHaveLength(1)
        expect(page.pagination.totalItems).toBe(1)
    })

    it('keeps destination results unique and applies deterministic alphabetical sorting', async () => {
        const provider = createSearchService(mockConfig)

        const ascending = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            sort: 'name_asc',
        })

        const ascendingNextPage = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            sort: 'name_asc',
            page: 2,
        })

        const descending = await provider.search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:all',
            sort: 'name_desc',
        })

        const names = ascending.results.flatMap((result) =>
            result.resultType === 'destinations' ? [result.destination.nameEn] : [],
        )

        const allNames = [
            ...names,
            ...ascendingNextPage.results.flatMap((result) =>
                result.resultType === 'destinations' ? [result.destination.nameEn] : [],
            ),
        ]

        const uniqueIds = ascending.results.flatMap((result) =>
            result.resultType === 'destinations' ? [result.destination.id] : [],
        )

        expect(names).toEqual([...names].sort((left, right) => left.localeCompare(right)))
        expect(uniqueIds.length).toBe(new Set(uniqueIds).size)

        const lastName = allNames.at(-1)
        const firstDescending = descending.results[0]

        expect(
            firstDescending?.resultType === 'destinations'
                ? firstDescending.destination.nameEn
                : null,
        ).toBe(lastName)
    })

    it('does not call a proposed production endpoint or fall back to fixtures', async () => {
        const apiProvider = createSearchApiProvider()

        await expect(
            apiProvider.search({ ...DEFAULT_SEARCH_REQUEST, query: 'fixture:all' }),
        ).rejects.toMatchObject({ kind: 'config' })

        const productionMock = createSearchService({ ...mockConfig, isProduction: true })

        await expect(
            productionMock.search({ ...DEFAULT_SEARCH_REQUEST, query: 'fixture:all' }),
        ).rejects.toMatchObject({ kind: 'config' })

        const apiService = createSearchService(apiConfig)

        await expect(
            apiService.search({ ...DEFAULT_SEARCH_REQUEST, query: 'fixture:all' }),
        ).rejects.toMatchObject({ kind: 'config' })
    })

    it('provides fixture filter options only in explicit development mock mode', async () => {
        const development = createSearchService(mockConfig)
        const options = await development.getFilterOptions()

        expect(options.categoryId.length).toBeGreaterThan(0)
        expect(options.districtId.length).toBeGreaterThan(0)

        const production = createSearchService({ ...mockConfig, isProduction: true })

        await expect(production.getFilterOptions()).rejects.toMatchObject({ kind: 'config' })

        const api = createSearchService(apiConfig)

        await expect(api.getFilterOptions()).resolves.toEqual({
            categoryId: [],
            districtId: [],
            publisherId: [],
            documentTypeId: [],
        })
    })

    it('treats an aborted request as cancellation', async () => {
        const provider = createSearchService(mockConfig)
        const controller = new AbortController()

        controller.abort()

        await expect(
            provider.search(
                { ...DEFAULT_SEARCH_REQUEST, query: 'fixture:all' },
                controller.signal,
            ),
        ).rejects.toMatchObject({ kind: 'cancelled' })
    })

    it('provides explicit invalid-query, unavailable and request-failure scenarios', async () => {
        const provider = createSearchService(mockConfig)

        await expect(
            provider.search({
                ...DEFAULT_SEARCH_REQUEST,
                query: 'fixture:invalid-boolean',
                method: 'boolean',
            }),
        ).rejects.toMatchObject({ code: 'INVALID_BOOLEAN_QUERY', httpStatus: 422 })

        await expect(
            provider.search({
                ...DEFAULT_SEARCH_REQUEST,
                query: 'fixture:unavailable',
            }),
        ).rejects.toMatchObject({ kind: 'config' })

        await expect(
            provider.search({
                ...DEFAULT_SEARCH_REQUEST,
                query: 'fixture:failure',
            }),
        ).rejects.toMatchObject({ kind: 'network', retryable: true })
    })
})
