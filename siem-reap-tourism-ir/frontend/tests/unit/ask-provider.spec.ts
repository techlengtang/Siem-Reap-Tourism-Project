
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ASK_MOCK_SUGGESTED_QUESTIONS, createAskMockProvider } from '@/mocks/askMockProvider'
import { apiClient } from '@/services/apiClient'
import { createAskApiProvider } from '@/services/providers/askApiProvider'
import { createAskService } from '@/services/askService'

afterEach(() => {
    vi.restoreAllMocks()
})

describe('Ask Angkor providers', () => {
    it('loads scripted suggestions only from the explicit development mock service', async () => {
        const service = createAskService({
            apiBaseUrl: '/api/v1',
            dataMode: 'mock',
            isProduction: false,
        })

        await expect(service.getSuggestedQuestions()).resolves.toEqual(
            ASK_MOCK_SUGGESTED_QUESTIONS,
        )
    })

    it('returns the deterministic synthetic evidence demonstration', async () => {
        const provider = createAskMockProvider()
        const result = await provider.ask({
            question: 'What does the demonstration passage test?',
        })

        expect(result).toMatchObject({
            status: 'answered',
            citations: [
                {
                    documentId: 'FIXTURE-DOC-01',
                    documentVersionId: 'FIXTURE-DOC-01-V002',
                    versionNumber: 2,
                    passageId: 'FIXTURE-DOC-01-V002-P002',
                    ragPermitted: true,
                },
            ],
        })
        expect(ASK_MOCK_SUGGESTED_QUESTIONS[0]).toBe(
            'What does the demonstration passage test?',
        )
    })

    it.each([
        ['What are Angkor Watâ€™s current opening hours?', 'insufficient_evidence'],
        ['Can you recommend a restaurant in Siem Reap?', 'out_of_scope'],
        ['fixture:ask-unavailable', 'unavailable'],
    ])('returns the scripted %s scenario', async (question, status) => {
        const result = await createAskMockProvider().ask({ question })
        expect(result).toMatchObject({ status })
    })

    it('supports controlled retryable failure and cancellation', async () => {
        await expect(
            createAskMockProvider().ask({ question: 'fixture:ask-failure' }),
        ).rejects.toMatchObject({ kind: 'network', retryable: true })

        const controller = new AbortController()
        const pending = createAskMockProvider().ask(
            { question: 'fixture:ask-slow' },
            controller.signal,
        )
        controller.abort()
        await expect(pending).rejects.toMatchObject({ kind: 'cancelled' })
    })

    it.each(['extractive', 'llm'] as const)(
        'sends %s questions to the Ask Angkor API',
        async (mode) => {
            const provider = createAskApiProvider()

            const backendResponse = {
                question: 'What is Angkor Wat?',
                mode,
                answered: true,
                answer: 'Angkor Wat is an important Khmer temple. [1]',
                confidence: 'medium',
                question_type: 'other',
                destination_detected: [
                    {
                        destination_id: 'DEST001',
                        destination_name: 'Angkor Wat',
                    },
                ],
                sources: [
                    {
                        n: 1,
                        passage_id: 'DEST001-D1-P1',
                        doc_id: 'DEST001-D1',
                        destination_name: 'Angkor Wat',
                        title: 'Angkor Wat',
                        publisher: 'APSARA',
                        source_url: 'https://apsaraauthority.gov.kh/',
                        trusted: true,
                        text: 'Angkor Wat is an important Khmer temple.',
                    },
                ],
                best_sentence_score: 5.5,
            }

            const requestSpy = vi.spyOn(apiClient, 'get').mockResolvedValue({
                data: backendResponse,
            } as never)

            const result = await provider.ask({
                question: 'What is Angkor Wat?',
                mode,
            })

            expect(requestSpy).toHaveBeenCalledWith(
                '/ask',
                expect.objectContaining({
                    params: {
                        q: 'What is Angkor Wat?',
                        mode,
                        n: 5,
                    },
                    timeout: 180_000,
                }),
            )

            expect(result).toEqual(backendResponse)
        },
    )

    it('cancels an API request when its signal is already aborted', async () => {
        const provider = createAskApiProvider()
        const controller = new AbortController()

        controller.abort()

        const requestSpy = vi.spyOn(apiClient, 'get')

        await expect(
            provider.ask(
                { question: 'What is Angkor Wat?' },
                controller.signal,
            ),
        ).rejects.toMatchObject({
            kind: 'cancelled',
        })

        expect(requestSpy).not.toHaveBeenCalled()
    })
})
