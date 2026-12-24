import { describe, expect, it } from 'vitest'

import { ServiceError } from '@/services/apiError'
import { mapAskResponse, numberedAskCitations } from '@/utils/askResponseMapper'

const question = 'What does the demonstration passage test?'
const citation = {
    id: 'citation-one',
    documentId: 'FIXTURE-DOC-01',
    documentVersionId: 'FIXTURE-DOC-01-V002',
    versionNumber: 2,
    passageId: 'FIXTURE-DOC-01-V002-P002',
    title: 'Synthetic reader demonstration 1',
    publisher: 'Synthetic fixture publisher',
    sourceUrl: null,
    excerpt:
        'A second synthetic passage ensures pagination and exact passage navigation can be exercised.',
    displayPermission: 'full_text',
    ragPermitted: true,
}

function response(overrides: Record<string, unknown> = {}) {
    return {
        submittedQuestion: question,
        status: 'answered',
        paragraphs: [
            {
                segments: [
                    { type: 'text', text: 'The passage supports this demonstration ' },
                    { type: 'citation', citationId: 'citation-one' },
                    { type: 'text', text: ' and again ' },
                    { type: 'citation', citationId: 'citation-one' },
                ],
            },
        ],
        citations: [citation],
        relatedDestinations: [],
        ...overrides,
    }
}

describe('Ask Angkor response validation', () => {
    it('keeps structured text safe and assigns stable exact Reader links', () => {
        const mapped = mapAskResponse(response(), question)
        const numbered = numberedAskCitations(mapped)

        expect(mapped.paragraphs[0]?.segments[0]).toEqual({
            type: 'text',
            text: 'The passage supports this demonstration ',
        })
        expect(numbered).toHaveLength(1)
        expect(numbered[0]).toMatchObject({
            number: 1,
            documentId: 'FIXTURE-DOC-01',
            versionNumber: 2,
            passageId: 'FIXTURE-DOC-01-V002-P002',
            location: {
                name: 'document-details',
                params: { documentId: 'FIXTURE-DOC-01' },
                query: { version: '2' },
                hash: '#passage-P002',
            },
        })
    })

    it.each([
        [{ citations: [{ ...citation, ragPermitted: null }] }],
        [{ citations: [{ ...citation, ragPermitted: false }] }],
        [{ citations: [{ ...citation, displayPermission: 'link_only' }] }],
        [{ citations: [{ ...citation, passageId: 'FIXTURE-DOC-01-V001-P002' }] }],
        [{ paragraphs: [{ segments: [{ type: 'citation', citationId: 'missing' }] }] }],
        [{ submittedQuestion: 'different question' }],
    ])('rejects unsafe or inconsistent provider data', (override) => {
        expect(() => mapAskResponse(response(override), question)).toThrow(ServiceError)
    })

    it('keeps an insufficient-evidence response separate from provider failures', () => {
        const mapped = mapAskResponse(
            {
                submittedQuestion: question,
                status: 'insufficient_evidence',
                paragraphs: [],
                citations: [],
                relatedDestinations: [],
            },
            question,
        )
        expect(mapped.status).toBe('insufficient_evidence')
    })
})
