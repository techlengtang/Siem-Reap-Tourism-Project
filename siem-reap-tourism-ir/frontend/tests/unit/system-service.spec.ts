import axios from 'axios'
import { describe, expect, it } from 'vitest'

import { ConfigError, resolvePublicEnv } from '@/config/env'
import { createApiClient } from '@/services/apiClient'
import { mapSystemCapabilities } from '@/services/providers/systemApiProvider'
import { createSystemService } from '@/services/systemService'

import type { AxiosAdapter } from 'axios'

const apiConfig = resolvePublicEnv({}, false)
const wire = {
    discovery: false,
    search: false,
    compare: false,
    documents: false,
    evaluation: false,
    map: false,
    ask_angkor: false,
}

function clientWithData(data: unknown) {
    const adapter: AxiosAdapter = async (config) => ({
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
    })
    return createApiClient(apiConfig, adapter)
}

describe('capability service', () => {
    it('maps documented snake_case fields into the domain model', async () => {
        const capabilities = await createSystemService(
            apiConfig,
            clientWithData({
                ...wire,
                ask_angkor: true,
            }),
        ).getCapabilities()

        expect(capabilities.askAngkor).toBe(true)
    })

    it.each(['discovery', 'search', 'compare', 'documents', 'evaluation', 'map', 'ask_angkor'])(
        'requires a Boolean %s field',
        (field) => {
            expect(() => mapSystemCapabilities({ ...wire, [field]: undefined })).toThrowError(
                expect.objectContaining({ kind: 'invalid-response' }),
            )
            expect(() => mapSystemCapabilities({ ...wire, [field]: 'yes' })).toThrowError(
                expect.objectContaining({ kind: 'invalid-response' }),
            )
        },
    )

    it('selects an all-false development mock and honors cancellation', async () => {
        const mockConfig = resolvePublicEnv({ VITE_DATA_MODE: 'mock' }, false)
        const service = createSystemService(mockConfig)
        const result = await service.getCapabilities()
        expect(Object.values(result).every((value) => value === false)).toBe(true)

        const controller = new AbortController()
        controller.abort()
        await expect(service.getCapabilities({ signal: controller.signal })).rejects.toMatchObject({
            kind: 'cancelled',
        })
    })

    it('rejects production mock selection at the provider boundary', () => {
        expect(() =>
            createSystemService({ apiBaseUrl: '/api/v1', dataMode: 'mock', isProduction: true }),
        ).toThrow(ConfigError)
    })

    it('propagates an API failure without mock fallback', async () => {
        const client = createApiClient(apiConfig, async (request) => {
            throw new axios.AxiosError('offline', 'ERR_NETWORK', request)
        })
        await expect(
            createSystemService(apiConfig, client).getCapabilities(),
        ).rejects.toMatchObject({
            kind: 'network',
        })
    })

    it('rejects malformed success rather than returning unavailable flags', async () => {
        await expect(
            createSystemService(
                apiConfig,
                clientWithData({ ...wire, map: null }),
            ).getCapabilities(),
        ).rejects.toMatchObject({ kind: 'invalid-response' })
    })
})
