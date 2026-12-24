import { ServiceError } from '@/services/apiError'
import type { EvaluationMethod } from '@/types/evaluation.types'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

export type EvaluationTab = 'overview' | 'queries' | 'judgments' | 'configuration'

export interface EvaluationRouteState {
    experimentId: string | null
    tab: EvaluationTab
    metric: string | null
    method: EvaluationMethod | null
    cutoff: number | 'full' | null
    category: string | null
    queryId: string | null
    queryPage: number
    qrelsPage: number
    experimentsPage: number
}

export interface ParsedEvaluationRoute {
    state: EvaluationRouteState
    error: ServiceError | null
}

const METHODS: readonly EvaluationMethod[] = ['boolean', 'tfidf', 'bm25']
const TABS: readonly EvaluationTab[] = ['overview', 'queries', 'judgments', 'configuration']

function scalar(query: LocationQuery, key: string): string | null {
    const value = query[key]
    if (value === undefined || value === null) return null
    if (typeof value !== 'string') throw new Error(`Repeated ${key}`)
    return value
}

function positivePage(value: string | null, fallback: number): number {
    if (value === null) return fallback
    if (!/^[1-9]\d*$/.test(value) || Number(value) > 10000) throw new Error('Invalid page')
    return Number(value)
}

export function parseEvaluationRoute(query: LocationQuery): ParsedEvaluationRoute {
    const fallback: EvaluationRouteState = {
        experimentId: null,
        tab: 'overview',
        metric: null,
        method: null,
        cutoff: null,
        category: null,
        queryId: null,
        queryPage: 1,
        qrelsPage: 1,
        experimentsPage: 1,
    }
    try {
        const experimentId = scalar(query, 'experimentId')
        const tab = scalar(query, 'tab')
        const metric = scalar(query, 'metric')
        const method = scalar(query, 'method')
        const cutoff = scalar(query, 'k')
        const category = scalar(query, 'category')
        const queryId = scalar(query, 'queryId')
        if (experimentId !== null && (experimentId.trim() === '' || experimentId.length > 160))
            throw new Error('Invalid experiment ID')
        if (tab !== null && !TABS.includes(tab as EvaluationTab)) throw new Error('Invalid tab')
        if (metric !== null && !/^[a-z][a-z0-9_]{0,63}$/.test(metric))
            throw new Error('Invalid metric')
        if (method !== null && !METHODS.includes(method as EvaluationMethod))
            throw new Error('Invalid method')
        if (cutoff !== null && cutoff !== 'full' && !['5', '10', '20'].includes(cutoff))
            throw new Error('Invalid cutoff')
        if (category !== null && category.length > 100) throw new Error('Invalid category')
        if (queryId !== null && (queryId.trim() === '' || queryId.length > 160))
            throw new Error('Invalid query ID')
        return {
            state: {
                experimentId,
                tab: (tab as EvaluationTab | null) ?? 'overview',
                metric,
                method: (method as EvaluationMethod | null) ?? null,
                cutoff: cutoff === 'full' ? 'full' : cutoff === null ? null : Number(cutoff),
                category,
                queryId,
                queryPage: positivePage(scalar(query, 'page'), 1),
                qrelsPage: positivePage(scalar(query, 'qrelsPage'), 1),
                experimentsPage: positivePage(scalar(query, 'experimentsPage'), 1),
            },
            error: null,
        }
    } catch {
        return {
            state: fallback,
            error: new ServiceError({
                kind: 'invalid-request',
                message: 'The Evaluation URL contains a repeated or unsupported value.',
            }),
        }
    }
}

export function evaluationQueryUpdate(
    current: LocationQuery,
    changes: Record<string, string | number | null>,
): LocationQueryRaw {
    const next: LocationQueryRaw = { ...current }
    for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === '') delete next[key]
        else next[key] = String(value)
    }
    return next
}

export function selectEvaluationExperiment(
    current: LocationQuery,
    experimentId: string,
): LocationQueryRaw {
    const next = evaluationQueryUpdate(current, {
        experimentId,
        tab: 'overview',
        metric: null,
        method: null,
        k: null,
        category: null,
        queryId: null,
        page: null,
        qrelsPage: null,
    })
    return next
}
