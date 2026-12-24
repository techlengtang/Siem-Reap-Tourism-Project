import { ServiceError } from '@/services/apiError'
import type {
    EvaluationExperimentDetails,
    EvaluationMetricRow,
    EvaluationPage,
    EvaluationProvider,
    EvaluationQueryResult,
    RelevanceJudgment,
} from '@/types/evaluation.types'
import { safeEvaluationFilename, toEvaluationCsv } from '@/utils/evaluationExport'

const PAGE_LIMIT = 20
const QUERY_PAGE_LIMIT = 2
const QRELS_PAGE_LIMIT = 3

const experiments: EvaluationExperimentDetails[] = [
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        corpusVersion: 'SYNTH-CORPUS-V001',
        indexVersion: 'SYNTH-INDEX-V001',
        querySetVersion: 'SYNTH-QUERIES-V001',
        qrelsVersion: 'SYNTH-QRELS-V001',
        preprocessingVersion: 'SYNTH-PREPROCESS-V001',
        status: 'completed',
        createdAt: '2026-01-10T09:00:00Z',
        completedAt: '2026-01-10T09:05:00Z',
        queryCount: 3,
        cutoffs: [5, 10, 20],
        gitCommit: 'SYNTH-COMMIT-001',
        environment: {
            cpu: null,
            ram: null,
            operatingSystem: 'Synthetic environment',
            runtime: 'Synthetic runtime',
            timingProtocol: 'Demonstration values only',
            cacheConditions: null,
            repetitionCount: null,
        },
        methodConfigurations: [
            {
                method: 'boolean',
                values: { parser_version: 'synthetic-v1', ordering: 'document_id' },
            },
            { method: 'tfidf', values: { weighting: 'synthetic-example', similarity: 'cosine' } },
            { method: 'bm25', values: { k1: 1.5, b: 0.75, idf_variant: 'synthetic-only' } },
        ],
        metricDefinitions: [
            {
                metric: 'precision',
                label: 'Precision@K',
                description: 'Synthetic demonstration definition.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'recall',
                label: 'Recall@K',
                description: 'Synthetic pool-limited demonstration definition.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'f1',
                label: 'F1@K',
                description: 'Synthetic harmonic-mean demonstration.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'map',
                label: 'MAP@K',
                description: 'Synthetic aggregate ranking demonstration.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'ndcg',
                label: 'NDCG@K',
                description: 'Synthetic graded-ranking demonstration.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'mrr',
                label: 'MRR',
                description: 'Synthetic reciprocal-rank demonstration.',
                unit: 'ratio',
                aggregation: 'macro',
            },
            {
                metric: 'latency_median',
                label: 'Median retrieval latency',
                description: 'Synthetic timing value, not measured.',
                unit: 'ms',
                aggregation: 'median',
            },
            {
                metric: 'latency_p95',
                label: 'P95 retrieval latency',
                description: 'Synthetic timing value, not measured.',
                unit: 'ms',
                aggregation: 'p95',
            },
            {
                metric: 'index_build_duration',
                label: 'Index build duration',
                description: 'Synthetic timing value, not measured.',
                unit: 'ms',
                aggregation: 'single',
            },
            {
                metric: 'index_size',
                label: 'Index size',
                description: 'Synthetic size value, not measured.',
                unit: 'bytes',
                aggregation: 'single',
            },
        ],
        limitations: [
            'Synthetic frontend fixture only. These values are not benchmark findings.',
            'The timing and configuration fields do not describe an actual retrieval run.',
            'Pool-based recall is not exhaustive corpus recall.',
        ],
    },
    {
        experimentId: 'SYNTH-EXP-PENDING-001',
        corpusVersion: 'SYNTH-CORPUS-V002',
        indexVersion: null,
        querySetVersion: 'SYNTH-QUERIES-V002',
        qrelsVersion: 'SYNTH-QRELS-V002',
        preprocessingVersion: null,
        status: 'pending',
        createdAt: '2026-01-11T09:00:00Z',
        completedAt: null,
        queryCount: 2,
        cutoffs: [5, 10],
        gitCommit: null,
        environment: {
            cpu: null,
            ram: null,
            operatingSystem: null,
            runtime: null,
            timingProtocol: null,
            cacheConditions: null,
            repetitionCount: null,
        },
        methodConfigurations: [],
        metricDefinitions: [],
        limitations: [],
    },
    {
        experimentId: 'SYNTH-EXP-FAILED-001',
        corpusVersion: 'SYNTH-CORPUS-V003',
        indexVersion: 'SYNTH-INDEX-V003',
        querySetVersion: 'SYNTH-QUERIES-V003',
        qrelsVersion: 'SYNTH-QRELS-V003',
        preprocessingVersion: 'SYNTH-PREPROCESS-V003',
        status: 'failed',
        createdAt: '2026-01-12T09:00:00Z',
        completedAt: null,
        queryCount: 2,
        cutoffs: [5],
        gitCommit: 'SYNTH-COMMIT-003',
        environment: {
            cpu: null,
            ram: null,
            operatingSystem: null,
            runtime: null,
            timingProtocol: null,
            cacheConditions: null,
            repetitionCount: null,
        },
        methodConfigurations: [],
        metricDefinitions: [],
        limitations: ['Synthetic failed state. No metric records exist for this experiment.'],
    },
]

const metricRows: EvaluationMetricRow[] = []

function metric(
    method: EvaluationMetricRow['method'],
    metricId: string,
    cutoff: number | null,
    value: number | null,
    unit: EvaluationMetricRow['unit'],
    aggregation: string,
    options: Partial<Pick<EvaluationMetricRow, 'unavailableReason' | 'category'>> = {},
): EvaluationMetricRow {
    return {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        method,
        metric: metricId,
        cutoff,
        value,
        unit,
        aggregation,
        evaluatedQueryCount: 3,
        excludedQueryCount: 0,
        judgmentCoverage: 0.75,
        unavailableReason: options.unavailableReason ?? null,
        category: options.category ?? null,
    }
}

for (const [method, p, r, map, ndcg, mrr] of [
    ['boolean', 0.5, 0.25, null, null, null],
    ['tfidf', 0.4, 0.5, 0.44, 0.62, 0.75],
    ['bm25', 0.6, 0.5, 0.58, 0.71, 1],
] as const) {
    if (method === 'boolean') {
        metricRows.push(
            metric(method, 'precision', null, 0.5, 'ratio', 'full_set'),
            metric(method, 'recall', null, 0.25, 'ratio', 'full_set'),
            metric(method, 'f1', null, 1 / 3, 'ratio', 'full_set'),
            metric(method, 'map', 10, null, 'ratio', 'macro', {
                unavailableReason:
                    'Boolean result ordering was not evaluated as a relevance ranking.',
            }),
        )
        continue
    }
    for (const cutoff of [5, 10, 20]) {
        const ratio = cutoff === 5 ? 1 : cutoff === 10 ? 0.92 : 0.84
        metricRows.push(
            metric(method, 'precision', cutoff, p * ratio, 'ratio', 'macro'),
            metric(method, 'recall', cutoff, r * Math.min(1, cutoff / 10), 'ratio', 'macro'),
            metric(method, 'f1', cutoff, 0.44 * ratio, 'ratio', 'macro'),
        )
    }
    metricRows.push(
        metric(method, 'map', 10, map, 'ratio', 'macro'),
        metric(method, 'ndcg', 10, ndcg, 'ratio', 'macro'),
        metric(method, 'mrr', 10, mrr, 'ratio', 'macro'),
        metric(method, 'latency_median', null, method === 'tfidf' ? 8.4 : 5.6, 'ms', 'median'),
        metric(method, 'latency_p95', null, method === 'tfidf' ? 13.2 : 9.1, 'ms', 'p95'),
        metric(method, 'index_build_duration', null, method === 'tfidf' ? 121 : 94, 'ms', 'single'),
        metric(method, 'index_size', null, method === 'tfidf' ? 4096 : 3072, 'bytes', 'single'),
        ...(method === 'tfidf'
            ? [metric(method, 'precision', 5, 0, 'ratio', 'macro', { category: 'multi-condition' })]
            : []),
    )
}

const queries: EvaluationQueryResult[] = [
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-001',
        query: 'synthetic temple discovery query',
        category: 'discovery',
        method: 'boolean',
        cutoff: null,
        metrics: [
            {
                metric: 'precision',
                cutoff: null,
                value: 0.5,
                unit: 'ratio',
                unavailableReason: null,
            },
            { metric: 'recall', cutoff: null, value: 0.5, unit: 'ratio', unavailableReason: null },
            {
                metric: 'ap',
                cutoff: null,
                value: null,
                unit: 'ratio',
                unavailableReason: 'Boolean ordering was not evaluated as a ranked result.',
            },
        ],
        judgedCount: 2,
        unjudgedCount: 1,
        knownRelevantCount: 1,
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-002',
        query: 'synthetic heritage context query',
        category: 'heritage',
        method: 'tfidf',
        cutoff: 5,
        metrics: [
            { metric: 'precision', cutoff: 5, value: 0.4, unit: 'ratio', unavailableReason: null },
            { metric: 'recall', cutoff: 5, value: 0.5, unit: 'ratio', unavailableReason: null },
            { metric: 'ap', cutoff: 5, value: 0.44, unit: 'ratio', unavailableReason: null },
        ],
        judgedCount: 3,
        unjudgedCount: 1,
        knownRelevantCount: 2,
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-003',
        query: 'synthetic multi-condition nature query',
        category: 'multi-condition',
        method: 'bm25',
        cutoff: 10,
        metrics: [
            { metric: 'precision', cutoff: 10, value: 0, unit: 'ratio', unavailableReason: null },
            { metric: 'recall', cutoff: 10, value: 0, unit: 'ratio', unavailableReason: null },
            { metric: 'ap', cutoff: 10, value: 0, unit: 'ratio', unavailableReason: null },
        ],
        judgedCount: 1,
        unjudgedCount: 2,
        knownRelevantCount: 0,
    },
]

const qrels: RelevanceJudgment[] = [
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-001',
        documentId: 'SYNTH-DOC-001',
        documentVersionId: 'SYNTH-DOCVER-001',
        grade: 0,
        displayPermission: 'unknown',
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-001',
        documentId: 'SYNTH-DOC-002',
        documentVersionId: 'SYNTH-DOCVER-002',
        grade: 1,
        displayPermission: 'unknown',
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-001',
        documentId: 'SYNTH-DOC-003',
        documentVersionId: 'SYNTH-DOCVER-003',
        grade: 2,
        displayPermission: 'unknown',
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-002',
        documentId: 'SYNTH-DOC-004',
        documentVersionId: 'SYNTH-DOCVER-004',
        grade: null,
        displayPermission: 'unknown',
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        queryId: 'SYNTH-Q-003',
        documentId: 'SYNTH-DOC-005',
        documentVersionId: 'SYNTH-DOCVER-005',
        grade: 1,
        displayPermission: 'unknown',
    },
]

function assertActive(signal?: AbortSignal): void {
    if (signal?.aborted)
        throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
}

function page<T>(items: T[], requestedPage: number, limit: number): EvaluationPage<T> {
    const totalPages = Math.ceil(items.length / limit)
    const pageNumber = Math.min(requestedPage, Math.max(1, totalPages))
    return {
        items: items.slice((pageNumber - 1) * limit, pageNumber * limit),
        pagination: {
            page: pageNumber,
            limit,
            totalItems: items.length,
            totalPages,
            hasNext: pageNumber < totalPages,
            hasPrevious: pageNumber > 1,
        },
    }
}

function findExperiment(experimentId: string): EvaluationExperimentDetails {
    const found = experiments.find((experiment) => experiment.experimentId === experimentId)
    if (!found)
        throw new ServiceError({ kind: 'http', httpStatus: 404, message: 'Experiment not found.' })
    return found
}

function assertFinished(experimentId: string): void {
    if (findExperiment(experimentId).status !== 'completed') {
        throw new ServiceError({
            kind: 'config',
            message: 'This experiment has no completed result records to display.',
        })
    }
}

function exportRows(kind: string, experimentId: string): Array<Record<string, unknown>> {
    assertFinished(experimentId)
    const details = findExperiment(experimentId)
    if (kind === 'metrics') return metricRows.map((row) => ({ ...row }))
    if (kind === 'queries') return queries.map((row) => ({ ...row }))
    if (kind === 'qrels') return qrels.map((row) => ({ ...row }))
    if (kind === 'config') return [{ ...details, synthetic: true }]
    return [
        ...metricRows.map((row) => ({ record_type: 'metric', ...row })),
        ...queries.map((row) => ({ record_type: 'query', ...row })),
    ]
}

export function createEvaluationMockProvider(): EvaluationProvider {
    return {
        async listExperiments(requestedPage, limit, signal) {
            assertActive(signal)
            if (!Number.isSafeInteger(requestedPage) || requestedPage < 1 || limit !== PAGE_LIMIT)
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Invalid experiment page.',
                })
            return page(experiments, requestedPage, limit)
        },
        async getExperiment(experimentId, signal) {
            assertActive(signal)
            return structuredClone(findExperiment(experimentId))
        },
        async getMetrics(experimentId, _filters, signal) {
            assertActive(signal)
            assertFinished(experimentId)
            return metricRows
                .filter((row) => row.experimentId === experimentId)
                .map((row) => ({ ...row }))
        },
        async getQueries(experimentId, filters, signal) {
            assertActive(signal)
            assertFinished(experimentId)
            const filtered = queries.filter(
                (row) =>
                    row.experimentId === experimentId &&
                    (!filters.queryId || row.queryId === filters.queryId) &&
                    (!filters.method || row.method === filters.method) &&
                    (!filters.category || row.category === filters.category),
            )
            return page(filtered, filters.page, QUERY_PAGE_LIMIT)
        },
        async getQrels(experimentId, filters, signal) {
            assertActive(signal)
            assertFinished(experimentId)
            const filtered = qrels.filter(
                (row) =>
                    row.experimentId === experimentId &&
                    (!filters.queryId || row.queryId === filters.queryId),
            )
            return page(filtered, filters.page, QRELS_PAGE_LIMIT)
        },
        async export(request, signal) {
            assertActive(signal)
            if (request.kind === 'config' && request.format !== 'json')
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'Configuration exports use JSON.',
                })
            const rows = exportRows(request.kind, request.experimentId)
            const body =
                request.format === 'json'
                    ? JSON.stringify(
                          { synthetic: true, experiment_id: request.experimentId, records: rows },
                          null,
                          2,
                      )
                    : toEvaluationCsv(rows)
            return {
                filename: safeEvaluationFilename(request),
                contentType:
                    request.format === 'json'
                        ? 'application/json;charset=utf-8'
                        : 'text/csv;charset=utf-8',
                body,
            }
        },
    }
}
