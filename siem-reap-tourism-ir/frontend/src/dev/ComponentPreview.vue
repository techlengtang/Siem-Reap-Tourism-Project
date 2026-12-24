<script setup lang="ts">
import { Check, Plus, Search } from '@lucide/vue'
import { computed, nextTick, ref } from 'vue'

import BaseImage from '@/components/common/BaseImage.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LiveAnnouncer from '@/components/common/LiveAnnouncer.vue'
import DestinationCard from '@/components/destination/DestinationCard.vue'
import BaseCheckbox from '@/components/common/BaseCheckbox.vue'
import BaseIconButton from '@/components/common/BaseIconButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseRadio from '@/components/common/BaseRadio.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import FormField from '@/components/common/FormField.vue'
import BaseBottomSheet from '@/components/common/BaseBottomSheet.vue'
import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseDialog from '@/components/common/BaseDialog.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseTabs from '@/components/common/BaseTabs.vue'
import BaseTooltip from '@/components/common/BaseTooltip.vue'
import AlgorithmSelector from '@/components/search/AlgorithmSelector.vue'
import BooleanQueryHelper from '@/components/search/BooleanQueryHelper.vue'
import ResultModeSelector from '@/components/search/ResultModeSelector.vue'
import SearchFilters from '@/components/search/SearchFilters.vue'
import SearchResultsPanel from '@/components/search/SearchResultsPanel.vue'
import { useToast } from '@/composables/toastService'
import { useSearchStore } from '@/stores/useSearchStore'
import { SEARCH_MOCK_FILTER_OPTIONS } from '@/mocks/searchMockProvider'
import type { SelectOption } from '@/types/form.types'
import type { DestinationCardModel } from '@/types/destination.types'
import type {
    RetrievalMethod,
    SearchFilters as SearchFilterValues,
    SearchRequest,
    SearchResultType,
    SearchSort,
} from '@/types/search.types'
import { insertBooleanToken, type BooleanInsertionToken } from '@/utils/booleanQueryInsert'
import heroDesktopUrl from '@/assets/illustrations/hero/hero-siem-reap-desktop.webp'
import heroMobileUrl from '@/assets/illustrations/hero/hero-siem-reap-mobile.webp'
import decodeFailureUrl from '@/assets/fonts/licenses/plusjakartasans-OFL.txt?url'

const textValue = ref('Sample text')
const searchValue = ref('')
const searchMethod = ref<RetrievalMethod>('bm25')
const booleanDraft = ref('temple')
const booleanInput = ref<InstanceType<typeof BaseInput> | null>(null)
const selectValue = ref<string | null>('second')
const checkboxValue = ref(true)
const radioValue = ref<string | null>('option-a')
const activeTab = ref('overview')
const page = ref(1)
const dialogOpen = ref(false)
const sheetOpen = ref(false)
const appliedSelection = ref('All types')
const draftSelection = ref(appliedSelection.value)
const retryRequests = ref(0)
const announcementCount = ref(0)
const { showToast } = useToast()
const searchPreviewStore = useSearchStore()
const fixtureQuery = ref('fixture:all')
const fixtureMethod = ref<RetrievalMethod>('bm25')
const fixtureResultType = ref<SearchResultType>('destinations')
const fixtureSort = ref<SearchSort>('relevance')
const fixtureAppliedFilters = ref<SearchFilterValues>({
    categoryId: null,
    districtId: null,
    publisherId: null,
    documentTypeId: null,
})
const fixtureDraftFilters = ref<SearchFilterValues>({ ...fixtureAppliedFilters.value })
const fixtureHasSubmitted = ref(false)
const fixtureSortNotice = ref('')
const fixtureScenarios: SelectOption[] = [
    { value: 'fixture:all', label: 'Results with synthetic fixtures' },
    { value: 'fixture:evidence', label: 'Evidence, Unicode excerpt, and restricted access' },
    { value: 'fixture:empty', label: 'Successful empty response' },
    { value: 'fixture:invalid-boolean', label: 'Invalid Boolean request' },
    { value: 'fixture:unavailable', label: 'Unavailable service' },
    { value: 'fixture:failure', label: 'Retryable request failure' },
]

const hasUnappliedPreviewChanges = computed(() => {
    const response = searchPreviewStore.response
    if (!response) return false

    const appliedRequest = searchPreviewStore.request
    return (
        fixtureQuery.value !== appliedRequest.query ||
        fixtureMethod.value !== appliedRequest.method ||
        fixtureResultType.value !== appliedRequest.resultType ||
        fixtureSort.value !== appliedRequest.sort ||
        JSON.stringify(fixtureDraftFilters.value) !== JSON.stringify(appliedRequest.filters)
    )
})

function createFixtureRequest(pageNumber: number): SearchRequest {
    return {
        query: fixtureQuery.value,
        method: fixtureMethod.value,
        resultType: fixtureResultType.value,
        filters: { ...fixtureAppliedFilters.value },
        sort: fixtureSort.value,
        page: pageNumber,
        limit: 10,
    }
}

function runFixtureSearch(pageNumber = 1) {
    fixtureHasSubmitted.value = true
    void searchPreviewStore.search(createFixtureRequest(pageNumber))
}

function applyFixtureFilters(filters: SearchFilterValues, sort: SearchSort) {
    fixtureAppliedFilters.value = { ...filters }
    fixtureDraftFilters.value = { ...filters }
    fixtureSort.value = sort
    runFixtureSearch()
}

function cancelFixtureFilterDraft() {
    fixtureDraftFilters.value = { ...fixtureAppliedFilters.value }
}

function removeFixtureFilter(field: keyof SearchFilterValues) {
    fixtureAppliedFilters.value = { ...fixtureAppliedFilters.value, [field]: null }
    fixtureDraftFilters.value = { ...fixtureAppliedFilters.value }
    runFixtureSearch()
}

function updateFixtureResultType(value: SearchResultType) {
    fixtureResultType.value = value

    if (value === 'documents' && fixtureSort.value === 'most_matching_documents') {
        fixtureSort.value = 'relevance'
        fixtureSortNotice.value =
            'Sort changed to relevance because matching-document sorting applies to destinations only.'
    } else {
        fixtureSortNotice.value = ''
    }
}

function insertQueryToken(token: BooleanInsertionToken) {
    const selection = booleanInput.value?.getSelection()

    if (!selection) {
        const insertion = insertBooleanToken(
            booleanDraft.value,
            booleanDraft.value.length,
            booleanDraft.value.length,
            token,
        )
        booleanDraft.value = insertion.query
        return
    }

    const insertion = insertBooleanToken(booleanDraft.value, selection.start, selection.end, token)
    booleanDraft.value = insertion.query
    nextTick(() => booleanInput.value?.focusAndSelect(insertion.cursor))
}

function focusBooleanQuery() {
    nextTick(() => booleanInput.value?.focusAndSelect(booleanDraft.value.length))
}

const announcement = computed(() =>
    announcementCount.value > 0
        ? `Demonstration announcement ${announcementCount.value}. No request was made.`
        : '',
)

const tabItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'details', label: 'Details' },
    { id: 'disabled', label: 'Unavailable', disabled: true },
]
const breadcrumbItems = computed(() => [
    { label: 'Development preview', to: { name: 'dev-component-preview' } },
    { label: 'Navigation and overlays with a deliberately long current-page label' },
])

function openDraftSheet() {
    draftSelection.value = appliedSelection.value
    sheetOpen.value = true
}

function applyDraftSelection() {
    appliedSelection.value = draftSelection.value
    sheetOpen.value = false
}

const selectOptions: SelectOption[] = [
    { value: 'first', label: 'First option' },
    { value: 'second', label: 'Second option' },
    { value: 'disabled', label: 'Disabled option', disabled: true },
]

const cardWithLocalArt: DestinationCardModel = {
    slug: 'preview-destination-a',
    nameEn: 'Demonstration Destination A',
    nameKm: 'ទិសដៅសាកល្បង',
    categoryLabel: 'Demonstration category',
    locationLabel: 'Demonstration location',
    summary: 'Preview-only copy for layout review; not factual tourism information.',
    coverImage: {
        src: heroDesktopUrl,
        altText: '',
        width: 1774,
        height: 887,
    },
}

const cardWithoutImage: DestinationCardModel = {
    slug: 'preview-destination-b',
    nameEn: 'Demonstration Destination B',
    categoryLabel: 'Optional metadata omitted',
    summary: 'A preview-only card showing the neutral missing-photo state.',
}
</script>

<template>
    <main class="component-preview">
        <div class="component-preview__header">
            <p class="component-preview__eyebrow">Development only</p>
            <h1>Form and action primitives</h1>
            <p>Temporary control preview. This page is not part of the public site.</p>
        </div>

        <section class="component-preview__section" aria-labelledby="retrieval-controls-title">
            <h2 id="retrieval-controls-title">Search method controls</h2>
            <AlgorithmSelector v-model="searchMethod" />
            <FormField id="preview-boolean-query" label="Search query">
                <template #default="{ controlProps }">
                    <BaseInput
                        v-bind="controlProps"
                        ref="booleanInput"
                        v-model="booleanDraft"
                        placeholder="Enter a query"
                    />
                </template>
            </FormField>
            <BooleanQueryHelper
                v-if="searchMethod === 'boolean'"
                :query="booleanDraft"
                @insert="insertQueryToken"
                @update:query="booleanDraft = $event"
                @focus-query="focusBooleanQuery"
            />
            <p class="component-preview__value">
                Selection is local to this preview. No search request is made.
            </p>
        </section>

        <section class="component-preview__section" aria-labelledby="search-results-preview-title">
            <h2 id="search-results-preview-title">Search results and filters</h2>
            <p class="component-preview__fixture-note">
                Development-only synthetic search fixtures. These examples are not tourism records,
                source evidence, retrieval quality results, or production data.
            </p>
            <div class="component-preview__search-controls">
                <FormField id="preview-fixture-query" label="Preview scenario">
                    <template #default="{ controlProps }">
                        <BaseSelect
                            v-bind="controlProps"
                            v-model="fixtureQuery"
                            :options="fixtureScenarios"
                        />
                    </template>
                </FormField>
                <AlgorithmSelector v-model="fixtureMethod" />
                <ResultModeSelector
                    :model-value="fixtureResultType"
                    @update:model-value="updateFixtureResultType"
                />
                <p v-if="fixtureSortNotice" class="component-preview__sort-notice" role="status">
                    {{ fixtureSortNotice }}
                </p>
                <BaseButton @click="runFixtureSearch()">Run preview search</BaseButton>
            </div>
            <div class="component-preview__search-layout">
                <SearchFilters
                    :applied-filters="fixtureAppliedFilters"
                    :draft-filters="fixtureDraftFilters"
                    :draft-sort="fixtureSort"
                    :method="fixtureMethod"
                    :result-type="fixtureResultType"
                    :options="SEARCH_MOCK_FILTER_OPTIONS"
                    @update:draft-filters="fixtureDraftFilters = $event"
                    @update:draft-sort="fixtureSort = $event"
                    @apply="applyFixtureFilters"
                    @cancel="cancelFixtureFilterDraft"
                    @remove-filter="removeFixtureFilter"
                />
                <SearchResultsPanel
                    :response="searchPreviewStore.response"
                    :is-loading="searchPreviewStore.isLoading"
                    :error="searchPreviewStore.error"
                    :has-submitted="fixtureHasSubmitted"
                    @retry="runFixtureSearch(searchPreviewStore.request.page)"
                    @page-change="runFixtureSearch"
                />
            </div>
            <p v-if="hasUnappliedPreviewChanges" class="component-preview__pending-note">
                The displayed response is for the last submitted selection. Run the preview search
                to apply current options.
            </p>
        </section>

        <section class="component-preview__section" aria-labelledby="button-title">
            <h2 id="button-title">Buttons</h2>
            <div class="component-preview__row">
                <BaseButton>Primary</BaseButton>
                <BaseButton variant="secondary">Secondary</BaseButton>
                <BaseButton variant="outline">Outline</BaseButton>
                <BaseButton variant="ghost">Ghost</BaseButton>
                <BaseButton variant="text">Text</BaseButton>
            </div>
            <div class="component-preview__row">
                <BaseButton size="small">Small</BaseButton>
                <BaseButton>Default</BaseButton>
                <BaseButton size="large">Large</BaseButton>
                <BaseButton disabled>Disabled</BaseButton>
                <BaseButton loading>Loading</BaseButton>
                <BaseButton>
                    <template #leading><Plus :size="20" aria-hidden="true" /></template>
                    With icon
                </BaseButton>
            </div>
            <div class="component-preview__row">
                <BaseIconButton label="Search">
                    <Search :size="20" />
                </BaseIconButton>
                <BaseIconButton label="Confirm" disabled>
                    <Check :size="20" />
                </BaseIconButton>
                <BaseIconButton label="Loading action" loading>
                    <Search :size="20" />
                </BaseIconButton>
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="input-title">
            <h2 id="input-title">Inputs and select</h2>
            <div class="component-preview__fields">
                <FormField
                    id="preview-text"
                    label="Text input"
                    helper-text="Enter any text. The value is preserved as entered."
                >
                    <template #default="{ controlProps }">
                        <BaseInput v-bind="controlProps" v-model="textValue" name="preview-text" />
                    </template>
                </FormField>

                <FormField id="preview-search" label="Search input" required>
                    <template #default="{ controlProps }">
                        <BaseInput
                            v-bind="controlProps"
                            v-model="searchValue"
                            type="search"
                            name="preview-search"
                            placeholder="Search text"
                        />
                    </template>
                </FormField>

                <FormField id="preview-select" label="Native select">
                    <template #default="{ controlProps }">
                        <BaseSelect
                            v-bind="controlProps"
                            v-model="selectValue"
                            :options="selectOptions"
                            name="preview-select"
                            placeholder="Choose an option"
                        />
                    </template>
                </FormField>

                <FormField
                    id="preview-error"
                    label="Invalid input"
                    helper-text="Helper text remains associated with the control."
                    error-message="This sample value needs attention."
                >
                    <template #default="{ controlProps }">
                        <BaseInput v-bind="controlProps" model-value="Example value" />
                    </template>
                </FormField>

                <FormField id="preview-disabled" label="Disabled input">
                    <BaseInput id="preview-disabled" model-value="Unavailable" disabled />
                </FormField>

                <FormField id="preview-readonly" label="Read-only input">
                    <BaseInput id="preview-readonly" model-value="Read-only value" readonly />
                </FormField>
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="choice-title">
            <h2 id="choice-title">Checkbox and radio</h2>
            <div class="component-preview__row component-preview__choices">
                <BaseCheckbox
                    v-model="checkboxValue"
                    label="Checkbox option"
                    name="preview-check"
                />
                <BaseCheckbox label="Disabled checkbox" disabled />
                <fieldset class="component-preview__radio-group">
                    <legend>Radio group</legend>
                    <BaseRadio
                        v-model="radioValue"
                        name="preview-radio"
                        value="option-a"
                        label="Option A"
                    />
                    <BaseRadio
                        v-model="radioValue"
                        name="preview-radio"
                        value="option-b"
                        label="Option B"
                    />
                    <BaseRadio
                        v-model="radioValue"
                        name="preview-radio"
                        value="option-disabled"
                        label="Disabled option"
                        disabled
                    />
                </fieldset>
            </div>
            <p class="component-preview__value">
                Current values: text “{{ textValue }}”; search “{{ searchValue }}”; select “{{
                    selectValue
                }}”; checkbox {{ checkboxValue ? 'checked' : 'unchecked' }}; radio “{{
                    radioValue
                }}”.
            </p>
        </section>

        <section class="component-preview__section" aria-labelledby="breadcrumb-title">
            <h2 id="breadcrumb-title">Breadcrumbs</h2>
            <BaseBreadcrumb :items="breadcrumbItems" />
        </section>

        <section class="component-preview__section" aria-labelledby="tabs-title">
            <h2 id="tabs-title">Tabs</h2>
            <BaseTabs v-model="activeTab" :items="tabItems" label="Preview sections">
                <template #panel-overview="{ selectedTab }">
                    <p>Selected local panel: {{ selectedTab?.label ?? 'No selection' }}</p>
                </template>
                <template #panel-details><p>Details tab content.</p></template>
            </BaseTabs>
        </section>

        <section class="component-preview__section" aria-labelledby="pagination-title">
            <h2 id="pagination-title">Pagination</h2>
            <BasePagination :current-page="page" :total-pages="5" @page-change="page = $event" />
            <BasePagination :current-page="page" :total-pages="125" @page-change="page = $event" />
            <p>Controlled preview page: {{ page }}</p>
        </section>

        <section class="component-preview__section" aria-labelledby="overlay-title">
            <h2 id="overlay-title">Dialogs and bottom sheets</h2>
            <div class="component-preview__row">
                <BaseButton @click="dialogOpen = true">Open dialog</BaseButton>
                <BaseButton variant="outline" @click="openDraftSheet">
                    Open draft sheet
                </BaseButton>
            </div>
            <p>Applied demonstration selection: {{ appliedSelection }}</p>
            <BaseDialog
                :open="dialogOpen"
                title="Confirm demonstration action"
                description="This local preview does not submit or save data."
                @update:open="dialogOpen = $event"
            >
                <p>Choose an action to demonstrate controlled dialog dismissal.</p>
                <template #footer>
                    <BaseButton variant="outline" @click="dialogOpen = false">Cancel</BaseButton>
                    <BaseButton @click="dialogOpen = false">Confirm</BaseButton>
                </template>
            </BaseDialog>
            <BaseBottomSheet
                :open="sheetOpen"
                title="Draft selection"
                description="Changes stay temporary until Apply is selected."
                @update:open="sheetOpen = $event"
                @closed="draftSelection = appliedSelection"
            >
                <label class="component-preview__sheet-option">
                    <input v-model="draftSelection" type="radio" value="All types" />
                    All types
                </label>
                <label class="component-preview__sheet-option">
                    <input v-model="draftSelection" type="radio" value="Documents" />
                    Documents
                </label>
                <template #footer>
                    <BaseButton variant="outline" @click="sheetOpen = false">Cancel</BaseButton>
                    <BaseButton @click="applyDraftSelection"> Apply </BaseButton>
                </template>
            </BaseBottomSheet>
        </section>

        <section class="component-preview__section" aria-labelledby="tooltip-title">
            <h2 id="tooltip-title">Tooltip</h2>
            <BaseTooltip
                content="Supplementary help is available on pointer hover or keyboard focus."
            >
                <template #trigger="{ triggerAttrs }">
                    <BaseButton v-bind="triggerAttrs" variant="outline">Focus or hover</BaseButton>
                </template>
            </BaseTooltip>
        </section>

        <section class="component-preview__section" aria-labelledby="toast-title">
            <h2 id="toast-title">Notifications</h2>
            <div class="component-preview__row">
                <BaseButton
                    @click="
                        showToast({
                            status: 'success',
                            message: 'Success demonstration (auto-dismisses).',
                        })
                    "
                    >Success</BaseButton
                >
                <BaseButton
                    variant="outline"
                    @click="
                        showToast({ status: 'information', message: 'Information demonstration.' })
                    "
                    >Information</BaseButton
                >
                <BaseButton
                    variant="secondary"
                    @click="showToast({ status: 'warning', message: 'Warning demonstration.' })"
                    >Warning</BaseButton
                >
                <BaseButton
                    variant="outline"
                    @click="
                        showToast({ status: 'error', message: 'Persistent error demonstration.' })
                    "
                    >Error</BaseButton
                >
                <BaseButton
                    variant="text"
                    @click="
                        showToast({
                            status: 'information',
                            message: 'Additional notification queued FIFO.',
                        })
                    "
                    >Queue another</BaseButton
                >
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="image-state-title">
            <h2 id="image-state-title">P02-04 image and data states</h2>
            <p>
                The next asset is the approved decorative hero illustration, not destination
                photography or tourism evidence.
            </p>
            <div class="component-preview__image-grid">
                <div>
                    <h3>Available local image</h3>
                    <BaseImage
                        :src="heroMobileUrl"
                        :src-set="`${heroMobileUrl} 1400w, ${heroDesktopUrl} 1774w`"
                        sizes="(min-width: 64rem) 40rem, 100vw"
                        alt=""
                        :width="1774"
                        :height="887"
                        :aspect-ratio="2"
                        fit="contain"
                    />
                </div>
                <div>
                    <h3>Missing image source</h3>
                    <BaseImage :aspect-ratio="4 / 3" alt="Unavailable demonstration photo" />
                </div>
                <div>
                    <h3>Decode failure</h3>
                    <p>
                        The local font license text file is intentionally used as an invalid image
                        source for this development-only failure demonstration.
                    </p>
                    <BaseImage
                        :src="decodeFailureUrl"
                        alt="Failed demonstration photo"
                        :aspect-ratio="4 / 3"
                    />
                </div>
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="destination-card-title">
            <h2 id="destination-card-title">Destination card</h2>
            <p>
                Both cards use neutral preview labels. The first reuses the decorative hero artwork
                only to show card image behavior; it is not a destination photograph.
            </p>
            <div class="component-preview__card-grid">
                <DestinationCard :destination="cardWithLocalArt" />
                <DestinationCard :destination="cardWithoutImage" />
                <DestinationCard
                    :destination="{
                        slug: 'preview-long-name',
                        nameEn: 'Demonstration name with an intentionally long title to check wrapping',
                    }"
                />
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="skeleton-title">
            <h2 id="skeleton-title">Loading skeletons</h2>
            <div
                class="component-preview__skeleton-grid"
                role="group"
                aria-label="Loading demonstration"
                aria-busy="true"
            >
                <div class="component-preview__skeleton-card" aria-hidden="true">
                    <BaseSkeleton shape="image" />
                    <BaseSkeleton shape="text" width="62%" />
                    <BaseSkeleton shape="text" width="88%" />
                </div>
                <BaseSkeleton shape="rectangle" width="100%" height="6rem" />
            </div>
        </section>

        <section class="component-preview__section" aria-labelledby="empty-state-title">
            <h2 id="empty-state-title">Empty and error states</h2>
            <div class="component-preview__state-grid">
                <EmptyState
                    title="No destinations found."
                    description="This is preview copy demonstrating a successful empty result."
                >
                    <template #icon>
                        <Search :size="24" />
                    </template>
                    <template #action>
                        <BaseButton variant="outline">Clear demonstration filters</BaseButton>
                    </template>
                </EmptyState>
                <ErrorState
                    title="Could not load demonstration content."
                    description="We couldn't load this information. Please try again."
                    retry-label="Request preview retry"
                    @retry="retryRequests++"
                />
            </div>
            <p>Preview retry requests: {{ retryRequests }}. No network request is made.</p>
        </section>

        <section class="component-preview__section" aria-labelledby="live-announcer-title">
            <h2 id="live-announcer-title">Live announcement</h2>
            <BaseButton variant="outline" @click="announcementCount++">
                Announce demonstration update
            </BaseButton>
            <LiveAnnouncer :message="announcement" />
        </section>
    </main>
</template>

<style scoped>
.component-preview {
    width: min(100%, var(--layout-max-main));
    margin-inline: auto;
    padding: var(--space-8) var(--layout-container-padding);
}

.component-preview__header {
    margin-bottom: var(--space-8);
}

.component-preview__header h1,
.component-preview__section h2 {
    margin: 0;
    color: var(--semantic-text-heading);
}

.component-preview__header h1 {
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.component-preview__header p {
    margin: var(--space-2) 0 0;
}

.component-preview__eyebrow {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
    text-transform: uppercase;
    letter-spacing: var(--type-uppercase-tracking);
}

.component-preview__section {
    display: grid;
    gap: var(--space-4);
    padding-block: var(--space-6);
    border-top: 1px solid var(--semantic-border-decorative);
}

.component-preview__fixture-note,
.component-preview__sort-notice,
.component-preview__pending-note {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.component-preview__search-controls {
    display: grid;
    min-width: 0;
    gap: var(--space-5);
}

.component-preview__search-layout {
    display: grid;
    min-width: 0;
    grid-template-columns: minmax(14rem, 16.25rem) minmax(0, 1fr);
    gap: var(--space-8);
}

@media (max-width: 47.999rem) {
    .component-preview__search-layout {
        grid-template-columns: minmax(0, 1fr);
    }
}

.component-preview__section h2 {
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.component-preview__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
}

.component-preview__fields {
    display: grid;
    max-width: var(--layout-max-reading);
    gap: var(--space-5);
}

.component-preview__choices {
    align-items: flex-start;
}

.component-preview__radio-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    border: 0;
}

.component-preview__radio-group legend {
    margin-bottom: var(--space-2);
    color: var(--semantic-text-primary);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
}

.component-preview__value {
    overflow-wrap: anywhere;
    margin: 0;
    color: var(--semantic-text-primary);
    font-size: var(--type-metadata-size);
}

.component-preview__sheet-option {
    display: flex;
    min-height: 44px;
    align-items: center;
    gap: var(--space-2);
}

.component-preview__image-grid,
.component-preview__card-grid,
.component-preview__state-grid,
.component-preview__skeleton-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    align-items: start;
    gap: var(--space-6);
}

.component-preview__image-grid h3 {
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}

.component-preview__card-grid {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
}

.component-preview__skeleton-grid {
    align-items: stretch;
}

.component-preview__skeleton-card {
    display: grid;
    gap: var(--card-content-gap);
}
</style>
