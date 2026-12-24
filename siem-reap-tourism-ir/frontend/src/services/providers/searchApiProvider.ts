
import { getJson, apiClient } from '@/services/apiClient'
import { ServiceError } from '@/services/apiError'
import type {
    LiveSearchEvidence,
    LiveSearchProvider,
    LiveSearchResponse,
    LiveSearchResult,
    RetrievalMethod,
    SearchRequest,
} from '@/types/search.types'

interface BackendSearchDocument {
    rank: number
    doc_id: string
    score: number
    destination_id: string
    destination_name: string
    title: string
    publisher: string
    source_url: string
    trusted: boolean
    passage_id: string
    snippet: string
}

interface BackendDestinationGroup {
    destination_id: string
    destination_name: string
    best_score: number
    matching_documents: number
    documents: BackendSearchDocument[]
}

interface BackendSearchResponse {
    query: string
    method: RetrievalMethod
    total_matches: number
    took_ms: number
    results?: BackendSearchDocument[]
    groups?: BackendDestinationGroup[]
}

function mapEvidence(document: BackendSearchDocument): LiveSearchEvidence {
    return {
        documentId: document.doc_id,
        destinationId: document.destination_id,
        destinationName: document.destination_name,
        passageId: document.passage_id,
        title: document.title,
        publisher: document.publisher,
        sourceUrl: document.source_url,
        trusted: document.trusted,
        snippet: document.snippet,
    }
}

function mapBackendResponse(
    data: BackendSearchResponse,
    request: SearchRequest,
): LiveSearchResponse {
    let results: LiveSearchResult[]

    if (request.resultType === 'destinations') {
        if (!Array.isArray(data.groups)) {
            throw new ServiceError({
                kind: 'invalid-response',
                message: 'The backend did not return grouped destination results.',
            })
        }

        results = data.groups.map((group, index) => ({
            resultType: 'destinations',
            position: index + 1,
            rank: index + 1,
            score: group.best_score,
            destination: {
                id: group.destination_id,
                name: group.destination_name,
            },
            document: null,
            matchingDocumentCount: group.matching_documents,
            evidence: group.documents.map(mapEvidence),
        }))
    } else {
        if (!Array.isArray(data.results)) {
            throw new ServiceError({
                kind: 'invalid-response',
                message: 'The backend did not return document results.',
            })
        }

        results = data.results.map((document, index) => ({
            resultType: 'documents',
            position: index + 1,
            rank: document.rank ?? index + 1,
            score: document.score,
            destination: null,
            document: {
                id: document.doc_id,
                title: document.title,
                publisher: document.publisher,
                sourceUrl: document.source_url,
                trusted: document.trusted,
            },
            matchingDocumentCount: 1,
            evidence: [mapEvidence(document)],
        }))
    }

    return {
        query: data.query,
        method: data.method,
        totalMatches: data.total_matches ?? results.length,
        retrievalTimeMs: data.took_ms ?? 0,
        results,
        resultType: request.resultType,
    }
}

export function createSearchApiProvider(): LiveSearchProvider {
    return {
        async search(request: SearchRequest, signal?: AbortSignal) {
            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            // Development fixture queries must never reach the live API.
            if (request.query.trim().toLowerCase().startsWith('fixture:')) {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Development fixture queries cannot be sent to the live API.',
                })
            }

            if (
                request.filters.categoryId ||
                request.filters.districtId ||
                request.filters.publisherId ||
                request.filters.documentTypeId
            ) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'The selected filters are not supported by the current retrieval API.',
                })
            }

            if (request.page > 1) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Pagination is not supported by the current retrieval API yet.',
                })
            }

            if (request.sort !== 'relevance') {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Only relevance sorting is currently supported.',
                })
            }

            try {
                const data = (await getJson(apiClient, '/search', {
                    params: {
                        q: request.query,
                        method: request.method,
                        k: request.resultType === 'destinations' ? 10 : request.limit,
                        ...(request.resultType === 'destinations'
                            ? { group: 'destination' }
                            : {}),
                    },
                    signal,
                })) as BackendSearchResponse

                if (data.method !== request.method || data.query === undefined) {
                    throw new ServiceError({
                        kind: 'invalid-response',
                        message: 'The retrieval API returned an unexpected response.',
                    })
                }

                return mapBackendResponse(data, request)
            } catch (error) {
                if (error instanceof ServiceError) throw error

                if (signal?.aborted) {
                    throw new ServiceError({
                        kind: 'cancelled',
                        message: 'Request cancelled.',
                    })
                }

                throw new ServiceError({
                    kind: 'unexpected',
                    message: 'Could not retrieve search results from the backend.',
                })
            }
        },
    }
}
