
import type { ImagePresentation } from '@/types/image.types'

export type RetrievalMethod = 'boolean' | 'tfidf' | 'bm25'
export type SearchResultType = 'destinations' | 'documents'
export type SearchSort = 'relevance' | 'name_asc' | 'name_desc' | 'most_matching_documents'
export type SearchOrdering = 'score_desc' | 'name_asc' | 'name_desc' | 'matching_documents_desc'

export interface SearchFilters {
    categoryId: string | null
    districtId: string | null
    publisherId: string | null
    documentTypeId: string | null
}

export interface SearchFilterOption {
    value: string
    label: string
}

export interface SearchFilterOptions {
    categoryId: SearchFilterOption[]
    districtId: SearchFilterOption[]
    publisherId: SearchFilterOption[]
    documentTypeId: SearchFilterOption[]
}

export interface SearchRequest {
    query: string
    method: RetrievalMethod
    resultType: SearchResultType
    filters: SearchFilters
    sort: SearchSort
    page: number
    limit: 10 | 20 | 50
}

export const DEFAULT_SEARCH_REQUEST: SearchRequest = {
    query: '',
    method: 'bm25',
    resultType: 'destinations',
    filters: {
        categoryId: null,
        districtId: null,
        publisherId: null,
        documentTypeId: null,
    },
    sort: 'relevance',
    page: 1,
    limit: 10,
}

export interface SearchLocation {
    pageStart: number | null
    pageEnd: number | null
    lineStart: number | null
    lineEnd: number | null
    heading: string | null
}

export interface SearchHighlightSpan {
    start: number
    end: number
    term: string
}

export type SearchDisplayPermission = 'full_text' | 'excerpts' | 'link_only' | 'restricted'

export interface SearchEvidence {
    documentId: string
    documentVersionId: string
    versionNumber: number
    passageId: string | null
    documentTitle: string
    publisher: string | null
    sourceUrl: string | null
    excerpt: string | null
    matchedTerms: string[]
    highlightSpans: SearchHighlightSpan[]
    location: SearchLocation
    verifiedAt: string | null
    displayPermission: SearchDisplayPermission
}

export interface SearchDestinationSummary {
    id: string
    slug: string
    nameEn: string
    nameKm: string | null
    category: { id: string; name: string } | null
    district: { id: string; name: string } | null
    summary: string | null
    coverImage: ImagePresentation | null
}

export interface SearchDocumentSummary {
    id: string
    versionId: string
    title: string
    publisher: { id: string; name: string } | null
    author: string | null
    sourceUrl: string | null
    canonicalUrl: string | null
    documentType: string | null
    format: string | null
    language: string | null
    publicationDate: string | null
    retrievedAt: string | null
    verifiedAt: string | null
    description: string | null
    wordCount: number | null
    passageCount: number | null
    verificationStatus: 'pending' | 'verified' | 'rejected'
    accessStatus: 'accessible' | 'unavailable' | 'restricted' | 'unknown'
    indexingStatus: 'pending' | 'indexed' | 'failed' | 'excluded'
    displayPermission: SearchDisplayPermission
    indexingPermitted: boolean | null
    ragPermitted: boolean | null
    destinationIds: string[]
}

// Document Library uses the same summary wire fields but does not attach retrieval rank/score.
export type DocumentLibrarySummary = SearchDocumentSummary

interface SearchResultBase {
    position: number
    evidence: SearchEvidence[]
}

export interface BooleanSearchResult extends SearchResultBase {
    rank: null
    score: null
}

export interface RankedSearchResult extends SearchResultBase {
    rank: number | null
    score: number
}

export interface BooleanDestinationSearchResult extends BooleanSearchResult {
    resultType: 'destinations'
    destination: SearchDestinationSummary
    matchingDocumentCount: number
    bestDocumentId: string | null
}

export interface RankedDestinationSearchResult extends RankedSearchResult {
    resultType: 'destinations'
    destination: SearchDestinationSummary
    matchingDocumentCount: number
    bestDocumentId: string | null
}

export interface BooleanDocumentSearchResult extends BooleanSearchResult {
    resultType: 'documents'
    document: SearchDocumentSummary
    destinationIds: string[]
}

export interface RankedDocumentSearchResult extends RankedSearchResult {
    resultType: 'documents'
    document: SearchDocumentSummary
    destinationIds: string[]
}

export interface SearchPagination {
    page: number
    limit: 10 | 20 | 50
    totalItems: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
}

export interface SearchResponseBase {
    query: string
    resultType: SearchResultType
    processedTerms: string[]
    booleanExpression: string | null
    ordering: SearchOrdering
    corpusVersion: string | null
    indexVersion: string | null
    preprocessingVersion: string | null
    totalDocuments: number
    totalDestinations: number
    retrievalTimeMs: number | null
    pagination: SearchPagination
}

export interface BooleanSearchResponse extends SearchResponseBase {
    method: 'boolean'
    results: Array<BooleanDestinationSearchResult | BooleanDocumentSearchResult>
}

export interface RankedSearchResponse extends SearchResponseBase {
    method: 'tfidf' | 'bm25'
    results: Array<RankedDestinationSearchResult | RankedDocumentSearchResult>
}

export type SearchResponse = BooleanSearchResponse | RankedSearchResponse

export interface SearchProvider {
    search(request: SearchRequest, signal?: AbortSignal): Promise<SearchResponse>
}

// Live API response types

export interface LiveSearchEvidence {
    documentId: string
    destinationId: string
    destinationName: string
    passageId: string
    title: string
    publisher: string
    sourceUrl: string
    trusted: boolean
    snippet: string
}

export interface LiveDestinationSummary {
    id: string
    name: string
}

export interface LiveDocumentSummary {
    id: string
    title: string
    publisher: string
    sourceUrl: string
    trusted: boolean
}

export interface LiveSearchResult {
    resultType: SearchResultType
    position: number
    rank: number
    score: number
    destination: LiveDestinationSummary | null
    document: LiveDocumentSummary | null
    matchingDocumentCount: number
    evidence: LiveSearchEvidence[]
}

export interface LiveSearchResponse {
    query: string
    method: RetrievalMethod
    totalMatches: number
    retrievalTimeMs: number
    results: LiveSearchResult[]
    resultType: SearchResultType
}

export interface LiveSearchProvider {
    search(request: SearchRequest, signal?: AbortSignal): Promise<LiveSearchResponse>
}

// Search service types

export interface SearchService {
    search(
        request: SearchRequest,
        signal?: AbortSignal,
    ): Promise<SearchResponse | LiveSearchResponse>

    getFilterOptions(): Promise<SearchFilterOptions>
}

// Used when the service is explicitly configured for development mock mode.
export interface MockSearchService extends SearchService {
    search(
        request: SearchRequest,
        signal?: AbortSignal,
    ): Promise<SearchResponse>
}
