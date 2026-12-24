import type { PublicEnv } from '@/config/env'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'

import type { DestinationDetailsProvider } from '@/types/destination-details.types'

export function createDestinationDetailsService(
    config: PublicEnv = getPublicEnv(),
): DestinationDetailsProvider {
    return {
        async getBySlug(slug, signal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            if (config.dataMode === 'mock') {
                if (!import.meta.env.DEV || config.isProduction) {
                    throw new ServiceError({
                        kind: 'config',
                        message: 'Destination detail fixtures are development-only.',
                    })
                }

                const provider = await import('@/mocks/destinationDetailsMockProvider')
                if (signal?.aborted) {
                    throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
                }
                return provider.getDestinationDetailsMock(slug, signal)
            }

            throw new ServiceError({
                kind: 'config',
                message: 'Destination details are unavailable until the API contract is approved.',
            })
        },
    }
}

export const destinationDetailsService = createDestinationDetailsService()
