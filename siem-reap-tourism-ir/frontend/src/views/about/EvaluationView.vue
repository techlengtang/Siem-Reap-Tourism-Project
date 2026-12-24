<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import BaseTabs from '@/components/common/BaseTabs.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import FormField from '@/components/common/FormField.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import EvaluationMetricChart from '@/components/evaluation/EvaluationMetricChart.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { evaluationService } from '@/services/evaluationService'
import type {
    EvaluationExperimentDetails,
    EvaluationExportKind,
    EvaluationExportFormat,
    EvaluationMetricRow,
    EvaluationPage,
    EvaluationExperimentSummary,
    EvaluationQueryResult,
    EvaluationMethod,
    RelevanceJudgment,
} from '@/types/evaluation.types'
import type { SelectOption } from '@/types/form.types'
import {
    evaluationQueryUpdate,
    parseEvaluationRoute,
    selectEvaluationExperiment,
    type EvaluationRouteState,
} from '@/utils/evaluationRouteQuery'
import { downloadEvaluationArtifact } from '@/utils/evaluationExport'

const route = useRoute()
const router = useRouter()
const isDevelopmentMock = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'

const routeState = ref<EvaluationRouteState>({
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
})
const routeError = ref<ServiceError | null>(null)

const experiments = ref<EvaluationExperimentSummary[]>([])
const experimentPagination = ref<EvaluationPage<EvaluationExperimentDetails>['pagination'] | null>(
    null,
)
const experimentsError = ref<ServiceError | null>(null)
const isLoadingExperiments = ref(false)
const details = ref<EvaluationExperimentDetails | null>(null)
const detailsError = ref<ServiceError | null>(null)
const isLoadingDetails = ref(false)
const metricRows = ref<EvaluationMetricRow[] | null>(null)
const metricsError = ref<ServiceError | null>(null)
const isLoadingMetrics = ref(false)
const queryPage = ref<EvaluationPage<EvaluationQueryResult> | null>(null)
const queriesError = ref<ServiceError | null>(null)
const isLoadingQueries = ref(false)
const qrelsPage = ref<EvaluationPage<RelevanceJudgment> | null>(null)
const qrelsError = ref<ServiceError | null>(null)
const isLoadingQrels = ref(false)
const isExporting = ref(false)
const exportError = ref<ServiceError | null>(null)
const exportKind = ref<EvaluationExportKind>('metrics')
const exportFormat = ref<EvaluationExportFormat>('csv')
const metricDraft = ref('precision')
const cutoffDraft = ref<string>('')
const queryIdDraft = ref('')
const methodDraft = ref<EvaluationMethod | ''>('')
const categoryDraft = ref('')

const tabItems = computed(() => [
    { id: 'overview', label: 'Overview' },
    { id: 'queries', label: 'Queries', disabled: !isCompleted.value },
    { id: 'judgments', label: 'Judgments', disabled: !isCompleted.value },
    { id: 'configuration', label: 'Configuration' },
])
const isCompleted = computed(() => details.value?.status === 'completed')
const activeExperimentId = computed(() => routeState.value.experimentId)
const isCurrentExperimentSelected = computed(
    () => !!details.value && details.value.experimentId === activeExperimentId.value,
)
const metricDefinitions = computed(() => details.value?.metricDefinitions ?? [])
const metricOptions = computed(() => {
    const options = metricDefinitions.value.map((definition) => ({
        value: definition.metric,
        label: definition.label,
    }))
    return options.length > 0
        ? options
        : [
              { value: 'precision', label: 'Precision' },
              { value: 'recall', label: 'Recall' },
              { value: 'f1', label: 'F1' },
              { value: 'map', label: 'MAP' },
              { value: 'ndcg', label: 'NDCG' },
              { value: 'mrr', label: 'MRR' },
          ]
})
const selectedMetric = computed(
    () => routeState.value.metric ?? metricOptions.value[0]?.value ?? 'precision',
)
const hasFullSetRows = computed(() =>
    (metricRows.value ?? []).some(
        (row) => row.cutoff === null && row.metric === selectedMetric.value,
    ),
)
const cutoffOptions = computed(() => {
    const options = (details.value?.cutoffs ?? []).map((cutoff) => ({
        value: String(cutoff),
        label: `Top ${cutoff}`,
    }))
    if (hasFullSetRows.value) options.unshift({ value: 'full', label: 'Full set' })
    return options
})
const selectedCutoff = computed<number | null>(() => {
    if (routeState.value.cutoff === 'full') return null
    if (typeof routeState.value.cutoff === 'number') return routeState.value.cutoff
    if (hasFullSetRows.value && !cutoffOptions.value.some((option) => option.value === '10'))
        return null
    if ((details.value?.cutoffs ?? []).includes(10)) return 10
    return details.value?.cutoffs[0] ?? null
})
const selectedMetricDefinition = computed(() =>
    metricDefinitions.value.find((definition) => definition.metric === selectedMetric.value),
)
const selectedMetricUnit = computed(() => selectedMetricDefinition.value?.unit ?? 'ratio')
const selectedMetricRows = computed(() =>
    (metricRows.value ?? []).filter(
        (row) =>
            row.metric === selectedMetric.value &&
            row.cutoff === selectedCutoff.value &&
            (!routeState.value.category || row.category === routeState.value.category),
    ),
)
const performanceRows = computed(() =>
    (metricRows.value ?? []).filter((row) => row.unit !== 'ratio'),
)
const availableCategories = computed(() => [
    ...new Set(
        (queryPage.value?.items ?? []).flatMap((row) => (row.category ? [row.category] : [])),
    ),
])
const selectedExperimentOption = computed(() => {
    const id = activeExperimentId.value
    if (!id || experiments.value.some((experiment) => experiment.experimentId === id)) return null
    if (details.value?.experimentId === id) {
        return { experimentId: details.value.experimentId, status: details.value.status }
    }
    return { experimentId: id, status: null }
})
const experimentOptions = computed(() => [
    ...(selectedExperimentOption.value ? [selectedExperimentOption.value] : []),
    ...experiments.value.map(({ experimentId, status }) => ({ experimentId, status })),
])
const exportKindOptions: SelectOption<EvaluationExportKind>[] = [
    { value: 'metrics', label: 'Aggregate metrics' },
    { value: 'queries', label: 'Per-query results' },
    { value: 'qrels', label: 'Relevance judgments' },
    { value: 'config', label: 'Configuration' },
    { value: 'results', label: 'Experiment results' },
]
const exportFormatOptions = computed<SelectOption<EvaluationExportFormat>[]>(() =>
    exportKind.value === 'config'
        ? [{ value: 'json', label: 'JSON' }]
        : [
              { value: 'csv', label: 'CSV' },
              { value: 'json', label: 'JSON' },
          ],
)
const methodOptions: SelectOption<EvaluationMethod | ''>[] = [
    { value: '', label: 'All methods' },
    { value: 'boolean', label: 'Boolean' },
    { value: 'tfidf', label: 'TF-IDF' },
    { value: 'bm25', label: 'BM25' },
]
const categoryOptions = computed<SelectOption<string>[]>(() => [
    { value: '', label: 'All categories' },
    ...availableCategories.value.map((category) => ({ value: category, label: category })),
    ...(categoryDraft.value && !availableCategories.value.includes(categoryDraft.value)
        ? [{ value: categoryDraft.value, label: `Unavailable option (${categoryDraft.value})` }]
        : []),
])

let listController: AbortController | null = null
let detailsController: AbortController | null = null
let metricsController: AbortController | null = null
let queriesController: AbortController | null = null
let qrelsController: AbortController | null = null
let exportController: AbortController | null = null
let listGeneration = 0
let selectionGeneration = 0
let metricsGeneration = 0
let queriesGeneration = 0
let qrelsGeneration = 0
let listLoadedPage = 0
let loadedQueriesKey = ''
let loadedQrelsKey = ''
let disposed = false

function isCancelled(error: unknown): boolean {
    return error instanceof ServiceError && error.kind === 'cancelled'
}

function serviceError(error: unknown, fallback: string): ServiceError {
    return error instanceof ServiceError
        ? error
        : new ServiceError({ kind: 'unexpected', message: fallback })
}

function cancelList() {
    listGeneration += 1
    listController?.abort()
    listController = null
    isLoadingExperiments.value = false
}

function cancelSelectionResources() {
    selectionGeneration += 1
    metricsGeneration += 1
    queriesGeneration += 1
    qrelsGeneration += 1
    detailsController?.abort()
    metricsController?.abort()
    queriesController?.abort()
    qrelsController?.abort()
    exportController?.abort()
    detailsController = null
    metricsController = null
    queriesController = null
    qrelsController = null
    exportController = null
    isLoadingDetails.value = false
    isLoadingMetrics.value = false
    isLoadingQueries.value = false
    isLoadingQrels.value = false
    isExporting.value = false
    loadedQueriesKey = ''
    loadedQrelsKey = ''
}

async function loadExperiments(pageNumber = routeState.value.experimentsPage, force = false) {
    if (!force && listLoadedPage === pageNumber && experimentPagination.value) return
    cancelList()
    const generation = listGeneration
    const controller = new AbortController()
    listController = controller
    isLoadingExperiments.value = true
    experimentsError.value = null
    try {
        const result = await evaluationService.listExperiments(pageNumber, 20, controller.signal)
        if (disposed || generation !== listGeneration) return
        experiments.value = result.items
        experimentPagination.value = result.pagination
        listLoadedPage = result.pagination.page
    } catch (error) {
        if (!disposed && generation === listGeneration && !isCancelled(error)) {
            experimentsError.value = serviceError(error, "We couldn't load the experiments.")
        }
    } finally {
        if (!disposed && generation === listGeneration) isLoadingExperiments.value = false
    }
}

async function loadMetrics(experimentId: string, expectedSelection: number, force = false) {
    if (!force && metricRows.value && details.value?.experimentId === experimentId) return
    metricsController?.abort()
    metricsGeneration += 1
    const generation = metricsGeneration
    const controller = new AbortController()
    metricsController = controller
    isLoadingMetrics.value = true
    metricsError.value = null
    metricRows.value = null
    try {
        const result = await evaluationService.getMetrics(
            experimentId,
            undefined,
            controller.signal,
        )
        if (
            disposed ||
            generation !== metricsGeneration ||
            expectedSelection !== selectionGeneration ||
            activeExperimentId.value !== experimentId
        )
            return
        metricRows.value = result
    } catch (error) {
        if (
            !disposed &&
            generation === metricsGeneration &&
            expectedSelection === selectionGeneration &&
            !isCancelled(error)
        ) {
            metricsError.value = serviceError(error, "We couldn't load these evaluation metrics.")
        }
    } finally {
        if (!disposed && generation === metricsGeneration) isLoadingMetrics.value = false
    }
}

async function loadExperiment(experimentId: string) {
    cancelSelectionResources()
    const generation = selectionGeneration
    detailsController = new AbortController()
    const controller = detailsController
    details.value = null
    detailsError.value = null
    metricRows.value = null
    metricsError.value = null
    queryPage.value = null
    qrelsPage.value = null
    queriesError.value = null
    qrelsError.value = null
    isLoadingDetails.value = true
    try {
        const result = await evaluationService.getExperiment(experimentId, controller.signal)
        if (
            disposed ||
            generation !== selectionGeneration ||
            activeExperimentId.value !== experimentId ||
            result.experimentId !== experimentId
        )
            return
        details.value = result
        isLoadingDetails.value = false
        if (result.status === 'completed') {
            if (routeState.value.tab === 'overview') {
                await loadMetrics(experimentId, generation)
            }
            if (routeState.value.tab === 'queries') void loadQueries(experimentId, generation)
            if (routeState.value.tab === 'judgments') void loadQrels(experimentId, generation)
        }
    } catch (error) {
        if (
            !disposed &&
            generation === selectionGeneration &&
            activeExperimentId.value === experimentId &&
            !isCancelled(error)
        ) {
            detailsError.value = serviceError(error, "We couldn't load this experiment.")
        }
    } finally {
        if (!disposed && generation === selectionGeneration) isLoadingDetails.value = false
    }
}

function queryRequestKey(experimentId: string): string {
    return [
        experimentId,
        routeState.value.queryId ?? '',
        routeState.value.method ?? '',
        routeState.value.category ?? '',
        routeState.value.queryPage,
    ].join('|')
}

async function loadQueries(
    experimentId: string,
    expectedSelection = selectionGeneration,
    force = false,
) {
    const key = queryRequestKey(experimentId)
    if (!force && loadedQueriesKey === key) return
    queriesController?.abort()
    queriesGeneration += 1
    const generation = queriesGeneration
    const controller = new AbortController()
    queriesController = controller
    loadedQueriesKey = key
    isLoadingQueries.value = true
    queriesError.value = null
    queryPage.value = null
    try {
        const result = await evaluationService.getQueries(
            experimentId,
            {
                queryId: routeState.value.queryId ?? undefined,
                method: routeState.value.method ?? undefined,
                category: routeState.value.category ?? undefined,
                page: routeState.value.queryPage,
                limit: 20,
            },
            controller.signal,
        )
        if (
            disposed ||
            generation !== queriesGeneration ||
            expectedSelection !== selectionGeneration ||
            activeExperimentId.value !== experimentId
        )
            return
        queryPage.value = result
    } catch (error) {
        if (
            !disposed &&
            generation === queriesGeneration &&
            expectedSelection === selectionGeneration &&
            !isCancelled(error)
        ) {
            queriesError.value = serviceError(error, "We couldn't load per-query results.")
        }
    } finally {
        if (!disposed && generation === queriesGeneration) isLoadingQueries.value = false
    }
}

function qrelsRequestKey(experimentId: string): string {
    return [experimentId, routeState.value.queryId ?? '', routeState.value.qrelsPage].join('|')
}

async function loadQrels(
    experimentId: string,
    expectedSelection = selectionGeneration,
    force = false,
) {
    const key = qrelsRequestKey(experimentId)
    if (!force && loadedQrelsKey === key) return
    qrelsController?.abort()
    qrelsGeneration += 1
    const generation = qrelsGeneration
    const controller = new AbortController()
    qrelsController = controller
    loadedQrelsKey = key
    isLoadingQrels.value = true
    qrelsError.value = null
    qrelsPage.value = null
    try {
        const result = await evaluationService.getQrels(
            experimentId,
            {
                queryId: routeState.value.queryId ?? undefined,
                page: routeState.value.qrelsPage,
                limit: 20,
            },
            controller.signal,
        )
        if (
            disposed ||
            generation !== qrelsGeneration ||
            expectedSelection !== selectionGeneration ||
            activeExperimentId.value !== experimentId
        )
            return
        qrelsPage.value = result
    } catch (error) {
        if (
            !disposed &&
            generation === qrelsGeneration &&
            expectedSelection === selectionGeneration &&
            !isCancelled(error)
        ) {
            qrelsError.value = serviceError(error, "We couldn't load these relevance judgments.")
        }
    } finally {
        if (!disposed && generation === qrelsGeneration) isLoadingQrels.value = false
    }
}

function syncRoute() {
    const previous = routeState.value
    const parsed = parseEvaluationRoute(route.query)
    routeError.value = parsed.error
    routeState.value = parsed.state
    queryIdDraft.value = parsed.state.queryId ?? ''
    methodDraft.value = parsed.state.method ?? ''
    categoryDraft.value = parsed.state.category ?? ''
    metricDraft.value = parsed.state.metric ?? metricOptions.value[0]?.value ?? 'precision'
    cutoffDraft.value =
        parsed.state.cutoff === 'full'
            ? 'full'
            : typeof parsed.state.cutoff === 'number'
              ? String(parsed.state.cutoff)
              : ''

    if (parsed.error) {
        cancelSelectionResources()
        details.value = null
        detailsError.value = null
        metricRows.value = null
        queryPage.value = null
        qrelsPage.value = null
        return
    }

    if (previous.experimentId !== parsed.state.experimentId) {
        details.value = null
        if (parsed.state.experimentId) void loadExperiment(parsed.state.experimentId)
        else cancelSelectionResources()
    } else if (
        parsed.state.experimentId &&
        previous.tab !== parsed.state.tab &&
        isCompleted.value
    ) {
        if (parsed.state.tab === 'overview' && !metricRows.value && !metricsError.value)
            void loadMetrics(parsed.state.experimentId, selectionGeneration)
        else if (parsed.state.tab === 'queries') void loadQueries(parsed.state.experimentId)
        else if (parsed.state.tab === 'judgments') void loadQrels(parsed.state.experimentId)
    } else if (parsed.state.experimentId && isCompleted.value) {
        if (
            parsed.state.tab === 'queries' &&
            (previous.queryId !== parsed.state.queryId ||
                previous.method !== parsed.state.method ||
                previous.category !== parsed.state.category ||
                previous.queryPage !== parsed.state.queryPage)
        )
            void loadQueries(parsed.state.experimentId)
        if (
            parsed.state.tab === 'judgments' &&
            (previous.queryId !== parsed.state.queryId ||
                previous.qrelsPage !== parsed.state.qrelsPage)
        )
            void loadQrels(parsed.state.experimentId)
    }
    if (listLoadedPage > 0 && previous.experimentsPage !== parsed.state.experimentsPage)
        void loadExperiments(parsed.state.experimentsPage, true)
}

watch(() => route.fullPath, syncRoute, { immediate: true })

onMounted(() => {
    void loadExperiments(routeState.value.experimentsPage)
})

onBeforeUnmount(() => {
    disposed = true
    cancelList()
    cancelSelectionResources()
})

function navigateQuery(changes: Record<string, string | number | null>) {
    void router.push({
        name: 'evaluation',
        query: evaluationQueryUpdate(route.query, changes),
    })
}

function selectExperiment(experimentId: string | null) {
    if (!experimentId) {
        const query = evaluationQueryUpdate(route.query, {
            experimentId: null,
            tab: null,
            metric: null,
            method: null,
            k: null,
            category: null,
            queryId: null,
            page: null,
            qrelsPage: null,
        })
        void router.push({ name: 'evaluation', query })
        return
    }
    void router.push({
        name: 'evaluation',
        query: selectEvaluationExperiment(route.query, experimentId),
    })
}

function selectTab(tab: string) {
    if (tab === 'overview' || tab === 'queries' || tab === 'judgments' || tab === 'configuration') {
        navigateQuery({ tab: tab === 'overview' ? null : tab })
    }
}

function applyMetricSelection() {
    navigateQuery({
        metric: metricDraft.value || null,
        k: cutoffDraft.value || null,
        page: null,
    })
}

function applyQueryFilters() {
    navigateQuery({
        queryId: queryIdDraft.value.trim() || null,
        method: methodDraft.value || null,
        category: categoryDraft.value || null,
        page: null,
        qrelsPage: null,
    })
}

function changeQueryPage(page: number) {
    navigateQuery({ page: page === 1 ? null : page })
}

function changeQrelsPage(page: number) {
    navigateQuery({ qrelsPage: page === 1 ? null : page })
}

function changeExperimentPage(page: number) {
    navigateQuery({ experimentsPage: page === 1 ? null : page })
}

async function retryActiveResource() {
    if (routeError.value) return
    if (!activeExperimentId.value) {
        await loadExperiments(routeState.value.experimentsPage, true)
        return
    }
    if (detailsError.value) {
        await loadExperiment(activeExperimentId.value)
        return
    }
    if (routeState.value.tab === 'queries') {
        await loadQueries(activeExperimentId.value, selectionGeneration, true)
    } else if (routeState.value.tab === 'judgments') {
        await loadQrels(activeExperimentId.value, selectionGeneration, true)
    } else {
        await loadMetrics(activeExperimentId.value, selectionGeneration, true)
    }
}

async function exportSelected() {
    const experimentId = activeExperimentId.value
    if (!experimentId || !isCompleted.value) return
    exportError.value = null
    isExporting.value = true
    exportController?.abort()
    const controller = new AbortController()
    exportController = controller
    try {
        const artifact = await evaluationService.export(
            { experimentId, kind: exportKind.value, format: exportFormat.value },
            controller.signal,
        )
        if (activeExperimentId.value !== experimentId || disposed) return
        downloadEvaluationArtifact(artifact.filename, artifact.contentType, artifact.body)
    } catch (error) {
        if (!isCancelled(error))
            exportError.value = serviceError(error, "We couldn't prepare this export.")
    } finally {
        if (!disposed && exportController === controller) {
            exportController = null
            isExporting.value = false
        }
    }
}

function metricValue(rows: EvaluationQueryResult['metrics'], metric: string): string {
    const item = rows.find((row) => row.metric === metric)
    if (!item) return 'Not supplied'
    if (item.value === null) return item.unavailableReason ?? 'Unavailable'
    return item.unit === 'ratio' ? item.value.toFixed(3) : `${item.value} ${item.unit}`
}

function queryCount(value: number | null): string {
    return value === null ? 'Not supplied' : String(value)
}

function gradeLabel(grade: RelevanceJudgment['grade']): string {
    if (grade === null) return 'Unjudged in the pool'
    if (grade === 0) return '0 · Judged irrelevant'
    if (grade === 1) return '1 · Relevant or partially relevant'
    return '2 · Highly relevant'
}

const configRows = computed(() => {
    if (!details.value) return []
    return [
        ['Experiment ID', details.value.experimentId],
        ['Corpus version', details.value.corpusVersion],
        ['Index version', details.value.indexVersion],
        ['Query-set version', details.value.querySetVersion],
        ['Qrels version', details.value.qrelsVersion],
        ['Preprocessing version', details.value.preprocessingVersion],
        ['Git commit', details.value.gitCommit],
        ['Created at', details.value.createdAt],
        ['Completed at', details.value.completedAt],
        ['Benchmark query count', details.value.queryCount],
        ['Supported cutoffs', details.value.cutoffs.join(', ') || null],
    ] as Array<[string, string | number | null]>
})

function formatNullable(value: string | number | null): string {
    return value === null ? 'Not supplied' : String(value)
}
</script>

<template>
    <section class="evaluation-page">
        <div class="evaluation-page__intro">
            <PageContainer>
                <BaseBreadcrumb
                    :items="[
                        { label: 'Home', to: { name: 'home' } },
                        { label: 'About', to: { name: 'about' } },
                        { label: 'Evaluation' },
                    ]"
                />
                <p class="evaluation-page__eyebrow">Measuring what matters</p>
                <h1>How well do we retrieve information?</h1>
                <p class="evaluation-page__intro-copy">
                    Explore retrieval effectiveness through controlled experiments and relevance
                    judgments.
                </p>
            </PageContainer>
        </div>

        <PageContainer>
            <div class="evaluation-page__content">
                <p v-if="isDevelopmentMock" class="evaluation-page__demo-notice" role="note">
                    Synthetic demonstration data for interface review. These are not benchmark
                    findings.
                </p>

                <section class="evaluation-page__selector" aria-label="Experiment selection">
                    <FormField
                        id="evaluation-experiment"
                        label="Select a recorded experiment"
                        :helper-text="
                            experimentsError
                                ? 'The experiment list is currently unavailable.'
                                : 'Experiments are not selected automatically.'
                        "
                    >
                        <template #default="{ controlProps }">
                            <BaseSelect
                                v-bind="controlProps"
                                :model-value="activeExperimentId"
                                :options="
                                    experimentOptions.map((experiment) => ({
                                        value: experiment.experimentId,
                                        label: `${experiment.experimentId} · ${experiment.status ?? 'resolving'}`,
                                    }))
                                "
                                placeholder="Choose an experiment"
                                :disabled="isLoadingExperiments && experiments.length === 0"
                                @update:model-value="selectExperiment"
                            />
                        </template>
                    </FormField>
                    <p
                        v-if="isDevelopmentMock && details"
                        class="evaluation-page__status"
                        :data-status="details.status"
                    >
                        Status: {{ details.status }}
                    </p>
                </section>

                <ErrorState
                    v-if="routeError"
                    title="Evaluation URL unavailable"
                    :description="routeError.message"
                />
                <ErrorState
                    v-else-if="experimentsError && experiments.length === 0 && !activeExperimentId"
                    title="Benchmark results are not available yet"
                    :description="
                        experimentsError.kind === 'config'
                            ? 'Explore the methods and planned evaluation approach. Recorded benchmark results will appear when the evaluation service is available.'
                            : experimentsError.message
                    "
                    :retry-label="experimentsError.retryable ? 'Try again' : undefined"
                    @retry="retryActiveResource"
                />
                <div
                    v-else-if="isLoadingExperiments && experiments.length === 0"
                    class="evaluation-page__loading"
                    aria-live="polite"
                >
                    <span class="sr-only">Loading recorded experiments</span>
                    <BaseSkeleton v-for="index in 3" :key="index" height="3rem" />
                </div>
                <EmptyState
                    v-else-if="
                        !isLoadingExperiments && experiments.length === 0 && !activeExperimentId
                    "
                    title="No benchmark experiments are recorded."
                    description="The project’s collection targets are not completed experiment results."
                />
                <ErrorState
                    v-else-if="detailsError"
                    title="Experiment unavailable"
                    :description="detailsError.message"
                    :retry-label="detailsError.retryable ? 'Try again' : undefined"
                    @retry="retryActiveResource"
                />
                <div
                    v-else-if="isLoadingDetails"
                    class="evaluation-page__loading"
                    aria-live="polite"
                >
                    <span class="sr-only">Loading the selected experiment</span>
                    <BaseSkeleton height="5rem" />
                    <BaseSkeleton height="14rem" />
                </div>
                <template v-else-if="isCurrentExperimentSelected && details">
                    <ErrorState
                        v-if="details.status === 'failed'"
                        title="This experiment did not complete"
                        description="Its failure is kept distinct from a completed experiment with low metric values. No results are displayed."
                    />
                    <EmptyState
                        v-else-if="details.status === 'pending' || details.status === 'running'"
                        :title="
                            details.status === 'pending'
                                ? 'This experiment is pending.'
                                : 'This experiment is running.'
                        "
                        description="No completed benchmark results are available for this experiment. No progress estimate or partial results were supplied."
                    />

                    <section
                        class="evaluation-page__summary"
                        aria-labelledby="evaluation-summary-heading"
                    >
                        <div>
                            <p class="evaluation-page__section-eyebrow">Controlled experiment</p>
                            <h2 id="evaluation-summary-heading">{{ details.experimentId }}</h2>
                            <p>
                                Recorded status: <strong>{{ details.status }}</strong>
                            </p>
                        </div>
                        <dl class="evaluation-page__summary-grid">
                            <div>
                                <dt>Corpus</dt>
                                <dd>{{ formatNullable(details.corpusVersion) }}</dd>
                            </div>
                            <div>
                                <dt>Index</dt>
                                <dd>{{ formatNullable(details.indexVersion) }}</dd>
                            </div>
                            <div>
                                <dt>Query set</dt>
                                <dd>{{ formatNullable(details.querySetVersion) }}</dd>
                            </div>
                            <div>
                                <dt>Qrels</dt>
                                <dd>{{ formatNullable(details.qrelsVersion) }}</dd>
                            </div>
                            <div>
                                <dt>Benchmark queries</dt>
                                <dd>{{ formatNullable(details.queryCount) }}</dd>
                            </div>
                            <div>
                                <dt>Cutoffs</dt>
                                <dd>{{ details.cutoffs.join(', ') || 'Not supplied' }}</dd>
                            </div>
                        </dl>
                    </section>

                    <BaseTabs
                        :items="tabItems"
                        :model-value="routeState.tab"
                        label="Evaluation sections"
                        @update:model-value="selectTab"
                    >
                        <template #panel-overview>
                            <section
                                v-if="details.status === 'completed'"
                                class="evaluation-page__section"
                                aria-labelledby="aggregate-heading"
                            >
                                <div class="evaluation-page__section-heading">
                                    <div>
                                        <p class="evaluation-page__section-eyebrow">
                                            Recorded benchmark
                                        </p>
                                        <h2 id="aggregate-heading">Aggregate evaluation metrics</h2>
                                    </div>
                                    <p class="evaluation-page__section-copy">
                                        Values are shown only when the selected experiment supplies
                                        a matching row. Missing and null records stay distinct from
                                        measured zero.
                                    </p>
                                </div>
                                <div class="evaluation-page__filters">
                                    <FormField id="evaluation-metric" label="Metric">
                                        <template #default="{ controlProps }">
                                            <BaseSelect
                                                v-bind="controlProps"
                                                v-model="metricDraft"
                                                :options="metricOptions"
                                            />
                                        </template>
                                    </FormField>
                                    <FormField id="evaluation-cutoff" label="Cutoff">
                                        <template #default="{ controlProps }">
                                            <BaseSelect
                                                v-bind="controlProps"
                                                v-model="cutoffDraft"
                                                :options="cutoffOptions"
                                                placeholder="Choose supported cutoff"
                                            />
                                        </template>
                                    </FormField>
                                    <BaseButton variant="secondary" @click="applyMetricSelection"
                                        >Apply selection</BaseButton
                                    >
                                </div>
                                <p
                                    v-if="
                                        routeState.cutoff !== null &&
                                        cutoffOptions.length > 0 &&
                                        !cutoffOptions.some(
                                            (option) =>
                                                option.value ===
                                                (routeState.cutoff === 'full'
                                                    ? 'full'
                                                    : String(routeState.cutoff)),
                                        )
                                    "
                                    class="evaluation-page__notice"
                                >
                                    This experiment does not list the selected cutoff. No alternate
                                    cutoff is substituted.
                                </p>
                                <div
                                    v-if="isLoadingMetrics"
                                    class="evaluation-page__loading"
                                    aria-live="polite"
                                >
                                    <span class="sr-only">Loading recorded metrics</span>
                                    <BaseSkeleton height="12rem" />
                                </div>
                                <ErrorState
                                    v-else-if="metricsError"
                                    title="Aggregate metrics unavailable"
                                    :description="metricsError.message"
                                    :retry-label="metricsError.retryable ? 'Try again' : undefined"
                                    @retry="retryActiveResource"
                                />
                                <EmptyState
                                    v-else-if="metricRows && metricRows.length === 0"
                                    title="No aggregate metric rows are recorded."
                                    description="The interface does not derive aggregate metrics from the visible query page."
                                />
                                <template v-else-if="metricRows">
                                    <EvaluationMetricChart
                                        :rows="selectedMetricRows"
                                        :metric="selectedMetric"
                                        :metric-label="
                                            selectedMetricDefinition?.label ?? selectedMetric
                                        "
                                        :cutoff="selectedCutoff"
                                        :unit="selectedMetricUnit"
                                    />
                                    <section
                                        class="evaluation-page__performance"
                                        aria-labelledby="performance-heading"
                                    >
                                        <h3 id="performance-heading">
                                            Retrieval and index performance
                                        </h3>
                                        <p>
                                            Performance records remain separate from
                                            retrieval-effectiveness ratios. Timing uses
                                            backend-provided units and is not frontend response
                                            time.
                                        </p>
                                        <div class="evaluation-page__table-wrap">
                                            <table class="evaluation-page__table">
                                                <caption>
                                                    Available non-ratio metrics for
                                                    {{
                                                        details.experimentId
                                                    }}
                                                </caption>
                                                <thead>
                                                    <tr>
                                                        <th scope="col">Method</th>
                                                        <th scope="col">Metric</th>
                                                        <th scope="col">Value</th>
                                                        <th scope="col">Unit</th>
                                                        <th scope="col">Aggregation</th>
                                                        <th scope="col">Availability</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr
                                                        v-for="row in performanceRows"
                                                        :key="`${row.method}-${row.metric}-${row.cutoff}`"
                                                    >
                                                        <th scope="row">{{ row.method }}</th>
                                                        <td>{{ row.metric }}</td>
                                                        <td>
                                                            {{
                                                                row.value === null
                                                                    ? 'Unavailable'
                                                                    : row.value
                                                            }}
                                                        </td>
                                                        <td>{{ row.unit }}</td>
                                                        <td>{{ row.aggregation }}</td>
                                                        <td>
                                                            {{
                                                                row.unavailableReason ?? 'Recorded'
                                                            }}
                                                        </td>
                                                    </tr>
                                                    <tr v-if="performanceRows.length === 0">
                                                        <td colspan="6">
                                                            No performance metrics were supplied.
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </section>
                                </template>
                            </section>
                            <p v-else class="evaluation-page__notice">
                                Aggregate results are shown only for completed experiments.
                            </p>
                        </template>

                        <template #panel-queries>
                            <section
                                class="evaluation-page__section"
                                aria-labelledby="queries-heading"
                            >
                                <div class="evaluation-page__section-heading">
                                    <div>
                                        <p class="evaluation-page__section-eyebrow">
                                            Per-query records
                                        </p>
                                        <h2 id="queries-heading">Query evaluation</h2>
                                    </div>
                                    <p class="evaluation-page__section-copy">
                                        These are returned query records. Aggregate metrics are
                                        never computed from the current page.
                                    </p>
                                </div>
                                <div
                                    class="evaluation-page__filters evaluation-page__filters--queries"
                                >
                                    <FormField id="evaluation-query-id" label="Query ID">
                                        <template #default="{ controlProps }"
                                            ><BaseInput
                                                v-bind="controlProps"
                                                v-model="queryIdDraft"
                                                placeholder="Filter by exact query ID"
                                        /></template>
                                    </FormField>
                                    <FormField id="evaluation-method" label="Method">
                                        <template #default="{ controlProps }"
                                            ><BaseSelect
                                                v-bind="controlProps"
                                                v-model="methodDraft"
                                                :options="methodOptions"
                                        /></template>
                                    </FormField>
                                    <FormField id="evaluation-category" label="Category">
                                        <template #default="{ controlProps }"
                                            ><BaseSelect
                                                v-bind="controlProps"
                                                v-model="categoryDraft"
                                                :options="categoryOptions"
                                        /></template>
                                    </FormField>
                                    <BaseButton variant="secondary" @click="applyQueryFilters"
                                        >Apply filters</BaseButton
                                    >
                                </div>
                                <div
                                    v-if="isLoadingQueries"
                                    class="evaluation-page__loading"
                                    aria-live="polite"
                                >
                                    <span class="sr-only">Loading query results</span
                                    ><BaseSkeleton height="12rem" />
                                </div>
                                <ErrorState
                                    v-else-if="queriesError"
                                    title="Per-query results unavailable"
                                    :description="queriesError.message"
                                    :retry-label="queriesError.retryable ? 'Try again' : undefined"
                                    @retry="retryActiveResource"
                                />
                                <template v-else-if="queryPage">
                                    <EmptyState
                                        v-if="queryPage.items.length === 0"
                                        title="No query results match these filters."
                                        description="Clear or change a filter to see another set of recorded query results."
                                    />
                                    <div v-else class="evaluation-page__table-wrap">
                                        <table class="evaluation-page__table">
                                            <caption>
                                                Per-query evaluation records for
                                                {{
                                                    details.experimentId
                                                }}
                                            </caption>
                                            <thead>
                                                <tr>
                                                    <th scope="col">Query</th>
                                                    <th scope="col">Category</th>
                                                    <th scope="col">Method</th>
                                                    <th scope="col">Cutoff</th>
                                                    <th scope="col">Precision</th>
                                                    <th scope="col">Recall</th>
                                                    <th scope="col">AP</th>
                                                    <th scope="col">Judged</th>
                                                    <th scope="col">Unjudged</th>
                                                    <th scope="col">Known relevant</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr
                                                    v-for="row in queryPage.items"
                                                    :key="`${row.queryId}-${row.method}-${row.cutoff}`"
                                                >
                                                    <th scope="row">
                                                        <span class="evaluation-page__query-id">{{
                                                            row.queryId
                                                        }}</span><span
                                                            class="evaluation-page__query-text"
                                                            >{{ row.query }}</span
                                                        >
                                                    </th>
                                                    <td>{{ row.category ?? 'Not supplied' }}</td>
                                                    <td>{{ row.method }}</td>
                                                    <td>
                                                        {{
                                                            row.cutoff === null
                                                                ? 'Full set'
                                                                : row.cutoff
                                                        }}
                                                    </td>
                                                    <td>
                                                        {{ metricValue(row.metrics, 'precision') }}
                                                    </td>
                                                    <td>
                                                        {{ metricValue(row.metrics, 'recall') }}
                                                    </td>
                                                    <td>{{ metricValue(row.metrics, 'ap') }}</td>
                                                    <td>{{ queryCount(row.judgedCount) }}</td>
                                                    <td>{{ queryCount(row.unjudgedCount) }}</td>
                                                    <td>
                                                        {{ queryCount(row.knownRelevantCount) }}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <BasePagination
                                        v-if="queryPage.pagination.totalPages > 1"
                                        :current-page="queryPage.pagination.page"
                                        :total-pages="queryPage.pagination.totalPages"
                                        :disabled="isLoadingQueries"
                                        label="Evaluation query pages"
                                        @page-change="changeQueryPage"
                                    />
                                </template>
                            </section>
                        </template>

                        <template #panel-judgments>
                            <section
                                class="evaluation-page__section"
                                aria-labelledby="qrels-heading"
                            >
                                <div class="evaluation-page__section-heading">
                                    <div>
                                        <p class="evaluation-page__section-eyebrow">
                                            Read-only qrels
                                        </p>
                                        <h2 id="qrels-heading">Relevance judgments</h2>
                                    </div>
                                    <p class="evaluation-page__section-copy">
                                        Grade 0 means judged irrelevant. Null means explicitly
                                        unjudged within the pool. A missing row is not a grade-zero
                                        judgment.
                                    </p>
                                </div>
                                <FormField id="qrels-query-id" label="Query ID filter">
                                    <template #default="{ controlProps }"
                                        ><BaseInput
                                            v-bind="controlProps"
                                            :model-value="queryIdDraft"
                                            placeholder="Filter by exact query ID"
                                            @update:model-value="
                                                (value) => {
                                                    queryIdDraft = value
                                                    applyQueryFilters()
                                                }
                                            "
                                    /></template>
                                </FormField>
                                <div
                                    v-if="isLoadingQrels"
                                    class="evaluation-page__loading"
                                    aria-live="polite"
                                >
                                    <span class="sr-only">Loading relevance judgments</span
                                    ><BaseSkeleton height="10rem" />
                                </div>
                                <ErrorState
                                    v-else-if="qrelsError"
                                    title="Relevance judgments unavailable"
                                    :description="qrelsError.message"
                                    :retry-label="qrelsError.retryable ? 'Try again' : undefined"
                                    @retry="retryActiveResource"
                                />
                                <template v-else-if="qrelsPage">
                                    <EmptyState
                                        v-if="qrelsPage.items.length === 0"
                                        title="No relevance judgments match this query."
                                        description="This does not mean that unlisted documents were judged irrelevant."
                                    />
                                    <div v-else class="evaluation-page__table-wrap">
                                        <table class="evaluation-page__table">
                                            <caption>
                                                Paginated relevance judgment rows for
                                                {{
                                                    details.experimentId
                                                }}
                                            </caption>
                                            <thead>
                                                <tr>
                                                    <th scope="col">Query ID</th>
                                                    <th scope="col">Document ID</th>
                                                    <th scope="col">Document version ID</th>
                                                    <th scope="col">Grade</th>
                                                    <th scope="col">Display permission</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr
                                                    v-for="row in qrelsPage.items"
                                                    :key="`${row.queryId}-${row.documentVersionId}`"
                                                >
                                                    <th scope="row">{{ row.queryId }}</th>
                                                    <td>{{ row.documentId }}</td>
                                                    <td class="evaluation-page__opaque-id">
                                                        {{ row.documentVersionId }}
                                                    </td>
                                                    <td>{{ gradeLabel(row.grade) }}</td>
                                                    <td>
                                                        {{
                                                            row.displayPermission === 'unknown'
                                                                ? 'Not supplied'
                                                                : row.displayPermission
                                                        }}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <p class="evaluation-page__notice">
                                        Version identifiers are shown as returned. The qrels
                                        contract does not provide a public document version number,
                                        so these rows do not link to a potentially different reader
                                        version.
                                    </p>
                                    <BasePagination
                                        v-if="qrelsPage.pagination.totalPages > 1"
                                        :current-page="qrelsPage.pagination.page"
                                        :total-pages="qrelsPage.pagination.totalPages"
                                        :disabled="isLoadingQrels"
                                        label="Relevance judgment pages"
                                        @page-change="changeQrelsPage"
                                    />
                                </template>
                            </section>
                        </template>

                        <template #panel-configuration>
                            <section
                                class="evaluation-page__section"
                                aria-labelledby="configuration-heading"
                            >
                                <div class="evaluation-page__section-heading">
                                    <div>
                                        <p class="evaluation-page__section-eyebrow">
                                            Reproducibility record
                                        </p>
                                        <h2 id="configuration-heading">Experiment configuration</h2>
                                    </div>
                                    <p class="evaluation-page__section-copy">
                                        Only metadata supplied for this experiment is displayed.
                                        Missing settings are not filled with conventional defaults.
                                    </p>
                                </div>
                                <dl class="evaluation-page__config-grid">
                                    <div v-for="[label, value] in configRows" :key="label">
                                        <dt>{{ label }}</dt>
                                        <dd class="evaluation-page__opaque-id">
                                            {{ formatNullable(value) }}
                                        </dd>
                                    </div>
                                </dl>
                                <section
                                    class="evaluation-page__config-subsection"
                                    aria-labelledby="environment-heading"
                                >
                                    <h3 id="environment-heading">Environment and timing</h3>
                                    <dl class="evaluation-page__config-grid">
                                        <div
                                            v-for="[label, value] in [
                                                ['CPU', details.environment.cpu],
                                                ['RAM', details.environment.ram],
                                                [
                                                    'Operating system',
                                                    details.environment.operatingSystem,
                                                ],
                                                ['Runtime', details.environment.runtime],
                                                [
                                                    'Timing protocol',
                                                    details.environment.timingProtocol,
                                                ],
                                                [
                                                    'Cache conditions',
                                                    details.environment.cacheConditions,
                                                ],
                                                [
                                                    'Repetition count',
                                                    details.environment.repetitionCount,
                                                ],
                                            ]"
                                            :key="label"
                                        >
                                            <dt>{{ label }}</dt>
                                            <dd>{{ value ?? 'Not supplied' }}</dd>
                                        </div>
                                    </dl>
                                </section>
                                <section
                                    class="evaluation-page__config-subsection"
                                    aria-labelledby="method-config-heading"
                                >
                                    <h3 id="method-config-heading">Method configurations</h3>
                                    <EmptyState
                                        v-if="details.methodConfigurations.length === 0"
                                        title="No method configurations were supplied."
                                    />
                                    <div v-else class="evaluation-page__table-wrap">
                                        <table class="evaluation-page__table">
                                            <caption>
                                                Configuration values returned for each retrieval
                                                method
                                            </caption>
                                            <thead>
                                                <tr>
                                                    <th scope="col">Method</th>
                                                    <th scope="col">Configuration key</th>
                                                    <th scope="col">Supplied value</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <template
                                                    v-for="item in details.methodConfigurations"
                                                    :key="item.method"
                                                    ><tr
                                                        v-for="[key, value] in Object.entries(
                                                            item.values,
                                                        )"
                                                        :key="`${item.method}-${key}`"
                                                    >
                                                        <th scope="row">{{ item.method }}</th>
                                                        <td>{{ key }}</td>
                                                        <td class="evaluation-page__opaque-id">
                                                            {{
                                                                value === null
                                                                    ? 'Not supplied'
                                                                    : String(value)
                                                            }}
                                                        </td>
                                                    </tr></template
                                                >
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <section
                                    v-if="details.metricDefinitions.length > 0"
                                    class="evaluation-page__config-subsection"
                                    aria-labelledby="definitions-heading"
                                >
                                    <h3 id="definitions-heading">Metric definitions</h3>
                                    <ul class="evaluation-page__definition-list">
                                        <li
                                            v-for="definition in details.metricDefinitions"
                                            :key="definition.metric"
                                        >
                                            <strong>{{ definition.label }}</strong><span>{{
                                                definition.description ?? 'Definition not supplied.'
                                            }}</span
                                            ><span
                                                >Unit: {{ definition.unit }} · Aggregation:
                                                {{ definition.aggregation ?? 'Not supplied' }}</span
                                            >
                                        </li>
                                    </ul>
                                </section>
                                <section
                                    v-if="details.limitations.length > 0"
                                    class="evaluation-page__config-subsection"
                                    aria-labelledby="limitations-heading"
                                >
                                    <h3 id="limitations-heading">Experiment limitations</h3>
                                    <ul>
                                        <li
                                            v-for="limitation in details.limitations"
                                            :key="limitation"
                                        >
                                            {{ limitation }}
                                        </li>
                                    </ul>
                                </section>
                            </section>
                        </template>
                    </BaseTabs>

                    <section
                        v-if="details.status === 'completed'"
                        class="evaluation-page__exports"
                        aria-labelledby="export-heading"
                    >
                        <div>
                            <p class="evaluation-page__section-eyebrow">Versioned artifacts</p>
                            <h2 id="export-heading">Export experiment data</h2>
                            <p>
                                Exports cover the complete selected dataset. Current page and
                                display filters are not applied. Configuration is JSON only. No
                                corpus text is included.
                            </p>
                        </div>
                        <div class="evaluation-page__filters evaluation-page__filters--exports">
                            <FormField id="evaluation-export-kind" label="Dataset"
                                ><template #default="{ controlProps }"
                                    ><BaseSelect
                                        v-bind="controlProps"
                                        v-model="exportKind"
                                        :options="exportKindOptions"
                                        @update:model-value="exportFormat = 'csv'" /></template
                            ></FormField>
                            <FormField id="evaluation-export-format" label="Format"
                                ><template #default="{ controlProps }"
                                    ><BaseSelect
                                        v-bind="controlProps"
                                        v-model="exportFormat"
                                        :options="exportFormatOptions" /></template
                            ></FormField>
                            <BaseButton
                                :loading="isExporting"
                                :disabled="isExporting"
                                @click="exportSelected"
                                >Download {{ exportFormat.toUpperCase() }}</BaseButton
                            >
                        </div>
                        <ErrorState
                            v-if="exportError"
                            title="Export unavailable"
                            :description="exportError.message"
                            :retry-label="exportError.retryable ? 'Try again' : undefined"
                            @retry="exportSelected"
                        />
                    </section>
                </template>

                <section
                    v-if="!activeExperimentId && !experimentsError && experiments.length > 0"
                    class="evaluation-page__selection-prompt"
                >
                    <EmptyState
                        title="Choose an experiment to review its records."
                        description="No latest or default experiment is selected automatically."
                    />
                </section>
                <BasePagination
                    v-if="
                        !activeExperimentId &&
                        experimentPagination &&
                        experimentPagination.totalPages > 1
                    "
                    :current-page="experimentPagination.page"
                    :total-pages="experimentPagination.totalPages"
                    :disabled="isLoadingExperiments"
                    label="Experiment list pages"
                    @page-change="changeExperimentPage"
                />
            </div>
        </PageContainer>
    </section>
</template>

<style scoped>
.evaluation-page {
    min-width: 0;
}

.evaluation-page__intro {
    padding-block: var(--space-6);
    background: var(--semantic-surface-story);
}

.evaluation-page__eyebrow {
    margin: var(--space-3) 0 var(--space-1);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.evaluation-page__intro h1 {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.evaluation-page__intro-copy {
    max-width: var(--layout-max-reading);
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.evaluation-page__content {
    display: grid;
    width: 100%;
    gap: var(--space-6);
    padding-block: var(--space-8) var(--space-12);
}

.evaluation-page__demo-notice,
.evaluation-page__notice {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-left: 3px solid var(--semantic-action-primary);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-pale-sage);
}

.evaluation-page__selector {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--space-4);
}

.evaluation-page__status {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--semantic-border-decorative);
    color: var(--semantic-text-primary);
    white-space: nowrap;
    text-transform: capitalize;
}

.evaluation-page__summary,
.evaluation-page__exports {
    display: grid;
    gap: var(--space-5);
    padding: var(--space-5);
    background: var(--semantic-surface-story);
}

.evaluation-page__summary h2,
.evaluation-page__section h2,
.evaluation-page__exports h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-h2-leading);
    overflow-wrap: anywhere;
}

.evaluation-page__summary p,
.evaluation-page__exports p {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
}

.evaluation-page__section-eyebrow {
    margin: 0 0 var(--space-1);
    color: var(--semantic-action-primary);
    font-size: var(--type-metadata-size);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
}

.evaluation-page__summary-grid,
.evaluation-page__config-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
    margin: 0;
}

.evaluation-page__summary-grid div,
.evaluation-page__config-grid div {
    min-width: 0;
}

.evaluation-page__summary-grid dt,
.evaluation-page__config-grid dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.evaluation-page__summary-grid dd,
.evaluation-page__config-grid dd {
    margin: var(--space-1) 0 0;
    color: var(--semantic-text-primary);
    font-weight: 600;
}

.evaluation-page__section {
    display: grid;
    gap: var(--space-5);
    min-width: 0;
}

.evaluation-page__section-heading {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: var(--space-5);
}

.evaluation-page__section-heading > * {
    min-width: 0;
}

.evaluation-page__section-copy {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-secondary);
}

.evaluation-page__filters {
    display: grid;
    grid-template-columns: minmax(12rem, 1fr) minmax(12rem, 1fr) auto;
    align-items: end;
    gap: var(--space-4);
}

.evaluation-page__filters--queries {
    grid-template-columns: minmax(12rem, 1.5fr) repeat(2, minmax(10rem, 1fr)) auto;
}

.evaluation-page__filters--exports {
    grid-template-columns: repeat(2, minmax(10rem, 1fr)) auto;
}

.evaluation-page__performance,
.evaluation-page__config-subsection {
    display: grid;
    gap: var(--space-3);
    min-width: 0;
    padding-top: var(--space-5);
    border-top: 1px solid var(--semantic-border-decorative);
}

.evaluation-page__performance h3,
.evaluation-page__config-subsection h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.evaluation-page__performance > p {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.evaluation-page__table-wrap {
    max-width: 100%;
    overflow-x: auto;
}

.evaluation-page__table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    text-align: left;
}

.evaluation-page__table caption {
    padding-block: var(--space-2);
    color: var(--semantic-text-secondary);
    text-align: left;
}

.evaluation-page__table th,
.evaluation-page__table td {
    padding: var(--space-3);
    border-bottom: 1px solid var(--semantic-border-decorative);
    color: var(--semantic-text-primary);
    vertical-align: top;
    overflow-wrap: anywhere;
}

.evaluation-page__table th {
    white-space: nowrap;
    color: var(--semantic-text-heading);
}

.evaluation-page__query-id,
.evaluation-page__query-text {
    display: block;
}

.evaluation-page__query-id {
    margin-bottom: var(--space-1);
    font-family: var(--font-family-mono);
    font-size: var(--type-metadata-size);
}

.evaluation-page__query-text {
    font-weight: 400;
    white-space: normal;
    overflow-wrap: anywhere;
}

.evaluation-page__opaque-id {
    overflow-wrap: anywhere;
    word-break: break-word;
}

.evaluation-page__config-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.evaluation-page__definition-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
}

.evaluation-page__definition-list li {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
}

.evaluation-page__definition-list span {
    color: var(--semantic-text-secondary);
}

.evaluation-page__config-subsection ul {
    margin: 0;
    padding-left: 1.25rem;
    color: var(--semantic-text-secondary);
}

.evaluation-page__selection-prompt {
    padding-block: var(--space-3);
}

.evaluation-page__loading {
    display: grid;
    gap: var(--space-3);
}

.evaluation-page__exports {
    border-top: 1px solid var(--semantic-border-decorative);
    background: transparent;
}

@media (max-width: 64rem) {
    .evaluation-page__summary-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .evaluation-page__section-heading {
        display: grid;
        align-items: start;
    }

    .evaluation-page__filters--queries {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 40rem) {
    .evaluation-page__intro {
        padding-block: var(--space-5);
    }

    .evaluation-page__content {
        gap: var(--space-5);
        padding-block: var(--space-6) var(--space-8);
    }

    .evaluation-page__selector,
    .evaluation-page__summary-grid,
    .evaluation-page__config-grid,
    .evaluation-page__definition-list,
    .evaluation-page__filters,
    .evaluation-page__filters--queries,
    .evaluation-page__filters--exports {
        grid-template-columns: minmax(0, 1fr);
    }

    .evaluation-page__status {
        justify-self: start;
    }

    .evaluation-page__summary {
        padding: var(--space-4);
    }

    .evaluation-page__table th,
    .evaluation-page__table td {
        padding: var(--space-1);
        font-size: var(--type-metadata-size);
    }
}
</style>
