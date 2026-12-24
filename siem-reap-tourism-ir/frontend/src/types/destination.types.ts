import type { ImagePresentation } from '@/types/image.types'

// UI-only presentation model; services map approved DTOs into this shape.
export interface DestinationCardModel {
    slug: string
    detailsAvailable?: boolean
    nameEn: string
    nameKm?: string | null
    categoryLabel?: string | null
    locationLabel?: string | null
    summary?: string | null
    coverImage?: ImagePresentation | null
}
