import { ServiceError } from '@/services/apiError'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type { SearchRequest, SearchSort } from '@/types/search.types'
import { normalizeSearchRequest } from '@/utils/searchRequest'

const METHODS = ['boolean', 'tfidf', 'bm25'] as const
const RESULT_TYPES = ['destinations', 'documents'] as const
const SORTS: SearchSort[] = ['relevance', 'name_asc', 'name_desc', 'most_matching_documents']
const PAGE_LIMITS = [10, 20, 50] as const

export interface SearchRouteState {
    request: SearchRequest
    hasSubmittedQuery: boolean
    mode: 'search' | 'ask'
    error: ServiceError | null
}

function readScalar(query: Record<string, unknown>, key: string): string | null {
    if (!(key in query)) return null

    const value = query[key]
    if (Array.isArray(value)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'A Search URL value is repeated.',
        })
    }
    if (value === null) return ''
    if (typeof value !== 'string') {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'A Search URL value is invalid.',
        })
    }

    return value
}

function readPositiveInteger(value: string | null, fallback: number, label: string): number {
    if (value === null) return fallback
    if (!/^[1-9]\d*$/.test(value)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: `${label} must be a positive integer.`,
        })
    }
    const parsed = Number(value)
    if (!Number.isSafeInteger(parsed)) {
        throw new ServiceError({ kind: 'invalid-request', message: `${label} is out of range.` })
    }
    return parsed
}

function readFilter(value: string | null): string | null {
    if (value === null || value === '') return null
    if (!value.trim()) {
        throw new ServiceError({ kind: 'invalid-request', message: 'A Search filter is invalid.' })
    }
    return value
}

export function parseSearchRouteQuery(query: Record<string, unknown>): SearchRouteState {
    const request: SearchRequest = {
        ...DEFAULT_SEARCH_REQUEST,
        filters: { ...DEFAULT_SEARCH_REQUEST.filters },
    }

    try {
        const rawQuery = readScalar(query, 'q')
        const method = readScalar(query, 'method')
        const resultType = readScalar(query, 'type')
        const sort = readScalar(query, 'sort')
        const limit = readScalar(query, 'limit')
        const mode = readScalar(query, 'mode')

        if (mode !== null && mode !== '' && mode !== 'search' && mode !== 'ask') {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'Choose Search or Ask Angkor in the Search URL.',
            })
        }
        const selectedMode = mode === 'ask' ? 'ask' : 'search'

        request.query = rawQuery ?? ''
        if (method !== null) {
            if (!METHODS.includes(method as (typeof METHODS)[number])) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Choose a supported retrieval method in the Search URL.',
                })
            }
            request.method = method as SearchRequest['method']
        }
        if (resultType !== null) {
            if (!RESULT_TYPES.includes(resultType as (typeof RESULT_TYPES)[number])) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Choose destinations or documents in the Search URL.',
                })
            }
            request.resultType = resultType as SearchRequest['resultType']
        }
        if (sort !== null) {
            if (!SORTS.includes(sort as SearchSort)) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'The Search URL contains an unsupported sort order.',
                })
            }
            request.sort = sort as SearchSort
        }

        request.page = readPositiveInteger(readScalar(query, 'page'), request.page, 'Page')
        if (limit !== null) {
            const parsedLimit = readPositiveInteger(limit, request.limit, 'Page size')
            if (!PAGE_LIMITS.includes(parsedLimit as (typeof PAGE_LIMITS)[number])) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'The Search URL contains an unsupported page size.',
                })
            }
            request.limit = parsedLimit as SearchRequest['limit']
        }
        request.filters = {
            categoryId: readFilter(readScalar(query, 'category')),
            districtId: readFilter(readScalar(query, 'district')),
            publisherId: readFilter(readScalar(query, 'publisher')),
            documentTypeId: readFilter(readScalar(query, 'doc_type')),
        }

        const hasSubmittedQuery = request.query.trim().length > 0
        if (hasSubmittedQuery) {
            const normalized = normalizeSearchRequest(request)
            return { request: normalized, hasSubmittedQuery, mode: selectedMode, error: null }
        }

        return { request, hasSubmittedQuery, mode: selectedMode, error: null }
    } catch (cause) {
        const error =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({
                      kind: 'invalid-request',
                      message: 'The Search URL is invalid. Review its query options.',
                  })
        return {
            request,
            hasSubmittedQuery: request.query.trim().length > 0,
            mode: 'search',
            error,
        }
    }
}

export function serializeSearchRouteQuery(request: SearchRequest): Record<string, string> {
    const normalized = normalizeSearchRequest(request)
    const query: Record<string, string> = { q: normalized.query }

    if (normalized.method !== DEFAULT_SEARCH_REQUEST.method) query.method = normalized.method
    if (normalized.resultType !== DEFAULT_SEARCH_REQUEST.resultType) {
        query.type = normalized.resultType
    }
    if (normalized.filters.categoryId) query.category = normalized.filters.categoryId
    if (normalized.filters.districtId) query.district = normalized.filters.districtId
    if (normalized.filters.publisherId) query.publisher = normalized.filters.publisherId
    if (normalized.filters.documentTypeId) query.doc_type = normalized.filters.documentTypeId
    if (normalized.sort !== DEFAULT_SEARCH_REQUEST.sort) query.sort = normalized.sort
    if (normalized.page !== DEFAULT_SEARCH_REQUEST.page) query.page = String(normalized.page)
    if (normalized.limit !== DEFAULT_SEARCH_REQUEST.limit) query.limit = String(normalized.limit)

    return query
}

export function searchRequestsEqual(first: SearchRequest, second: SearchRequest): boolean {
    return (
        first.query === second.query &&
        first.method === second.method &&
        first.resultType === second.resultType &&
        first.sort === second.sort &&
        first.page === second.page &&
        first.limit === second.limit &&
        first.filters.categoryId === second.filters.categoryId &&
        first.filters.districtId === second.filters.districtId &&
        first.filters.publisherId === second.filters.publisherId &&
        first.filters.documentTypeId === second.filters.documentTypeId
    )
}
