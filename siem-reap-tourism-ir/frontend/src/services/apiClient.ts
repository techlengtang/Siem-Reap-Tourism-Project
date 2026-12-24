import axios from 'axios'

import { getPublicEnv } from '@/config/runtimeEnv'

import { normalizeApiError } from './apiError'

import type { PublicEnv } from '@/config/env'
import type { RequestOptions } from '@/types/api.types'
import type { AxiosAdapter, AxiosInstance } from 'axios'

export function createApiClient(config: PublicEnv, adapter?: AxiosAdapter): AxiosInstance {
    return axios.create({
        baseURL: config.apiBaseUrl,
        timeout: 15_000,
        headers: { Accept: 'application/json' },
        adapter,
    })
}

export const apiClient = createApiClient(getPublicEnv())

export async function getJson(
    client: AxiosInstance,
    path: string,
    options: RequestOptions = {},
): Promise<unknown> {
    try {
        const response = await client.get<unknown>(path, {
            params: options.params,
            signal: options.signal,
            timeout: options.timeoutMs,
        })

        return response.data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
