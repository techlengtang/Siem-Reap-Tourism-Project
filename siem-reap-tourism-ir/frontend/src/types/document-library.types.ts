import type { SelectOption } from '@/types/form.types'
import type { DocumentLibrarySummary, SearchPagination } from '@/types/search.types'

export type DocumentLibrarySort = 'recent_added' | 'name_asc' | 'recent_verified'

export interface DocumentLibraryQuery {
    q: string
    destinationId: string | null
    publisherId: string | null
    documentType: string | null
    format: string | null
    sort: DocumentLibrarySort
    page: number
    limit: 20
}

export interface DocumentLibraryPagination extends SearchPagination {
    limit: 20
}

export interface DocumentLibraryResponse {
    items: DocumentLibrarySummary[]
    pagination: DocumentLibraryPagination
}

export interface DocumentLibraryFilterOptions {
    publishers: SelectOption<string>[]
    documentTypes: SelectOption<string>[]
    destinations: SelectOption<string>[]
    formats: SelectOption<string>[]
}

export interface DocumentLibraryProvider {
    list(query: DocumentLibraryQuery, signal?: AbortSignal): Promise<DocumentLibraryResponse>
    getFilterOptions(signal?: AbortSignal): Promise<DocumentLibraryFilterOptions>
}

export const DEFAULT_DOCUMENT_LIBRARY_QUERY: DocumentLibraryQuery = {
    q: '',
    destinationId: null,
    publisherId: null,
    documentType: null,
    format: null,
    sort: 'recent_added',
    page: 1,
    limit: 20,
}

export const EMPTY_DOCUMENT_LIBRARY_FILTERS: DocumentLibraryFilterOptions = {
    publishers: [],
    documentTypes: [],
    destinations: [],
    formats: [],
}
