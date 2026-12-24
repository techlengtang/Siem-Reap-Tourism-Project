import { ConfigError } from '@/config/env'
import { getPublicEnv } from '@/config/runtimeEnv'
import { createSystemMockProvider } from '@/mocks/systemMockProvider'

import { apiClient } from './apiClient'
import { createSystemApiProvider } from './providers/systemApiProvider'

import type { PublicEnv } from '@/config/env'
import type { RequestOptions } from '@/types/api.types'
import type { AxiosInstance } from 'axios'

export interface SystemCapabilities {
    discovery: boolean
    search: boolean
    compare: boolean
    documents: boolean
    evaluation: boolean
    map: boolean
    askAngkor: boolean
}

export interface SystemService {
    getCapabilities(options?: RequestOptions): Promise<SystemCapabilities>
}

export function createSystemService(
    config: PublicEnv = getPublicEnv(),
    client: AxiosInstance = apiClient,
): SystemService {
    if (config.dataMode === 'mock') {
        if (config.isProduction) {
            throw new ConfigError('Mock provider is unavailable in production.')
        }

        return createSystemMockProvider()
    }

    return createSystemApiProvider(client)
}
