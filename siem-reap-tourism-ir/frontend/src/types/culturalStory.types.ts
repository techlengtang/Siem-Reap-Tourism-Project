export interface CulturalStoryArtwork {
    imageUrl: string
    sourcePageUrl: string | null
    creator: string | null
    attributionText: string | null
    licenseName: string | null
    licenseUrl: string | null
    imageDescription: string
    focalPosition: { x: number; y: number }
    temporary: true
}
