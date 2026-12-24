<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import FormField from '@/components/common/FormField.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import DocumentListItem from '@/components/documents/DocumentListItem.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { documentLibraryService } from '@/services/documentLibraryService'
import {
    DEFAULT_DOCUMENT_LIBRARY_QUERY,
    EMPTY_DOCUMENT_LIBRARY_FILTERS,
} from '@/types/document-library.types'
import type {
    DocumentLibraryFilterOptions,
    DocumentLibraryQuery,
    DocumentLibraryResponse,
    DocumentLibrarySort,
} from '@/types/document-library.types'
import type { SelectOption } from '@/types/form.types'
import {
    parseDocumentLibraryRouteQuery,
    serializeDocumentLibraryRouteQuery,
} from '@/utils/documentLibraryQuery'

const route = useRoute()
const router = useRouter()
const appliedQuery = ref<DocumentLibraryQuery>({ ...DEFAULT_DOCUMENT_LIBRARY_QUERY })
const draftQuery = ref('')
const draftSort = ref<DocumentLibrarySort>(DEFAULT_DOCUMENT_LIBRARY_QUERY.sort)
const draftFilters = ref({
    destinationId: null as string | null,
    publisherId: null as string | null,
    documentType: null as string | null,
    format: null as string | null,
})
const filterOptions = ref<DocumentLibraryFilterOptions>(EMPTY_DOCUMENT_LIBRARY_FILTERS)
const response = ref<DocumentLibraryResponse | null>(null)
const error = ref<ServiceError | null>(null)
const routeError = ref<ServiceError | null>(null)
const isLoading = ref(false)
const isLoadingOptions = ref(false)
const isDevelopmentMock = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'
let requestController: AbortController | null = null
let requestGeneration = 0
let disposed = false

const sortOptions: SelectOption<DocumentLibrarySort>[] = [
    { value: 'recent_added', label: 'Recently added' },
    { value: 'name_asc', label: 'Title A–Z' },
    { value: 'recent_verified', label: 'Recently verified' },
]
const hasDraftChanges = computed(
    () =>
        draftSort.value !== appliedQuery.value.sort ||
        draftFilters.value.destinationId !== appliedQuery.value.destinationId ||
        draftFilters.value.publisherId !== appliedQuery.value.publisherId ||
        draftFilters.value.documentType !== appliedQuery.value.documentType ||
        draftFilters.value.format !== appliedQuery.value.format,
)
const visibleCount = computed(() => response.value?.items.length ?? 0)
const hasFilterOptions = computed(() =>
    Object.values(filterOptions.value).some((items) => items.length > 0),
)

function optionsWithCurrent(
    options: SelectOption<string>[],
    currentValue: string | null,
): SelectOption<string>[] {
    if (!currentValue || options.some((option) => option.value === currentValue)) return options
    return [...options, { value: currentValue, label: `Unavailable option (${currentValue})` }]
}

const publisherOptions = computed(() =>
    optionsWithCurrent(filterOptions.value.publishers, draftFilters.value.publisherId),
)
const destinationOptions = computed(() =>
    optionsWithCurrent(filterOptions.value.destinations, draftFilters.value.destinationId),
)
const documentTypeOptions = computed(() =>
    optionsWithCurrent(filterOptions.value.documentTypes, draftFilters.value.documentType),
)
const formatOptions = computed(() =>
    optionsWithCurrent(filterOptions.value.formats, draftFilters.value.format),
)

function cancelRequest() {
    requestGeneration += 1
    requestController?.abort()
    requestController = null
    isLoading.value = false
}

async function loadPage(query: DocumentLibraryQuery) {
    cancelRequest()
    const generation = requestGeneration
    const controller = new AbortController()
    requestController = controller
    isLoading.value = true
    error.value = null
    response.value = null

    try {
        response.value = await documentLibraryService.list(query, controller.signal)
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
                          message: "We couldn't load these documents. Please try again.",
                      })
        }
    } finally {
        if (!disposed && generation === requestGeneration) isLoading.value = false
    }
}

function applyRouteState() {
    if (route.name !== 'documents') {
        routeError.value = null
        cancelRequest()
        return
    }
    const parsed = parseDocumentLibraryRouteQuery(route.query)
    routeError.value = parsed.error
    response.value = null
    error.value = null
    cancelRequest()
    if (parsed.error) return

    appliedQuery.value = parsed.query
    draftQuery.value = parsed.query.q
    draftSort.value = parsed.query.sort
    draftFilters.value = {
        destinationId: parsed.query.destinationId,
        publisherId: parsed.query.publisherId,
        documentType: parsed.query.documentType,
        format: parsed.query.format,
    }
    void loadPage(parsed.query)
}

watch(() => route.fullPath, applyRouteState, { immediate: true })

async function loadFilterOptions() {
    isLoadingOptions.value = true
    try {
        filterOptions.value = await documentLibraryService.getFilterOptions()
    } catch {
        filterOptions.value = EMPTY_DOCUMENT_LIBRARY_FILTERS
    } finally {
        isLoadingOptions.value = false
    }
}

void loadFilterOptions()

onBeforeUnmount(() => {
    disposed = true
    cancelRequest()
})

async function navigateToQuery(query: DocumentLibraryQuery) {
    const routeQuery = serializeDocumentLibraryRouteQuery(query)
    const target = router.resolve({ name: 'documents', query: routeQuery })
    if (target.fullPath !== route.fullPath) {
        await router.push({ name: 'documents', query: routeQuery })
    }
}

async function submitMetadataSearch() {
    await navigateToQuery({ ...appliedQuery.value, q: draftQuery.value.trim(), page: 1 })
}

async function applyFilters() {
    await navigateToQuery({
        ...appliedQuery.value,
        sort: draftSort.value,
        ...draftFilters.value,
        page: 1,
    })
}

function clearDraftFilters() {
    draftFilters.value = {
        destinationId: null,
        publisherId: null,
        documentType: null,
        format: null,
    }
    draftSort.value = DEFAULT_DOCUMENT_LIBRARY_QUERY.sort
}

function discardDraftFilters() {
    draftFilters.value = {
        destinationId: appliedQuery.value.destinationId,
        publisherId: appliedQuery.value.publisherId,
        documentType: appliedQuery.value.documentType,
        format: appliedQuery.value.format,
    }
    draftSort.value = appliedQuery.value.sort
}

async function removeFilter(field: keyof typeof draftFilters.value) {
    const next = { ...appliedQuery.value, [field]: null, page: 1 }
    await navigateToQuery(next)
}

async function changePage(page: number) {
    if (!Number.isSafeInteger(page) || page < 1) return
    await navigateToQuery({ ...appliedQuery.value, page })
}

async function retry() {
    await loadPage(appliedQuery.value)
}

async function handoffToSearch() {
    const q = appliedQuery.value.q.trim()
    await router.push({
        name: 'search',
        query: q ? { q, type: 'documents' } : { type: 'documents' },
    })
}

const activeFilters = computed(
    () =>
        [
            [
                'publisherId',
                'Publisher',
                appliedQuery.value.publisherId,
                filterOptions.value.publishers,
            ],
            [
                'documentType',
                'Document type',
                appliedQuery.value.documentType,
                filterOptions.value.documentTypes,
            ],
            [
                'destinationId',
                'Destination ID',
                appliedQuery.value.destinationId,
                filterOptions.value.destinations,
            ],
            ['format', 'Format', appliedQuery.value.format, filterOptions.value.formats],
        ] as const,
)
</script>

<template>
    <main class="document-library" aria-labelledby="document-library-title">
        <section class="document-library__intro">
            <PageContainer>
                <BaseBreadcrumb
                    :items="[{ label: 'Home', to: { name: 'home' } }, { label: 'Documents' }]"
                />
                <p class="document-library__eyebrow">Behind every discovery</p>
                <h1 id="document-library-title">Document Library.</h1>
                <p class="document-library__intro-copy">
                    Explore the publications, research and supporting materials behind our
                    destinations.
                </p>
            </PageContainer>
        </section>

        <PageContainer>
            <section class="document-library__content" aria-label="Document metadata library">
                <form class="document-library__search" @submit.prevent="submitMetadataSearch">
                    <FormField id="document-metadata-query" label="Search document metadata">
                        <template #default="{ controlProps }">
                            <BaseInput
                                v-bind="controlProps"
                                v-model="draftQuery"
                                placeholder="Search document metadata"
                                autocomplete="off"
                            />
                        </template>
                    </FormField>
                    <BaseButton type="submit" variant="primary">Search metadata</BaseButton>
                </form>

                <section
                    class="document-library__handoff"
                    aria-labelledby="document-search-handoff-title"
                >
                    <div>
                        <h2 id="document-search-handoff-title">
                            Looking for information inside documents?
                        </h2>
                        <p>Search document content with the existing retrieval interface.</p>
                    </div>
                    <BaseButton variant="outline" @click="handoffToSearch"
                        >Search document content</BaseButton
                    >
                </section>

                <form class="document-library__filters" @submit.prevent="applyFilters">
                    <h2>Filter and sort documents</h2>
                    <p
                        v-if="isLoadingOptions"
                        class="document-library__options-status"
                        role="status"
                    >
                        Loading filter choices…
                    </p>
                    <p
                        v-else-if="!isDevelopmentMock && !hasFilterOptions"
                        class="document-library__options-status"
                    >
                        Filter choices are unavailable until the document metadata service provides
                        them.
                    </p>
                    <div class="document-library__filter-grid">
                        <FormField id="document-publisher" label="Publisher">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    v-model="draftFilters.publisherId"
                                    placeholder="All publishers"
                                    :options="publisherOptions"
                                    :disabled="publisherOptions.length === 0"
                                />
                            </template>
                        </FormField>
                        <FormField id="document-type" label="Document type">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    v-model="draftFilters.documentType"
                                    placeholder="All document types"
                                    :options="documentTypeOptions"
                                    :disabled="documentTypeOptions.length === 0"
                                />
                            </template>
                        </FormField>
                        <FormField id="document-destination" label="Associated destination">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    v-model="draftFilters.destinationId"
                                    placeholder="All destinations"
                                    :options="destinationOptions"
                                    :disabled="destinationOptions.length === 0"
                                />
                            </template>
                        </FormField>
                        <FormField id="document-format" label="Format">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    v-model="draftFilters.format"
                                    placeholder="All formats"
                                    :options="formatOptions"
                                    :disabled="formatOptions.length === 0"
                                />
                            </template>
                        </FormField>
                        <FormField id="document-sort" label="Sort by">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    v-model="draftSort"
                                    :options="sortOptions"
                                />
                            </template>
                        </FormField>
                    </div>
                    <div class="document-library__filter-actions">
                        <BaseButton variant="outline" type="button" @click="clearDraftFilters"
                            >Clear filters</BaseButton
                        >
                        <BaseButton
                            variant="text"
                            type="button"
                            :disabled="!hasDraftChanges"
                            @click="discardDraftFilters"
                            >Discard changes</BaseButton
                        >
                        <BaseButton variant="primary" type="submit" :disabled="!hasDraftChanges"
                            >Apply filters</BaseButton
                        >
                    </div>
                </form>

                <ul
                    v-if="activeFilters.some(([, , value]) => value)"
                    class="document-library__active-filters"
                    aria-label="Applied filters"
                >
                    <li v-for="[field, label, value] in activeFilters" :key="field">
                        <span
                            >{{ label }}:
                            {{
                                filterOptions[
                                    field === 'publisherId'
                                        ? 'publishers'
                                        : field === 'documentType'
                                          ? 'documentTypes'
                                          : field === 'destinationId'
                                            ? 'destinations'
                                            : 'formats'
                                ].find((option) => option.value === value)?.label ??
                                `Unavailable option (${value})`
                            }}</span
                        >
                        <BaseButton
                            variant="text"
                            size="small"
                            :aria-label="`Remove ${label} filter`"
                            @click="removeFilter(field)"
                            >Remove</BaseButton
                        >
                    </li>
                </ul>

                <p v-if="isDevelopmentMock" class="document-library__demo-note" role="note">
                    Development-only synthetic document examples. They are not real tourism
                    publications.
                </p>

                <ErrorState
                    v-if="routeError"
                    title="Document URL is invalid"
                    :description="routeError.message"
                />
                <div
                    v-else-if="isLoading"
                    class="document-library__loading"
                    role="status"
                    aria-live="polite"
                >
                    <span class="sr-only">Loading documents…</span>
                    <div
                        v-for="index in 4"
                        :key="index"
                        class="document-library__skeleton"
                        aria-hidden="true"
                    >
                        <BaseSkeleton shape="rectangle" width="3rem" height="3rem" />
                        <div>
                            <BaseSkeleton width="55%" height="1.5rem" /><BaseSkeleton
                                width="35%"
                            /><BaseSkeleton width="85%" />
                        </div>
                    </div>
                </div>
                <ErrorState
                    v-else-if="error"
                    title="Document library unavailable"
                    :description="error.message"
                    :retry-label="error.retryable ? 'Try again' : undefined"
                    @retry="retry"
                />
                <template v-else-if="response">
                    <p class="document-library__summary" aria-live="polite">
                        Showing {{ visibleCount }} of {{ response.pagination.totalItems }} documents
                    </p>
                    <EmptyState
                        v-if="response.items.length === 0"
                        title="No supporting documents match this search."
                        description="Try another metadata query or clear one or more filters."
                    />
                    <ul v-else class="document-library__list" aria-label="Supporting documents">
                        <DocumentListItem
                            v-for="document in response.items"
                            :key="document.id"
                            :document="document"
                        />
                    </ul>
                    <p
                        v-if="
                            response.pagination.totalPages > 0 &&
                            appliedQuery.page > response.pagination.totalPages
                        "
                        class="document-library__page-out-of-range"
                    >
                        This page is beyond the available results.
                        <BaseButton variant="text" @click="changePage(1)"
                            >Return to the first page</BaseButton
                        >
                    </p>
                    <BasePagination
                        v-if="response.pagination.totalPages > 1"
                        :current-page="appliedQuery.page"
                        :total-pages="response.pagination.totalPages"
                        :disabled="isLoading"
                        label="Document library pages"
                        @page-change="changePage"
                    />
                </template>
            </section>
        </PageContainer>
    </main>
</template>

<style scoped>
.document-library__intro {
    padding-block: var(--space-6);
    background: var(--semantic-surface-story);
}
.document-library__eyebrow {
    margin: var(--space-3) 0 var(--space-1);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}
.document-library__intro h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-primary);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}
.document-library__intro-copy {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}
.document-library__content {
    display: grid;
    gap: var(--space-6);
    padding-block: var(--space-8) var(--space-16);
}
.document-library__search {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--space-3);
}
.document-library__handoff {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4);
    background: var(--semantic-surface-secondary);
}
.document-library__handoff h2,
.document-library__filters h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}
.document-library__handoff p {
    margin: var(--space-1) 0 0;
    color: var(--semantic-text-secondary);
}
.document-library__filters {
    display: grid;
    gap: var(--space-4);
}
.document-library__options-status {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}
.document-library__filter-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--space-4);
}
.document-library__filter-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
}
.document-library__active-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
}
.document-library__active-filters li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}
.document-library__demo-note {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-secondary);
}
.document-library__summary {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.document-library__list {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
}
.document-library__list li + li {
    border-top: 1px solid var(--semantic-border-decorative);
}
.document-library__loading {
    display: grid;
    gap: var(--space-4);
}
.document-library__skeleton {
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr);
    gap: var(--space-4);
    padding-block: var(--space-5);
}
.document-library__skeleton > div {
    display: grid;
    align-content: start;
    gap: var(--space-3);
}
.document-library__page-out-of-range {
    color: var(--semantic-text-secondary);
}
@media (max-width: 63.999rem) {
    .document-library__filter-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
@media (max-width: 39.999rem) {
    .document-library__intro {
        padding-block: var(--space-5);
    }
    .document-library__content {
        gap: var(--space-5);
        padding-block: var(--space-6) var(--space-10);
    }
    .document-library__search {
        grid-template-columns: 1fr;
    }
    .document-library__filter-grid {
        grid-template-columns: 1fr;
    }
    .document-library__handoff {
        align-items: flex-start;
    }
    .document-library__filter-actions {
        display: grid;
        grid-template-columns: 1fr;
    }
}
</style>
