import type { DestinationCoordinates } from '@/types/catalogue.types'
import type { ImagePresentation } from '@/types/image.types'

export interface DestinationImageAttribution {
    sourcePageUrl: string
    imageUrl: string
    creator: string
    licenseName: string
    licenseUrl: string
    attribution: string
    temporary: boolean
}

export interface DestinationDetailImage extends ImagePresentation {
    id: string
    caption?: string | null
    attribution?: DestinationImageAttribution | null
}

export interface DestinationVisitorInformation {
    openingHours?: string | null
    operatingDays?: string[] | null
    openingNotes?: string | null
    admissionFee?:
        | { type: 'free' }
        | { type: 'paid'; amount: number | null; currency: string | null; notes?: string | null }
        | { type: 'variable'; notes?: string | null }
        | null
    ticketInformation?: string | null
    bestTimeToVisit?: string | null
    estimatedVisitDuration?: string | null
    dressCode?: string | null
    visitorRules?: string[] | null
    accessibilityInformation?: string | null
    facilities?: string[] | null
    transportationOptions?: string[] | null
    distanceFromCity?: string | null
    officialWebsite?: string | null
    contactInformation?: string | null
}

export interface DestinationLocationDetails {
    province: string | null
    district: string | null
    commune: string | null
    village: string | null
    address: string | null
    coordinates: DestinationCoordinates | null
    verification: 'preliminary' | 'verified' | null
    externalMapUrl: string | null
}

export interface DestinationSourceReference {
    id: string
    title: string
    publisher: string | null
    sourceUrl: string
    sourceType: string | null
    lastVerifiedDate: string | null
    documentId: string | null
}

export interface DestinationDetails {
    id: string
    slug: string
    nameEn: string
    nameKm: string | null
    alternativeNames: string[]
    category: string | null
    categoryLabel: string | null
    subcategory: string | null
    summary: string | null
    fullDescription: string | null
    historicalBackground: string | null
    culturalSignificance: string | null
    historicalPeriod: string | null
    builtBy: string | null
    architecturalStyle: string | null
    heritageStatus: string | null
    highlights: string[]
    activities: string[]
    location: DestinationLocationDetails
    visitorInformation: DestinationVisitorInformation | null
    images: DestinationDetailImage[]
    sourceReferences: DestinationSourceReference[]
    researchStatus: 'In Progress' | null
    isDemonstrationFixture: boolean
}

export interface DestinationDetailsResult {
    destination: DestinationDetails | null
    relatedDestinations: DestinationDetails[]
    source: 'development-mock' | 'api'
}

export interface DestinationDetailsProvider {
    getBySlug(slug: string, signal?: AbortSignal): Promise<DestinationDetailsResult>
}
