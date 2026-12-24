<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import BaseTabs from '@/components/common/BaseTabs.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import FormField from '@/components/common/FormField.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import DocumentReaderMetadata from '@/components/documents/DocumentReaderMetadata.vue'
import SearchSnippet from '@/components/search/SearchSnippet.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { ServiceError } from '@/services/apiError'
import { documentReaderService } from '@/services/documentReaderService'
import { passageOffsetsAreValid } from '@/utils/documentPassageOffsets'
import { passageFragment, passageIdFromFragment } from '@/utils/documentReaderRoute'
import type {
    DocumentPassage,
    DocumentPassagePage,
    DocumentReaderRecord,
    DocumentVersionSummary,
} from '@/types/document-reader.types'
import type { SelectOption } from '@/types/form.types'

const route = useRoute()
const router = useRouter()
const document = ref<DocumentReaderRecord | null>(null)
const versions = ref<DocumentVersionSummary[]>([])
const passages = ref<DocumentPassagePage | null>(null)
const selectedTab = ref('reading')
const passagePage = ref(1)
const isLoading = ref(false)
const isLoadingVersions = ref(false)
const isLoadingPassages = ref(false)
const isLoadingTechnical = ref(false)
const error = ref<ServiceError | null>(null)
const versionsError = ref<ServiceError | null>(null)
const passagesError = ref<ServiceError | null>(null)
const technicalError = ref<ServiceError | null>(null)
const technical = ref<DocumentReaderRecord['technical']>(null)
const selectedPassageId = ref<string | null>(null)
const resolvedPassage = ref<DocumentPassage | null>(null)
const isDevelopmentMock = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'
let documentController: AbortController | null = null
let versionsController: AbortController | null = null
let passagesController: AbortController | null = null
let technicalController: AbortController | null = null
let exactPassageController: AbortController | null = null
let generation = 0
const originalTitle = window.document.title

const documentId = computed(() => String(route.params.documentId ?? ''))
const requestedVersion = computed(() => {
    const raw = route.query.version
    if (raw === undefined) return { value: null, error: null as string | null }
    if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
        return { value: null, error: 'The requested document version is invalid.' }
    }
    return { value: Number(raw), error: null }
})
const readerError = computed(() => error.value)
const readerErrorTitle = computed(() => {
    if (readerError.value?.httpStatus === 403) return 'Document access is restricted'
    if (readerError.value?.httpStatus === 404) return 'Document unavailable'
    if (readerError.value?.kind === 'invalid-request') return 'Invalid document request'
    if (readerError.value?.kind === 'config') return 'Document reader unavailable'
    return 'Document could not be loaded'
})
const passageErrorTitle = computed(() => {
    if (passagesError.value?.httpStatus === 403) return 'Passage access is restricted'
    if (passagesError.value?.httpStatus === 404) return 'Passage not found'
    return 'Passages could not be loaded'
})
const versionOptions = computed<SelectOption<number>[]>(() =>
    versions.value.map((item) => ({
        value: item.versionNumber,
        label: `Version ${item.versionNumber}${item.publicationDate ? ` · ${item.publicationDate}` : ''}`,
    })),
)
const tabItems = [
    { id: 'reading', label: 'Reading' },
    { id: 'passages', label: 'Passages' },
    { id: 'technical', label: 'Technical' },
]
const recordUnavailable = computed(() =>
    readerError.value?.httpStatus === 404
        ? requestedVersion.value.value === null
            ? 'The requested document could not be found.'
            : `Version ${requestedVersion.value.value} is unavailable. No other version was substituted.`
        : null,
)
const permissionMessage = computed(() => {
    if (!document.value) return ''
    if (document.value.displayPermission === 'restricted')
        return 'Access to this document is restricted.'
    if (document.value.displayPermission === 'link_only')
        return 'Local document text is not available for display.'
    if (document.value.displayPermission === 'excerpts')
        return 'Only authorized excerpts are available.'
    return 'Original extracted text is unavailable for this version.'
})
const contentParagraphs = computed(() =>
    document.value?.content === null || document.value?.content === undefined
        ? []
        : document.value.content.split(/\n{2,}/),
)
const currentVersion = computed(() => document.value?.versionNumber ?? null)
const metadataDisclosure = computed(() => document.value?.displayPermission !== 'restricted')

function hasValidOriginalOffsets(passage: DocumentPassage): boolean {
    return (
        document.value?.displayPermission === 'full_text' &&
        document.value.content !== null &&
        passage.charStart !== null &&
        passage.charEnd !== null &&
        passageOffsetsAreValid(passage, document.value.content)
    )
}

function passageLocation(passage: DocumentPassage): string | null {
    const labels: string[] = []
    if (passage.pageStart !== null) {
        labels.push(
            passage.pageEnd !== null && passage.pageEnd !== passage.pageStart
                ? `Pages ${passage.pageStart}–${passage.pageEnd}`
                : `Page ${passage.pageStart}`,
        )
    }
    if (passage.lineStart !== null) {
        labels.push(
            passage.lineEnd !== null && passage.lineEnd !== passage.lineStart
                ? `Lines ${passage.lineStart}–${passage.lineEnd}`
                : `Line ${passage.lineStart}`,
        )
    }
    return labels.length ? labels.join(' · ') : null
}

function classifyError(cause: unknown): ServiceError {
    return cause instanceof ServiceError
        ? cause
        : new ServiceError({
              kind: 'unexpected',
              message: "We couldn't load this document. Please try again.",
          })
}

function abortRequests() {
    generation += 1
    for (const controller of [
        documentController,
        versionsController,
        passagesController,
        technicalController,
        exactPassageController,
    ]) {
        controller?.abort()
    }
    documentController = null
    versionsController = null
    passagesController = null
    technicalController = null
    exactPassageController = null
    isLoading.value = false
    isLoadingVersions.value = false
    isLoadingPassages.value = false
    isLoadingTechnical.value = false
}

function routeHashPassage(): string | null {
    if (!route.hash.startsWith('#passage-')) return null
    const raw = route.hash.slice('#passage-'.length)
    try {
        const decoded = decodeURIComponent(raw)
        return decoded.trim() ? decoded : null
    } catch {
        return null
    }
}

async function loadVersions(id: string, activeGeneration: number, signal: AbortSignal) {
    isLoadingVersions.value = true
    versionsError.value = null
    try {
        const available = await documentReaderService.getVersions(id, signal)
        if (generation === activeGeneration && !signal.aborted) versions.value = available
    } catch (cause) {
        if (
            generation === activeGeneration &&
            !(cause instanceof ServiceError && cause.kind === 'cancelled')
        ) {
            versionsError.value = classifyError(cause)
        }
    } finally {
        if (generation === activeGeneration) isLoadingVersions.value = false
    }
}

async function loadDocument() {
    abortRequests()
    const activeGeneration = generation
    document.value = null
    versions.value = []
    passages.value = null
    technical.value = null
    error.value = null
    versionsError.value = null
    passagesError.value = null
    technicalError.value = null
    selectedPassageId.value = null
    resolvedPassage.value = null
    passagePage.value = 1
    selectedTab.value = routeHashPassage() ? 'passages' : 'reading'

    if (requestedVersion.value.error) {
        error.value = new ServiceError({
            kind: 'invalid-request',
            message: requestedVersion.value.error,
        })
        return
    }
    if (!documentId.value.trim()) {
        error.value = new ServiceError({
            kind: 'invalid-request',
            message: 'A document identifier is required.',
        })
        return
    }

    const controller = new AbortController()
    documentController = controller
    isLoading.value = true
    try {
        const record = await documentReaderService.getDocument(
            { documentId: documentId.value, versionNumber: requestedVersion.value.value },
            controller.signal,
        )
        if (generation !== activeGeneration || controller.signal.aborted) return
        document.value = record
        window.document.title = `${record.title} | Beyond Angkor`
        const versionController = new AbortController()
        versionsController = versionController
        void loadVersions(documentId.value, activeGeneration, versionController.signal)
        if (routeHashPassage()) void resolvePassage(routeHashPassage()!, activeGeneration)
    } catch (cause) {
        if (
            generation === activeGeneration &&
            !(cause instanceof ServiceError && cause.kind === 'cancelled')
        ) {
            error.value = classifyError(cause)
        }
    } finally {
        if (generation === activeGeneration) isLoading.value = false
    }
}

async function loadPassagePage(page: number) {
    if (
        !document.value ||
        (document.value.displayPermission !== 'full_text' &&
            document.value.displayPermission !== 'excerpts')
    )
        return
    passagesController?.abort()
    const controller = new AbortController()
    passagesController = controller
    isLoadingPassages.value = true
    passagesError.value = null
    try {
        const response = await documentReaderService.getPassages(
            {
                documentId: document.value.documentId,
                versionNumber: document.value.versionNumber,
                documentVersionId: document.value.documentVersionId,
                page,
            },
            controller.signal,
        )
        if (controller.signal.aborted) return
        if (
            response.items.some(
                (item) =>
                    item.documentId !== document.value?.documentId ||
                    item.documentVersionId !== document.value?.documentVersionId ||
                    item.versionNumber !== document.value?.versionNumber,
            )
        ) {
            throw new ServiceError({
                kind: 'invalid-response',
                message: 'The document service returned passages for another version.',
            })
        }
        const resolved = resolvedPassage.value
        const items =
            resolved && !response.items.some((item) => item.passageId === resolved.passageId)
                ? [...response.items, resolved].sort(
                      (first, second) => first.passageOrder - second.passageOrder,
                  )
                : response.items
        passages.value = { ...response, items }
        passagePage.value = page
    } catch (cause) {
        if (!(cause instanceof ServiceError && cause.kind === 'cancelled'))
            passagesError.value = classifyError(cause)
    } finally {
        if (!controller.signal.aborted) isLoadingPassages.value = false
    }
}

async function resolvePassage(passageId: string, activeGeneration = generation) {
    if (!document.value) return
    if (
        document.value.displayPermission !== 'full_text' &&
        document.value.displayPermission !== 'excerpts'
    ) {
        passagesError.value = new ServiceError({
            kind: 'http',
            httpStatus: document.value.displayPermission === 'restricted' ? 403 : 404,
            message:
                document.value.displayPermission === 'restricted'
                    ? 'Access to this passage is restricted.'
                    : 'This document version does not permit local passage display.',
        })
        selectedTab.value = 'passages'
        return
    }
    exactPassageController?.abort()
    const controller = new AbortController()
    exactPassageController = controller
    passagesError.value = null
    try {
        const exactPassageId = passageIdFromFragment(document.value.documentVersionId, passageId)
        if (!exactPassageId) {
            throw new ServiceError({
                kind: 'invalid-request',
                message: 'The passage reference does not match this version.',
            })
        }
        const passage = await documentReaderService.getPassage(exactPassageId, controller.signal)
        if (controller.signal.aborted || generation !== activeGeneration || !document.value) return
        if (
            passage.documentId !== document.value.documentId ||
            passage.documentVersionId !== document.value.documentVersionId ||
            passage.versionNumber !== document.value.versionNumber
        ) {
            throw new ServiceError({
                kind: 'invalid-response',
                message: 'This passage does not belong to the selected document version.',
            })
        }
        selectedPassageId.value = passage.passageId
        resolvedPassage.value = passage
        selectedTab.value = 'passages'
        if (!passages.value) {
            await loadPassagePage(1)
        } else if (
            passages.value &&
            !passages.value.items.some((item) => item.passageId === passage.passageId)
        ) {
            passages.value = {
                ...passages.value,
                items: [...passages.value.items, passage].sort(
                    (a, b) => a.passageOrder - b.passageOrder,
                ),
            }
        }
        await nextTick()
        const target = window.document.getElementById(`passage-${passage.passageId}`)
        target?.scrollIntoView({
            block: 'start',
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'auto'
                : 'smooth',
        })
    } catch (cause) {
        if (
            !controller.signal.aborted &&
            generation === activeGeneration &&
            !(cause instanceof ServiceError && cause.kind === 'cancelled')
        ) {
            passagesError.value = classifyError(cause)
        }
    }
}

function openTechnicalTab(tab: string) {
    selectedTab.value = tab
    if (tab !== 'technical' || !document.value || technical.value || isLoadingTechnical.value)
        return
    if (document.value.technicalDisclosure !== 'permitted') return
    const controller = new AbortController()
    technicalController = controller
    isLoadingTechnical.value = true
    technicalError.value = null
    void documentReaderService
        .getTechnical(
            { documentId: document.value.documentId, versionNumber: document.value.versionNumber },
            controller.signal,
        )
        .then((result) => {
            if (!controller.signal.aborted) technical.value = result
        })
        .catch((cause: unknown) => {
            if (
                !controller.signal.aborted &&
                !(cause instanceof ServiceError && cause.kind === 'cancelled')
            )
                technicalError.value = classifyError(cause)
        })
        .finally(() => {
            if (!controller.signal.aborted) isLoadingTechnical.value = false
        })
}

async function selectVersion(value: number | null) {
    if (value === null || value === currentVersion.value) return
    await router.push({
        name: 'document-details',
        params: { documentId: documentId.value },
        query: {
            ...(typeof route.query.q === 'string' ? { q: route.query.q } : {}),
            version: String(value),
        },
    })
}

function retry() {
    if (readerError.value?.retryable) void loadDocument()
}

function retryPassages() {
    if (passagesError.value?.retryable && routeHashPassage())
        void resolvePassage(routeHashPassage()!)
    else if (passagesError.value?.retryable) void loadPassagePage(passagePage.value)
    else if (passagesError.value?.httpStatus === 404 && routeHashPassage())
        void resolvePassage(routeHashPassage()!)
}

watch(
    () => [route.params.documentId, route.query.version],
    () => void loadDocument(),
    { immediate: true },
)
watch(
    () => route.hash,
    (hash) => {
        const passageId = routeHashPassage()
        if (hash && passageId && document.value) void resolvePassage(passageId)
    },
)
watch(selectedTab, (tab) => {
    if (tab === 'passages' && !passages.value && !isLoadingPassages.value && !passagesError.value)
        void loadPassagePage(1)
})
watch(document, async (record) => {
    if (!record) return
    await nextTick()
    if (routeHashPassage()) return
    window.document.title = `${record.title} | Beyond Angkor`
})

onBeforeUnmount(() => {
    abortRequests()
    window.document.title = originalTitle
})

const breadcrumbItems = computed(() => [
    { label: 'Home', to: { name: 'home' } },
    { label: 'Documents', to: { name: 'documents' } },
    { label: document.value?.title ?? 'Document' },
])
</script>

<template>
    <PageContainer>
        <section class="document-reader" aria-label="Document reader">
            <BaseBreadcrumb :items="breadcrumbItems" />
            <p v-if="isDevelopmentMock" class="document-reader__demo-note">
                Synthetic document reader demonstration. This is not source research content.
            </p>
            <div v-if="isLoading" class="document-reader__loading" role="status">
                <span class="sr-only">Loading document</span>
                <BaseSkeleton v-for="line in 7" :key="line" />
            </div>
            <ErrorState
                v-else-if="readerError"
                :title="recordUnavailable ? 'Document unavailable' : readerErrorTitle"
                :description="recordUnavailable ?? readerError.message"
            >
                <template #action>
                    <div class="document-reader__error-actions">
                        <BaseButton v-if="readerError.retryable" variant="outline" @click="retry">
                            Try again
                        </BaseButton>
                        <RouterLink :to="{ name: 'documents' }">Return to Documents</RouterLink>
                    </div>
                </template>
            </ErrorState>
            <article v-else-if="document" class="document-reader__article">
                <header class="document-reader__heading">
                    <p
                        v-if="document.documentType || document.format"
                        class="document-reader__eyebrow"
                    >
                        {{ [document.documentType, document.format].filter(Boolean).join(' · ') }}
                    </p>
                    <h1>{{ document.title }}</h1>
                    <p
                        v-if="metadataDisclosure && document.publisher"
                        class="document-reader__byline"
                    >
                        {{ document.publisher
                        }}<span v-if="document.author"> · {{ document.author }}</span>
                    </p>
                    <div class="document-reader__version-control">
                        <FormField id="reader-version" label="Document version">
                            <template #default="{ controlProps }">
                                <BaseSelect
                                    v-bind="controlProps"
                                    :model-value="currentVersion"
                                    :options="versionOptions"
                                    :disabled="isLoadingVersions || versionOptions.length < 2"
                                    @update:model-value="selectVersion"
                                />
                            </template>
                        </FormField>
                        <p v-if="versionsError" class="document-reader__muted">
                            Version list is unavailable. Showing the returned version
                            {{ document.versionNumber }}.
                        </p>
                    </div>
                </header>

                <details class="document-reader__mobile-metadata">
                    <summary>Document information</summary>
                    <DocumentReaderMetadata :document="document" />
                </details>

                <div class="document-reader__layout">
                    <section class="document-reader__main" aria-label="Document content">
                        <BaseTabs
                            :items="tabItems"
                            :model-value="selectedTab"
                            label="Document reader views"
                            @update:model-value="openTechnicalTab"
                        >
                            <template #panel-reading>
                                <div
                                    v-if="document.displayPermission === 'restricted'"
                                    class="document-reader__restricted"
                                    role="status"
                                >
                                    <h2>Document access is restricted</h2>
                                    <p>
                                        Only the public metadata permitted for this item is shown.
                                    </p>
                                </div>
                                <div
                                    v-else-if="document.displayPermission === 'link_only'"
                                    class="document-reader__notice"
                                    role="status"
                                >
                                    <h2>Text is not available here</h2>
                                    <p>{{ permissionMessage }}</p>
                                </div>
                                <div
                                    v-else-if="document.displayPermission === 'excerpts'"
                                    class="document-reader__notice"
                                    role="status"
                                >
                                    <h2>Authorized excerpts only</h2>
                                    <p>
                                        {{ permissionMessage }} Open the Passages tab to read them.
                                    </p>
                                </div>
                                <div
                                    v-else-if="!document.content"
                                    class="document-reader__notice"
                                    role="status"
                                >
                                    <h2>Original text is unavailable</h2>
                                    <p>{{ permissionMessage }}</p>
                                </div>
                                <div v-else class="document-reader__content">
                                    <h2>Original extracted text</h2>
                                    <p v-for="(paragraph, index) in contentParagraphs" :key="index">
                                        {{ paragraph }}
                                    </p>
                                </div>
                            </template>
                            <template #panel-passages>
                                <div
                                    v-if="
                                        document.displayPermission === 'restricted' ||
                                        document.displayPermission === 'link_only'
                                    "
                                    class="document-reader__notice"
                                    role="status"
                                >
                                    <h2>Passages are unavailable</h2>
                                    <p>
                                        {{
                                            document.displayPermission === 'restricted'
                                                ? 'Passage access is restricted.'
                                                : 'This permission does not allow local passage display.'
                                        }}
                                    </p>
                                </div>
                                <div
                                    v-else-if="isLoadingPassages"
                                    class="document-reader__loading"
                                    role="status"
                                >
                                    <span class="sr-only">Loading passages</span>
                                    <BaseSkeleton v-for="line in 5" :key="line" />
                                </div>
                                <ErrorState
                                    v-else-if="passagesError"
                                    :title="passageErrorTitle"
                                    :description="passagesError.message"
                                >
                                    <template #action>
                                        <div class="document-reader__error-actions">
                                            <BaseButton
                                                v-if="passagesError.retryable"
                                                variant="outline"
                                                @click="retryPassages"
                                            >
                                                Try again
                                            </BaseButton>
                                            <RouterLink :to="{ name: 'documents' }"
                                                >Return to Documents</RouterLink
                                            >
                                        </div>
                                    </template>
                                </ErrorState>
                                <EmptyState
                                    v-else-if="passages && passages.totalItems === 0"
                                    title="No passages are available"
                                    description="No authorized passages were returned for this version."
                                />
                                <div v-else-if="passages" class="document-reader__passages">
                                    <p class="document-reader__muted">
                                        {{ passages.totalItems }} passages · Page
                                        {{ passages.page }} of {{ passages.totalPages }}
                                    </p>
                                    <article
                                        v-for="passage in passages.items"
                                        :id="`passage-${passageFragment(document.documentVersionId, passage.passageId) ?? passage.passageId}`"
                                        :key="passage.passageId"
                                        class="document-reader__passage"
                                        :class="{
                                            'is-selected': selectedPassageId === passage.passageId,
                                        }"
                                        :aria-current="
                                            selectedPassageId === passage.passageId
                                                ? 'location'
                                                : undefined
                                        "
                                        tabindex="-1"
                                    >
                                        <h2>
                                            {{
                                                passage.heading ?? `Passage ${passage.passageOrder}`
                                            }}
                                        </h2>
                                        <SearchSnippet
                                            v-if="passage.text !== null"
                                            :text="passage.text"
                                            :highlights="passage.highlightSpans"
                                        />
                                        <p v-else class="document-reader__muted">
                                            Passage text is not available for display.
                                        </p>
                                        <p
                                            v-if="passageLocation(passage)"
                                            class="document-reader__muted"
                                        >
                                            {{ passageLocation(passage) }}
                                        </p>
                                        <p
                                            v-if="hasValidOriginalOffsets(passage)"
                                            class="document-reader__muted"
                                        >
                                            Original text character offsets
                                            {{ passage.charStart }}–{{ passage.charEnd }}
                                            (Unicode code points, end exclusive)
                                        </p>
                                    </article>
                                    <BasePagination
                                        :current-page="passages.page"
                                        :total-pages="passages.totalPages"
                                        label="Passage pages"
                                        @page-change="loadPassagePage"
                                    />
                                </div>
                                <p v-else class="document-reader__muted">
                                    Select Passages to load authorized excerpts for this exact
                                    version.
                                </p>
                            </template>
                            <template #panel-technical>
                                <div
                                    v-if="document.technicalDisclosure !== 'permitted'"
                                    class="document-reader__notice"
                                    role="status"
                                >
                                    <h2>Technical details are unavailable</h2>
                                    <p>
                                        Permission to disclose preprocessing details for this
                                        version was not provided.
                                    </p>
                                </div>
                                <div
                                    v-else-if="isLoadingTechnical"
                                    class="document-reader__loading"
                                    role="status"
                                >
                                    <span class="sr-only">Loading technical details</span>
                                    <BaseSkeleton v-for="line in 4" :key="line" />
                                </div>
                                <ErrorState
                                    v-else-if="technicalError"
                                    title="Technical details could not be loaded"
                                    :description="technicalError.message"
                                    :retry-label="
                                        technicalError.retryable ? 'Try again' : undefined
                                    "
                                    @retry="openTechnicalTab('technical')"
                                />
                                <div v-else-if="technical" class="document-reader__technical">
                                    <p class="document-reader__demo-note">
                                        Synthetic technical demonstration. These values are not
                                        output from the project backend.
                                    </p>
                                    <h2>Preprocessed representation</h2>
                                    <p v-if="technical.preprocessingVersion">
                                        Preprocessing version:
                                        <code>{{ technical.preprocessingVersion }}</code>
                                    </p>
                                    <p v-if="technical.tokenizationMethod">
                                        Tokenization: {{ technical.tokenizationMethod }}
                                    </p>
                                    <pre
                                        v-if="technical.processedText"
                                    ><code>{{ technical.processedText }}</code></pre>
                                    <ul v-if="technical.processedTokens">
                                        <li
                                            v-for="(token, index) in technical.processedTokens"
                                            :key="`${index}-${token}`"
                                        >
                                            <code>{{ token }}</code>
                                        </li>
                                    </ul>
                                    <p v-if="technical.indexVersion">
                                        Index version: <code>{{ technical.indexVersion }}</code>
                                    </p>
                                    <p v-if="technical.corpusVersion">
                                        Corpus version: <code>{{ technical.corpusVersion }}</code>
                                    </p>
                                    <p v-if="technical.wordCount !== null">
                                        Original word count: {{ technical.wordCount }}
                                    </p>
                                    <p v-if="technical.passageCount !== null">
                                        Passage count: {{ technical.passageCount }}
                                    </p>
                                    <p v-if="document.contentHash">
                                        Content hash: <code>{{ document.contentHash }}</code>
                                    </p>
                                    <p
                                        v-if="
                                            !technical.preprocessingVersion &&
                                            !technical.tokenizationMethod &&
                                            !technical.processedText &&
                                            !technical.processedTokens &&
                                            !technical.indexVersion &&
                                            !technical.corpusVersion &&
                                            technical.wordCount === null &&
                                            technical.passageCount === null &&
                                            !document.contentHash
                                        "
                                    >
                                        No technical metadata was supplied.
                                    </p>
                                </div>
                                <p v-else class="document-reader__muted">
                                    Authorized technical details were not supplied.
                                </p>
                            </template>
                        </BaseTabs>
                    </section>
                    <aside class="document-reader__sidebar" aria-label="Document metadata">
                        <DocumentReaderMetadata :document="document" />
                    </aside>
                </div>
                <section
                    v-if="document.relatedDestinations.length"
                    class="document-reader__related"
                    aria-labelledby="reader-related-title"
                >
                    <h2 id="reader-related-title">Associated destinations</h2>
                    <ul>
                        <li
                            v-for="destination in document.relatedDestinations"
                            :key="destination.id"
                        >
                            <RouterLink
                                :to="{
                                    name: 'destination-details',
                                    params: { slug: destination.slug },
                                }"
                                >{{ destination.nameEn }}</RouterLink
                            >
                        </li>
                    </ul>
                </section>
            </article>
        </section>
    </PageContainer>
</template>

<style scoped>
.document-reader {
    max-width: var(--layout-max-detail);
    margin-inline: auto;
    padding-block: var(--space-6) var(--space-12);
}
.document-reader__demo-note {
    margin: var(--space-4) 0;
    padding: var(--space-3) var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-secondary);
    font-size: var(--type-metadata-size);
}
.document-reader__article {
    min-width: 0;
}
.document-reader__heading {
    display: grid;
    gap: var(--space-3);
    padding-block: var(--space-6);
    padding-inline: var(--space-5);
    background: var(--semantic-surface-story);
}
.document-reader__heading h1 {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
    overflow-wrap: anywhere;
}
.document-reader__eyebrow,
.document-reader__byline,
.document-reader__muted {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.document-reader__version-control {
    display: flex;
    max-width: 24rem;
    align-items: end;
    gap: var(--space-3);
}
.document-reader__version-control :deep(.form-field) {
    flex: 1;
}
.document-reader__layout {
    display: grid;
    min-width: 0;
    grid-template-columns: minmax(0, 7fr) minmax(16rem, 3fr);
    gap: var(--space-6);
    align-items: start;
}
.document-reader__main,
.document-reader__sidebar {
    min-width: 0;
}
.document-reader__loading {
    display: grid;
    gap: var(--space-3);
}
.document-reader__error-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
}
.document-reader__sidebar {
    position: sticky;
    top: calc(var(--layout-header-height) + var(--space-4));
}
.document-reader__mobile-metadata {
    display: none;
}
.document-reader__content {
    max-width: var(--layout-max-reading);
    color: var(--semantic-text-primary);
    font-size: var(--type-body-size);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}
.document-reader__content h2,
.document-reader__passage h2,
.document-reader__technical h2 {
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}
.document-reader__content p {
    margin-block: 0 var(--space-4);
    white-space: pre-wrap;
}
.document-reader__notice,
.document-reader__restricted {
    padding: var(--space-5);
    background: var(--semantic-surface-secondary);
}
.document-reader__notice h2,
.document-reader__restricted h2 {
    margin: 0 0 var(--space-2);
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}
.document-reader__notice p,
.document-reader__restricted p {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.document-reader__technical code {
    overflow-wrap: anywhere;
    font-family: var(--font-family-technical);
}
.document-reader__passages {
    display: grid;
    gap: var(--space-4);
}
.document-reader__passage {
    scroll-margin-top: calc(var(--layout-header-height) + var(--space-4));
    padding-block: var(--space-4);
    border-bottom: 1px solid var(--semantic-border-decorative);
}
.document-reader__passage.is-selected {
    background: var(--semantic-evidence-highlight);
}
.document-reader__passage h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--type-h4-size);
}
.document-reader__technical {
    max-width: var(--layout-max-reading);
    overflow-wrap: anywhere;
}
.document-reader__technical pre {
    max-width: 100%;
    overflow-x: auto;
    padding: var(--space-3);
    background: var(--semantic-surface-secondary);
    white-space: pre-wrap;
}
.document-reader__technical ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0;
    list-style: none;
}
.document-reader__related {
    margin-top: var(--space-8);
}
.document-reader__related h2 {
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}
.document-reader__related ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    padding: 0;
    list-style: none;
}
@media (max-width: 63.999rem) {
    .document-reader__layout {
        grid-template-columns: minmax(0, 1fr);
    }
    .document-reader__sidebar {
        display: none;
    }
    .document-reader__mobile-metadata {
        display: block;
        margin-bottom: var(--space-4);
    }
    .document-reader__mobile-metadata summary {
        min-height: 44px;
        align-content: center;
        color: var(--semantic-link);
        cursor: pointer;
        text-decoration: underline;
    }
    .document-reader__mobile-metadata[open] .document-reader__metadata {
        margin-top: var(--space-2);
    }
}
@media (max-width: 39.999rem) {
    .document-reader {
        padding-block: var(--space-4) var(--space-8);
    }
    .document-reader__heading h1 {
    }
    .document-reader__version-control {
        display: grid;
        max-width: none;
        align-items: stretch;
    }
}
</style>
