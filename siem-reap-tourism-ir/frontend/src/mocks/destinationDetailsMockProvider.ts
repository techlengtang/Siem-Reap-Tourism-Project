import { DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES } from '@/mocks/destinationCatalogueDevelopmentFixtures'
import { ServiceError } from '@/services/apiError'

import type {
    DestinationDetailImage,
    DestinationDetails,
    DestinationDetailsResult,
} from '@/types/destination-details.types'
import type { CatalogueDestination } from '@/types/catalogue.types'

interface DevelopmentDetailsRecord extends CatalogueDestination {
    subcategory: string
    province: string
    researchStatus: 'In Progress'
    verification: {
        basicInformation: false
        description: false
        location: false
        visitorInformation: false
        image: false
        sources: false
        duplicateReview: false
        readyForImport: false
    }
    photoAttribution: {
        sourcePageUrl: string
        imageUrl: string
        creator: string
        licenseName: string
        licenseUrl: string
        attribution: string
        temporary: true
    } | null
}

function mapImage(record: DevelopmentDetailsRecord): DestinationDetailImage[] {
    const image = record.coverImage
    if (!image) return []

    const attribution = record.photoAttribution

    return [
        {
            id: `${record.id}-cover`,
            ...image,
            caption: null,
            attribution: attribution ? { ...attribution } : null,
        },
    ]
}

function mapRecord(record: DevelopmentDetailsRecord): DestinationDetails {
    return {
        id: record.id,
        slug: record.slug,
        nameEn: record.nameEn,
        nameKm: record.nameKm ?? null,
        alternativeNames: [],
        category: record.category,
        categoryLabel: record.categoryLabel ?? null,
        subcategory: record.subcategory,
        summary: record.summary ?? null,
        fullDescription: null,
        historicalBackground: null,
        culturalSignificance: null,
        historicalPeriod: null,
        builtBy: null,
        architecturalStyle: null,
        heritageStatus: null,
        highlights: [],
        activities: [],
        location: {
            province: record.province,
            district: record.district?.name ?? null,
            commune: null,
            village: null,
            address: null,
            coordinates: record.coordinates ?? null,
            verification: record.coordinateVerification ?? null,
            externalMapUrl: null,
        },
        visitorInformation: null,
        images: mapImage(record),
        sourceReferences: [],
        researchStatus: record.researchStatus,
        isDemonstrationFixture: record.isDemonstrationFixture === true,
    }
}

export async function getDestinationDetailsMock(
    slug: string,
    signal?: AbortSignal,
): Promise<DestinationDetailsResult> {
    if (signal?.aborted) {
        throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
    }

    const records = DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES as DevelopmentDetailsRecord[]
    const current = records.find((record) => record.slug === slug)
    const destination = current ? mapRecord(current) : null

    if (!current || !destination) {
        return { destination: null, relatedDestinations: [], source: 'development-mock' }
    }

    const relatedDestinations = records
        .filter((record) => record.id !== current.id)
        .map((record) => ({
            record,
            sharedCategory: Boolean(current.category && record.category === current.category),
            sharedDistrict: Boolean(
                current.district?.name && record.district?.name === current.district.name,
            ),
        }))
        .filter(({ sharedCategory, sharedDistrict }) => sharedCategory || sharedDistrict)
        .sort(
            (left, right) =>
                Number(right.sharedCategory) - Number(left.sharedCategory) ||
                Number(right.sharedDistrict) - Number(left.sharedDistrict) ||
                left.record.nameEn.localeCompare(right.record.nameEn),
        )
        .slice(0, 3)
        .map(({ record }) => mapRecord(record))

    return { destination, relatedDestinations, source: 'development-mock' }
}
