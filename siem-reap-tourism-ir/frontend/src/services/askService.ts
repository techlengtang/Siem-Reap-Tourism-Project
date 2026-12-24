
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'
import type { AskMode, AskRequest, AskResponse } from '@/types/ask.types'
import { mapAskResponse } from '@/utils/askResponseMapper'
import { validateAskQuestion } from '@/utils/askValidation'

import { createAskApiProvider } from './providers/askApiProvider'

export interface AskService {
    ask(request: AskRequest, signal?: AbortSignal): Promise<AskResponse>
    getSuggestedQuestions(): Promise<string[]>
}

export function createAskService(config: PublicEnv = getPublicEnv()): AskService {
    const apiProvider = createAskApiProvider()

    return {
        async getSuggestedQuestions() {
            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/askMockProvider')
                return [...provider.ASK_MOCK_SUGGESTED_QUESTIONS]
            }

            return []
        },

        async ask(request, signal) {
            validateAskQuestion(request.question)

            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            const mode: AskMode = request.mode ?? 'extractive'
            const normalizedRequest: AskRequest = {
                question: request.question,
                mode,
            }

            let result: unknown

            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/askMockProvider')

                if (signal?.aborted) {
                    throw new ServiceError({
                        kind: 'cancelled',
                        message: 'Request cancelled.',
                    })
                }

                result = await provider
                    .createAskMockProvider()
                    .ask(normalizedRequest, signal)
            } else {
                if (config.dataMode === 'mock') {
                    throw new ServiceError({
                        kind: 'config',
                        message: 'Ask Angkor demonstrations are available in development only.',
                    })
                }

                result = await apiProvider.ask(normalizedRequest, signal)
            }

            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            return mapAskResponse(result, request.question)
        },
    }
}

export const askService = createAskService()
