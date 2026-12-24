import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ServiceError } from '@/services/apiError'
import { searchService } from '@/services/searchService'
import { useSearchStore } from '@/stores/useSearchStore'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type { SearchResponse } from '@/types/search.types'

vi.mock('@/services/searchService', () => ({
    searchService: { search: vi.fn() },
}))

function response(query: string): SearchResponse {
    return {
        query,
        method: 'boolean',
        resultType: 'destinations',
        processedTerms: [],
        booleanExpression: query,
        ordering: 'name_asc',
        corpusVersion: null,
        indexVersion: null,
        preprocessingVersion: null,
        totalDocuments: 0,
        totalDestinations: 0,
        retrievalTimeMs: null,
        pagination: {
            page: 1,
            limit: 10,
            totalItems: 0,
            totalPages: 0,
            hasNext: false,
            hasPrevious: false,
        },
        results: [],
    }
}

describe('search store request lifecycle', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        vi.clearAllMocks()
    })

    it('stores the successful response and request', async () => {
        vi.mocked(searchService.search).mockResolvedValue(response('first query'))
        const store = useSearchStore()
        const request = { ...DEFAULT_SEARCH_REQUEST, query: 'first query' }

        await store.search(request)

        expect(store.request).toEqual(request)
        expect(store.response?.query).toBe('first query')
        expect(store.isLoading).toBe(false)
        expect(store.error).toBeNull()
    })

    it('does not let a stale request overwrite a newer result', async () => {
        let resolveFirst: ((result: SearchResponse) => void) | undefined
        vi.mocked(searchService.search)
            .mockImplementationOnce(
                () =>
                    new Promise((resolve) => {
                        resolveFirst = resolve
                    }),
            )
            .mockResolvedValueOnce(response('newer'))

        const store = useSearchStore()
        const first = store.search({ ...DEFAULT_SEARCH_REQUEST, query: 'older' })
        await store.search({ ...DEFAULT_SEARCH_REQUEST, query: 'newer' })
        resolveFirst?.(response('older'))
        await first

        expect(store.response?.query).toBe('newer')
        expect(store.isLoading).toBe(false)
    })

    it('keeps cancellations out of the user-facing error state', async () => {
        vi.mocked(searchService.search).mockRejectedValue(
            new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' }),
        )
        const store = useSearchStore()
        await store.search({ ...DEFAULT_SEARCH_REQUEST, query: 'query' })
        expect(store.error).toBeNull()
    })

    it('clears request data and aborts active work on reset', async () => {
        let requestSignal: AbortSignal | undefined
        let completeRequest: (() => void) | undefined
        vi.mocked(searchService.search).mockImplementation((_request, signal) => {
            requestSignal = signal
            return new Promise((resolve) => {
                completeRequest = () => resolve(response('query'))
            })
        })
        const store = useSearchStore()
        const pendingSearch = store.search({ ...DEFAULT_SEARCH_REQUEST, query: 'query' })
        store.reset()
        expect(requestSignal?.aborted).toBe(true)
        completeRequest?.()
        await pendingSearch
        expect(store.response).toBeNull()
        expect(store.request.query).toBe('')
        expect(store.error).toBeNull()
    })
})
