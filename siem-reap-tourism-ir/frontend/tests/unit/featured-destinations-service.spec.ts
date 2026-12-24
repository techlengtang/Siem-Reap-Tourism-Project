import { describe, expect, it } from 'vitest'

import { resolvePublicEnv } from '@/config/env'
import { createFeaturedDestinationsService } from '@/services/featuredDestinationsService'

describe('featured destination service', () => {
    it('serves fixtures only when development mock mode is explicitly enabled', async () => {
        const service = createFeaturedDestinationsService(
            resolvePublicEnv({ VITE_DATA_MODE: 'mock' }, false),
        )

        const result = await service.getFeatured()

        expect(result.source).toBe('development-mock')
        expect(result.items).toHaveLength(6)
    })

    it('does not substitute fixtures for unavailable production API data', async () => {
        const service = createFeaturedDestinationsService(
            resolvePublicEnv({ VITE_DATA_MODE: 'api' }, true),
        )

        await expect(service.getFeatured()).rejects.toMatchObject({
            kind: 'config',
            retryable: false,
        })
    })
})
