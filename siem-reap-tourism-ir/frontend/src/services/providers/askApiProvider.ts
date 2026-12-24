
import { ServiceError } from '@/services/apiError'
import { apiClient, getJson } from '@/services/apiClient'
import type { AskProvider } from '@/types/ask.types'

export function createAskApiProvider(): AskProvider {
    return {
        async ask(request, signal) {
            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            return getJson(apiClient, '/ask', {
                params: {
                    q: request.question,
                    mode: request.mode ?? 'extractive',
                    n: 5,
                },
                signal,
                timeoutMs: 180_000,
            })
        },
    }
}
