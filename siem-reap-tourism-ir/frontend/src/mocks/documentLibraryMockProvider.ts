import { ServiceError } from '@/services/apiError'
import { getSearchMockDocumentSummaries } from '@/mocks/searchMockProvider'
import type {
    DocumentLibraryFilterOptions,
    DocumentLibraryProvider,
    DocumentLibraryQuery,
    DocumentLibraryResponse,
} from '@/types/document-library.types'
import type { DocumentLibrarySummary } from '@/types/search.types'

function getOptions(records: DocumentLibrarySummary[]): DocumentLibraryFilterOptions {
    const publishers = new Map<string, string>()
    const documentTypes = new Set<string>()
    const destinations = new Set<string>()
    const formats = new Set<string>()

    for (const record of records) {
        if (record.publisher) publishers.set(record.publisher.id, record.publisher.name)
        if (record.documentType) documentTypes.add(record.documentType)
        if (record.format) formats.add(record.format)
        for (const destinationId of record.destinationIds) destinations.add(destinationId)
    }

    return {
        publishers: [...publishers].map(([value, label]) => ({ value, label })),
        documentTypes: [...documentTypes].sort().map((value) => ({ value, label: value })),
        destinations: [...destinations].sort().map((value) => ({ value, label: value })),
        formats: [...formats].sort().map((value) => ({ value, label: value })),
    }
}

export function createDocumentLibraryMockProvider(
    sourceRecords: DocumentLibrarySummary[] = getSearchMockDocumentSummaries(),
): DocumentLibraryProvider {
    const records = sourceRecords.map((record) => ({
        ...record,
        publisher: record.publisher ? { ...record.publisher } : null,
        destinationIds: [...record.destinationIds],
    }))

    return {
        async list(
            query: DocumentLibraryQuery,
            signal?: AbortSignal,
        ): Promise<DocumentLibraryResponse> {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            const normalizedQuery = query.q.trim().toLocaleLowerCase()
            let filtered = records.filter((record) => {
                const matchesText =
                    !normalizedQuery ||
                    [record.title, record.publisher?.name, record.author, record.description]
                        .filter((value): value is string => value !== null)
                        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
                const matchesPublisher =
                    query.publisherId === null || record.publisher?.id === query.publisherId
                const matchesType =
                    query.documentType === null || record.documentType === query.documentType
                const matchesFormat = query.format === null || record.format === query.format
                const matchesDestination =
                    query.destinationId === null ||
                    record.destinationIds.includes(query.destinationId)
                return (
                    matchesText &&
                    matchesPublisher &&
                    matchesType &&
                    matchesFormat &&
                    matchesDestination
                )
            })

            if (query.sort === 'name_asc') {
                filtered = filtered.sort(
                    (first, second) =>
                        first.title.localeCompare(second.title) ||
                        first.id.localeCompare(second.id),
                )
            } else if (query.sort === 'recent_verified') {
                filtered = filtered.sort((first, second) => {
                    const firstDate = first.verifiedAt ? Date.parse(first.verifiedAt) : -Infinity
                    const secondDate = second.verifiedAt ? Date.parse(second.verifiedAt) : -Infinity
                    return (
                        secondDate - firstDate ||
                        first.title.localeCompare(second.title) ||
                        first.id.localeCompare(second.id)
                    )
                })
            }

            const totalItems = filtered.length
            const totalPages = Math.ceil(totalItems / query.limit)
            const start = (query.page - 1) * query.limit
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            return {
                items: filtered.slice(start, start + query.limit).map((record) => ({
                    ...record,
                    publisher: record.publisher ? { ...record.publisher } : null,
                    destinationIds: [...record.destinationIds],
                })),
                pagination: {
                    page: query.page,
                    limit: query.limit,
                    totalItems,
                    totalPages,
                    hasNext: query.page < totalPages,
                    hasPrevious: query.page > 1,
                },
            }
        },
        async getFilterOptions(signal?: AbortSignal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            return getOptions(records)
        },
    }
}
