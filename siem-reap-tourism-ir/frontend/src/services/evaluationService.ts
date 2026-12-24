import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'
import type { EvaluationProvider } from '@/types/evaluation.types'

import { createEvaluationApiProvider } from './providers/evaluationApiProvider'

export function createEvaluationService(config: PublicEnv = getPublicEnv()): EvaluationProvider {
    const apiProvider = createEvaluationApiProvider()
    async function provider(): Promise<EvaluationProvider> {
        if (import.meta.env.DEV && config.dataMode === 'mock' && !config.isProduction) {
            return (await import('@/mocks/evaluationMockProvider')).createEvaluationMockProvider()
        }
        if (config.dataMode === 'mock') {
            throw new ServiceError({
                kind: 'config',
                message: 'Evaluation demonstrations are available in development only.',
            })
        }
        return apiProvider
    }
    return {
        async listExperiments(page, limit, signal) {
            return (await provider()).listExperiments(page, limit, signal)
        },
        async getExperiment(experimentId, signal) {
            return (await provider()).getExperiment(experimentId, signal)
        },
        async getMetrics(experimentId, filters, signal) {
            return (await provider()).getMetrics(experimentId, filters, signal)
        },
        async getQueries(experimentId, filters, signal) {
            return (await provider()).getQueries(experimentId, filters, signal)
        },
        async getQrels(experimentId, filters, signal) {
            return (await provider()).getQrels(experimentId, filters, signal)
        },
        async export(request, signal) {
            return (await provider()).export(request, signal)
        },
    }
}

export const evaluationService = createEvaluationService()
