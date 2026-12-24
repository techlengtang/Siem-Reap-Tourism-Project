import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'
import type { ComparisonProvider, ComparisonRequest } from '@/types/comparison.types'
import { createComparisonApiProvider } from './providers/comparisonApiProvider'

export function createComparisonService(config: PublicEnv = getPublicEnv()): ComparisonProvider {
    const apiProvider = createComparisonApiProvider()

    return {
        async compare(request: ComparisonRequest, signal?: AbortSignal) {
            if (!request.query.trim()) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Enter a query to compare.',
                })
            }
            if (request.operator === 'custom' && !request.booleanQuery?.trim()) {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Enter a Boolean expression for the custom method.',
                })
            }
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/comparisonMockProvider')
                if (signal?.aborted) {
                    throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
                }
                return provider.createComparisonMockProvider().compare(request, signal)
            }

            if (config.dataMode === 'mock') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Comparison fixtures are available in development only.',
                })
            }

            return apiProvider.compare(request, signal)
        },
    }
}

export const comparisonService = createComparisonService()
