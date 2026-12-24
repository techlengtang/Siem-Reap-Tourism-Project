import { getJson } from '../apiClient'
import { ServiceError } from '../apiError'

import type { SystemService, SystemCapabilities } from '../systemService'
import type { SystemCapabilitiesDto } from '@/types/api.types'
import type { AxiosInstance } from 'axios'

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSystemCapabilitiesDto(value: unknown): value is SystemCapabilitiesDto {
    if (!isRecord(value)) return false

    const fields: (keyof SystemCapabilitiesDto)[] = [
        'discovery',
        'search',
        'compare',
        'documents',
        'evaluation',
        'map',
        'ask_angkor',
    ]

    return fields.every((field) => typeof value[field] === 'boolean')
}

export function mapSystemCapabilities(value: unknown): SystemCapabilities {
    if (!isSystemCapabilitiesDto(value)) {
        throw new ServiceError({ kind: 'invalid-response', message: 'Invalid service response.' })
    }

    return {
        discovery: value.discovery,
        search: value.search,
        compare: value.compare,
        documents: value.documents,
        evaluation: value.evaluation,
        map: value.map,
        askAngkor: value.ask_angkor,
    }
}

export function createSystemApiProvider(client: AxiosInstance): SystemService {
    return {
        async getCapabilities(options) {
            const data = await getJson(client, '/system/capabilities', options)
            return mapSystemCapabilities(data)
        },
    }
}
