import { describe, expect, it } from 'vitest'

import { createComparisonApiProvider } from '@/services/providers/comparisonApiProvider'
import { createComparisonMockProvider } from '@/mocks/comparisonMockProvider'
import { calculateDocumentSetOverlap } from '@/utils/comparisonOverlap'
import type { ComparisonRequest } from '@/types/comparison.types'

const request: ComparisonRequest = {
    query: 'fixture:all',
    operator: 'and',
    booleanQuery: null,
    topK: 5,
}

describe('comparison providers', () => {
    it('returns the requested top K and document-ID overlap from explicit fixtures', async () => {
        const result = await createComparisonMockProvider().compare(request)

        expect(result.warnings).toEqual([
            'Development-only synthetic fixtures. These results are not retrieval measurements.',
        ])
        expect(result.methods.boolean.response?.results).toHaveLength(5)
        expect(result.methods.tfidf.response?.results).toHaveLength(5)
        expect(result.methods.bm25.response?.results).toHaveLength(5)
        expect(result.overlap?.pairs).toHaveLength(3)
        expect(result.overlap?.pairs[0]?.unionCount).toBeGreaterThan(0)
        expect(result.overlap?.allThreeCount).toBeGreaterThan(0)
    })

    it('computes document-ID overlap for duplicate, empty, identical, disjoint and partial sets', () => {
        expect(
            calculateDocumentSetOverlap(['DOC-1', 'DOC-1', 'DOC-2'], ['DOC-1', 'DOC-3']),
        ).toEqual({
            intersectionCount: 1,
            unionCount: 3,
            jaccard: 1 / 3,
        })
        expect(calculateDocumentSetOverlap([], [])).toEqual({
            intersectionCount: 0,
            unionCount: 0,
            jaccard: null,
        })
        expect(calculateDocumentSetOverlap(['DOC-1', 'DOC-2'], ['DOC-2', 'DOC-1'])).toEqual({
            intersectionCount: 2,
            unionCount: 2,
            jaccard: 1,
        })
        expect(calculateDocumentSetOverlap(['DOC-1'], ['DOC-2'])).toEqual({
            intersectionCount: 0,
            unionCount: 2,
            jaccard: 0,
        })
        expect(calculateDocumentSetOverlap(['DOC-1', 'DOC-2'], ['DOC-2', 'DOC-3'])).toEqual({
            intersectionCount: 1,
            unionCount: 3,
            jaccard: 1 / 3,
        })
    })

    it('keeps production comparison unavailable without making a speculative request', async () => {
        await expect(createComparisonApiProvider().compare(request)).rejects.toMatchObject({
            kind: 'config',
        })
    })

    it('keeps a method failure separate from successful sibling methods', async () => {
        const result = await createComparisonMockProvider().compare({
            ...request,
            query: 'fixture:invalid-boolean',
        })

        expect(result.methods.boolean.response).toBeNull()
        expect(result.methods.boolean.error).toContain('Boolean expression is invalid')
        expect(result.methods.tfidf.response).not.toBeNull()
        expect(result.methods.bm25.response).not.toBeNull()
        expect(result.overlap).toBeNull()
    })

    it('represents a successful empty comparison without treating it as a failure', async () => {
        const result = await createComparisonMockProvider().compare({
            ...request,
            query: 'fixture:empty',
        })

        expect(result.methods.boolean.error).toBeNull()
        expect(result.methods.boolean.response?.results).toEqual([])
        expect(result.overlap?.pairs[0]?.jaccard).toBeNull()
    })
})
