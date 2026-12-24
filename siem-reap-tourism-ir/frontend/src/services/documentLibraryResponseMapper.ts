import { ServiceError } from '@/services/apiError'
import { mapSearchDocumentSummary } from '@/services/searchResponseMapper'
import type {
    DocumentLibraryPagination,
    DocumentLibraryQuery,
    DocumentLibraryResponse,
} from '@/types/document-library.types'

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonNegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function invalidResponse(): never {
    throw new ServiceError({
        kind: 'invalid-response',
        message: 'The document service returned an invalid response.',
    })
}

export function mapDocumentLibraryResponse(
    value: unknown,
    request: DocumentLibraryQuery,
): DocumentLibraryResponse {
    if (!isRecord(value) || !Array.isArray(value.items) || !isRecord(value.pagination)) {
        return invalidResponse()
    }

    const rawPagination = value.pagination
    if (
        rawPagination.page !== request.page ||
        rawPagination.limit !== request.limit ||
        !isNonNegativeInteger(rawPagination.total_items) ||
        !isNonNegativeInteger(rawPagination.total_pages) ||
        typeof rawPagination.has_next !== 'boolean' ||
        typeof rawPagination.has_previous !== 'boolean' ||
        rawPagination.total_pages !== Math.ceil(rawPagination.total_items / request.limit) ||
        rawPagination.has_next !== request.page < rawPagination.total_pages ||
        rawPagination.has_previous !== request.page > 1
    ) {
        return invalidResponse()
    }

    if (value.items.length > request.limit) return invalidResponse()

    const items = value.items.map((item) => {
        if (
            !isRecord(item) ||
            typeof item.document_id !== 'string' ||
            !item.document_id.trim() ||
            typeof item.document_version_id !== 'string' ||
            !item.document_version_id.trim() ||
            typeof item.title !== 'string' ||
            !item.title.trim() ||
            (item.publisher !== null &&
                (!isRecord(item.publisher) ||
                    typeof item.publisher.id !== 'string' ||
                    !item.publisher.id.trim() ||
                    typeof item.publisher.name !== 'string' ||
                    !item.publisher.name.trim())) ||
            !Array.isArray(item.destination_ids) ||
            !item.destination_ids.every(
                (destinationId) =>
                    typeof destinationId === 'string' && destinationId.trim().length > 0,
            )
        ) {
            return invalidResponse()
        }
        return mapSearchDocumentSummary(item)
    })
    const documentIds = items.map((item) => item.id)
    if (new Set(documentIds).size !== documentIds.length) return invalidResponse()

    const pagination: DocumentLibraryPagination = {
        page: rawPagination.page as number,
        limit: 20,
        totalItems: rawPagination.total_items,
        totalPages: rawPagination.total_pages,
        hasNext: rawPagination.has_next,
        hasPrevious: rawPagination.has_previous,
    }

    return { items, pagination }
}
