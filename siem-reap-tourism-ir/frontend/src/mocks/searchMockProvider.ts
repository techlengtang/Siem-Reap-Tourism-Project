import { ServiceError } from '@/services/apiError'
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
    SearchFilterOptions,
    SearchOrdering,
    SearchProvider,
    SearchRequest,
    SearchResponse,
} from '@/types/search.types'

const NATURE_ID = 'fixture-category-nature'
const DISTRICT_ID = 'fixture-district-sample'
const PUBLISHER_ID = 'fixture-publisher-sample'
const DOCUMENT_TYPE_ID = 'fixture-document-type-report'

export const SEARCH_MOCK_FILTER_OPTIONS: SearchFilterOptions = {
    categoryId: [
        { value: NATURE_ID, label: 'Natural Attraction' },
        { value: 'fixture-category-heritage', label: 'Historical Landmark' },
    ],
    districtId: [{ value: DISTRICT_ID, label: 'Fixture District' }],
    publisherId: [{ value: PUBLISHER_ID, label: 'Fixture Publisher' }],
    documentTypeId: [{ value: DOCUMENT_TYPE_ID, label: 'Fixture report' }],
}

const destinations: SearchDestinationSummary[] = [
    {
        id: 'FIXTURE-DEST-01',
        slug: 'fixture-place-one',
        nameEn: 'Fixture Place One',
        nameKm: null,
        category: { id: NATURE_ID, name: 'Natural Attraction' },
        district: { id: DISTRICT_ID, name: 'Fixture District' },
        summary: null,
        coverImage: null,
    },
    {
        id: 'FIXTURE-DEST-02',
        slug: 'fixture-place-two',
        nameEn: 'Fixture Place Two',
        nameKm: null,
        category: { id: 'fixture-category-heritage', name: 'Historical Landmark' },
        district: null,
        summary: null,
        coverImage: null,
    },
]

for (let index = 3; index <= 12; index += 1) {
    const isNature = index % 2 === 1
    destinations.push({
        id: `FIXTURE-DEST-${String(index).padStart(2, '0')}`,
        slug: `fixture-place-${String(index).padStart(2, '0')}`,
        nameEn: `Fixture Place ${String(index).padStart(2, '0')}`,
        nameKm: null,
        category: {
            id: isNature ? NATURE_ID : 'fixture-category-heritage',
            name: isNature ? 'Natural Attraction' : 'Historical Landmark',
        },
        district: null,
        summary: null,
        coverImage: null,
    })
}

const documentSummary = (
    id: string,
    title: string,
    destinationIds: string[],
): SearchDocumentSummary => ({
    id,
    versionId: `${id}-V001`,
    title,
    publisher: { id: PUBLISHER_ID, name: 'Fixture Publisher' },
    author: null,
    sourceUrl: null,
    canonicalUrl: null,
    documentType: 'fixture-report',
    format: null,
    language: 'en',
    publicationDate: null,
    retrievedAt: null,
    verifiedAt: null,
    description: null,
    wordCount: null,
    passageCount: null,
    verificationStatus: 'pending',
    accessStatus: 'unknown',
    indexingStatus: 'pending',
    displayPermission: 'link_only',
    indexingPermitted: null,
    ragPermitted: null,
    destinationIds,
})

const documents = [
    documentSummary('FIXTURE-DOC-01', 'Fixture document alpha', ['FIXTURE-DEST-01']),
    documentSummary('FIXTURE-DOC-02', 'Fixture document beta', ['FIXTURE-DEST-01']),
    documentSummary('FIXTURE-DOC-03', 'Fixture document gamma', ['FIXTURE-DEST-02']),
]

export function getSearchMockDocumentSummaries(): SearchDocumentSummary[] {
    return documents.map((document) => ({
        ...document,
        publisher: document.publisher ? { ...document.publisher } : null,
        destinationIds: [...document.destinationIds],
    }))
}

for (let index = 4; index <= 13; index += 1) {
    const destinationIndex = index - 2
    const destination = destinations[destinationIndex]
    if (!destination) continue
    const suffix = String(index).padStart(2, '0')
    documents.push(
        documentSummary(`FIXTURE-DOC-${suffix}`, `Fixture document ${suffix}`, [destination.id]),
    )
}

function evidence(id: string, title: string): SearchEvidence {
    return {
        documentId: id,
        documentVersionId: `${id}-V001`,
        versionNumber: 1,
        passageId: null,
        documentTitle: title,
        publisher: 'Fixture Publisher',
        sourceUrl: null,
        excerpt: null,
        matchedTerms: [],
        highlightSpans: [],
        location: {
            pageStart: null,
            pageEnd: null,
            lineStart: null,
            lineEnd: null,
            heading: null,
        },
        verifiedAt: null,
        displayPermission: 'link_only',
    }
}

function destinationDocumentId(destination: SearchDestinationSummary): string {
    const destinationNumber = Number(destination.id.slice(-2))
    const documentNumber = destinationNumber === 1 ? 1 : destinationNumber + 1
    return `FIXTURE-DOC-${String(documentNumber).padStart(2, '0')}`
}

function getScore(method: SearchRequest['method'], index: number): number | null {
    if (method === 'boolean') return null
    // Fixed presentation fixtures only. These values are not algorithm outputs or evaluation data.
    const tfidfScores = [0.74, 0.61, 0.52, 0.46, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15, 0.1, 0.05]
    const bm25Scores = [3.2, 2.8, 2.4, 2, 1.7, 1.4, 1.1, 0.9, 0.7, 0.5, 0.3, 0.1]
    return method === 'tfidf' ? (tfidfScores[index] ?? 0) : (bm25Scores[index] ?? 0)
}

function buildDestinationResults(request: SearchRequest) {
    let selected = destinations.map((destination) => ({
        destination,
        matchingDocumentCount: destination.id === 'FIXTURE-DEST-01' ? 2 : 1,
        bestDocumentId:
            destination.id === 'FIXTURE-DEST-01'
                ? 'FIXTURE-DOC-01'
                : destinationDocumentId(destination),
        evidence:
            destination.id === 'FIXTURE-DEST-01'
                ? [
                      evidence('FIXTURE-DOC-01', 'Fixture document alpha'),
                      evidence('FIXTURE-DOC-02', 'Fixture document beta'),
                  ]
                : [
                      evidence(
                          destinationDocumentId(destination),
                          `Fixture document ${destinationDocumentId(destination).slice(-2)}`,
                      ),
                  ],
    }))

    if (request.filters.categoryId) {
        selected = selected.filter(
            (item) => item.destination.category?.id === request.filters.categoryId,
        )
    }
    if (request.filters.districtId) {
        selected = selected.filter(
            (item) => item.destination.district?.id === request.filters.districtId,
        )
    }
    if (request.filters.publisherId && request.filters.publisherId !== PUBLISHER_ID) selected = []
    if (request.filters.documentTypeId && request.filters.documentTypeId !== DOCUMENT_TYPE_ID) {
        selected = []
    }
    if (request.sort === 'name_asc') {
        selected.sort((a, b) => a.destination.nameEn.localeCompare(b.destination.nameEn))
    }
    if (request.sort === 'name_desc') {
        selected.sort((a, b) => b.destination.nameEn.localeCompare(a.destination.nameEn))
    }
    if (request.sort === 'most_matching_documents') {
        selected.sort((a, b) => b.matchingDocumentCount - a.matchingDocumentCount)
    }
    if (request.method === 'boolean' && request.sort === 'relevance') {
        selected.sort((a, b) => a.destination.nameEn.localeCompare(b.destination.nameEn))
    }

    const totalItems = selected.length
    const totalDocuments = selected.reduce((total, item) => total + item.matchingDocumentCount, 0)
    const start = (request.page - 1) * request.limit
    const pageItems = selected.slice(start, start + request.limit)
    const results = pageItems.map((item, index) => ({
        resultType: 'destinations' as const,
        destination: item.destination,
        matchingDocumentCount: item.matchingDocumentCount,
        bestDocumentId: item.bestDocumentId,
        evidence: item.evidence,
        position: start + index + 1,
        rank: request.method === 'boolean' ? null : destinations.indexOf(item.destination) + 1,
        score: getScore(request.method, destinations.indexOf(item.destination)),
    }))

    return { results, totalItems, totalDocuments, totalDestinations: totalItems }
}

function buildDocumentResults(request: SearchRequest) {
    let selected = documents.filter((document) => {
        if (request.filters.publisherId && request.filters.publisherId !== PUBLISHER_ID)
            return false
        if (request.filters.documentTypeId && request.filters.documentTypeId !== DOCUMENT_TYPE_ID)
            return false
        if (request.filters.categoryId) {
            const matches = document.destinationIds.some((id) =>
                destinations.some(
                    (destination) =>
                        destination.id === id &&
                        destination.category?.id === request.filters.categoryId,
                ),
            )
            if (!matches) return false
        }
        if (request.filters.districtId) {
            const matches = document.destinationIds.some((id) =>
                destinations.some(
                    (destination) =>
                        destination.id === id &&
                        destination.district?.id === request.filters.districtId,
                ),
            )
            if (!matches) return false
        }
        return true
    })
    if (request.sort === 'name_asc')
        selected = [...selected].sort((a, b) => a.title.localeCompare(b.title))
    if (request.sort === 'name_desc')
        selected = [...selected].sort((a, b) => b.title.localeCompare(a.title))
    if (request.method === 'boolean' && request.sort === 'relevance') {
        selected = [...selected].sort((a, b) => a.title.localeCompare(b.title))
    }

    const totalItems = selected.length
    const totalDestinations = new Set(selected.flatMap((document) => document.destinationIds)).size
    const start = (request.page - 1) * request.limit
    const results = selected.slice(start, start + request.limit).map((document, index) => ({
        resultType: 'documents' as const,
        document,
        destinationIds: document.destinationIds,
        evidence: [evidence(document.id, document.title)],
        position: start + index + 1,
        rank: request.method === 'boolean' ? null : documents.indexOf(document) + 1,
        score: getScore(request.method, documents.indexOf(document)),
    }))
    return { results, totalItems, totalDocuments: totalItems, totalDestinations }
}

function responseBase(
    request: SearchRequest,
    totalItems: number,
    totalDocuments: number,
    totalDestinations: number,
) {
    const totalPages = Math.ceil(totalItems / request.limit)
    const ordering: SearchOrdering =
        request.sort === 'relevance'
            ? request.method === 'boolean'
                ? 'name_asc'
                : 'score_desc'
            : request.sort === 'most_matching_documents'
              ? 'matching_documents_desc'
              : request.sort
    return {
        query: request.query,
        resultType: request.resultType,
        processedTerms: [],
        booleanExpression: request.method === 'boolean' ? request.query : null,
        ordering,
        corpusVersion: null,
        indexVersion: null,
        preprocessingVersion: null,
        totalDocuments,
        totalDestinations,
        retrievalTimeMs: null,
        pagination: {
            page: request.page,
            limit: request.limit,
            totalItems,
            totalPages,
            hasNext: request.page < totalPages,
            hasPrevious: request.page > 1 && request.page <= totalPages,
        },
    }
}

export function createSearchMockProvider(): SearchProvider {
    return {
        async search(request, signal): Promise<SearchResponse> {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            // Fixtures are opt-in by query prefix so ordinary searches never look like real IR.
            const scenario = request.query.trim().toLowerCase()
            const isScenario = scenario.startsWith('fixture:')
            const isEmptyScenario = scenario === 'fixture:empty'
            if (scenario === 'fixture:failure') {
                throw new ServiceError({
                    kind: 'network',
                    message: "We couldn't load this information. Please try again.",
                    retryable: true,
                })
            }
            if (scenario === 'fixture:unavailable') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'This retrieval method is unavailable in the current environment.',
                })
            }
            if (scenario === 'fixture:invalid-boolean' && request.method === 'boolean') {
                throw new ServiceError({
                    kind: 'http',
                    message: 'The Boolean expression is invalid. Check the search syntax.',
                    code: 'INVALID_BOOLEAN_QUERY',
                    httpStatus: 422,
                    requestId: 'fixture-request',
                    details: [{ field: 'q', reason: 'missing_operand', position: 10 }],
                })
            }
            const selected =
                isScenario && !isEmptyScenario
                    ? request.resultType === 'destinations'
                        ? buildDestinationResults(request)
                        : buildDocumentResults(request)
                    : { results: [], totalItems: 0, totalDocuments: 0, totalDestinations: 0 }

            if (scenario === 'fixture:evidence' && selected.results[0]) {
                const excerpt =
                    "ប្រាសាទ <script>alert('test')</script> is a synthetic preview passage."
                const excerptEvidence: SearchEvidence = {
                    ...evidence('FIXTURE-DOC-01', 'Synthetic excerpt example'),
                    passageId: 'FIXTURE-DOC-01-V001-P001',
                    excerpt,
                    matchedTerms: ['ប្រាសាទ'],
                    highlightSpans: [{ start: 0, end: 7, term: 'ប្រាសាទ' }],
                    location: {
                        pageStart: 1,
                        pageEnd: 1,
                        lineStart: null,
                        lineEnd: null,
                        heading: null,
                    },
                    displayPermission: 'excerpts',
                }
                const restrictedEvidence: SearchEvidence = {
                    ...evidence('FIXTURE-DOC-02', 'Synthetic restricted example'),
                    publisher: null,
                    displayPermission: 'restricted',
                }
                selected.results[0].evidence = [excerptEvidence, restrictedEvidence]
            }

            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            const base = responseBase(
                request,
                selected.totalItems,
                selected.totalDocuments,
                selected.totalDestinations,
            )
            if (request.method === 'boolean') {
                return {
                    ...base,
                    method: 'boolean',
                    results: selected.results as Array<
                        BooleanDestinationSearchResult | BooleanDocumentSearchResult
                    >,
                } satisfies BooleanSearchResponse
            }
            return {
                ...base,
                method: request.method,
                results: selected.results as Array<
                    RankedDestinationSearchResult | RankedDocumentSearchResult
                >,
            } satisfies RankedSearchResponse
        },
    }
}

export const SEARCH_FIXTURE_FILTER_IDS = {
    category: NATURE_ID,
    district: DISTRICT_ID,
    publisher: PUBLISHER_ID,
    documentType: DOCUMENT_TYPE_ID,
}
