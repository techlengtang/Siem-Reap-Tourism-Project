export type EvaluationMethod = 'boolean' | 'tfidf' | 'bm25'
export type EvaluationStatus = 'pending' | 'running' | 'completed' | 'failed'
export type EvaluationExportKind = 'metrics' | 'queries' | 'qrels' | 'config' | 'results'
export type EvaluationExportFormat = 'csv' | 'json'
export type EvaluationMetricUnit = 'ratio' | 'ms' | 'bytes' | string

export interface EvaluationPagination {
    page: number
    limit: number
    totalItems: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
}

export interface EvaluationPage<T> {
    items: T[]
    pagination: EvaluationPagination
}

export interface EvaluationMetricDefinition {
    metric: string
    label: string
    description: string | null
    unit: EvaluationMetricUnit
    aggregation: string | null
}

export interface EvaluationMethodConfiguration {
    method: EvaluationMethod
    values: Record<string, string | number | boolean | null>
}

export interface EvaluationEnvironment {
    cpu: string | null
    ram: string | null
    operatingSystem: string | null
    runtime: string | null
    timingProtocol: string | null
    cacheConditions: string | null
    repetitionCount: string | null
}

export interface EvaluationExperimentSummary {
    experimentId: string
    corpusVersion: string | null
    indexVersion: string | null
    querySetVersion: string | null
    qrelsVersion: string | null
    preprocessingVersion: string | null
    status: EvaluationStatus
    createdAt: string | null
    completedAt: string | null
    queryCount: number | null
    cutoffs: number[]
}

export interface EvaluationExperimentDetails extends EvaluationExperimentSummary {
    gitCommit: string | null
    environment: EvaluationEnvironment
    methodConfigurations: EvaluationMethodConfiguration[]
    metricDefinitions: EvaluationMetricDefinition[]
    limitations: string[]
}

export interface EvaluationMetricRow {
    experimentId: string
    method: EvaluationMethod
    metric: string
    cutoff: number | null
    value: number | null
    unit: EvaluationMetricUnit
    aggregation: string
    evaluatedQueryCount: number | null
    excludedQueryCount: number | null
    judgmentCoverage: number | null
    unavailableReason: string | null
    category: string | null
}

export interface EvaluationQueryMetric {
    metric: string
    cutoff: number | null
    value: number | null
    unit: EvaluationMetricUnit
    unavailableReason: string | null
}

export interface EvaluationQueryResult {
    experimentId: string
    queryId: string
    query: string
    category: string | null
    method: EvaluationMethod
    cutoff: number | null
    metrics: EvaluationQueryMetric[]
    judgedCount: number | null
    unjudgedCount: number | null
    knownRelevantCount: number | null
}

export interface RelevanceJudgment {
    experimentId: string
    queryId: string
    documentId: string
    documentVersionId: string
    grade: 0 | 1 | 2 | null
    displayPermission: 'full_text' | 'excerpts' | 'link_only' | 'restricted' | 'unknown'
}

export interface EvaluationMetricFilters {
    method?: EvaluationMethod
    cutoff?: number
    category?: string
}

export interface EvaluationQueryFilters {
    queryId?: string
    method?: EvaluationMethod
    category?: string
    page: number
    limit: number
}

export interface EvaluationQrelsFilters {
    queryId?: string
    page: number
    limit: number
}

export interface EvaluationExportRequest {
    experimentId: string
    kind: EvaluationExportKind
    format: EvaluationExportFormat
}

export interface EvaluationExportArtifact {
    filename: string
    contentType: string
    body: string
}

export interface EvaluationProvider {
    listExperiments(
        page: number,
        limit: number,
        signal?: AbortSignal,
    ): Promise<EvaluationPage<EvaluationExperimentSummary>>
    getExperiment(experimentId: string, signal?: AbortSignal): Promise<EvaluationExperimentDetails>
    getMetrics(
        experimentId: string,
        filters?: EvaluationMetricFilters,
        signal?: AbortSignal,
    ): Promise<EvaluationMetricRow[]>
    getQueries(
        experimentId: string,
        filters: EvaluationQueryFilters,
        signal?: AbortSignal,
    ): Promise<EvaluationPage<EvaluationQueryResult>>
    getQrels(
        experimentId: string,
        filters: EvaluationQrelsFilters,
        signal?: AbortSignal,
    ): Promise<EvaluationPage<RelevanceJudgment>>
    export(
        request: EvaluationExportRequest,
        signal?: AbortSignal,
    ): Promise<EvaluationExportArtifact>
}
