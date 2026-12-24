<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseTabs from '@/components/common/BaseTabs.vue'
import ComparisonMethodPanel from '@/components/comparison/ComparisonMethodPanel.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import BooleanQueryHelper from '@/components/search/BooleanQueryHelper.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { comparisonService } from '@/services/comparisonService'
import type {
    ComparisonMethod,
    ComparisonOperator,
    ComparisonResponse,
    ComparisonTopK,
} from '@/types/comparison.types'
import { insertBooleanToken, type BooleanInsertionToken } from '@/utils/booleanQueryInsert'

const route = useRoute()
const router = useRouter()
const methods: ComparisonMethod[] = ['boolean', 'tfidf', 'bm25']
const labels: Record<ComparisonMethod, string> = {
    boolean: 'Boolean',
    tfidf: 'TF-IDF',
    bm25: 'BM25',
}
const tabItems = methods.map((id) => ({ id, label: labels[id] }))
const activeMethod = ref<ComparisonMethod>('boolean')
const query = ref('')
const booleanQuery = ref('')
const operator = ref<ComparisonOperator>('and')
const topK = ref<ComparisonTopK>(10)
const response = ref<ComparisonResponse | null>(null)
const error = ref<ServiceError | null>(null)
const isLoading = ref(false)
const isDevelopmentMock = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'
let controller: AbortController | null = null
let requestGeneration = 0
let disposed = false

const topKOptions = [
    { value: 5, label: '5 results' },
    { value: 10, label: '10 results' },
    { value: 20, label: '20 results' },
]
const hasAnyResults = computed(() =>
    methods.some((method) => (response.value?.methods[method].response?.results.length ?? 0) > 0),
)

function parseRouteState() {
    response.value = null
    error.value = null
    cancelRequest()

    try {
        const scalar = (key: string) => {
            const value = route.query[key]
            if (value === undefined || value === null) return null
            if (typeof value !== 'string') {
                throw new ServiceError({
                    kind: 'invalid-request',
                    message: 'The Compare URL contains a repeated or invalid value.',
                })
            }
            return value
        }
        const q = scalar('q')
        const op = scalar('operator')
        const custom = scalar('booleanQuery')
        const k = scalar('k')
        if (op !== null && op !== 'and' && op !== 'or' && op !== 'custom') {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'Choose a supported Boolean option in the Compare URL.',
            })
        }
        if (k !== null && k !== '5' && k !== '10' && k !== '20') {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'Choose 5, 10 or 20 results in the Compare URL.',
            })
        }
        query.value = q ?? ''
        operator.value = op ?? 'and'
        booleanQuery.value = custom ?? ''
        topK.value = k === '5' ? 5 : k === '20' ? 20 : 10
    } catch (cause) {
        error.value =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({
                      kind: 'invalid-request',
                      message: 'The Compare URL is invalid.',
                  })
        return
    }

    if (query.value.trim()) void runComparison(false)
}

watch(() => route.fullPath, parseRouteState, { immediate: true })

function cancelRequest() {
    requestGeneration += 1
    controller?.abort()
    controller = null
    isLoading.value = false
}

onBeforeUnmount(() => {
    disposed = true
    cancelRequest()
})

async function runComparison(pushState = true) {
    const trimmedQuery = query.value.trim()
    if (!trimmedQuery) {
        error.value = new ServiceError({
            kind: 'invalid-request',
            message: 'Enter a query to compare retrieval methods.',
        })
        return
    }
    if (operator.value === 'custom' && !booleanQuery.value.trim()) {
        error.value = new ServiceError({
            kind: 'invalid-request',
            message: 'Enter a Boolean expression for the custom method.',
        })
        return
    }

    const nextQuery = {
        q: trimmedQuery,
        operator: operator.value === 'and' ? undefined : operator.value,
        booleanQuery: operator.value === 'custom' ? booleanQuery.value : undefined,
        k: topK.value === 10 ? undefined : String(topK.value),
    }
    const target = router.resolve({ name: 'compare', query: nextQuery })
    if (pushState && target.fullPath !== route.fullPath) {
        await router.push({ name: 'compare', query: nextQuery })
        return
    }

    cancelRequest()
    const generation = requestGeneration
    const activeController = new AbortController()
    controller = activeController
    isLoading.value = true
    error.value = null
    response.value = null
    try {
        response.value = await comparisonService.compare(
            {
                query: trimmedQuery,
                operator: operator.value,
                booleanQuery: operator.value === 'custom' ? booleanQuery.value : null,
                topK: topK.value,
            },
            activeController.signal,
        )
    } catch (cause) {
        if (
            !disposed &&
            generation === requestGeneration &&
            !(cause instanceof ServiceError && cause.kind === 'cancelled')
        ) {
            error.value =
                cause instanceof ServiceError
                    ? cause
                    : new ServiceError({
                          kind: 'unexpected',
                          message: "We couldn't load this comparison. Please try again.",
                      })
        }
    } finally {
        if (!disposed && generation === requestGeneration) isLoading.value = false
    }
}

function insertToken(token: BooleanInsertionToken) {
    const insertion = insertBooleanToken(
        booleanQuery.value,
        booleanQuery.value.length,
        booleanQuery.value.length,
        token,
    )
    booleanQuery.value = insertion.query
}

function setOperator(value: ComparisonOperator) {
    operator.value = value
}

function retry() {
    void runComparison(false)
}
</script>

<template>
    <section class="compare-intro">
        <PageContainer>
            <p class="compare-intro__eyebrow">Explore the differences</p>
            <h1>Compare retrieval methods.</h1>
            <p>Run the same query across Boolean, TF-IDF and BM25 methods.</p>
        </PageContainer>
    </section>

    <PageContainer>
        <main class="compare-page">
            <form class="compare-form" @submit.prevent="runComparison()">
                <div class="compare-form__query">
                    <label for="comparison-query">Search query</label>
                    <BaseInput
                        id="comparison-query"
                        v-model="query"
                        placeholder="Try a destination or topic"
                        autocomplete="off"
                    />
                </div>
                <fieldset class="compare-form__operator">
                    <legend>Boolean method</legend>
                    <label
                        ><input
                            type="radio"
                            name="operator"
                            value="and"
                            :checked="operator === 'and'"
                            @change="setOperator('and')"
                        />
                        AND terms</label
                    >
                    <label
                        ><input
                            type="radio"
                            name="operator"
                            value="or"
                            :checked="operator === 'or'"
                            @change="setOperator('or')"
                        />
                        OR terms</label
                    >
                    <label
                        ><input
                            type="radio"
                            name="operator"
                            value="custom"
                            :checked="operator === 'custom'"
                            @change="setOperator('custom')"
                        />
                        Custom expression</label
                    >
                </fieldset>
                <div class="compare-form__controls">
                    <label for="comparison-top-k">Results per method</label>
                    <BaseSelect id="comparison-top-k" v-model="topK" :options="topKOptions" />
                    <BaseButton type="submit" variant="primary" :disabled="isLoading">
                        {{ isLoading ? 'Comparing…' : 'Compare methods' }}
                    </BaseButton>
                </div>
                <div v-if="operator === 'custom'" class="compare-form__custom">
                    <label for="boolean-expression">Boolean expression</label>
                    <BaseInput
                        id="boolean-expression"
                        v-model="booleanQuery"
                        placeholder="temple AND history"
                    />
                    <BooleanQueryHelper
                        :query="booleanQuery"
                        @insert="insertToken"
                        @update:query="booleanQuery = $event"
                    />
                </div>
                <p
                    v-if="error?.kind === 'invalid-request'"
                    class="compare-form__error"
                    role="alert"
                >
                    {{ error.message }}
                </p>
            </form>

            <p v-if="isDevelopmentMock" class="compare-demo-note" role="note">
                Development demonstration using synthetic fixtures. Results are not retrieval
                measurements.
            </p>

            <div v-if="isLoading" class="compare-status" role="status" aria-live="polite">
                Comparing retrieval methods…
            </div>
            <ErrorState
                v-else-if="error && error.kind !== 'invalid-request'"
                title="Comparison unavailable"
                :description="error.message"
                :retry-label="error.retryable ? 'Try again' : undefined"
                @retry="retry"
            />
            <section v-else-if="response" class="compare-results" aria-label="Comparison results">
                <p class="compare-results__query">
                    Results for <strong>{{ response.query }}</strong> · Top {{ response.topK }}
                </p>
                <div v-if="response.warnings.length" class="compare-results__warnings" role="note">
                    <p v-for="warning in response.warnings" :key="warning">{{ warning }}</p>
                </div>
                <section
                    v-if="response.overlap"
                    class="overlap-summary"
                    aria-labelledby="overlap-title"
                >
                    <div>
                        <p class="compare-section-eyebrow">Document overlap</p>
                        <h2 id="overlap-title">Where the methods agree</h2>
                    </div>
                    <dl>
                        <div
                            v-for="pair in response.overlap.pairs"
                            :key="`${pair.methodA}-${pair.methodB}`"
                        >
                            <dt>{{ labels[pair.methodA] }} × {{ labels[pair.methodB] }}</dt>
                            <dd>
                                {{
                                    pair.jaccard === null
                                        ? 'Not calculated for empty sets'
                                        : `${(pair.jaccard * 100).toFixed(1)}%`
                                }}
                            </dd>
                            <small
                                >{{ pair.intersectionCount }} shared of {{ pair.unionCount }} unique
                                documents</small
                            >
                        </div>
                        <div>
                            <dt>Across all three</dt>
                            <dd>{{ response.overlap.allThreeCount }}</dd>
                        </div>
                    </dl>
                    <p>
                        Jaccard overlap is the shared document count divided by the union of the
                        compared document sets. It describes overlap, not retrieval quality.
                    </p>
                </section>

                <BaseTabs
                    v-model="activeMethod"
                    class="compare-mobile-tabs"
                    :items="tabItems"
                    label="Retrieval method results"
                >
                    <template v-for="method in methods" #[`panel-${method}`] :key="method">
                        <ComparisonMethodPanel
                            :result="response.methods[method]"
                            :label="labels[method]"
                        />
                    </template>
                </BaseTabs>
                <div class="compare-desktop-grid">
                    <ComparisonMethodPanel
                        v-for="method in methods"
                        :key="method"
                        :result="response.methods[method]"
                        :label="labels[method]"
                    />
                </div>
                <p v-if="!hasAnyResults" class="compare-empty-note">
                    No documents matched this query.
                </p>
            </section>
            <EmptyState
                v-else-if="!isLoading"
                title="Compare retrieval methods"
                description="Enter a query to see how each method returns and orders supporting documents."
            />
        </main>
    </PageContainer>
</template>

<style scoped>
.compare-intro {
    padding-block: var(--space-8);
    background: var(--semantic-surface-story);
}
.compare-intro__eyebrow,
.compare-section-eyebrow {
    margin: 0 0 var(--space-1);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}
.compare-intro h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-primary);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}
.compare-intro p:last-child {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    font-family: var(--font-family-primary);
    font-size: var(--type-body-size);
    line-height: var(--type-body-leading);
}
.compare-page {
    display: grid;
    gap: var(--space-8);
    padding-block: var(--space-8) var(--space-16);
}
.compare-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: end;
    gap: var(--space-5);
    padding: var(--space-6);
    background: var(--semantic-surface-primary);
}
.compare-form label,
.compare-form legend {
    color: var(--semantic-text-primary);
    font-weight: var(--type-subheading-weight);
}
.compare-form__query,
.compare-form__custom {
    display: grid;
    gap: var(--space-2);
}
.compare-form__query,
.compare-form__custom,
.compare-form__error {
    grid-column: 1 / -1;
}
.compare-form__operator {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    border: 0;
}
.compare-form__operator legend {
    width: 100%;
    margin-bottom: var(--space-2);
}
.compare-form__operator label {
    display: flex;
    min-height: 44px;
    align-items: center;
    gap: var(--space-2);
}
.compare-form__operator input {
    accent-color: var(--semantic-action-primary);
}
.compare-form__controls {
    display: grid;
    grid-template-columns: auto minmax(8rem, 1fr) auto;
    align-items: center;
    gap: var(--space-3);
}
.compare-form__error {
    margin: 0;
    color: var(--semantic-status-error);
}
.compare-demo-note,
.compare-results__warnings {
    padding: var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-secondary);
}
.compare-demo-note {
    margin: 0;
}
.compare-results {
    display: grid;
    gap: var(--space-6);
}
.compare-results__query {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.compare-results__warnings p {
    margin: 0;
}
.overlap-summary {
    display: grid;
    gap: var(--space-4);
    padding-block: var(--space-5);
    border-block: 1px solid var(--semantic-border-decorative);
}
.overlap-summary h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
}
.overlap-summary dl {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5) var(--space-8);
    margin: 0;
}
.overlap-summary dl div {
    display: grid;
    gap: var(--space-1);
}
.overlap-summary dt,
.overlap-summary > p,
.overlap-summary small {
    color: var(--semantic-text-secondary);
}
.overlap-summary dd {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
    font-weight: var(--type-heading-weight);
}
.overlap-summary > p {
    margin: 0;
}
.compare-desktop-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-6);
}
.compare-mobile-tabs {
    display: none;
}
.method-panel {
    min-width: 0;
}
.method-panel__header {
    padding: var(--space-4);
}
.method-panel__header h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}
.method-panel__header p,
.method-panel__empty,
.method-panel__expression {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
}
.method-panel__header--boolean {
    background: var(--method-boolean-surface, var(--semantic-surface-secondary));
}
.method-panel__header--tfidf {
    background: var(--method-tfidf-surface, var(--semantic-surface-secondary));
}
.method-panel__header--bm25 {
    background: var(--method-bm25-surface, var(--semantic-surface-secondary));
}
.compare-empty-note {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.compare-status {
    padding-block: var(--space-8);
    text-align: center;
    color: var(--semantic-text-secondary);
}
@media (max-width: 63.999rem) {
    .compare-desktop-grid {
        display: none;
    }
    .compare-mobile-tabs {
        display: block;
    }
}
@media (max-width: 39.999rem) {
    .compare-intro {
        padding-block: var(--space-6);
    }
    .compare-page {
        gap: var(--space-6);
        padding-block: var(--space-6) var(--space-10);
    }
    .compare-form {
        padding: var(--space-4);
    }
    .compare-form {
        grid-template-columns: 1fr;
    }
    .compare-form__query,
    .compare-form__custom,
    .compare-form__error {
        grid-column: auto;
    }
    .compare-form__operator {
        display: grid;
        gap: var(--space-2);
    }
    .compare-form__controls {
        grid-template-columns: 1fr;
        align-items: stretch;
    }
}
</style>
