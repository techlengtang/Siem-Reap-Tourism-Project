import type { DestinationCategoryValue } from '@/types/category.types'
import type { DestinationCardModel } from '@/types/destination.types'

export type CatalogueSort = 'curated' | 'name_asc' | 'name_desc'
export type CatalogueView = 'grid' | 'map'

export interface DestinationCoordinates {
    latitude: number
    longitude: number
}

export type CoordinateVerification = 'preliminary' | 'verified'

export interface CatalogueDestination extends DestinationCardModel {
    id: string
    category: DestinationCategoryValue | null
    district: { id: string; name: string } | null
    isDemonstrationFixture?: boolean
    coordinates?: DestinationCoordinates | null
    coordinateVerification?: CoordinateVerification | null
}

export interface CatalogueQuery {
    name: string
    category: DestinationCategoryValue | null
    district: string | null
    sort: CatalogueSort
    page: number
    limit: number
    view: CatalogueView
}

export interface CataloguePage {
    items: CatalogueDestination[]
    page: number
    limit: number
    totalItems: number
    totalPages: number
    hasNext: boolean
    source: 'development-mock' | 'api'
}

export interface CatalogueProvider {
    getPage(query: CatalogueQuery, signal?: AbortSignal): Promise<CataloguePage>
    getDistrictOptions(): Promise<string[]>
}

export const DEFAULT_CATALOGUE_QUERY: CatalogueQuery = {
    name: '',
    category: null,
    district: null,
    sort: 'curated',
    page: 1,
    limit: 12,
    view: 'grid',
}
