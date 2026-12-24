
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { apiClient, getJson } from '@/services/apiClient'
import { DEFAULT_CATALOGUE_QUERY } from '@/types/catalogue.types'

import type {
    CatalogueDestination,
    CataloguePage,
    CatalogueProvider,
    CatalogueQuery,
} from '@/types/catalogue.types'

type ApiRecord = Record<string, unknown>

const CURATED_DESTINATION_IDS = [
    'DEST001',
    'DEST051',
    'DEST065',
    'DEST070',
    'DEST002',
    'DEST038',
    'DEST084',
    'DEST088',
    'DEST025',
    'DEST059',
    'DEST080',
    'DEST098',
    'DEST003',
    'DEST050',
    'DEST067',
    'DEST072',
    'DEST026',
    'DEST039',
    'DEST085',
    'DEST064',
    'DEST052',
    'DEST043',
    'DEST054',
    'DEST079',
]

function isRecord(value: unknown): value is ApiRecord {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getString(record: ApiRecord, ...keys: string[]): string | null {
    for (const key of keys) {
        const value = record[key]

        if (typeof value === 'string' && value.trim()) {
            return value.trim()
        }
    }

    return null
}

function toSlug(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

function extractRecords(payload: unknown): ApiRecord[] {
    if (Array.isArray(payload)) {
        return payload.filter(isRecord)
    }

    if (!isRecord(payload)) {
        return []
    }

    for (const key of ['value', 'destinations', 'items', 'results', 'data']) {
        const value = payload[key]

        if (Array.isArray(value)) {
            return value.filter(isRecord)
        }

        if (isRecord(value)) {
            const nested = extractRecords(value)

            if (nested.length > 0) {
                return nested
            }
        }
    }

    return []
}

async function getDevelopmentArtwork(): Promise<CatalogueDestination[]> {
    if (!import.meta.env.DEV) {
        return []
    }

    const provider = await import(
        '@/mocks/destinationCatalogueDevelopmentFixtures'
    )

    return provider.DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES
}

function findMatchingArtwork(
    record: ApiRecord,
    fixtures: CatalogueDestination[],
): CatalogueDestination | undefined {
    const id = getString(record, 'destination_id', 'id')
    const name = getString(record, 'destination_name', 'name_en', 'name')
    const slug = getString(record, 'slug')

    const normalizedSlug = slug
        ? toSlug(slug)
        : name
          ? toSlug(name)
          : ''

    return fixtures.find((fixture) => {
        if (id && fixture.id === id) return true

        if (slug && fixture.slug === slug) return true

        if (
            normalizedSlug &&
            toSlug(fixture.slug) === normalizedSlug
        ) {
            return true
        }

        if (
            name &&
            toSlug(fixture.nameEn) === toSlug(name)
        ) {
            return true
        }

        return false
    })
}

function mapDestination(
    record: ApiRecord,
    fixtures: CatalogueDestination[],
): CatalogueDestination | null {
    const id = getString(record, 'destination_id', 'id')

    const nameEn = getString(
        record,
        'destination_name',
        'name_en',
        'name',
    )

    if (!id || !nameEn) {
        return null
    }

    const slug = getString(record, 'slug') ?? toSlug(nameEn)
    const artwork = findMatchingArtwork(record, fixtures)

    return {
        id,
        slug,
        nameEn,
        nameKm:
            getString(record, 'name_km', 'nameKm') ??
            artwork?.nameKm ??
            null,
        category: artwork?.category ?? null,
        categoryLabel: artwork?.categoryLabel ?? null,
        district: artwork?.district ?? null,
        locationLabel:
            getString(record, 'location', 'location_label', 'locationLabel') ??
            artwork?.locationLabel ??
            null,
        summary:
            getString(record, 'summary', 'description') ??
            artwork?.summary ??
            null,
        coverImage: artwork?.coverImage ?? null,
        detailsAvailable: artwork?.detailsAvailable ?? false,
        coordinates: artwork?.coordinates ?? null,
        coordinateVerification:
            artwork?.coordinateVerification ?? null,
    }
}

function applyCuratedOrder(
    destinations: CatalogueDestination[],
): CatalogueDestination[] {
    const destinationsById = new Map(
        destinations.map((destination) => [
            destination.id,
            destination,
        ]),
    )

    const curated = CURATED_DESTINATION_IDS.flatMap((id) => {
        const destination = destinationsById.get(id)
        return destination ? [destination] : []
    })

    const curatedIds = new Set(CURATED_DESTINATION_IDS)

    const remaining = destinations.filter(
        (destination) => !curatedIds.has(destination.id),
    )

    return [...curated, ...remaining]
}

export async function getApiDestinations(
    signal?: AbortSignal,
): Promise<CatalogueDestination[]> {
    const payload = await getJson(apiClient, '/destinations', {
        signal,
    })

    if (signal?.aborted) {
        throw new ServiceError({
            kind: 'cancelled',
            message: 'Request cancelled.',
        })
    }

    const fixtures = await getDevelopmentArtwork()

    if (signal?.aborted) {
        throw new ServiceError({
            kind: 'cancelled',
            message: 'Request cancelled.',
        })
    }

    const destinations = extractRecords(payload)
        .map((record) => mapDestination(record, fixtures))
        .filter(
            (item): item is CatalogueDestination => item !== null,
        )

    return applyCuratedOrder(destinations)
}

function compareNames(
    left: CatalogueDestination,
    right: CatalogueDestination,
): number {
    return left.nameEn.localeCompare(right.nameEn)
}

function filterDestinations(
    destinations: CatalogueDestination[],
    query: CatalogueQuery,
): CatalogueDestination[] {
    let results = [...destinations]

    const name = query.name.trim().toLowerCase()

    if (name) {
        results = results.filter((item) =>
            item.nameEn.toLowerCase().includes(name),
        )
    }

    if (query.category) {
        results = results.filter(
            (item) => item.category === query.category,
        )
    }

    if (query.district) {
        results = results.filter(
            (item) => item.district?.name === query.district,
        )
    }

    if (query.sort === 'name_asc') {
        results.sort(compareNames)
    } else if (query.sort === 'name_desc') {
        results.sort((a, b) => compareNames(b, a))
    }

    return results
}

export function createDestinationCatalogueService(
    isDevelopment = import.meta.env.DEV,
    dataMode = getPublicEnv().dataMode,
): CatalogueProvider {
    return {
        async getPage(
            query: CatalogueQuery = DEFAULT_CATALOGUE_QUERY,
            signal,
        ): Promise<CataloguePage> {
            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            if (dataMode === 'mock') {
                if (!isDevelopment) {
                    throw new ServiceError({
                        kind: 'config',
                        message:
                            'Catalogue fixtures are available in development only.',
                    })
                }

                const provider = await import(
                    '@/mocks/destinationCatalogueMockProvider'
                )

                return provider.getDestinationCatalogueMock(
                    query,
                    signal,
                )
            }

            if (!isDevelopment) {
                throw new ServiceError({
                    kind: 'config',
                    message:
                        'The destination catalogue API is not approved for production.',
                })
            }

            const destinations = await getApiDestinations(signal)

            const filtered = filterDestinations(destinations, query)

            const totalItems = filtered.length
            const totalPages = Math.ceil(totalItems / query.limit)
            const start = (query.page - 1) * query.limit
            const items = filtered.slice(start, start + query.limit)

            return {
                items,
                page: query.page,
                limit: query.limit,
                totalItems,
                totalPages,
                hasNext: start + items.length < totalItems,
                source: 'api',
            }
        },

        async getDistrictOptions() {
            if (dataMode === 'mock') {
                if (!isDevelopment) {
                    throw new ServiceError({
                        kind: 'config',
                        message:
                            'Catalogue fixtures are available in development only.',
                    })
                }

                const provider = await import(
                    '@/mocks/destinationCatalogueMockProvider'
                )

                return provider.getDestinationCatalogueDistrictOptions()
            }

            return []
        },
    }
}

export const destinationCatalogueService =
    createDestinationCatalogueService()
