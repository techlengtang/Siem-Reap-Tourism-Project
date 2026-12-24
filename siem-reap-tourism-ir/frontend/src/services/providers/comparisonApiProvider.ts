import { ServiceError } from '@/services/apiError'
import type { ComparisonProvider } from '@/types/comparison.types'

// POST /compare is proposed in API_CONTRACT.md but is not yet approved or operational.
export function createComparisonApiProvider(): ComparisonProvider {
    return {
        async compare(_request, signal) {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            throw new ServiceError({
                kind: 'config',
                message: 'Live comparison is unavailable until the comparison API is operational.',
            })
        },
    }
}
