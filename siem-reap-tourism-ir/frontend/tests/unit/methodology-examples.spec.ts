import { describe, expect, it } from 'vitest'

import {
    EDUCATIONAL_DOCUMENTS,
    booleanSetOperation,
    calculateBm25Contribution,
    cosineSimilarityFromAngle,
    countOriginalWords,
    educationalDocumentFrequency,
    educationalPostings,
    preprocessExampleSentence,
} from '@/utils/methodologyExamples'

describe('methodology teaching examples', () => {
    it('derives preprocessing examples from a fixed sentence and explicitly supplied options', () => {
        const original = 'The ancient temples of Angkor are attracting visitors.'
        const tokens = preprocessExampleSentence(original, {
            lowercase: true,
            removePunctuation: true,
            removeStopWords: true,
            illustrateStemming: true,
        })

        expect(countOriginalWords(original)).toBe(8)
        expect(tokens).toEqual(['ancient', 'temple', 'angkor', 'attract', 'visitor'])
        expect(original).toBe('The ancient temples of Angkor are attracting visitors.')
    })

    it('computes postings and document frequency from the displayed teaching documents', () => {
        expect(EDUCATIONAL_DOCUMENTS).toHaveLength(4)
        expect(educationalPostings('temple')).toEqual(['D1', 'D2'])
        expect(educationalDocumentFrequency('history')).toBe(2)
        expect(educationalDocumentFrequency('missing')).toBe(0)
    })

    it('performs Boolean set operations on the teaching postings', () => {
        expect(booleanSetOperation('temple', 'history', 'and')).toEqual(['D1'])
        expect(booleanSetOperation('temple', 'history', 'or')).toEqual(['D1', 'D2', 'D4'])
        expect(booleanSetOperation('temple', 'history', 'and-not')).toEqual(['D2'])
    })

    it('shows cosine boundaries and rejects angles outside the teaching range', () => {
        expect(cosineSimilarityFromAngle(0)).toBe(1)
        expect(cosineSimilarityFromAngle(35)).toBeCloseTo(0.8192, 4)
        expect(cosineSimilarityFromAngle(60)).toBeCloseTo(0.5)
        expect(cosineSimilarityFromAngle(90)).toBe(0)
        expect(() => cosineSimilarityFromAngle(91)).toThrow(RangeError)
    })

    it('calculates the stated single-term BM25 example and validates its parameters', () => {
        expect(
            calculateBm25Contribution({
                inverseDocumentFrequency: 1.5,
                termFrequency: 5,
                k1: 1.2,
                b: 0.75,
                documentLength: 150,
                averageDocumentLength: 150,
            }),
        ).toBeCloseTo(2.6612903226)
        expect(
            calculateBm25Contribution({
                inverseDocumentFrequency: 1.5,
                termFrequency: 0,
                k1: 1.2,
                b: 0.75,
                documentLength: 150,
                averageDocumentLength: 150,
            }),
        ).toBe(0)
        expect(
            calculateBm25Contribution({
                inverseDocumentFrequency: 1.5,
                termFrequency: 0.1,
                k1: 1.2,
                b: 0.75,
                documentLength: 150,
                averageDocumentLength: 150,
            }),
        ).toBeCloseTo(0.2538461538)
        expect(() =>
            calculateBm25Contribution({
                inverseDocumentFrequency: 1.5,
                termFrequency: 2,
                k1: 1.2,
                b: 1.1,
                documentLength: 10,
                averageDocumentLength: 10,
            }),
        ).toThrow(RangeError)
    })

    it('supports fractional curve samples and rejects invalid term frequencies', () => {
        const parameters = {
            inverseDocumentFrequency: 1.5,
            termFrequency: 0.1,
            k1: 1.2,
            b: 0.75,
            documentLength: 150,
            averageDocumentLength: 150,
        }

        expect(calculateBm25Contribution(parameters)).toBeCloseTo(0.2538461538)
        expect(calculateBm25Contribution({ ...parameters, termFrequency: 0 })).toBe(0)
        expect(() => calculateBm25Contribution({ ...parameters, termFrequency: -0.1 })).toThrow(
            RangeError,
        )
        expect(() =>
            calculateBm25Contribution({ ...parameters, termFrequency: Number.NaN }),
        ).toThrow(RangeError)
        expect(() =>
            calculateBm25Contribution({ ...parameters, termFrequency: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError)
    })

    it('keeps the BM25 length factor neutral when document length equals the average', () => {
        const baseline = calculateBm25Contribution({
            inverseDocumentFrequency: 1.5,
            termFrequency: 5,
            k1: 1.2,
            b: 0,
            documentLength: 150,
            averageDocumentLength: 150,
        })
        const normalized = calculateBm25Contribution({
            inverseDocumentFrequency: 1.5,
            termFrequency: 5,
            k1: 1.2,
            b: 1,
            documentLength: 150,
            averageDocumentLength: 150,
        })

        expect(normalized).toBe(baseline)
    })
})
