import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'
import type { DocumentReaderProvider } from '@/types/document-reader.types'

import { createDocumentReaderApiProvider } from './providers/documentReaderApiProvider'

export function createDocumentReaderService(
    config: PublicEnv = getPublicEnv(),
): DocumentReaderProvider {
    const api = createDocumentReaderApiProvider()
    async function provider(): Promise<DocumentReaderProvider> {
        if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
            return (
                await import('@/mocks/documentReaderMockProvider')
            ).createDocumentReaderMockProvider()
        }
        if (config.dataMode === 'mock') {
            throw new ServiceError({
                kind: 'config',
                message: 'Document reader fixtures are available in development only.',
            })
        }
        return api
    }
    return {
        async getDocument(request, signal) {
            return (await provider()).getDocument(request, signal)
        },
        async getVersions(documentId, signal) {
            return (await provider()).getVersions(documentId, signal)
        },
        async getPassages(request, signal) {
            return (await provider()).getPassages(request, signal)
        },
        async getPassage(passageId, signal) {
            return (await provider()).getPassage(passageId, signal)
        },
        async getTechnical(request, signal) {
            return (await provider()).getTechnical(request, signal)
        },
    }
}

export const documentReaderService = createDocumentReaderService()
