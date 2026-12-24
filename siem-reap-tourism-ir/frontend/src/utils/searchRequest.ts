import { ServiceError } from '@/services/apiError'
import type { RetrievalMethod, SearchRequest, SearchResultType } from '@/types/search.types'

const methods: RetrievalMethod[] = ['boolean', 'tfidf', 'bm25']
const resultTypes: SearchResultType[] = ['destinations', 'documents']
const sorts = ['relevance', 'name_asc', 'name_desc', 'most_matching_documents'] as const
const pageLimits = [10, 20, 50] as const

export function normalizeSearchRequest(request: SearchRequest): SearchRequest {
    if (!request.query.trim()) {
        throw new ServiceError({ kind: 'invalid-request', message: 'Enter a search query.' })
    }
    if (!methods.includes(request.method)) {
        throw new ServiceError({ kind: 'invalid-request', message: 'Choose a supported method.' })
    }
    if (!resultTypes.includes(request.resultType)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Choose a supported result type.',
        })
    }
    if (!Number.isInteger(request.page) || request.page < 1) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Page must be a positive integer.',
        })
    }
    if (!pageLimits.includes(request.limit)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Choose a supported page size.',
        })
    }
    if (request.resultType === 'destinations' && request.limit !== 10) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Destination search returns 10 results per page.',
        })
    }
    if (!sorts.includes(request.sort)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Choose a supported sort order.',
        })
    }
    if (
        !request.filters ||
        [
            request.filters.categoryId,
            request.filters.districtId,
            request.filters.publisherId,
            request.filters.documentTypeId,
        ].some((value) => value !== null && (typeof value !== 'string' || !value.trim()))
    ) {
        throw new ServiceError({ kind: 'invalid-request', message: 'A search filter is invalid.' })
    }
    if (request.sort === 'most_matching_documents' && request.resultType !== 'destinations') {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'This sort order is available for destination results only.',
        })
    }

    return {
        ...request,
        // Query syntax, including Boolean operators and intentional spacing, is preserved.
        query: request.query,
        filters: { ...request.filters },
    }
}

export function toSearchWireParams(request: SearchRequest): Record<string, string | number> {
    const normalized = normalizeSearchRequest(request)
    const params: Record<string, string | number> = {
        q: normalized.query,
        method: normalized.method,
        type: normalized.resultType,
        sort: normalized.sort,
        page: normalized.page,
        limit: normalized.limit,
    }

    if (normalized.filters.categoryId) params.category = normalized.filters.categoryId
    if (normalized.filters.districtId) params.district = normalized.filters.districtId
    if (normalized.filters.publisherId) params.publisher = normalized.filters.publisherId
    if (normalized.filters.documentTypeId) params.doc_type = normalized.filters.documentTypeId

    return params
}
