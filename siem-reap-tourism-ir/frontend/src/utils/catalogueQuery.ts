import {
    ILLUSTRATED_DESTINATION_CATEGORIES,
    OTHER_DESTINATION_CATEGORY,
} from '@/constants/destinationCategories'
import { DEFAULT_CATALOGUE_QUERY } from '@/types/catalogue.types'
import type { CatalogueQuery, CatalogueSort } from '@/types/catalogue.types'
import type { DestinationCategoryValue } from '@/types/category.types'

const CATEGORY_VALUES: DestinationCategoryValue[] = [
    ...ILLUSTRATED_DESTINATION_CATEGORIES.map(({ canonicalValue }) => canonicalValue),
    OTHER_DESTINATION_CATEGORY.canonicalValue,
]

const SORT_VALUES: CatalogueSort[] = ['curated', 'name_asc', 'name_desc']

function first(value: unknown): string | null {
    if (typeof value === 'string') return value
    if (Array.isArray(value))
        return value.find((item): item is string => typeof item === 'string') ?? null
    return null
}

export function parseCatalogueQuery(query: Record<string, unknown>): CatalogueQuery {
    const category = first(query.category)
    const sort = first(query.sort)
    const view = first(query.view)
    const pageValue = Number(first(query.page) ?? 1)
    return {
        ...DEFAULT_CATALOGUE_QUERY,
        name: first(query.q)?.trim() ?? '',
        category: CATEGORY_VALUES.includes(category as DestinationCategoryValue)
            ? (category as DestinationCategoryValue)
            : null,
        district: first(query.district)?.trim() || null,
        sort: SORT_VALUES.includes(sort as CatalogueSort) ? (sort as CatalogueSort) : 'curated',
        page: Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1,
        view: view === 'map' ? 'map' : 'grid',
    }
}

export function serializeCatalogueQuery(query: CatalogueQuery): Record<string, string> {
    const result: Record<string, string> = {}
    if (query.name) result.q = query.name
    if (query.category) result.category = query.category
    if (query.district) result.district = query.district
    if (query.sort !== 'curated') result.sort = query.sort
    if (query.page > 1) result.page = String(query.page)
    if (query.view === 'map') result.view = 'map'
    return result
}
