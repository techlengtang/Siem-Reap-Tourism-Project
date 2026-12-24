import { config, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import DestinationSearchResult from '@/components/search/DestinationSearchResult.vue'
import DocumentSearchResult from '@/components/search/DocumentSearchResult.vue'
import EvidencePreview from '@/components/search/EvidencePreview.vue'
import QueryProcessingDetails from '@/components/search/QueryProcessingDetails.vue'
import ResultModeSelector from '@/components/search/ResultModeSelector.vue'
import SearchResultsPanel from '@/components/search/SearchResultsPanel.vue'
import SearchSnippet from '@/components/search/SearchSnippet.vue'
import SourceReference from '@/components/search/SourceReference.vue'
import { ServiceError } from '@/services/apiError'
import { createSearchMockProvider } from '@/mocks/searchMockProvider'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type { SearchResponse } from '@/types/search.types'

config.global.stubs.RouterLink = {
    props: ['to'],
    template: '<a class="router-link-stub" :data-to="JSON.stringify(to)"><slot /></a>',
}

async function getResponse(
    resultType: 'destinations' | 'documents' = 'destinations',
    method: 'boolean' | 'tfidf' | 'bm25' = 'bm25',
): Promise<SearchResponse> {
    return createSearchMockProvider().search({
        ...DEFAULT_SEARCH_REQUEST,
        query: 'fixture:all',
        method,
        resultType,
    })
}

describe('SearchSnippet', () => {
    it('renders plain text and marks valid Unicode codepoint ranges safely', () => {
        const wrapper = mount(SearchSnippet, {
            props: {
                text: 'ប្រាសាទ <script>alert(1)</script>',
                highlights: [{ start: 0, end: 7, term: 'ប្រាសាទ' }],
            },
        })

        expect(wrapper.get('mark').text()).toBe('ប្រាសាទ')
        expect(wrapper.text()).toContain('<script>alert(1)</script>')
        expect(wrapper.find('script').exists()).toBe(false)
    })

    it('falls back to the complete plain text when any highlight range is invalid or overlaps', () => {
        const wrapper = mount(SearchSnippet, {
            props: {
                text: 'temple history',
                highlights: [
                    { start: 0, end: 6, term: 'temple' },
                    { start: 4, end: 12, term: 'overlap' },
                    { start: 40, end: 44, term: 'outside' },
                ],
            },
        })

        expect(wrapper.text()).toBe('temple history')
        expect(wrapper.findAll('mark')).toHaveLength(0)
    })
})

describe('search evidence and technical disclosure', () => {
    it('shows exact evidence identity and withholds text when only a link is permitted', async () => {
        const response = await getResponse('documents')
        if (response.resultType !== 'documents') throw new Error('Expected document results')
        const result = response.results[0]
        if (!result || result.resultType !== 'documents')
            throw new Error('Expected fixture document')

        const evidence = result.evidence[0]
        if (!evidence) throw new Error('Expected fixture evidence')
        const wrapper = mount(EvidencePreview, { props: { evidence: [evidence] } })

        expect(wrapper.text()).toContain(evidence.documentId)
        expect(wrapper.text()).toContain(`Version ${evidence.documentVersionId}`)
        if (evidence.passageId) expect(wrapper.text()).toContain(evidence.passageId)
        expect(wrapper.text()).toContain('permits source linking only')
        expect(wrapper.find('mark').exists()).toBe(false)
        expect(
            JSON.parse(wrapper.get('.evidence-preview__reader-link').attributes('data-to') ?? '{}'),
        ).toMatchObject({
            name: 'document-details',
            params: { documentId: evidence.documentId },
            query: { version: String(evidence.versionNumber) },
        })
    })

    it('provides deterministic synthetic excerpt and restricted-access preview evidence', async () => {
        const response = await createSearchMockProvider().search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:evidence',
        })
        const firstResult = response.results[0]
        if (!firstResult) throw new Error('Expected a fixture result')

        expect(firstResult.evidence.map((item) => item.displayPermission)).toEqual([
            'excerpts',
            'restricted',
        ])
        expect(firstResult.evidence[0]?.excerpt).toContain('<script>')
        expect(firstResult.evidence[1]?.excerpt).toBeNull()
        expect(response.retrievalTimeMs).toBeNull()

        const wrapper = mount(EvidencePreview, { props: { evidence: firstResult.evidence } })
        expect(wrapper.text()).toContain('2 returned items')
        expect(wrapper.text()).toContain('1 permitted excerpt')
        expect(wrapper.text()).toContain("alert('test')")
        expect(wrapper.find('script').exists()).toBe(false)
        expect(wrapper.text()).toContain('does not permit excerpt display')
        expect(wrapper.findAll('.evidence-preview__reader-link')).toHaveLength(1)
        expect(
            JSON.parse(wrapper.get('.evidence-preview__reader-link').attributes('data-to') ?? '{}'),
        ).toMatchObject({
            name: 'document-details',
            params: { documentId: firstResult.evidence[0]?.documentId },
            query: { version: String(firstResult.evidence[0]?.versionNumber) },
            hash: '#passage-P001',
        })
    })

    it('discloses only completed response metadata and labels unavailable values honestly', async () => {
        const response = await getResponse('documents', 'boolean')
        const wrapper = mount(QueryProcessingDetails, { props: { response } })

        expect(wrapper.text()).toContain(response.query)
        expect(wrapper.text()).toContain('Boolean Retrieval')
        expect(wrapper.text()).toContain('not a relevance ranking')
        expect(wrapper.text()).toContain('Not supplied')
        expect(wrapper.text()).not.toContain('4.200')
    })

    it('only renders safe permitted source URLs as external links', () => {
        const allowed = mount(SourceReference, {
            props: {
                title: 'Original source',
                url: 'https://example.org/source',
                displayPermission: 'link_only',
            },
        })
        expect(allowed.get('a').attributes('rel')).toBe('noopener noreferrer')
        expect(allowed.get('a').attributes('target')).toBe('_blank')

        const restricted = mount(SourceReference, {
            props: {
                title: 'Restricted source',
                url: 'https://example.org/source',
                displayPermission: 'restricted',
            },
        })
        expect(restricted.find('a').exists()).toBe(false)

        const unsafe = mount(SourceReference, {
            props: {
                title: 'Unsafe source',
                url: 'javascript:alert(1)',
                displayPermission: 'excerpts',
            },
        })
        expect(unsafe.find('a').exists()).toBe(false)
    })
})

describe('destination and document search results', () => {
    it('uses the returned destination identity, grouped count, and fallback without a dead link', async () => {
        const response = await getResponse()
        if (response.resultType !== 'destinations') throw new Error('Expected destination results')
        const firstResult = response.results[0]
        if (!firstResult || firstResult.resultType !== 'destinations') {
            throw new Error('Expected a fixture destination')
        }

        const wrapper = mount(DestinationSearchResult, {
            props: { result: firstResult, method: response.method },
        })

        expect(wrapper.get('h3').text()).toBe(firstResult.destination.nameEn)
        expect(wrapper.text()).toContain('2 matching documents')
        expect(wrapper.text()).toContain('BM25 score: 3.2000')
        expect(wrapper.text()).toContain('Photo unavailable')
        expect(wrapper.find('.evidence-preview__reader-link').exists()).toBe(true)
    })

    it('does not show a score for Boolean results', async () => {
        const response = await getResponse('destinations', 'boolean')
        if (response.resultType !== 'destinations') throw new Error('Expected destination results')
        const firstResult = response.results[0]
        if (!firstResult || firstResult.resultType !== 'destinations') {
            throw new Error('Expected a fixture destination')
        }

        const wrapper = mount(DestinationSearchResult, {
            props: { result: firstResult, method: response.method },
        })

        expect(wrapper.text()).not.toContain('score')
        expect(wrapper.text()).not.toContain('rank')
    })

    it('shows TF-IDF cosine similarity with display precision while preserving result identity', async () => {
        const response = await getResponse('documents', 'tfidf')
        if (response.resultType !== 'documents') throw new Error('Expected document results')
        const firstResult = response.results[0]
        if (!firstResult || firstResult.resultType !== 'documents') {
            throw new Error('Expected a fixture document')
        }

        const wrapper = mount(DocumentSearchResult, {
            props: { result: firstResult, method: response.method },
        })

        expect(wrapper.text()).toContain(`Version ${firstResult.document.versionId}`)
        expect(wrapper.text()).toContain('associated destination')
        expect(wrapper.text()).toContain('Cosine similarity: 0.7400')
        expect(wrapper.find('.evidence-preview__reader-link').exists()).toBe(true)
    })

    it('rejects unsafe external source URLs', async () => {
        const response = await getResponse('documents')
        if (response.resultType !== 'documents') throw new Error('Expected document results')
        const firstResult = response.results[0]
        if (!firstResult || firstResult.resultType !== 'documents') {
            throw new Error('Expected a fixture document')
        }
        const unsafeResult = {
            ...firstResult,
            document: { ...firstResult.document, sourceUrl: 'javascript:alert(1)' },
        }

        const wrapper = mount(DocumentSearchResult, {
            props: { result: unsafeResult, method: response.method },
        })

        expect(wrapper.find('a[href^="javascript:"]').exists()).toBe(false)
    })
})

describe('ResultModeSelector', () => {
    it('exposes the controlled canonical result types without fabricating counts', async () => {
        const wrapper = mount(ResultModeSelector, { props: { modelValue: 'destinations' } })

        expect(wrapper.findAll('input[type="radio"]')).toHaveLength(2)
        expect(wrapper.text()).not.toMatch(/\(\d+\)/)
        await wrapper.find('input[value="documents"]').setValue(true)
        expect(wrapper.emitted('update:modelValue')).toEqual([['documents']])
        expect(wrapper.props('modelValue')).toBe('destinations')
    })
})

describe('SearchResultsPanel', () => {
    it('distinguishes initial, loading, and successful empty states', async () => {
        const initial = mount(SearchResultsPanel, {
            props: { response: null, isLoading: false, error: null, hasSubmitted: false },
        })
        expect(initial.text()).toContain('Ready when you are')

        const loading = mount(SearchResultsPanel, {
            props: { response: null, isLoading: true, error: null, hasSubmitted: true },
        })
        expect(loading.get('[role="status"]').text()).toBe('Loading search results')
        expect(loading.findAll('.base-skeleton')).toHaveLength(12)

        const response = await createSearchMockProvider().search({
            ...DEFAULT_SEARCH_REQUEST,
            query: 'fixture:empty',
        })
        const empty = mount(SearchResultsPanel, {
            props: { response, isLoading: false, error: null, hasSubmitted: true },
        })
        expect(empty.text()).toContain('No matching results')
        expect(empty.text()).not.toContain('unavailable')
    })

    it('distinguishes unavailable service, invalid Boolean input, and retryable errors', async () => {
        const unavailable = mount(SearchResultsPanel, {
            props: {
                response: null,
                isLoading: false,
                error: new ServiceError({ kind: 'config', message: 'Internal config text' }),
                hasSubmitted: true,
            },
            global: {
                stubs: { RouterLink: { template: '<a><slot /></a>' } },
            },
        })
        expect(unavailable.text()).toContain('Search is unavailable')
        expect(unavailable.text()).not.toContain('Internal config text')
        expect(unavailable.find('button').exists()).toBe(false)

        const invalid = mount(SearchResultsPanel, {
            props: {
                response: null,
                isLoading: false,
                error: new ServiceError({
                    kind: 'http',
                    httpStatus: 422,
                    message: 'The request is invalid. Check your input.',
                }),
                hasSubmitted: true,
            },
        })
        expect(invalid.text()).toContain('Check your search')
        expect(invalid.find('button').exists()).toBe(false)

        const retryable = mount(SearchResultsPanel, {
            props: {
                response: null,
                isLoading: false,
                error: new ServiceError({
                    kind: 'network',
                    retryable: true,
                    message: 'We could not load the results.',
                }),
                hasSubmitted: true,
            },
        })
        await retryable.get('button').trigger('click')
        expect(retryable.emitted('retry')).toHaveLength(1)
    })

    it('uses response totals and pagination metadata rather than slicing results locally', async () => {
        const response = await getResponse('documents', 'bm25')
        const wrapper = mount(SearchResultsPanel, {
            props: { response, isLoading: false, error: null, hasSubmitted: true },
        })

        expect(wrapper.text()).toContain('Showing 1–10 of 13 documents')
        expect(wrapper.text()).toContain('BM25')
        expect(wrapper.findAll('.document-search-result')).toHaveLength(10)
        await wrapper.get('button[aria-label="Go to next page"]').trigger('click')
        expect(wrapper.emitted('page-change')).toEqual([[2]])
    })
})
