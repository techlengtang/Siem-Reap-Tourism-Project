import { ServiceError } from '@/services/apiError'
import { DEFAULT_DOCUMENT_LIBRARY_QUERY } from '@/types/document-library.types'
import type { DocumentLibraryQuery, DocumentLibrarySort } from '@/types/document-library.types'

const SORTS: DocumentLibrarySort[] = ['recent_added', 'name_asc', 'recent_verified']

export function normalizeDocumentLibraryQuery(query: DocumentLibraryQuery): DocumentLibraryQuery {
    if (!query || typeof query.q !== 'string') {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'The document query is invalid.',
        })
    }
    if (!Number.isSafeInteger(query.page) || query.page < 1) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Page must be a positive integer.',
        })
    }
    if (query.limit !== 20) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'The library page size is 20 documents.',
        })
    }
    if (!SORTS.includes(query.sort)) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Choose a supported document sort order.',
        })
    }
    for (const value of [
        query.destinationId,
        query.publisherId,
        query.documentType,
        query.format,
    ]) {
        if (value !== null && (typeof value !== 'string' || !value.trim())) {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'A document filter is invalid.',
            })
        }
    }

    return {
        ...query,
        ...DEFAULT_DOCUMENT_LIBRARY_QUERY,
        q: query.q.trim(),
        destinationId: query.destinationId,
        publisherId: query.publisherId,
        documentType: query.documentType,
        format: query.format,
        sort: query.sort,
        page: query.page,
    }
}

export function toDocumentLibraryWireParams(
    query: DocumentLibraryQuery,
): Record<string, string | number> {
    const normalized = normalizeDocumentLibraryQuery(query)
    return {
        ...(normalized.q ? { q: normalized.q } : {}),
        ...(normalized.destinationId ? { destination_id: normalized.destinationId } : {}),
        ...(normalized.publisherId ? { publisher: normalized.publisherId } : {}),
        ...(normalized.documentType ? { doc_type: normalized.documentType } : {}),
        ...(normalized.format ? { format: normalized.format } : {}),
        ...(normalized.sort !== DEFAULT_DOCUMENT_LIBRARY_QUERY.sort
            ? { sort: normalized.sort }
            : {}),
        page: normalized.page,
        limit: normalized.limit,
    }
}

export interface DocumentLibraryRouteState {
    query: DocumentLibraryQuery
    error: ServiceError | null
}

export function parseDocumentLibraryRouteQuery(
    routeQuery: Record<string, unknown>,
): DocumentLibraryRouteState {
    const query = { ...DEFAULT_DOCUMENT_LIBRARY_QUERY }

    try {
        const readScalar = (key: string): string | null => {
            if (!(key in routeQuery)) return null
            const value = routeQuery[key]
            if (Array.isArray(value) || (value !== null && typeof value !== 'string')) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'A document URL value is repeated or invalid.',
                })
            }
            return value === null ? '' : value
        }
        const pageValue = readScalar('page')
        const sortValue = readScalar('sort')
        if (sortValue !== null && !SORTS.includes(sortValue as DocumentLibrarySort)) {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'The document URL has an unsupported sort value.',
            })
        }
        if (pageValue !== null && !/^[1-9]\d*$/.test(pageValue)) {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'The document URL page must be a positive integer.',
            })
        }
        const page = pageValue === null ? 1 : Number(pageValue)
        if (!Number.isSafeInteger(page)) {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'The document URL page is out of range.',
            })
        }
        const limitValue = readScalar('limit')
        if (limitValue !== null && limitValue !== '20') {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'The document URL page size must be 20.',
            })
        }
        query.q = readScalar('q') ?? ''
        query.destinationId = readScalar('destination_id') || null
        query.publisherId = readScalar('publisher') || null
        query.documentType = readScalar('doc_type') || null
        query.format = readScalar('format') || null
        query.sort = (sortValue ?? DEFAULT_DOCUMENT_LIBRARY_QUERY.sort) as DocumentLibrarySort
        query.page = page
        return { query, error: null }
    } catch (cause) {
        return {
            query,
            error:
                cause instanceof ServiceError
                    ? cause
                    : new ServiceError({
                          kind: 'invalid-request',
                          message: 'The document URL is invalid.',
                      }),
        }
    }
}

export function serializeDocumentLibraryRouteQuery(
    query: DocumentLibraryQuery,
): Record<string, string> {
    const normalized = normalizeDocumentLibraryQuery(query)
    return {
        ...(normalized.q ? { q: normalized.q } : {}),
        ...(normalized.destinationId ? { destination_id: normalized.destinationId } : {}),
        ...(normalized.publisherId ? { publisher: normalized.publisherId } : {}),
        ...(normalized.documentType ? { doc_type: normalized.documentType } : {}),
        ...(normalized.format ? { format: normalized.format } : {}),
        ...(normalized.sort !== DEFAULT_DOCUMENT_LIBRARY_QUERY.sort
            ? { sort: normalized.sort }
            : {}),
        ...(normalized.page > 1 ? { page: String(normalized.page) } : {}),
    }
}

export function documentLibraryQueriesEqual(
    first: DocumentLibraryQuery,
    second: DocumentLibraryQuery,
): boolean {
    return (
        first.q === second.q &&
        first.destinationId === second.destinationId &&
        first.publisherId === second.publisherId &&
        first.documentType === second.documentType &&
        first.format === second.format &&
        first.sort === second.sort &&
        first.page === second.page &&
        first.limit === second.limit
    )
}
