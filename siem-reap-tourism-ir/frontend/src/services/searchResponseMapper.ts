import { ServiceError } from '@/services/apiError'
import type { ImagePresentation } from '@/types/image.types'
import type {
    BooleanDestinationSearchResult,
    BooleanDocumentSearchResult,
    BooleanSearchResponse,
    RankedDestinationSearchResult,
    RankedDocumentSearchResult,
    RankedSearchResponse,
    SearchDestinationSummary,
    SearchDocumentSummary,
    SearchEvidence,
    SearchOrdering,
    SearchPagination,
    SearchResponse,
    SearchResultType,
} from '@/types/search.types'

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
    return typeof value === 'string'
}

function isNullableString(value: unknown): value is string | null {
    return value === null || isString(value)
}

function isInteger(value: unknown, minimum = 0): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= minimum
}

function isPageLimit(value: unknown): value is SearchPagination['limit'] {
    return value === 10 || value === 20 || value === 50
}

function isMethod(value: unknown): value is 'boolean' | 'tfidf' | 'bm25' {
    return value === 'boolean' || value === 'tfidf' || value === 'bm25'
}

function isResultType(value: unknown): value is SearchResultType {
    return value === 'destinations' || value === 'documents'
}

function isNullableInteger(value: unknown): value is number | null {
    return value === null || isInteger(value, 1)
}

function isVerificationStatus(
    value: unknown,
): value is SearchDocumentSummary['verificationStatus'] {
    return value === 'pending' || value === 'verified' || value === 'rejected'
}

function isAccessStatus(value: unknown): value is SearchDocumentSummary['accessStatus'] {
    return (
        value === 'accessible' ||
        value === 'unavailable' ||
        value === 'restricted' ||
        value === 'unknown'
    )
}

function isIndexingStatus(value: unknown): value is SearchDocumentSummary['indexingStatus'] {
    return value === 'pending' || value === 'indexed' || value === 'failed' || value === 'excluded'
}

function isDisplayPermission(value: unknown): value is SearchEvidence['displayPermission'] {
    return (
        value === 'full_text' ||
        value === 'excerpts' ||
        value === 'link_only' ||
        value === 'restricted'
    )
}

function invalidResponse(): never {
    throw new ServiceError({ kind: 'invalid-response', message: 'Invalid search response.' })
}

function nullableUrl(value: unknown): value is string | null {
    if (value === null) return true
    if (!isString(value)) return false

    try {
        const url = new URL(value)
        return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
        return false
    }
}

function isOrdering(value: unknown): value is SearchOrdering {
    return (
        value === 'score_desc' ||
        value === 'name_asc' ||
        value === 'name_desc' ||
        value === 'matching_documents_desc'
    )
}

function mapPagination(value: unknown): SearchPagination {
    if (
        !isRecord(value) ||
        !isInteger(value.page, 1) ||
        !isPageLimit(value.limit) ||
        !isInteger(value.total_items) ||
        !isInteger(value.total_pages) ||
        typeof value.has_next !== 'boolean' ||
        typeof value.has_previous !== 'boolean'
    ) {
        return invalidResponse()
    }

    return {
        page: value.page,
        limit: value.limit,
        totalItems: value.total_items,
        totalPages: value.total_pages,
        hasNext: value.has_next,
        hasPrevious: value.has_previous,
    }
}

function mapDestination(value: unknown): SearchDestinationSummary {
    if (
        !isRecord(value) ||
        !isString(value.destination_id) ||
        !isString(value.slug) ||
        !isString(value.name_en) ||
        !isNullableString(value.name_km) ||
        !isNullableString(value.summary)
    ) {
        return invalidResponse()
    }

    let category: SearchDestinationSummary['category'] = null
    if (value.category !== null) {
        if (!isRecord(value.category)) {
            return invalidResponse()
        }
        const categoryId = value.category.id
        const categoryName = value.category.name
        if (!isString(categoryId) || !isString(categoryName)) return invalidResponse()
        category = { id: categoryId, name: categoryName }
    }

    let district: SearchDestinationSummary['district'] = null
    if (value.district !== null) {
        if (
            !isRecord(value.district) ||
            !isString(value.district.id) ||
            !isString(value.district.name)
        ) {
            return invalidResponse()
        }
        district = { id: value.district.id, name: value.district.name }
    }

    let coverImage: ImagePresentation | null = null
    if (value.cover_image !== null) {
        if (
            !isRecord(value.cover_image) ||
            !nullableUrl(value.cover_image.url) ||
            typeof value.cover_image.url !== 'string' ||
            !isString(value.cover_image.alt_text) ||
            !isInteger(value.cover_image.width, 1) ||
            !isInteger(value.cover_image.height, 1)
        ) {
            return invalidResponse()
        }
        const focalX = value.cover_image.focal_x
        const focalY = value.cover_image.focal_y
        if (
            !(focalX === null || (typeof focalX === 'number' && focalX >= 0 && focalX <= 1)) ||
            !(focalY === null || (typeof focalY === 'number' && focalY >= 0 && focalY <= 1))
        ) {
            return invalidResponse()
        }
        coverImage = {
            src: value.cover_image.url,
            altText: value.cover_image.alt_text,
            width: value.cover_image.width,
            height: value.cover_image.height,
            focalPoint: focalX === null || focalY === null ? null : { x: focalX, y: focalY },
        } satisfies ImagePresentation
    }

    return {
        id: value.destination_id,
        slug: value.slug,
        nameEn: value.name_en,
        nameKm: value.name_km,
        category,
        district,
        summary: value.summary,
        coverImage,
    }
}

function mapDocument(value: unknown): SearchDocumentSummary {
    if (
        !isRecord(value) ||
        !isString(value.document_id) ||
        !isString(value.document_version_id) ||
        !isString(value.title) ||
        !isNullableString(value.author) ||
        !nullableUrl(value.source_url) ||
        !nullableUrl(value.canonical_url) ||
        !isNullableString(value.doc_type) ||
        !isNullableString(value.format) ||
        !isNullableString(value.language) ||
        !isNullableString(value.publication_date) ||
        !isNullableString(value.retrieved_at) ||
        !isNullableString(value.verified_at) ||
        !isNullableString(value.description) ||
        !(value.word_count === null || isInteger(value.word_count)) ||
        !(value.passage_count === null || isInteger(value.passage_count)) ||
        !isVerificationStatus(value.verification_status) ||
        !isAccessStatus(value.access_status) ||
        !isIndexingStatus(value.indexing_status) ||
        !isDisplayPermission(value.display_permission) ||
        !(value.indexing_permitted === null || typeof value.indexing_permitted === 'boolean') ||
        !(value.rag_permitted === null || typeof value.rag_permitted === 'boolean') ||
        !Array.isArray(value.destination_ids) ||
        !value.destination_ids.every(isString)
    ) {
        return invalidResponse()
    }

    let publisher: SearchDocumentSummary['publisher'] = null
    if (value.publisher !== null) {
        if (
            !isRecord(value.publisher) ||
            !isString(value.publisher.id) ||
            !isString(value.publisher.name)
        ) {
            return invalidResponse()
        }
        publisher = { id: value.publisher.id, name: value.publisher.name }
    }

    return {
        id: value.document_id,
        versionId: value.document_version_id,
        title: value.title,
        publisher,
        author: value.author,
        sourceUrl: value.display_permission === 'restricted' ? null : value.source_url,
        canonicalUrl: value.display_permission === 'restricted' ? null : value.canonical_url,
        documentType: value.doc_type,
        format: value.format,
        language: value.language,
        publicationDate: value.publication_date,
        retrievedAt: value.retrieved_at,
        verifiedAt: value.verified_at,
        description: value.display_permission === 'full_text' ? value.description : null,
        wordCount: value.word_count,
        passageCount: value.passage_count,
        verificationStatus: value.verification_status,
        accessStatus: value.access_status,
        indexingStatus: value.indexing_status,
        displayPermission: value.display_permission,
        indexingPermitted: value.indexing_permitted,
        ragPermitted: value.rag_permitted,
        destinationIds: value.destination_ids,
    }
}

function isValidDate(value: unknown): value is string | null {
    if (value === null) return true
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

    const date = new Date(`${value}T00:00:00.000Z`)
    return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function isValidUtcTimestamp(value: unknown): value is string | null {
    return (
        value === null ||
        (typeof value === 'string' &&
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value) &&
            Number.isFinite(Date.parse(value)))
    )
}

export function mapSearchDocumentSummary(value: unknown): SearchDocumentSummary {
    if (
        !isRecord(value) ||
        !isValidDate(value.publication_date) ||
        !isValidUtcTimestamp(value.retrieved_at) ||
        !isValidUtcTimestamp(value.verified_at)
    ) {
        return invalidResponse()
    }

    const summary = mapDocument(value)
    if (summary.displayPermission === 'restricted') {
        return { ...summary, sourceUrl: null, canonicalUrl: null }
    }
    return summary
}

function mapEvidence(value: unknown): SearchEvidence {
    if (
        !isRecord(value) ||
        !isString(value.document_id) ||
        !isString(value.document_version_id) ||
        !isInteger(value.version_number, 1) ||
        !isNullableString(value.passage_id) ||
        !isString(value.document_title) ||
        !isNullableString(value.publisher) ||
        !nullableUrl(value.source_url) ||
        !isNullableString(value.excerpt) ||
        !Array.isArray(value.matched_terms) ||
        !value.matched_terms.every(isString) ||
        !isNullableString(value.verified_at) ||
        !isDisplayPermission(value.display_permission) ||
        ((value.display_permission === 'link_only' || value.display_permission === 'restricted') &&
            value.excerpt !== null) ||
        !isRecord(value.location)
    ) {
        return invalidResponse()
    }

    const location = value.location
    const nullablePositive = (item: unknown) => item === null || isInteger(item, 1)
    if (
        !nullablePositive(location.page_start) ||
        !nullablePositive(location.page_end) ||
        !nullablePositive(location.line_start) ||
        !nullablePositive(location.line_end) ||
        !isNullableString(location.heading) ||
        !Array.isArray(value.highlight_spans)
    ) {
        return invalidResponse()
    }

    const excerpt = value.excerpt
    const highlightSpans = value.highlight_spans.map((item) => {
        if (
            !isRecord(item) ||
            !isInteger(item.start) ||
            !isInteger(item.end, 1) ||
            item.start >= item.end ||
            !isString(item.term)
        ) {
            return invalidResponse()
        }
        return { start: item.start, end: item.end, term: item.term }
    })
    if (excerpt === null && highlightSpans.length > 0) return invalidResponse()
    if (excerpt !== null && highlightSpans.some((span) => span.end > Array.from(excerpt).length)) {
        return invalidResponse()
    }

    return {
        documentId: value.document_id,
        documentVersionId: value.document_version_id,
        versionNumber: value.version_number,
        passageId: value.passage_id,
        documentTitle: value.document_title,
        publisher: value.publisher,
        sourceUrl: value.display_permission === 'restricted' ? null : value.source_url,
        excerpt,
        matchedTerms:
            value.display_permission === 'full_text' || value.display_permission === 'excerpts'
                ? value.matched_terms
                : [],
        highlightSpans,
        location: {
            pageStart: location.page_start,
            pageEnd: location.page_end,
            lineStart: location.line_start,
            lineEnd: location.line_end,
            heading:
                value.display_permission === 'full_text' || value.display_permission === 'excerpts'
                    ? location.heading
                    : null,
        },
        verifiedAt: value.verified_at,
        displayPermission: value.display_permission,
    }
}

function mapResult(
    value: unknown,
    method: 'boolean',
    type: SearchResultType,
): BooleanDestinationSearchResult | BooleanDocumentSearchResult
function mapResult(
    value: unknown,
    method: 'tfidf' | 'bm25',
    type: SearchResultType,
): RankedDestinationSearchResult | RankedDocumentSearchResult
function mapResult(
    value: unknown,
    method: 'boolean' | 'tfidf' | 'bm25',
    type: SearchResultType,
):
    | BooleanDestinationSearchResult
    | BooleanDocumentSearchResult
    | RankedDestinationSearchResult
    | RankedDocumentSearchResult {
    if (!isRecord(value)) {
        return invalidResponse()
    }
    const position = value.position
    const rank = value.rank
    const score = value.score
    const evidenceValue = value.evidence
    if (
        !isInteger(position, 1) ||
        !isNullableInteger(rank) ||
        (method === 'boolean' && (score !== null || rank !== null)) ||
        (method !== 'boolean' && (typeof score !== 'number' || !Number.isFinite(score))) ||
        !Array.isArray(evidenceValue)
    ) {
        return invalidResponse()
    }
    const validatedRank = isNullableInteger(rank) ? rank : invalidResponse()

    const evidence = evidenceValue.map(mapEvidence)

    if (type === 'destinations') {
        if (
            !isInteger(value.matching_document_count) ||
            !isNullableString(value.best_document_id)
        ) {
            return invalidResponse()
        }
        const destination = mapDestination(value.destination)
        const base = { position, evidence }
        if (method === 'boolean') {
            return {
                ...base,
                rank: null,
                score: null,
                resultType: type,
                destination,
                matchingDocumentCount: value.matching_document_count,
                bestDocumentId: value.best_document_id,
            }
        }
        const rankedScore = typeof score === 'number' ? score : invalidResponse()
        return {
            ...base,
            rank: validatedRank,
            score: rankedScore,
            resultType: type,
            destination,
            matchingDocumentCount: value.matching_document_count,
            bestDocumentId: value.best_document_id,
        }
    }

    if (!Array.isArray(value.destination_ids) || !value.destination_ids.every(isString)) {
        return invalidResponse()
    }
    const document = mapDocument(value.document)
    const base = { position, evidence }
    if (method === 'boolean') {
        return {
            ...base,
            rank: null,
            score: null,
            resultType: type,
            document,
            destinationIds: value.destination_ids,
        }
    }
    const rankedScore = typeof score === 'number' ? score : invalidResponse()
    return {
        ...base,
        rank: validatedRank,
        score: rankedScore,
        resultType: type,
        document,
        destinationIds: value.destination_ids,
    }
}

export function mapSearchResponse(value: unknown): SearchResponse {
    if (
        !isRecord(value) ||
        !isString(value.query) ||
        !isMethod(value.method) ||
        !isResultType(value.result_type) ||
        !Array.isArray(value.processed_terms) ||
        !value.processed_terms.every(isString) ||
        !isNullableString(value.boolean_expression) ||
        !isOrdering(value.ordering) ||
        !isNullableString(value.corpus_version) ||
        !isNullableString(value.index_version) ||
        !isNullableString(value.preprocessing_version) ||
        !isInteger(value.total_documents) ||
        !isInteger(value.total_destinations) ||
        !(
            value.retrieval_time_ms === null ||
            value.retrieval_time_ms === undefined ||
            (typeof value.retrieval_time_ms === 'number' &&
                Number.isFinite(value.retrieval_time_ms) &&
                value.retrieval_time_ms >= 0)
        ) ||
        !Array.isArray(value.results)
    ) {
        return invalidResponse()
    }

    const method = value.method
    const resultType = value.result_type
    if (method === 'boolean' && value.ordering === 'score_desc') return invalidResponse()
    const pagination = mapPagination(value.pagination)
    if (
        (resultType === 'destinations' && pagination.limit !== 10) ||
        (resultType === 'destinations' && pagination.totalItems !== value.total_destinations) ||
        (resultType === 'documents' && pagination.totalItems !== value.total_documents)
    ) {
        return invalidResponse()
    }
    const common = {
        query: value.query,
        resultType,
        processedTerms: value.processed_terms,
        booleanExpression: value.boolean_expression,
        ordering: value.ordering,
        corpusVersion: value.corpus_version,
        indexVersion: value.index_version,
        preprocessingVersion: value.preprocessing_version,
        totalDocuments: value.total_documents,
        totalDestinations: value.total_destinations,
        retrievalTimeMs:
            typeof value.retrieval_time_ms === 'number' ? value.retrieval_time_ms : null,
        pagination,
    }

    if (method === 'boolean') {
        const results = value.results.map((item) => mapResult(item, method, resultType))
        return { ...common, method, results } satisfies BooleanSearchResponse
    }
    const results = value.results.map((item) => mapResult(item, method, resultType))
    return { ...common, method, results } satisfies RankedSearchResponse
}
