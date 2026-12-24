import { ServiceError } from '@/services/apiError'
import type {
    EvaluationEnvironment,
    EvaluationExperimentDetails,
    EvaluationExperimentSummary,
    EvaluationMetricDefinition,
    EvaluationMetricRow,
    EvaluationMethod,
    EvaluationMethodConfiguration,
    EvaluationPage,
    EvaluationQueryMetric,
    EvaluationQueryResult,
    EvaluationStatus,
    RelevanceJudgment,
} from '@/types/evaluation.types'

type RecordValue = Record<string, unknown>

const METHODS: readonly EvaluationMethod[] = ['boolean', 'tfidf', 'bm25']
const STATUSES: readonly EvaluationStatus[] = ['pending', 'running', 'completed', 'failed']
const UNITS = ['ratio', 'ms', 'bytes'] as const
const SAFE_ENVIRONMENT_KEYS = [
    'cpu',
    'ram',
    'os',
    'python_version',
    'runtime',
    'timing_protocol',
    'timing_boundary',
    'cache_conditions',
    'repetition_count',
] as const

function invalid(): never {
    throw new ServiceError({
        kind: 'invalid-response',
        message: 'The evaluation service returned an invalid response.',
    })
}

function isRecord(value: unknown): value is RecordValue {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMethod(value: unknown): value is EvaluationMethod {
    return typeof value === 'string' && METHODS.includes(value as EvaluationMethod)
}

function nullableString(value: unknown): value is string | null {
    return value === null || typeof value === 'string'
}

function nonnegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function nullableCount(value: unknown): value is number | null {
    return value === null || nonnegativeInteger(value)
}

function nullableRatio(value: unknown): value is number | null {
    return (
        value === null ||
        (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1)
    )
}

function validOpaqueString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0
}

function mapSummary(value: unknown): EvaluationExperimentSummary {
    if (
        !isRecord(value) ||
        !validOpaqueString(value.experiment_id) ||
        !STATUSES.includes(value.status as EvaluationStatus) ||
        !nullableString(value.corpus_version) ||
        !nullableString(value.index_version) ||
        !nullableString(value.query_set_version) ||
        !nullableString(value.qrels_version) ||
        !nullableString(value.preprocessing_version) ||
        !nullableString(value.created_at) ||
        !nullableString(value.completed_at) ||
        !nullableCount(value.query_count) ||
        !Array.isArray(value.cutoffs) ||
        !value.cutoffs.every((cutoff) => Number.isSafeInteger(cutoff) && cutoff > 0) ||
        new Set(value.cutoffs).size !== value.cutoffs.length
    )
        return invalid()
    return {
        experimentId: value.experiment_id,
        corpusVersion: value.corpus_version,
        indexVersion: value.index_version,
        querySetVersion: value.query_set_version,
        qrelsVersion: value.qrels_version,
        preprocessingVersion: value.preprocessing_version,
        status: value.status as EvaluationStatus,
        createdAt: value.created_at,
        completedAt: value.completed_at,
        queryCount: value.query_count,
        cutoffs: value.cutoffs as number[],
    }
}

function mapEnvironment(value: unknown): EvaluationEnvironment {
    if (!isRecord(value)) return invalid()
    const read = (key: (typeof SAFE_ENVIRONMENT_KEYS)[number]): string | null => {
        if (!SAFE_ENVIRONMENT_KEYS.includes(key)) return invalid()
        const field = value[key]
        if (field === undefined || field === null) return null
        if (typeof field === 'string' || typeof field === 'number') return String(field)
        return invalid()
    }
    return {
        cpu: read('cpu'),
        ram: read('ram'),
        operatingSystem: read('os'),
        runtime: read('python_version') ?? read('runtime'),
        timingProtocol: read('timing_protocol') ?? read('timing_boundary'),
        cacheConditions: read('cache_conditions'),
        repetitionCount: read('repetition_count'),
    }
}

function mapMethodConfigurations(value: unknown): EvaluationMethodConfiguration[] {
    if (!Array.isArray(value)) return invalid()
    const results = value.map((entry) => {
        if (!isRecord(entry) || !isMethod(entry.method) || !isRecord(entry.configuration))
            return invalid()
        const configuration: Record<string, string | number | boolean | null> = {}
        for (const [key, item] of Object.entries(entry.configuration)) {
            if (
                !/^[a-z][a-z0-9_]{0,63}$/.test(key) ||
                !(item === null || ['string', 'number', 'boolean'].includes(typeof item)) ||
                (typeof item === 'number' && !Number.isFinite(item))
            )
                return invalid()
            configuration[key] = item as string | number | boolean | null
        }
        return { method: entry.method, values: configuration }
    })
    if (new Set(results.map((entry) => entry.method)).size !== results.length) return invalid()
    return results
}

function mapMetricDefinitions(value: unknown): EvaluationMetricDefinition[] {
    if (!Array.isArray(value)) return invalid()
    const definitions = value.map((entry) => {
        if (
            !isRecord(entry) ||
            !validOpaqueString(entry.metric) ||
            !validOpaqueString(entry.label) ||
            !nullableString(entry.description) ||
            !(
                typeof entry.unit === 'string' &&
                UNITS.includes(entry.unit as (typeof UNITS)[number])
            ) ||
            !nullableString(entry.aggregation)
        )
            return invalid()
        return {
            metric: entry.metric,
            label: entry.label,
            description: entry.description,
            unit: entry.unit,
            aggregation: entry.aggregation,
        }
    })
    if (new Set(definitions.map((entry) => entry.metric)).size !== definitions.length)
        return invalid()
    return definitions
}

export function mapEvaluationExperiment(value: unknown): EvaluationExperimentDetails {
    const summary = mapSummary(value)
    if (
        !isRecord(value) ||
        !nullableString(value.git_commit) ||
        !isRecord(value.environment) ||
        !Array.isArray(value.method_configurations) ||
        !Array.isArray(value.metric_definitions) ||
        !Array.isArray(value.limitations) ||
        !value.limitations.every((item) => typeof item === 'string')
    )
        return invalid()
    return {
        ...summary,
        gitCommit: value.git_commit,
        environment: mapEnvironment(value.environment),
        methodConfigurations: mapMethodConfigurations(value.method_configurations),
        metricDefinitions: mapMetricDefinitions(value.metric_definitions),
        limitations: value.limitations as string[],
    }
}

export function mapEvaluationExperiments(
    value: unknown,
): EvaluationPage<EvaluationExperimentSummary> {
    return mapPage(value, mapSummary)
}

function validCutoff(value: unknown): value is number | null {
    return value === null || (Number.isSafeInteger(value) && (value as number) > 0)
}

function mapMetric(value: unknown, experimentId: string): EvaluationMetricRow {
    if (
        !isRecord(value) ||
        (value.experiment_id !== undefined && value.experiment_id !== experimentId) ||
        !isMethod(value.method) ||
        !validOpaqueString(value.metric) ||
        !validCutoff(value.cutoff) ||
        !(
            value.value === null ||
            (typeof value.value === 'number' && Number.isFinite(value.value))
        ) ||
        typeof value.unit !== 'string' ||
        !UNITS.includes(value.unit as (typeof UNITS)[number]) ||
        !validOpaqueString(value.aggregation) ||
        !nullableCount(value.evaluated_query_count) ||
        !nullableCount(value.excluded_query_count) ||
        !nullableRatio(value.judgment_coverage) ||
        !nullableString(value.unavailable_reason) ||
        !nullableString(value.category) ||
        (value.unit === 'ratio' && value.value !== null && (value.value < 0 || value.value > 1)) ||
        (value.value === null && !validOpaqueString(value.unavailable_reason))
    )
        return invalid()
    return {
        experimentId,
        method: value.method,
        metric: value.metric,
        cutoff: value.cutoff,
        value: value.value,
        unit: value.unit,
        aggregation: value.aggregation,
        evaluatedQueryCount: value.evaluated_query_count,
        excludedQueryCount: value.excluded_query_count,
        judgmentCoverage: value.judgment_coverage,
        unavailableReason: value.unavailable_reason,
        category: value.category,
    }
}

export function mapEvaluationMetrics(value: unknown, experimentId: string): EvaluationMetricRow[] {
    if (!Array.isArray(value)) return invalid()
    const rows = value.map((row) => mapMetric(row, experimentId))
    const keys = rows.map((row) =>
        [
            row.method,
            row.metric,
            row.cutoff ?? 'full_set',
            row.category ?? '',
            row.aggregation,
        ].join('|'),
    )
    if (new Set(keys).size !== keys.length) return invalid()
    return rows
}

function mapQueryMetric(value: unknown): EvaluationQueryMetric {
    if (
        !isRecord(value) ||
        !validOpaqueString(value.metric) ||
        !validCutoff(value.cutoff) ||
        !(
            value.value === null ||
            (typeof value.value === 'number' && Number.isFinite(value.value))
        ) ||
        typeof value.unit !== 'string' ||
        !UNITS.includes(value.unit as (typeof UNITS)[number]) ||
        !nullableString(value.unavailable_reason) ||
        (value.unit === 'ratio' && value.value !== null && (value.value < 0 || value.value > 1)) ||
        (value.value === null && !validOpaqueString(value.unavailable_reason))
    )
        return invalid()
    return {
        metric: value.metric,
        cutoff: value.cutoff,
        value: value.value,
        unit: value.unit,
        unavailableReason: value.unavailable_reason,
    }
}

function mapQuery(value: unknown, experimentId: string): EvaluationQueryResult {
    if (
        !isRecord(value) ||
        !isMethod(value.method) ||
        !validOpaqueString(value.query_id) ||
        typeof value.query !== 'string' ||
        !nullableString(value.category) ||
        !validCutoff(value.cutoff) ||
        !Array.isArray(value.metrics) ||
        !nullableCount(value.judged_count) ||
        !nullableCount(value.unjudged_count) ||
        !nullableCount(value.known_relevant_count)
    )
        return invalid()
    const metrics = value.metrics.map(mapQueryMetric)
    const keys = metrics.map((metric) => `${metric.metric}|${metric.cutoff ?? 'full_set'}`)
    if (new Set(keys).size !== keys.length) return invalid()
    return {
        experimentId,
        queryId: value.query_id,
        query: value.query,
        category: value.category,
        method: value.method,
        cutoff: value.cutoff,
        metrics,
        judgedCount: value.judged_count,
        unjudgedCount: value.unjudged_count,
        knownRelevantCount: value.known_relevant_count,
    }
}

export function mapEvaluationQueries(
    value: unknown,
    experimentId: string,
): EvaluationPage<EvaluationQueryResult> {
    return mapPage(value, (item) => mapQuery(item, experimentId))
}

function mapQrel(value: unknown, experimentId: string): RelevanceJudgment {
    if (
        !isRecord(value) ||
        !validOpaqueString(value.query_id) ||
        !validOpaqueString(value.document_id) ||
        !validOpaqueString(value.document_version_id) ||
        !(value.grade === null || value.grade === 0 || value.grade === 1 || value.grade === 2) ||
        !['full_text', 'excerpts', 'link_only', 'restricted', 'unknown'].includes(
            String(value.display_permission ?? 'unknown'),
        )
    )
        return invalid()
    return {
        experimentId,
        queryId: value.query_id,
        documentId: value.document_id,
        documentVersionId: value.document_version_id,
        grade: value.grade,
        displayPermission: (value.display_permission ??
            'unknown') as RelevanceJudgment['displayPermission'],
    }
}

export function mapEvaluationQrels(
    value: unknown,
    experimentId: string,
): EvaluationPage<RelevanceJudgment> {
    return mapPage(value, (item) => mapQrel(item, experimentId))
}

function mapPage<T>(value: unknown, mapItem: (item: unknown) => T): EvaluationPage<T> {
    if (!isRecord(value) || !Array.isArray(value.items) || !isRecord(value.pagination))
        return invalid()
    const page = value.pagination
    if (
        !Number.isSafeInteger(page.page) ||
        (page.page as number) < 1 ||
        !Number.isSafeInteger(page.limit) ||
        (page.limit as number) < 1 ||
        !Number.isSafeInteger(page.total_items) ||
        (page.total_items as number) < 0 ||
        !Number.isSafeInteger(page.total_pages) ||
        (page.total_pages as number) < 0 ||
        page.total_pages !== Math.ceil((page.total_items as number) / (page.limit as number)) ||
        typeof page.has_next !== 'boolean' ||
        typeof page.has_previous !== 'boolean' ||
        page.has_next !== (page.page as number) < (page.total_pages as number) ||
        page.has_previous !== (page.page as number) > 1 ||
        value.items.length > (page.limit as number)
    )
        return invalid()
    return {
        items: value.items.map(mapItem),
        pagination: {
            page: page.page as number,
            limit: page.limit as number,
            totalItems: page.total_items as number,
            totalPages: page.total_pages as number,
            hasNext: page.has_next,
            hasPrevious: page.has_previous,
        },
    }
}

export function evaluationMethod(value: unknown): value is EvaluationMethod {
    return isMethod(value)
}
