import { ServiceError } from '@/services/apiError'
import type { EvaluationProvider } from '@/types/evaluation.types'

// API09 is still proposed and no operational backend endpoint is available.
export function createEvaluationApiProvider(): EvaluationProvider {
    const unavailable = (): never => {
        throw new ServiceError({
            kind: 'config',
            message:
                'Benchmark results are not available until the evaluation service is operational.',
        })
    }
    return {
        async listExperiments(_page, _limit, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getExperiment(_experimentId, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getMetrics(_experimentId, _filters, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getQueries(_experimentId, _filters, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async getQrels(_experimentId, _filters, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
        async export(_request, signal) {
            if (signal?.aborted)
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            return unavailable()
        },
    }
}
