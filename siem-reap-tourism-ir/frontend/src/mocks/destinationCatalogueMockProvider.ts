import { DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES } from '@/mocks/destinationCatalogueDevelopmentFixtures'
import { ServiceError } from '@/services/apiError'
import type { CatalogueDestination, CataloguePage, CatalogueQuery } from '@/types/catalogue.types'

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

function compareNames(left: CatalogueDestination, right: CatalogueDestination): number {
    return left.nameEn.localeCompare(right.nameEn) || left.slug.localeCompare(right.slug)
}

export function filterSortCatalogueRecords(
    source: CatalogueDestination[],
    query: CatalogueQuery,
): CatalogueDestination[] {
    let records = [...source]
    const normalizedName = query.name.trim().toLowerCase()

    if (normalizedName) {
        records = records.filter((record) => record.nameEn.toLowerCase().includes(normalizedName))
    }
    if (query.category) records = records.filter((record) => record.category === query.category)
    if (query.district) {
        records = records.filter((record) => record.district?.name === query.district)
    }
    if (query.sort === 'name_asc') records.sort(compareNames)
    if (query.sort === 'name_desc') records.sort((left, right) => compareNames(right, left))

    return records
}

export async function getDestinationCatalogueMock(
    query: CatalogueQuery,
    signal?: AbortSignal,
): Promise<CataloguePage> {
    if (signal?.aborted) {
        throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
    }

    const recordsById = new Map(
        DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.map((item) => [item.id, item]),
    )
    const curatedRecords = CURATED_DESTINATION_IDS.flatMap((id) => {
        const item = recordsById.get(id)
        return item ? [item] : []
    })
    const records = filterSortCatalogueRecords(curatedRecords, query)

    const totalItems = records.length
    const start = (query.page - 1) * query.limit
    const items = records.slice(start, start + query.limit)

    return {
        items,
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages: Math.ceil(totalItems / query.limit),
        hasNext: start + items.length < totalItems,
        source: 'development-mock',
    }
}

export function getDestinationCatalogueDistrictOptions(): string[] {
    return [
        ...new Set(
            DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.flatMap((destination) =>
                destination.district ? [destination.district.name] : [],
            ),
        ),
    ].sort((left, right) => left.localeCompare(right))
}
