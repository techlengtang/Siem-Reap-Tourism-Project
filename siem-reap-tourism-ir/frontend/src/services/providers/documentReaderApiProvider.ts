import { ServiceError } from '@/services/apiError'
import type { DocumentReaderProvider } from '@/types/document-reader.types'

// API08 remains a proposal, so production deliberately makes no document request.
export function createDocumentReaderApiProvider(): DocumentReaderProvider {
    const unavailable = (): never => {
        throw new ServiceError({
            kind: 'config',
            message: 'The document reader is unavailable until its API contract is operational.',
        })
    }
    return {
        async getDocument(_request, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getVersions(_documentId, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getPassages(_request, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getPassage(_passageId, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getTechnical(_request, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
    }
}
