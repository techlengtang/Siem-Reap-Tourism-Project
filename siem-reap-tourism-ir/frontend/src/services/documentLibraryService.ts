import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'
import type { DocumentLibraryProvider, DocumentLibraryQuery } from '@/types/document-library.types'
import { normalizeDocumentLibraryQuery } from '@/utils/documentLibraryQuery'

import { createDocumentLibraryApiProvider } from './providers/documentLibraryApiProvider'

export function createDocumentLibraryService(
    config: PublicEnv = getPublicEnv(),
): DocumentLibraryProvider {
    const apiProvider = createDocumentLibraryApiProvider()

    return {
        async list(query: DocumentLibraryQuery, signal?: AbortSignal) {
            const normalized = normalizeDocumentLibraryQuery(query)
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/documentLibraryMockProvider')
                if (signal?.aborted) {
                    throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
                }
                return provider.createDocumentLibraryMockProvider().list(normalized, signal)
            }

            if (config.dataMode === 'mock') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Document library fixtures are available in development only.',
                })
            }

            return apiProvider.list(normalized, signal)
        },
        async getFilterOptions(signal?: AbortSignal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/documentLibraryMockProvider')
                if (signal?.aborted) {
                    throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
                }
                return provider.createDocumentLibraryMockProvider().getFilterOptions(signal)
            }

            if (config.dataMode === 'mock') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Document library fixtures are available in development only.',
                })
            }
            return apiProvider.getFilterOptions(signal)
        },
    }
}

export const documentLibraryService = createDocumentLibraryService()
