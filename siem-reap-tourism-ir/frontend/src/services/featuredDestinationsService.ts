
import { ConfigError, type PublicEnv } from '@/config/env'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'

import { getApiDestinations } from '@/services/destinationCatalogueService'

import type { FeaturedDestinationsService } from '@/types/featuredDestination.types'

export function createFeaturedDestinationsService(
    config: PublicEnv = getPublicEnv(),
): FeaturedDestinationsService {
    return {
        async getFeatured(signal) {
            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            if (config.dataMode === 'mock') {
                if (!import.meta.env.DEV || config.isProduction) {
                    throw new ConfigError(
                        'Featured destination fixtures are development-only.',
                    )
                }

                const provider = await import(
                    '@/mocks/featuredDestinationsMockProvider'
                )

                return provider.getFeaturedDestinationsMock()
            }

            if (!import.meta.env.DEV || config.isProduction) {
                throw new ServiceError({
                    kind: 'config',
                    message:
                        'Featured destinations are unavailable until production API approval.',
                    retryable: false,
                })
            }

            const destinations = await getApiDestinations(signal)

            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            return {
                items: destinations.slice(0, 6),
                source: 'api',
            }
        },
    }
}

export const featuredDestinationsService =
    createFeaturedDestinationsService()
