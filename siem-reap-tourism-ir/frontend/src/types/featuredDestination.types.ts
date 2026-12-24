import type { DestinationCardModel } from '@/types/destination.types'

export interface FeaturedPhotoAttribution {
    sourcePageUrl: string
    imageUrl: string
    photographer: string
    licenseName: string
    licenseUrl: string
}

export interface FeaturedDestination extends DestinationCardModel {
    photoAttribution?: FeaturedPhotoAttribution
}

export interface FeaturedDestinationsResult {
    items: FeaturedDestination[]
    source: 'development-mock' | 'api'
}

export interface FeaturedDestinationsService {
    getFeatured(signal?: AbortSignal): Promise<FeaturedDestinationsResult>
}
