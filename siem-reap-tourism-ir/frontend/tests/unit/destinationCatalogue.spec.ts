import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import {
    ILLUSTRATED_DESTINATION_CATEGORIES,
    OTHER_DESTINATION_CATEGORY,
} from '@/constants/destinationCategories'
import {
    filterSortCatalogueRecords,
    getDestinationCatalogueMock,
} from '@/mocks/destinationCatalogueMockProvider'
import { DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES } from '@/mocks/destinationCatalogueDevelopmentFixtures'
import { DESTINATION_CATALOGUE_TEST_FIXTURES } from '../fixtures/destinationCatalogueFixtures'
import { createDestinationCatalogueService } from '@/services/destinationCatalogueService'
import { ServiceError } from '@/services/apiError'
import { DEFAULT_CATALOGUE_QUERY } from '@/types/catalogue.types'
import type { CatalogueDestination, CatalogueQuery } from '@/types/catalogue.types'
import { parseCatalogueQuery, serializeCatalogueQuery } from '@/utils/catalogueQuery'
import {
    getMapEligibleDestinations,
    isMapEligibleDestination,
    isValidCoordinatePair,
    retainMapSelection,
} from '@/utils/destinationMap'

const testPage = vi.hoisted(() => vi.fn())

vi.mock('@/services/destinationCatalogueService', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/services/destinationCatalogueService')>()
    return {
        ...actual,
        destinationCatalogueService: { getPage: testPage },
    }
})

describe('catalogue query state', () => {
    it('accepts the nine canonical category values from the existing taxonomy source', () => {
        const categories = [
            ...ILLUSTRATED_DESTINATION_CATEGORIES.map(({ canonicalValue }) => canonicalValue),
            OTHER_DESTINATION_CATEGORY.canonicalValue,
        ]

        expect(categories).toHaveLength(9)
        expect(categories.map((category) => parseCatalogueQuery({ category }).category)).toEqual(
            categories,
        )
    })

    it('keeps the exact canonical category and normalizes invalid values', () => {
        const parsed = parseCatalogueQuery({
            category: 'Natural Attraction',
            page: '0',
            sort: 'popularity',
            q: '  waterfall  ',
        })

        expect(parsed).toMatchObject({
            category: 'Natural Attraction',
            page: 1,
            sort: 'curated',
            name: 'waterfall',
        })
        expect(parseCatalogueQuery({ category: 'nature' }).category).toBeNull()
    })

    it('serializes only non-default shareable query fields', () => {
        const query: CatalogueQuery = {
            ...DEFAULT_CATALOGUE_QUERY,
            name: '  ប្រាសាទ  ',
            category: 'Natural Attraction',
            page: 3,
            view: 'map',
        }

        expect(serializeCatalogueQuery(query)).toEqual({
            q: '  ប្រាសាទ  ',
            category: 'Natural Attraction',
            page: '3',
            view: 'map',
        })
    })
})

describe('development catalogue provider', () => {
    it('filters by name and exact category before applying pagination', async () => {
        const result = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            name: 'kulen',
            category: 'Natural Attraction',
            limit: 2,
        })

        expect(result.totalItems).toBe(2)
        expect(result.items).toHaveLength(2)
        expect(result.items.every((item) => item.category === 'Natural Attraction')).toBe(true)
        expect(result.source).toBe('development-mock')
    })

    it('returns stable, non-overlapping pages and a successful empty result', async () => {
        const first = await getDestinationCatalogueMock(DEFAULT_CATALOGUE_QUERY)
        const second = await getDestinationCatalogueMock({ ...DEFAULT_CATALOGUE_QUERY, page: 2 })
        const empty = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            name: 'no matching destination record',
        })

        expect(first.items).toHaveLength(12)
        expect(first.hasNext).toBe(true)
        expect(second.items).toHaveLength(12)
        expect(second.hasNext).toBe(false)
        expect(first.totalItems).toBe(24)
        expect(new Set([...first.items, ...second.items].map(({ id }) => id)).size).toBe(24)
        expect(first.items.map(({ id }) => id)).not.toEqual(
            expect.arrayContaining(second.items.map(({ id }) => id)),
        )
        expect(empty).toMatchObject({ items: [], totalItems: 0, totalPages: 0, hasNext: false })
    })

    it('intersects name, canonical category and known district filters without mutating records', () => {
        const records = [
            {
                ...createDestination('matches'),
                nameEn: 'North waterfall',
                category: 'Natural Attraction' as const,
                district: { id: 'district-known', name: 'Known district' },
            },
            {
                ...createDestination('wrong-category'),
                nameEn: 'North waterfall',
                category: 'Other' as const,
                district: { id: 'district-known', name: 'Known district' },
            },
            {
                ...createDestination('unknown-district'),
                nameEn: 'North waterfall',
                category: 'Natural Attraction' as const,
                district: null,
            },
        ]
        const result = filterSortCatalogueRecords(records, {
            ...DEFAULT_CATALOGUE_QUERY,
            name: ' WATERFALL ',
            category: 'Natural Attraction',
            district: 'Known district',
        })

        expect(result.map(({ id }) => id)).toEqual(['matches'])
        expect(records).toHaveLength(3)
    })

    it('sorts names deterministically in both directions', async () => {
        const ascending = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            sort: 'name_asc',
        })
        const descending = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            sort: 'name_desc',
        })

        expect(ascending.items[0].nameEn).toBe('Angkor Botanical Garden')
        expect(descending.items[0].nameEn).toBe('Wat Preah Prom Rath')
    })

    it('keeps synthetic fixtures outside the visual development catalogue', () => {
        expect(DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES).toHaveLength(24)
        expect(DESTINATION_CATALOGUE_TEST_FIXTURES).toHaveLength(15)
        expect(DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES[0].nameEn).toBe('Angkor Wat')
        expect(
            DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.some(({ nameEn }) =>
                nameEn.startsWith('Catalogue demonstration'),
            ),
        ).toBe(false)
        expect(
            new Set(DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.map(({ category }) => category))
                .size,
        ).toBe(9)
    })

    it('keeps the approved curated order interleaved across the first page', async () => {
        const result = await getDestinationCatalogueMock(DEFAULT_CATALOGUE_QUERY)

        expect(result.items.map(({ id }) => id)).toEqual([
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
        ])
    })

    it('keeps the remaining curated candidates, source statuses and district gaps intact', async () => {
        const secondPage = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            page: 2,
        })

        expect(secondPage.items.map(({ id }) => id)).toEqual([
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
        ])
        expect(
            DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.filter(({ district }) => district).map(
                ({ district }) => district?.name,
            ),
        ).toEqual([
            'Banteay Srei',
            'Svay Leu',
            'Banteay Srei',
            'Banteay Srei',
            'Prasat Bakong',
            'Soutr Nikum',
            'Puok',
        ])
        expect(
            DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.every(
                ({ researchStatus, verification }) =>
                    researchStatus === 'In Progress' &&
                    Object.values(verification).every((value) => value === false),
            ),
        ).toBe(true)
        expect(
            DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.filter(({ photoAttribution }) =>
                Boolean(photoAttribution),
            ),
        ).toHaveLength(20)
    })

    it('keeps all 24 supplied coordinates preliminary and returns 22 valid pairs', async () => {
        const allDestinations = await getDestinationCatalogueMock({
            ...DEFAULT_CATALOGUE_QUERY,
            limit: 24,
        })
        const records = allDestinations.items
        const eligible = getMapEligibleDestinations(records, 'development-mock')

        expect(records).toHaveLength(24)
        expect(eligible).toHaveLength(22)
        expect(records.find(({ id }) => id === 'DEST064')).toMatchObject({
            coordinates: null,
            coordinateVerification: null,
        })
        expect(records.find(({ id }) => id === 'DEST079')).toMatchObject({
            coordinates: null,
            coordinateVerification: null,
        })
        expect(records.find(({ id }) => id === 'DEST001')?.coordinates).toEqual({
            latitude: 13.412472,
            longitude: 103.866083,
        })
        expect(
            records.every(
                ({ coordinateVerification }) =>
                    coordinateVerification === 'preliminary' || coordinateVerification === null,
            ),
        ).toBe(true)
    })

    it('shows all 12 located destinations from the initial curated page', async () => {
        const firstPage = await getDestinationCatalogueMock(DEFAULT_CATALOGUE_QUERY)

        expect(firstPage.items).toHaveLength(12)
        expect(getMapEligibleDestinations(firstPage.items, 'development-mock')).toHaveLength(12)
    })

    it('validates coordinate pairs and requires verified provenance for API markers', () => {
        expect(isValidCoordinatePair({ latitude: 90, longitude: 180 })).toBe(true)
        expect(isValidCoordinatePair({ latitude: Number.NaN, longitude: 103.8 })).toBe(false)
        expect(isValidCoordinatePair({ latitude: 13, longitude: Infinity })).toBe(false)
        expect(isValidCoordinatePair({ latitude: 91, longitude: 103.8 })).toBe(false)
        expect(isValidCoordinatePair({ latitude: 13, longitude: -181 })).toBe(false)
        expect(isValidCoordinatePair({ latitude: 13 })).toBe(false)

        const preliminary = DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES[0]
        expect(isMapEligibleDestination(preliminary, 'api')).toBe(false)
        expect(
            isMapEligibleDestination({ ...preliminary, coordinateVerification: 'verified' }, 'api'),
        ).toBe(true)
    })

    it('retains a valid marker selection and clears it after the record is filtered out', () => {
        const located = DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES[0]

        expect(retainMapSelection(located.id, [located], 'development-mock')).toBe(located.id)
        expect(retainMapSelection(located.id, [], 'development-mock')).toBeNull()
    })
})

describe('catalogue provider boundary and state', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        testPage.mockReset()
    })

    it('derives district options from mock records and exposes none in API mode', async () => {
        const mockProvider = createDestinationCatalogueService(true, 'mock')
        const apiProvider = createDestinationCatalogueService(false, 'api')

        await expect(mockProvider.getDistrictOptions()).resolves.toEqual([
            'Banteay Srei',
            'Prasat Bakong',
            'Puok',
            'Soutr Nikum',
            'Svay Leu',
        ])
        await expect(apiProvider.getDistrictOptions()).resolves.toEqual([])
    })

    it('does not call an unapproved production catalogue endpoint', async () => {
        const provider = createDestinationCatalogueService(false, 'api')

        await expect(provider.getPage(DEFAULT_CATALOGUE_QUERY)).rejects.toMatchObject({
            kind: 'config',
        })
    })

    it('preserves loaded records when a subsequent page fails and blocks duplicates', async () => {
        const firstItem = createDestination('one')
        testPage
            .mockResolvedValueOnce({
                items: [firstItem],
                page: 1,
                limit: 1,
                totalItems: 3,
                totalPages: 3,
                hasNext: true,
                source: 'development-mock',
            })
            .mockRejectedValueOnce(new ServiceError({ kind: 'network', message: 'Unavailable.' }))
        const { useCatalogueStore } = await import('@/stores/useCatalogueStore')
        const store = useCatalogueStore()

        await store.load({ ...DEFAULT_CATALOGUE_QUERY, limit: 1 })
        await store.loadMore()

        expect(store.items).toEqual([firstItem])
        expect(store.moreError?.message).toBe('Unavailable.')
        expect(store.query.page).toBe(1)
    })

    it('appends a later page once and advances the accumulated page state', async () => {
        const repeated = createDestination('repeated')
        testPage
            .mockResolvedValueOnce({
                items: [repeated],
                page: 1,
                limit: 1,
                totalItems: 2,
                totalPages: 2,
                hasNext: true,
                source: 'development-mock',
            })
            .mockResolvedValueOnce({
                items: [repeated, createDestination('second')],
                page: 2,
                limit: 1,
                totalItems: 2,
                totalPages: 2,
                hasNext: false,
                source: 'development-mock',
            })
        const { useCatalogueStore } = await import('@/stores/useCatalogueStore')
        const store = useCatalogueStore()

        await store.load({ ...DEFAULT_CATALOGUE_QUERY, limit: 1 })
        await store.loadMore()

        expect(store.items.map(({ id }) => id)).toEqual(['repeated', 'second'])
        expect(store.query.page).toBe(2)
        expect(store.hasNext).toBe(false)
    })

    it('ignores stale responses after a newer catalogue query starts', async () => {
        let resolveOld: ((value: unknown) => void) | undefined
        testPage
            .mockImplementationOnce(
                () =>
                    new Promise((resolve) => {
                        resolveOld = resolve
                    }),
            )
            .mockResolvedValueOnce({
                items: [createDestination('new')],
                page: 1,
                limit: 12,
                totalItems: 1,
                totalPages: 1,
                hasNext: false,
                source: 'development-mock',
            })
        const { useCatalogueStore } = await import('@/stores/useCatalogueStore')
        const store = useCatalogueStore()
        const oldRequest = store.load({ ...DEFAULT_CATALOGUE_QUERY, name: 'old' })
        const newRequest = store.load({ ...DEFAULT_CATALOGUE_QUERY, name: 'new' })
        resolveOld?.({
            items: [createDestination('old')],
            page: 1,
            limit: 12,
            totalItems: 1,
            totalPages: 1,
            hasNext: false,
            source: 'development-mock',
        })
        await Promise.all([oldRequest, newRequest])

        expect(store.items.map(({ id }) => id)).toEqual(['new'])
    })
})

function createDestination(id: string): CatalogueDestination {
    return {
        id,
        slug: id,
        nameEn: id,
        category: null,
        district: null,
        coverImage: null,
    }
}
