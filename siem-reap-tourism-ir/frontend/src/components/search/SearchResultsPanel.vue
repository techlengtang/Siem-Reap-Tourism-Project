
<script setup lang="ts">
import { Search } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import BasePagination from '@/components/common/BasePagination.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import DestinationSearchResult from '@/components/search/DestinationSearchResult.vue'
import DocumentSearchResult from '@/components/search/DocumentSearchResult.vue'
import QueryProcessingDetails from '@/components/search/QueryProcessingDetails.vue'
import { ServiceError } from '@/services/apiError'
import type {
    BooleanDestinationSearchResult,
    BooleanDocumentSearchResult,
    RankedDestinationSearchResult,
    RankedDocumentSearchResult,
    SearchResponse,
    LiveSearchResponse,
} from '@/types/search.types'

type PanelResponse = SearchResponse | LiveSearchResponse

const props = defineProps<{
    response: PanelResponse | null
    isLoading: boolean
    error: ServiceError | null
    hasSubmitted: boolean
}>()

const emit = defineEmits<{
    retry: []
    'page-change': [page: number]
}>()

function isLiveResponse(response: PanelResponse): response is LiveSearchResponse {
    return 'totalMatches' in response
}

const liveResponse = computed(() =>
    props.response && isLiveResponse(props.response) ? props.response : null,
)

const legacyResponse = computed(() =>
    props.response && !isLiveResponse(props.response) ? props.response : null,
)

const visibleRange = computed(() => {
    const response = legacyResponse.value
    if (!response || response.pagination.totalItems === 0 || response.results.length === 0) {
        return null
    }

    const first = (response.pagination.page - 1) * response.pagination.limit + 1
    const last = first + response.results.length - 1

    return { first, last }
})

const destinationResults = computed<
    Array<BooleanDestinationSearchResult | RankedDestinationSearchResult>
>(
    () =>
        legacyResponse.value?.results.filter(
            (result): result is BooleanDestinationSearchResult | RankedDestinationSearchResult =>
                result.resultType === 'destinations',
        ) ?? [],
)

const documentResults = computed<
    Array<BooleanDocumentSearchResult | RankedDocumentSearchResult>
>(
    () =>
        legacyResponse.value?.results.filter(
            (result): result is BooleanDocumentSearchResult | RankedDocumentSearchResult =>
                result.resultType === 'documents',
        ) ?? [],
)

const errorPresentation = computed(() => {
    if (!props.error) return null

    if (props.error.kind === 'config') {
        return {
            title: 'Search is unavailable',
            description: 'Search cannot be performed in the current environment.',
            retryable: false,
        }
    }

    if (props.error.kind === 'invalid-request' || props.error.httpStatus === 422) {
        return {
            title: 'Check your search',
            description: props.error.message,
            retryable: false,
        }
    }

    return {
        title: 'We couldn’t load these results',
        description: props.error.message,
        retryable: props.error.retryable,
    }
})
</script>

<template>
    <section class="search-results-panel" aria-labelledby="search-results-heading">
        <h2 id="search-results-heading" class="search-results-panel__heading">Search results</h2>

        <div v-if="props.isLoading" class="search-results-panel__loading" aria-busy="true">
            <p role="status">Loading search results</p>
            <div v-for="item in 3" :key="item" class="search-results-panel__skeleton">
                <BaseSkeleton shape="image" :aspect-ratio="4 / 3" />
                <div>
                    <BaseSkeleton shape="text" width="45%" />
                    <BaseSkeleton shape="text" width="70%" />
                    <BaseSkeleton shape="text" width="90%" />
                </div>
            </div>
        </div>

        <ErrorState
            v-else-if="errorPresentation"
            :title="errorPresentation.title"
            :description="errorPresentation.description"
            :retry-label="errorPresentation.retryable ? 'Try again' : undefined"
            @retry="emit('retry')"
        >
            <template v-if="props.error?.kind === 'config'" #action>
                <RouterLink class="search-results-panel__recovery-link" :to="{ name: 'explore' }">
                    Browse destinations
                </RouterLink>
            </template>
        </ErrorState>

        <template v-else-if="props.response && props.response.results.length === 0">
            <p class="search-results-panel__submitted-query">
                No results for “{{ props.response.query }}”
            </p>
            <EmptyState
                title="No matching results"
                description="Try another query or adjust your search."
            >
                <template #icon><Search aria-hidden="true" :size="24" /></template>
            </EmptyState>
        </template>

        <EmptyState
            v-else-if="!props.hasSubmitted"
            title="Ready when you are"
            description="Enter a query and search to explore matching destinations or supporting documents."
        />

        <!-- Live backend response -->
        <template v-else-if="liveResponse">
            <div class="search-results-panel__summary" aria-live="polite">
                <p class="search-results-panel__submitted-query">
                    Results for “{{ liveResponse.query }}”
                </p>
                <p v-if="liveResponse.resultType === 'destinations'">
                    {{ liveResponse.totalMatches }} matching documents across
                    {{ liveResponse.results.length }} destination results
                </p>
                <p v-else>
                    {{ liveResponse.totalMatches }} matching documents found
                </p>
                <p class="search-results-panel__method">
                    {{
                        liveResponse.method === 'boolean'
                            ? 'Boolean retrieval'
                            : liveResponse.method === 'tfidf'
                              ? 'TF-IDF cosine similarity'
                              : 'BM25'
                    }}
                </p>
                <p>Retrieved in {{ liveResponse.retrievalTimeMs.toFixed(2) }} ms</p>
            </div>

            <ol
                v-if="liveResponse.resultType === 'destinations'"
                class="search-results-panel__list"
                aria-label="Destination search results"
            >
                <li
                    v-for="result in liveResponse.results"
                    :key="result.destination?.id ?? result.position"
                    class="live-result"
                >
                    <article v-if="result.destination">
                        <h3 class="live-result__title">
                            {{ result.destination.name }}
                        </h3>
                        <p class="live-result__metadata">
                            {{ result.matchingDocumentCount }} matching documents
                            <span aria-hidden="true"> · </span>
                            Score: {{ result.score.toFixed(4) }}
                        </p>

                        <div
                            v-for="evidence in result.evidence"
                            :key="evidence.passageId"
                            class="live-result__evidence"
                        >
                            <h4>{{ evidence.title }}</h4>
                            <p class="live-result__metadata">
                                {{ evidence.publisher }}
                                <span v-if="evidence.trusted"> · Trusted source</span>
                            </p>
                            <p>{{ evidence.snippet }}</p>
                            <a
                                v-if="evidence.sourceUrl"
                                :href="evidence.sourceUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View original source
                            </a>
                        </div>
                    </article>
                </li>
            </ol>

            <ol
                v-else
                class="search-results-panel__list"
                aria-label="Document search results"
            >
                <li
                    v-for="result in liveResponse.results"
                    :key="result.document?.id ?? result.position"
                    class="live-result"
                >
                    <article v-if="result.document">
                        <h3 class="live-result__title">
                            {{ result.document.title }}
                        </h3>
                        <p class="live-result__metadata">
                            {{ result.document.publisher }}
                            <span v-if="result.document.trusted"> · Trusted source</span>
                            <span aria-hidden="true"> · </span>
                            Score: {{ result.score.toFixed(4) }}
                        </p>

                        <div
                            v-for="evidence in result.evidence"
                            :key="evidence.passageId"
                            class="live-result__evidence"
                        >
                            <p>{{ evidence.snippet }}</p>
                            <a
                                v-if="evidence.sourceUrl"
                                :href="evidence.sourceUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View original source
                            </a>
                        </div>
                    </article>
                </li>
            </ol>
        </template>

        <!-- Existing mock response -->
        <template v-else-if="legacyResponse">
            <div class="search-results-panel__summary" aria-live="polite">
                <p class="search-results-panel__submitted-query">
                    Results for “{{ legacyResponse.query }}”
                </p>
                <p v-if="visibleRange">
                    Showing {{ visibleRange.first }}–{{ visibleRange.last }} of
                    {{ legacyResponse.pagination.totalItems }}
                    {{ legacyResponse.resultType }}
                </p>
                <p v-else>0 {{ legacyResponse.resultType }}</p>
                <p v-if="legacyResponse.resultType === 'destinations'">
                    {{ legacyResponse.totalDocuments }} matching documents across
                    {{ legacyResponse.totalDestinations }} destination results
                </p>
                <p v-else>
                    {{ legacyResponse.totalDestinations }} destinations represented across
                    {{ legacyResponse.totalDocuments }} matching documents
                </p>
                <p class="search-results-panel__method">
                    {{
                        legacyResponse.method === 'boolean'
                            ? 'Boolean retrieval'
                            : legacyResponse.method === 'tfidf'
                              ? 'TF-IDF cosine similarity'
                              : 'BM25'
                    }}
                </p>
            </div>

            <QueryProcessingDetails :response="legacyResponse" />

            <ol
                v-if="legacyResponse.resultType === 'destinations'"
                class="search-results-panel__list"
                aria-label="Destination search results"
            >
                <li v-for="result in destinationResults" :key="result.destination.id">
                    <DestinationSearchResult :result="result" :method="legacyResponse.method" />
                </li>
            </ol>
            <ol v-else class="search-results-panel__list" aria-label="Document search results">
                <li v-for="result in documentResults" :key="result.document.versionId">
                    <DocumentSearchResult :result="result" :method="legacyResponse.method" />
                </li>
            </ol>

            <BasePagination
                v-if="legacyResponse.pagination.totalPages > 1"
                :current-page="legacyResponse.pagination.page"
                :total-pages="legacyResponse.pagination.totalPages"
                :disabled="props.isLoading"
                label="Search result pages"
                @page-change="emit('page-change', $event)"
            />
        </template>
    </section>
</template>

<style scoped>
.search-results-panel {
    display: grid;
    min-width: 0;
    gap: var(--space-4);
}

.search-results-panel__heading {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
    line-height: var(--type-section-leading);
}

.search-results-panel__loading {
    display: grid;
    gap: var(--space-4);
}

.search-results-panel__loading > p {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.search-results-panel__skeleton {
    display: grid;
    grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr);
    gap: var(--space-5);
    padding-block: var(--space-5);
    border-bottom: 1px solid var(--semantic-border-decorative);
}

.search-results-panel__skeleton > div {
    display: grid;
    align-content: start;
    gap: var(--space-4);
    padding-top: var(--space-2);
}

.search-results-panel__summary {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2) var(--space-4);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.search-results-panel__summary p {
    margin: 0;
}

.search-results-panel__submitted-query {
    margin: 0;
    color: var(--semantic-text-primary);
    font-weight: var(--type-subheading-weight);
    overflow-wrap: anywhere;
}

.search-results-panel__method {
    color: var(--semantic-text-primary);
    font-weight: var(--type-subheading-weight);
}

.search-results-panel__list {
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;
}

.search-results-panel__recovery-link {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    color: var(--semantic-link);
    font-weight: var(--type-subheading-weight);
}

.live-result {
    padding-block: var(--space-4);
    border-bottom: 1px solid var(--semantic-border-decorative);
}

.live-result__title {
    margin: 0 0 var(--space-2);
    color: var(--semantic-text-heading);
    font-size: var(--type-subheading-size);
}

.live-result__metadata {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.live-result__evidence {
    margin-top: var(--space-3);
    padding: var(--space-3);
    border-left: 3px solid var(--semantic-border-decorative);
}

.live-result__evidence h4 {
    margin: 0;
    font-size: var(--type-body-size);
}

.live-result__evidence p {
    overflow-wrap: anywhere;
}

.live-result__evidence a {
    color: var(--semantic-link);
}

@media (max-width: 47.999rem) {
    .search-results-panel__skeleton {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-3);
    }
}
</style>
