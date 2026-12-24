export type DestinationCategoryValue =
    | 'Temple and Archaeological Site'
    | 'Natural Attraction'
    | 'Historical Landmark'
    | 'Museum and Cultural Heritage'
    | 'Village and Community Tourism'
    | 'Market and Shopping'
    | 'Religious Site'
    | 'Arts and Cultural Experience'
    | 'Other'

export type IllustratedDestinationCategory = Exclude<DestinationCategoryValue, 'Other'>

export type CategoryArtwork = {
    imageUrl: string
    sourcePageUrl: string
    creator: string
    attributionText: string
    licenseName: string
    licenseUrl: string
    imageDescription: string
    focalPosition: { x: number; y: number }
    temporary: true
}

export type CategoryArtworkMap = Partial<Record<IllustratedDestinationCategory, CategoryArtwork>>
