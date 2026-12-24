import { describe, expect, it } from 'vitest'

import { createDestinationDetailsService } from '@/services/destinationDetailsService'
import { DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES } from '@/mocks/destinationCatalogueDevelopmentFixtures'
import { ServiceError } from '@/services/apiError'

const developmentConfig = {
    apiBaseUrl: '/api/v1',
    dataMode: 'mock' as const,
    isProduction: false,
}

describe('destination details service', () => {
    it('resolves each of the 24 existing development destination slugs exactly', async () => {
        const service = createDestinationDetailsService(developmentConfig)

        for (const fixture of DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES) {
            const result = await service.getBySlug(fixture.slug)
            expect(result.destination?.id).toBe(fixture.id)
            expect(result.destination?.slug).toBe(fixture.slug)
            expect(result.source).toBe('development-mock')
        }

        expect(DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES).toHaveLength(24)
    })

    it('returns only locally available details and preserves missing fields as unavailable', async () => {
        const service = createDestinationDetailsService(developmentConfig)
        const result = await service.getBySlug('angkor-wat')

        expect(result.destination?.summary).toContain('Khmer sanctuary')
        expect(result.destination?.fullDescription).toBeNull()
        expect(result.destination?.historicalBackground).toBeNull()
        expect(result.destination?.visitorInformation).toBeNull()
        expect(result.destination?.sourceReferences).toEqual([])
        expect(result.destination?.images).toHaveLength(1)
        expect(result.destination?.images[0].attribution?.temporary).toBe(true)
        expect(result.relatedDestinations.length).toBeLessThanOrEqual(3)
        expect(result.relatedDestinations.every((item) => item.slug !== 'angkor-wat')).toBe(true)
    })

    it('distinguishes an exact unknown slug from an unavailable production provider', async () => {
        const mockService = createDestinationDetailsService(developmentConfig)
        const missing = await mockService.getBySlug('Angkor-Wat')
        expect(missing.destination).toBeNull()

        const apiService = createDestinationDetailsService({
            ...developmentConfig,
            dataMode: 'api',
        })
        await expect(apiService.getBySlug('angkor-wat')).rejects.toMatchObject({
            kind: 'config',
        })
    })

    it('does not load fixtures when mock mode is requested for production', async () => {
        const service = createDestinationDetailsService({
            ...developmentConfig,
            isProduction: true,
        })

        await expect(service.getBySlug('angkor-wat')).rejects.toBeInstanceOf(ServiceError)
        await expect(service.getBySlug('angkor-wat')).rejects.toMatchObject({ kind: 'config' })
    })

    it('returns a cancelled error for an already-aborted request', async () => {
        const service = createDestinationDetailsService(developmentConfig)
        const controller = new AbortController()
        controller.abort()

        await expect(service.getBySlug('angkor-wat', controller.signal)).rejects.toMatchObject({
            kind: 'cancelled',
        })
    })
})
