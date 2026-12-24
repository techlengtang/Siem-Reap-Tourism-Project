import { describe, expect, it } from 'vitest'

import { ServiceError } from '@/services/apiError'
import { mapSearchResponse } from '@/services/searchResponseMapper'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type { SearchRequest } from '@/types/search.types'
import { normalizeSearchRequest, toSearchWireParams } from '@/utils/searchRequest'

function makeWireResponse(
    method: 'boolean' | 'tfidf' | 'bm25',
    type: 'destinations' | 'documents',
) {
    const evidence = {
        document_id: 'FIXTURE-DOC-01',
        document_version_id: 'FIXTURE-DOC-01-V001',
        version_number: 1,
        passage_id: 'FIXTURE-DOC-01-V001-P001',
        document_title: 'Fixture document',
        publisher: null,
        source_url: null,
        excerpt: 'temple history',
        matched_terms: ['temple'],
        highlight_spans: [{ start: 0, end: 6, term: 'temple' }],
        location: {
            page_start: null,
            page_end: null,
            line_start: null,
            line_end: null,
            heading: null,
        },
        verified_at: null,
        display_permission: 'excerpts',
    }
    const destination = {
        destination_id: 'FIXTURE-DEST-01',
        slug: 'fixture-place',
        name_en: 'Fixture Place',
        name_km: null,
        category: { id: 'cat-1', name: 'Natural Attraction' },
        district: null,
        summary: null,
        cover_image: null,
    }
    const document = {
        document_id: 'FIXTURE-DOC-01',
        document_version_id: 'FIXTURE-DOC-01-V001',
        title: 'Fixture document',
        publisher: null,
        author: null,
        source_url: null,
        canonical_url: null,
        doc_type: null,
        format: null,
        language: null,
        publication_date: null,
        retrieved_at: null,
        verified_at: null,
        description: null,
        word_count: null,
        passage_count: null,
        verification_status: 'pending',
        access_status: 'unknown',
        indexing_status: 'pending',
        display_permission: 'link_only',
        indexing_permitted: null,
        rag_permitted: null,
        destination_ids: ['FIXTURE-DEST-01'],
    }
    const isBoolean = method === 'boolean'

    return {
        query: 'temple AND history',
        method,
        result_type: type,
        processed_terms: ['temple', 'history'],
        boolean_expression: isBoolean ? 'temple AND history' : null,
        ordering: isBoolean ? 'name_asc' : 'score_desc',
        corpus_version: null,
        index_version: null,
        preprocessing_version: null,
        total_documents: 1,
        total_destinations: 1,
        retrieval_time_ms: 4.2,
        pagination: {
            page: 1,
            limit: 10,
            total_items: 1,
            total_pages: 1,
            has_next: false,
            has_previous: false,
        },
        results: [
            {
                ...(type === 'destinations'
                    ? {
                          destination,
                          matching_document_count: 1,
                          best_document_id: 'FIXTURE-DOC-01',
                      }
                    : { document, destination_ids: ['FIXTURE-DEST-01'] }),
                rank: isBoolean ? null : 1,
                position: 1,
                score: isBoolean ? null : method === 'tfidf' ? 0.42 : 2.75,
                evidence: [evidence],
            },
        ],
    }
}

const request: SearchRequest = {
    ...DEFAULT_SEARCH_REQUEST,
    query: ' (temple OR museum) AND NOT restaurant ',
    method: 'boolean',
    filters: {
        categoryId: 'category-opaque-1',
        districtId: null,
        publisherId: null,
        documentTypeId: null,
    },
}

describe('search contracts', () => {
    it.each(['boolean', 'tfidf', 'bm25'] as const)(
        'maps %s results without changing score semantics',
        (method) => {
            const response = mapSearchResponse(makeWireResponse(method, 'destinations'))
            expect(response.method).toBe(method)
            expect(response.results).toHaveLength(1)
            expect(response.results[0]?.evidence[0]?.highlightSpans[0]).toEqual({
                start: 0,
                end: 6,
                term: 'temple',
            })
            if (method === 'boolean') {
                expect(response.results[0]).toMatchObject({ rank: null, score: null })
            } else {
                expect(response.results[0]?.score).toBe(method === 'tfidf' ? 0.42 : 2.75)
            }
        },
    )

    it('maps document results and preserves nullable metadata', () => {
        const response = mapSearchResponse(makeWireResponse('bm25', 'documents'))
        expect(response.results[0]).toMatchObject({
            resultType: 'documents',
            document: { id: 'FIXTURE-DOC-01', versionId: 'FIXTURE-DOC-01-V001' },
            destinationIds: ['FIXTURE-DEST-01'],
        })
    })

    it('redacts source links from restricted documents and evidence', () => {
        const wireResponse = makeWireResponse('bm25', 'documents') as unknown as {
            results: Array<{
                document: Record<string, unknown>
                evidence: Array<Record<string, unknown>>
            }>
        }
        const document = wireResponse.results[0]!.document
        document.display_permission = 'restricted'
        document.description = 'restricted description'
        document.source_url = 'https://example.org/source'
        document.canonical_url = 'https://example.org/canonical'
        const evidence = wireResponse.results[0]!.evidence[0]!
        evidence.display_permission = 'restricted'
        evidence.excerpt = null
        evidence.matched_terms = ['restricted-token']
        evidence.highlight_spans = []
        evidence.source_url = 'https://example.org/restricted-source'
        const location = evidence.location as Record<string, unknown>
        location.heading = 'Restricted heading'

        const response = mapSearchResponse(wireResponse)
        const result = response.results[0]

        expect(result?.resultType).toBe('documents')
        if (result?.resultType !== 'documents') return
        expect(result.document.sourceUrl).toBeNull()
        expect(result.document.canonicalUrl).toBeNull()
        expect(result.document.description).toBeNull()
        expect(result.evidence[0]?.sourceUrl).toBeNull()
        expect(result.evidence[0]?.matchedTerms).toEqual([])
        expect(result.evidence[0]?.location.heading).toBeNull()
    })

    it('keeps link-only records free of content-derived descriptions and terms', () => {
        const wireResponse = makeWireResponse('bm25', 'documents') as unknown as {
            results: Array<{
                document: Record<string, unknown>
                evidence: Array<Record<string, unknown>>
            }>
        }
        const document = wireResponse.results[0]!.document
        document.description = 'content-derived document description'
        const evidence = wireResponse.results[0]!.evidence[0]!
        evidence.display_permission = 'link_only'
        evidence.excerpt = null
        evidence.matched_terms = ['content-derived-token']
        evidence.highlight_spans = []
        const location = evidence.location as Record<string, unknown>
        location.heading = 'Content-derived heading'

        const response = mapSearchResponse(wireResponse)
        const result = response.results[0]

        expect(result?.resultType).toBe('documents')
        if (result?.resultType !== 'documents') return
        expect(result.document.description).toBeNull()
        expect(result.evidence[0]?.matchedTerms).toEqual([])
        expect(result.evidence[0]?.location.heading).toBeNull()
    })

    it('rejects non-finite ranked scores and out-of-range highlight offsets', () => {
        const invalidScore = makeWireResponse('bm25', 'destinations')
        invalidScore.results[0]!.score = Number.POSITIVE_INFINITY
        expect(() => mapSearchResponse(invalidScore)).toThrowError(ServiceError)

        const invalidHighlight = makeWireResponse('tfidf', 'destinations')
        invalidHighlight.results[0]!.evidence[0]!.highlight_spans[0]!.end = 50
        expect(() => mapSearchResponse(invalidHighlight)).toThrowError(ServiceError)
    })

    it('accepts unavailable timing and rejects malformed required fields', () => {
        const malformed = { ...makeWireResponse('boolean', 'documents'), pagination: null }
        expect(() => mapSearchResponse(malformed)).toThrowError(ServiceError)
        expect(() => mapSearchResponse({ results: [] })).toThrowError(ServiceError)

        const syntheticTiming: unknown = {
            ...makeWireResponse('tfidf', 'documents'),
            retrieval_time_ms: null,
        }
        expect(mapSearchResponse(syntheticTiming).retrievalTimeMs).toBeNull()

        const restrictedExcerpt = makeWireResponse('bm25', 'documents')
        restrictedExcerpt.results[0]!.evidence[0]!.display_permission = 'restricted'
        expect(() => mapSearchResponse(restrictedExcerpt)).toThrowError(ServiceError)

        const fakeBooleanRank = makeWireResponse('boolean', 'documents')
        fakeBooleanRank.ordering = 'score_desc'
        expect(() => mapSearchResponse(fakeBooleanRank)).toThrowError(ServiceError)
    })

    it('preserves Boolean syntax and maps only documented wire parameters', () => {
        const normalized = normalizeSearchRequest(request)
        expect(normalized.query).toBe(request.query)
        expect(toSearchWireParams(normalized)).toEqual({
            q: request.query,
            method: 'boolean',
            type: 'destinations',
            sort: 'relevance',
            page: 1,
            limit: 10,
            category: 'category-opaque-1',
        })
    })

    it.each([
        { query: '   ' },
        { page: 0 },
        { limit: 5 },
        { sort: 'most_matching_documents', resultType: 'documents' },
        { filters: { ...DEFAULT_SEARCH_REQUEST.filters, categoryId: '   ' } },
    ])('rejects an invalid request: %o', (changes) => {
        expect(() =>
            normalizeSearchRequest({
                ...DEFAULT_SEARCH_REQUEST,
                query: 'temple',
                ...changes,
            } as SearchRequest),
        ).toThrowError(ServiceError)
    })

    it('rejects unsupported method and result-type values at the runtime boundary', () => {
        const unsupportedMethod = {
            ...DEFAULT_SEARCH_REQUEST,
            query: 'temple',
            method: 'vector',
        } as unknown as SearchRequest
        const unsupportedType = {
            ...DEFAULT_SEARCH_REQUEST,
            query: 'temple',
            resultType: 'places',
        } as unknown as SearchRequest

        expect(() => normalizeSearchRequest(unsupportedMethod)).toThrowError(ServiceError)
        expect(() => normalizeSearchRequest(unsupportedType)).toThrowError(ServiceError)
    })
})
