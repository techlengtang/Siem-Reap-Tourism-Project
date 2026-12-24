
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { normalizeSearchRequest } from '@/utils/searchRequest'

import { createSearchApiProvider } from './providers/searchApiProvider'

import type { PublicEnv } from '@/config/env'
import type {
    MockSearchService,
    SearchRequest,
    SearchService,
} from '@/types/search.types'

export function createSearchService(
    config: PublicEnv & { dataMode: 'mock'; isProduction: false },
): MockSearchService

export function createSearchService(config?: PublicEnv): SearchService

export function createSearchService(
    config: PublicEnv = getPublicEnv(),
): SearchService {
    const apiProvider = createSearchApiProvider()

    return {
        async search(request: SearchRequest, signal?: AbortSignal) {
            const normalized = normalizeSearchRequest(request)

            if (signal?.aborted) {
                throw new ServiceError({
                    kind: 'cancelled',
                    message: 'Request cancelled.',
                })
            }

            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/searchMockProvider')

                if (signal?.aborted) {
                    throw new ServiceError({
                        kind: 'cancelled',
                        message: 'Request cancelled.',
                    })
                }

                return provider.createSearchMockProvider().search(normalized, signal)
            }

            if (config.dataMode === 'mock') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Search fixtures are available in development only.',
                })
            }

            return apiProvider.search(normalized, signal)
        },

        async getFilterOptions() {
            if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
                const provider = await import('@/mocks/searchMockProvider')

                return {
                    categoryId: [...provider.SEARCH_MOCK_FILTER_OPTIONS.categoryId],
                    districtId: [...provider.SEARCH_MOCK_FILTER_OPTIONS.districtId],
                    publisherId: [...provider.SEARCH_MOCK_FILTER_OPTIONS.publisherId],
                    documentTypeId: [...provider.SEARCH_MOCK_FILTER_OPTIONS.documentTypeId],
                }
            }

            if (config.dataMode === 'mock') {
                throw new ServiceError({
                    kind: 'config',
                    message: 'Search fixtures are available in development only.',
                })
            }

            return {
                categoryId: [],
                districtId: [],
                publisherId: [],
                documentTypeId: [],
            }
        },
    }
}

export const searchService = createSearchService()
