<script setup lang="ts">
import { Search, Sparkles } from '@lucide/vue'
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import AlgorithmSelector from '@/components/search/AlgorithmSelector.vue'
import BooleanQueryHelper from '@/components/search/BooleanQueryHelper.vue'
import ResultModeSelector from '@/components/search/ResultModeSelector.vue'
import SearchFilters from '@/components/search/SearchFilters.vue'
import SearchResultsPanel from '@/components/search/SearchResultsPanel.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { searchService } from '@/services/searchService'
import { useSearchStore } from '@/stores/useSearchStore'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type {
    RetrievalMethod,
    SearchFilterOptions,
    SearchFilters as SearchFilterValues,
    SearchRequest,
    SearchResultType,
    SearchSort,
} from '@/types/search.types'
import { insertBooleanToken, type BooleanInsertionToken } from '@/utils/booleanQueryInsert'
import {
    parseSearchRouteQuery,
    searchRequestsEqual,
    serializeSearchRouteQuery,
} from '@/utils/searchRouteQuery'

const route = useRoute()
const router = useRouter()
const searchStore = useSearchStore()
const AskAngkorPanel = defineAsyncComponent(() => import('@/components/ask/AskAngkorPanel.vue'))
const searchInput = ref<InstanceType<typeof BaseInput> | null>(null)
const draftQuery = ref('')
const draftMethod = ref<RetrievalMethod>(DEFAULT_SEARCH_REQUEST.method)
const draftResultType = ref<SearchResultType>(DEFAULT_SEARCH_REQUEST.resultType)
const draftFilters = ref<SearchFilterValues>({ ...DEFAULT_SEARCH_REQUEST.filters })
const draftSort = ref<SearchSort>(DEFAULT_SEARCH_REQUEST.sort)
const draftLimit = ref<SearchRequest['limit']>(DEFAULT_SEARCH_REQUEST.limit)
const routeState = ref(parseSearchRouteQuery(route.query))
const routeError = ref<ServiceError | null>(routeState.value.error)
const formError = ref<ServiceError | null>(null)
const sortNotice = ref('')
const emptyFilterOptions: SearchFilterOptions = {
    categoryId: [],
    districtId: [],
    publisherId: [],
    documentTypeId: [],
}
const filterOptions = ref<SearchFilterOptions>(emptyFilterOptions)
const isDevelopmentMock = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'
const isAskMode = computed(() => routeState.value.mode === 'ask')
const askFeatureLoaded = ref(routeState.value.mode === 'ask')
let isActive = true

const error = () => formError.value ?? routeError.value ?? searchStore.error

function applyRouteState() {
    const nextState = parseSearchRouteQuery(route.query)
    const previousState = routeState.value
    const preserveSearchDraft =
        previousState.mode !== nextState.mode &&
        previousState.error === null &&
        nextState.error === null &&
        searchRequestsEqual(previousState.request, nextState.request)

    routeState.value = nextState
    routeError.value = nextState.error
    formError.value = null
    sortNotice.value = ''
    if (!preserveSearchDraft) {
        draftQuery.value = nextState.request.query
        draftMethod.value = nextState.request.method
        draftResultType.value = nextState.request.resultType
        draftFilters.value = { ...nextState.request.filters }
        draftSort.value = nextState.request.sort
        draftLimit.value = nextState.request.limit
    }

    if (nextState.mode === 'ask') {
        askFeatureLoaded.value = true
        return
    }

    if (nextState.error || !nextState.hasSubmittedQuery) {
        searchStore.reset()
        return
    }

    const alreadyHandled =
        searchRequestsEqual(searchStore.request, nextState.request) &&
        (searchStore.isLoading || searchStore.response !== null || searchStore.error !== null)
    if (!alreadyHandled) void searchStore.search(nextState.request)
}

watch(() => route.fullPath, applyRouteState, { immediate: true })

void searchService
    .getFilterOptions()
    .then((options) => {
        if (isActive) filterOptions.value = options
    })
    .catch(() => {
        if (isActive) filterOptions.value = emptyFilterOptions
    })

onBeforeUnmount(() => {
    isActive = false
    searchStore.cancel()
})

function currentAppliedRequest(): SearchRequest | null {
    if (!routeState.value.hasSubmittedQuery || routeState.value.error) return null
    return routeState.value.request
}

async function commitRequest(request: SearchRequest, force = false) {
    let normalized: SearchRequest
    try {
        normalized = {
            ...request,
            filters: { ...request.filters },
        }
        const query = serializeSearchRouteQuery(normalized)
        const target = router.resolve({ name: 'search', query })

        if (target.fullPath === route.fullPath) {
            if (force) await searchStore.search(normalized)
            return
        }

        await router.push({ name: 'search', query })
    } catch (cause) {
        routeError.value =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({
                      kind: 'invalid-request',
                      message: 'Review the Search options and try again.',
                  })
    }
}

async function submitSearch() {
    formError.value = null
    routeError.value = null
    const nextRequest: SearchRequest = {
        query: draftQuery.value,
        method: draftMethod.value,
        resultType: draftResultType.value,
        filters: { ...draftFilters.value },
        sort: draftSort.value,
        page: 1,
        limit: draftLimit.value,
    }

    try {
        const query = serializeSearchRouteQuery(nextRequest)
        if (router.resolve({ name: 'search', query }).fullPath === route.fullPath) {
            await searchStore.search(nextRequest)
            return
        }
        await router.push({ name: 'search', query })
    } catch (cause) {
        formError.value =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({ kind: 'invalid-request', message: 'Enter a search query.' })
        searchInput.value?.focusAndSelect(0, draftQuery.value.length)
    }
}

function updateMethod(method: RetrievalMethod) {
    draftMethod.value = method
}

function insertToken(token: BooleanInsertionToken) {
    const selection = searchInput.value?.getSelection()
    const insertion = insertBooleanToken(
        draftQuery.value,
        selection?.start ?? draftQuery.value.length,
        selection?.end ?? draftQuery.value.length,
        token,
    )
    draftQuery.value = insertion.query
    searchInput.value?.focusAndSelect(insertion.cursor)
}

function useBooleanExample(query: string) {
    draftQuery.value = query
    searchInput.value?.focusAndSelect(query.length)
}

function updateDraftFilters(filters: SearchFilterValues) {
    draftFilters.value = { ...filters }
}

function updateDraftSort(sort: SearchSort) {
    draftSort.value = sort
}

function cancelFilterDraft() {
    const applied = currentAppliedRequest()
    if (!applied) return
    draftFilters.value = { ...applied.filters }
    draftSort.value = applied.sort
}

async function applyFilters(filters: SearchFilterValues, sort: SearchSort) {
    draftFilters.value = { ...filters }
    draftSort.value = sort
    const applied = currentAppliedRequest()
    if (!applied) return
    await commitRequest({ ...applied, filters: { ...filters }, sort, page: 1 })
}

async function removeFilter(field: keyof SearchFilterValues) {
    const applied = currentAppliedRequest()
    if (!applied) return
    const filters = { ...applied.filters, [field]: null }
    draftFilters.value = filters
    await commitRequest({ ...applied, filters, page: 1 })
}

async function changeResultType(resultType: SearchResultType) {
    draftResultType.value = resultType
    const applied = currentAppliedRequest()
    if (!applied) return

    const sort =
        resultType === 'documents' && applied.sort === 'most_matching_documents'
            ? 'relevance'
            : applied.sort
    if (sort !== applied.sort) {
        sortNotice.value =
            'Sort changed to relevance because matching-document sorting applies to destinations only.'
    }
    const limit = resultType === 'destinations' ? 10 : applied.limit
    draftSort.value = sort
    draftLimit.value = limit
    draftFilters.value = { ...applied.filters }
    await commitRequest({ ...applied, resultType, sort, limit, page: 1 })
}

async function changePage(page: number) {
    const applied = currentAppliedRequest()
    if (!applied || !Number.isSafeInteger(page) || page < 1) return
    await commitRequest({ ...applied, page })
}

async function retrySubmittedRequest() {
    const applied = currentAppliedRequest()
    if (!applied) return
    await searchStore.search(applied)
}

async function changeMode(mode: 'search' | 'ask') {
    if (mode === 'ask') askFeatureLoaded.value = true
    const query = { ...route.query }
    delete query.mode
    if (mode === 'ask') query.mode = 'ask'
    await router.push({ name: 'search', query })
}

async function searchFromAsk(question: string) {
    draftQuery.value = question
    draftMethod.value = 'bm25'
    await commitRequest({
        query: question,
        method: 'bm25',
        resultType: draftResultType.value,
        filters: { ...draftFilters.value },
        sort: draftSort.value,
        page: 1,
        limit: draftLimit.value,
    })
}
</script>

<template>
    <div class="search-page">
        <section class="search-intro" aria-labelledby="search-page-title">
            <PageContainer>
                <div class="search-intro__content">
                    <p class="search-intro__eyebrow">Discover through information</p>
                    <h1 id="search-page-title">Find your next discovery.</h1>
                    <div class="search-mode" role="group" aria-label="Choose how to discover">
                        <button
                            type="button"
                            :aria-pressed="!isAskMode"
                            @click="changeMode('search')"
                        >
                            <Search :size="18" aria-hidden="true" />
                            Search
                        </button>
                        <button type="button" :aria-pressed="isAskMode" @click="changeMode('ask')">
                            <Sparkles :size="18" aria-hidden="true" />
                            Ask Angkor
                        </button>
                    </div>
                    <div v-show="!isAskMode" class="search-intro__retrieval">
                        <form
                            class="search-form"
                            role="search"
                            novalidate
                            @submit.prevent="submitSearch"
                        >
                            <label class="sr-only" for="search-query">Search Siem Reap</label>
                            <div class="search-form__input">
                                <Search :size="20" aria-hidden="true" />
                                <BaseInput
                                    id="search-query"
                                    ref="searchInput"
                                    v-model="draftQuery"
                                    type="search"
                                    placeholder="What would you like to discover?"
                                    required
                                    :invalid="formError !== null"
                                    :aria-describedby="formError ? 'search-form-error' : undefined"
                                    @update:model-value="formError = null"
                                />
                            </div>
                            <BaseButton class="search-form__submit" size="large" type="submit">
                                Search
                            </BaseButton>
                        </form>
                        <p
                            v-if="formError"
                            id="search-form-error"
                            class="search-form__error"
                            role="alert"
                        >
                            {{ formError.message }}
                        </p>

                        <AlgorithmSelector
                            :model-value="draftMethod"
                            @update:model-value="updateMethod"
                        />
                        <BooleanQueryHelper
                            v-if="draftMethod === 'boolean'"
                            :query="draftQuery"
                            @insert="insertToken"
                            @update:query="useBooleanExample"
                            @focus-query="searchInput?.focusAndSelect(draftQuery.length)"
                        />

                        <p v-if="isDevelopmentMock" class="search-intro__demo-note">
                            Development examples use synthetic results and do not represent verified
                            research or operational retrieval.
                        </p>
                    </div>
                </div>
            </PageContainer>
        </section>

        <AskAngkorPanel
            v-if="askFeatureLoaded"
            v-show="isAskMode"
            :active="isAskMode"
            @search="searchFromAsk"
        />

        <section
            v-show="!isAskMode"
            class="search-workspace"
            aria-label="Search results and filters"
        >
            <PageContainer>
                <div class="search-workspace__content">
                    <div class="search-workspace__toolbar">
                        <ResultModeSelector
                            :model-value="draftResultType"
                            @update:model-value="changeResultType"
                        />
                        <p v-if="sortNotice" class="search-workspace__notice" role="status">
                            {{ sortNotice }}
                        </p>
                    </div>

                    <div class="search-workspace__layout">
                        <SearchFilters
                            :applied-filters="searchStore.request.filters"
                            :draft-filters="draftFilters"
                            :draft-sort="draftSort"
                            :method="draftMethod"
                            :result-type="draftResultType"
                            :options="filterOptions"
                            @update:draft-filters="updateDraftFilters"
                            @update:draft-sort="updateDraftSort"
                            @apply="applyFilters"
                            @cancel="cancelFilterDraft"
                            @remove-filter="removeFilter"
                        />

                        <SearchResultsPanel
                            :response="searchStore.response"
                            :is-loading="searchStore.isLoading"
                            :error="error()"
                            :has-submitted="routeState.hasSubmittedQuery"
                            @retry="retrySubmittedRequest"
                            @page-change="changePage"
                        />
                    </div>
                </div>
            </PageContainer>
        </section>
    </div>
</template>

<style scoped>
.search-page {
    min-width: 0;
    color: var(--semantic-text-primary);
}

.search-intro {
    padding-block: var(--space-10) var(--space-8);
    background: var(--semantic-surface-story);
}

.search-intro__content {
    display: grid;
    min-width: 0;
    gap: var(--space-4);
}

.search-mode {
    display: flex;
    width: fit-content;
    max-width: 100%;
    gap: var(--space-5);
    border-bottom: 1px solid var(--semantic-border-decorative);
}

.search-mode button {
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) 0;
    border: 0;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    color: var(--semantic-text-secondary);
    background: transparent;
    font: inherit;
    cursor: pointer;
}

.search-mode button[aria-pressed='true'] {
    border-bottom-color: var(--semantic-action-primary);
    color: var(--semantic-text-heading);
    font-weight: var(--type-heading-weight);
}

.search-mode button:focus-visible {
    outline: 3px solid var(--semantic-focus-ring);
    outline-offset: 3px;
}

.search-intro__retrieval {
    display: grid;
    justify-items: start;
    gap: var(--space-4);
}

.search-intro__eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.search-intro h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    font-weight: var(--type-heading-weight);
    letter-spacing: var(--type-h1-tracking);
    line-height: var(--type-h1-leading);
}

.search-form {
    display: grid;
    width: min(100%, 52rem);
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--space-2);
}

.search-form__input {
    position: relative;
    display: flex;
    min-width: 0;
    align-items: center;
    color: var(--semantic-text-secondary);
}

.search-form__input > svg {
    position: absolute;
    z-index: 1;
    left: var(--space-3);
    flex: 0 0 auto;
    pointer-events: none;
}

.search-form__input :deep(.base-input) {
    padding-inline-start: 2.75rem;
}

.search-form__submit {
    min-height: var(--button-large-height);
}

.search-form__error,
.search-intro__demo-note,
.search-workspace__notice {
    margin: 0;
    line-height: var(--type-body-leading);
}

.search-form__error {
    color: var(--semantic-status-error);
}

.search-intro__demo-note,
.search-workspace__notice {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.search-workspace {
    padding-block: var(--space-8) var(--layout-section-gap);
    background: var(--semantic-surface-primary);
}

.search-workspace__content {
    display: grid;
    min-width: 0;
    gap: var(--space-6);
}

.search-workspace__toolbar {
    display: grid;
    gap: var(--space-2);
}

.search-workspace__layout {
    display: grid;
    min-width: 0;
    gap: var(--space-6);
}

@media (min-width: 64rem) {
    .search-intro {
        padding-block: var(--space-8);
    }

    .search-workspace__layout {
        grid-template-columns: minmax(15rem, 16.25rem) minmax(0, 1fr);
        align-items: start;
        gap: var(--space-8);
    }
}

@media (max-width: 29.999rem) {
    .search-intro {
        padding-block: var(--space-8) var(--space-6);
    }

    .search-form {
        grid-template-columns: minmax(0, 1fr);
    }

    .search-form__submit {
        width: 100%;
    }
}
</style>
