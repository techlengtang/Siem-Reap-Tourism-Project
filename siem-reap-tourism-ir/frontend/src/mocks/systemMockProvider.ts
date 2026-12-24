import { ServiceError } from '@/services/apiError'

import type { SystemCapabilities, SystemService } from '@/services/systemService'

// Development-only unavailable state; it does not assert backend or feature readiness.
const unavailableCapabilities: Readonly<SystemCapabilities> = Object.freeze({
    discovery: false,
    search: false,
    compare: false,
    documents: false,
    evaluation: false,
    map: false,
    askAngkor: false,
})

export function createSystemMockProvider(): SystemService {
    return {
        async getCapabilities(options) {
            if (options?.signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            return { ...unavailableCapabilities }
        },
    }
}
