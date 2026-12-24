import { ServiceError } from '@/services/apiError'
import type { AskProvider } from '@/types/ask.types'

const SUPPORTED_QUESTION = 'What does the demonstration passage test?'
const SLOW_QUESTION = 'fixture:ask-slow'
const CITATION_ID = 'fixture-reader-passage-02'
const EXCERPT =
    'A second synthetic passage ensures pagination and exact passage navigation can be exercised.'

export const ASK_MOCK_SUGGESTED_QUESTIONS = [
    'What does the demonstration passage test?',
    'What are Angkor Wat’s current opening hours?',
    'Can you recommend a restaurant in Siem Reap?',
]

function checkCancelled(signal?: AbortSignal): void {
    if (signal?.aborted) {
        throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
    }
}

function createAnswer(submittedQuestion: string) {
    return {
        submittedQuestion,
        status: 'answered',
        paragraphs: [
            {
                segments: [
                    {
                        type: 'text',
                        text: 'The synthetic passage says it is included to exercise pagination and exact passage navigation ',
                    },
                    { type: 'citation', citationId: CITATION_ID },
                ],
            },
        ],
        citations: [
            {
                id: CITATION_ID,
                documentId: 'FIXTURE-DOC-01',
                documentVersionId: 'FIXTURE-DOC-01-V002',
                versionNumber: 2,
                passageId: 'FIXTURE-DOC-01-V002-P002',
                title: 'Synthetic reader demonstration 1',
                publisher: 'Synthetic fixture publisher',
                sourceUrl: null,
                excerpt: EXCERPT,
                displayPermission: 'full_text',
                ragPermitted: true,
            },
        ],
        relatedDestinations: [],
    }
}

function waitForDelay(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort)
            resolve()
        }, 1200)
        const onAbort = () => {
            clearTimeout(timer)
            reject(new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' }))
        }
        signal?.addEventListener('abort', onAbort, { once: true })
        if (signal?.aborted) onAbort()
    })
}

export function createAskMockProvider(): AskProvider {
    return {
        async ask(request, signal) {
            checkCancelled(signal)
            const normalized = request.question.trim().toLocaleLowerCase('en')
            if (normalized === 'fixture:ask-failure') {
                throw new ServiceError({
                    kind: 'network',
                    message: "We couldn't load this answer. Please try again.",
                    retryable: true,
                })
            }
            if (normalized === 'fixture:ask-unavailable') {
                return {
                    submittedQuestion: request.question,
                    status: 'unavailable',
                    paragraphs: [],
                    citations: [],
                    relatedDestinations: [],
                }
            }
            if (normalized === SLOW_QUESTION) await waitForDelay(signal)
            checkCancelled(signal)
            if (
                normalized === SUPPORTED_QUESTION.toLocaleLowerCase('en') ||
                normalized === SLOW_QUESTION
            ) {
                return createAnswer(request.question)
            }
            if (
                normalized === 'can you recommend a restaurant in siem reap?' ||
                normalized === 'can you recommend a hotel in siem reap?'
            ) {
                return {
                    submittedQuestion: request.question,
                    status: 'out_of_scope',
                    paragraphs: [],
                    citations: [],
                    relatedDestinations: [],
                }
            }
            return {
                submittedQuestion: request.question,
                status: 'insufficient_evidence',
                paragraphs: [],
                citations: [],
                relatedDestinations: [],
            }
        },
    }
}
