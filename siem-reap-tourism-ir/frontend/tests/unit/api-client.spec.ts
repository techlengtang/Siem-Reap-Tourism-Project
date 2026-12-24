import axios from 'axios'
import { describe, expect, it } from 'vitest'

import { resolvePublicEnv } from '@/config/env'
import { createApiClient, getJson } from '@/services/apiClient'
import { ServiceError } from '@/services/apiError'

import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'

const config = resolvePublicEnv({}, false)

describe('shared API transport', () => {
    it('composes the base and endpoint, forwards options, and returns JSON', async () => {
        let captured: InternalAxiosRequestConfig | undefined
        const adapter: AxiosAdapter = async (request) => {
            captured = request
            return {
                data: { available: false },
                status: 200,
                statusText: 'OK',
                headers: {},
                config: request,
            }
        }
        const client = createApiClient(config, adapter)
        const signal = new AbortController().signal

        await expect(
            getJson(client, '/system/capabilities', {
                params: { q: 'Siem Réap', page: 2 },
                signal,
                timeoutMs: 5_000,
            }),
        ).resolves.toEqual({ available: false })

        expect(captured?.baseURL).toBe('/api/v1')
        expect(captured?.url).toBe('/system/capabilities')
        expect(captured?.method).toBe('get')
        expect(captured?.timeout).toBe(5_000)
        expect(captured?.signal).toBe(signal)
        expect(captured?.headers.Accept).toBe('application/json')
        expect(client.getUri({ url: '/system/capabilities' })).toBe('/api/v1/system/capabilities')
        expect(client.getUri({ url: '/search', params: { q: 'Siem Réap' } })).toContain(
            'q=Siem+R%C3%A9ap',
        )
    })

    it('uses the 15-second default and normalizes adapter errors', async () => {
        let timeout: number | undefined
        const client = createApiClient(config, async (request) => {
            timeout = request.timeout
            throw new axios.AxiosError('offline', 'ERR_NETWORK', request)
        })

        await expect(getJson(client, '/system/capabilities')).rejects.toMatchObject({
            kind: 'network',
        })
        expect(timeout).toBe(15_000)
    })

    it('cancels an already aborted request before dispatch', async () => {
        const controller = new AbortController()
        controller.abort()
        const client = createApiClient(config, async () => {
            throw new Error('Adapter must not be called')
        })

        await expect(
            getJson(client, '/system/capabilities', { signal: controller.signal }),
        ).rejects.toMatchObject({
            kind: 'cancelled',
        } satisfies Partial<ServiceError>)
    })
})
