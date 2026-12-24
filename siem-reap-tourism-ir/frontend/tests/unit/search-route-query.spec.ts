import { describe, expect, it } from 'vitest'

import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import { parseSearchRouteQuery, serializeSearchRouteQuery } from '@/utils/searchRouteQuery'

describe('search route query state', () => {
    it('uses catalogue defaults when no query parameters are present', () => {
        const state = parseSearchRouteQuery({})

        expect(state).toEqual({
            request: DEFAULT_SEARCH_REQUEST,
            hasSubmittedQuery: false,
            mode: 'search',
            error: null,
        })
        expect(serializeSearchRouteQuery({ ...DEFAULT_SEARCH_REQUEST, query: 'temple' })).toEqual({
            q: 'temple',
        })
    })

    it('restores supported filters, method, type, sorting and page from a direct URL', () => {
        const state = parseSearchRouteQuery({
            q: 'ប្រាសាទ Wat',
            method: 'tfidf',
            type: 'documents',
            category: 'known-category-id',
            district: 'known-district-id',
            publisher: 'known-publisher-id',
            doc_type: 'report',
            sort: 'name_asc',
            page: '2',
            limit: '20',
        })

        expect(state.error).toBeNull()
        expect(state.hasSubmittedQuery).toBe(true)
        expect(state.request).toMatchObject({
            query: 'ប្រាសាទ Wat',
            method: 'tfidf',
            resultType: 'documents',
            sort: 'name_asc',
            page: 2,
            limit: 20,
            filters: {
                categoryId: 'known-category-id',
                districtId: 'known-district-id',
                publisherId: 'known-publisher-id',
                documentTypeId: 'report',
            },
        })
    })

    it('round trips URL-safe query values using the approved doc_type key', () => {
        const request = {
            ...DEFAULT_SEARCH_REQUEST,
            query: 'waterfall & village',
            resultType: 'documents' as const,
            filters: {
                categoryId: 'nature & culture',
                districtId: null,
                publisherId: null,
                documentTypeId: 'research report',
            },
            page: 3,
            limit: 50 as const,
        }
        const serialized = serializeSearchRouteQuery(request)
        const restored = parseSearchRouteQuery(serialized)

        expect(serialized).toMatchObject({
            q: 'waterfall & village',
            type: 'documents',
            category: 'nature & culture',
            doc_type: 'research report',
            page: '3',
            limit: '50',
        })
        expect(restored.request).toEqual(request)
    })

    it.each([
        [{ method: 'semantic' }, 'method'],
        [{ type: 'everything' }, 'destinations or documents'],
        [{ sort: 'popularity' }, 'sort'],
        [{ page: '0' }, 'page'],
        [{ limit: '12' }, 'page size'],
        [{ page: ['1', '2'] }, 'repeated'],
        [{ q: ['temple', 'village'] }, 'repeated'],
    ])('rejects invalid URL values safely: %j', (query, errorText) => {
        const state = parseSearchRouteQuery(query)

        expect(state.error?.message.toLowerCase()).toContain(errorText)
        expect(state.hasSubmittedQuery).toBe(false)
    })

    it('does not treat whitespace-only query text as a submitted search', () => {
        const state = parseSearchRouteQuery({ q: '   ' })

        expect(state.error).toBeNull()
        expect(state.hasSubmittedQuery).toBe(false)
    })

    it('restores Ask mode without changing Search query data', () => {
        const state = parseSearchRouteQuery({ mode: 'ask', q: 'prior search' })

        expect(state.mode).toBe('ask')
        expect(state.request.query).toBe('prior search')
        expect(state.hasSubmittedQuery).toBe(true)
        expect(state.error).toBeNull()
    })

    it.each([[['ask', 'search']], ['chat']])(
        'rejects repeated or unsupported modes: %j',
        (mode) => {
            const state = parseSearchRouteQuery({ mode })

            expect(state.error).not.toBeNull()
            expect(state.mode).toBe('search')
        },
    )
})
