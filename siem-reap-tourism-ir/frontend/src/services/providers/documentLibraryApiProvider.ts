import { ServiceError } from '@/services/apiError'
import { EMPTY_DOCUMENT_LIBRARY_FILTERS } from '@/types/document-library.types'
import type { DocumentLibraryProvider } from '@/types/document-library.types'

// GET /documents is proposed only; no production endpoint is confirmed operational.
export function createDocumentLibraryApiProvider(): DocumentLibraryProvider {
    return {
        async list(_query, signal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            throw new ServiceError({
                kind: 'config',
                message:
                    'The document library is unavailable until its metadata API is operational.',
            })
        },
        async getFilterOptions(signal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            return EMPTY_DOCUMENT_LIBRARY_FILTERS
        },
    }
}
