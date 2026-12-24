<script setup lang="ts">
import {
    computed,
    defineAsyncComponent,
    defineComponent,
    h,
    onMounted,
    onScopeDispose,
    ref,
    watch,
} from 'vue'
import { Grid2x2, Map as MapIcon, MapPin, Search, SlidersHorizontal, X } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'

import BaseBottomSheet from '@/components/common/BaseBottomSheet.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseDialog from '@/components/common/BaseDialog.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import DestinationCard from '@/components/destination/DestinationCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LiveAnnouncer from '@/components/common/LiveAnnouncer.vue'
import BaseImage from '@/components/common/BaseImage.vue'
import { destinationCatalogueService } from '@/services/destinationCatalogueService'
import {
    ILLUSTRATED_DESTINATION_CATEGORIES,
    OTHER_DESTINATION_CATEGORY,
} from '@/constants/destinationCategories'
import { useCatalogueQueryState } from '@/composables/useCatalogueQueryState'
import { useCatalogueStore } from '@/stores/useCatalogueStore'
import type { DestinationCategoryValue } from '@/types/category.types'
import type { CatalogueView } from '@/types/catalogue.types'
import type { SelectOption } from '@/types/form.types'
import {
    getMapEligibleDestinations,
    retainMapSelection,
    type CatalogueSource,
} from '@/utils/destinationMap'

const DestinationMap = defineAsyncComponent({
    loader: () => import('@/components/explore/DestinationMap.vue'),
    loadingComponent: defineComponent({
        setup: () => () =>
            h(BaseSkeleton, { class: 'map-loading', shape: 'image', aspectRatio: 1.2 }),
    }),
    delay: 0,
})

const route = useRoute()
const { query, updateQuery, updateView, loadMore } = useCatalogueQueryState()
const catalogue = useCatalogueStore()
const categories = [...ILLUSTRATED_DESTINATION_CATEGORIES, OTHER_DESTINATION_CATEGORY]
const sortOptions: readonly SelectOption[] = [
    { value: 'curated', label: 'Recommended' },
    { value: 'name_asc', label: 'Name: A–Z' },
    { value: 'name_desc', label: 'Name: Z–A' },
]
const districtOptions = ref<readonly SelectOption[]>([])

const nameInput = ref(query.value.name)
const draftDistrict = ref(query.value.district)
const filtersOpen = ref(false)
const isCompact = ref(false)
const isMapRequested = computed(() => route.query.view === 'map')
const catalogueSource = computed(() => catalogue.source as CatalogueSource)
const isMapAvailable = computed(
    () => catalogue.source === 'development-mock' || catalogue.source === 'api',
)
const isMapActive = computed(() => isMapRequested.value && isMapAvailable.value)
const mapDestinations = computed(() =>
    getMapEligibleDestinations(catalogue.items, catalogueSource.value),
)
const selectedDestinationId = ref<string | null>(null)
const selectedDestination = computed(
    () => catalogue.items.find(({ id }) => id === selectedDestinationId.value) ?? null,
)
const mapLocationSummary = computed(() => {
    const count = mapDestinations.value.length
    const total = catalogue.items.length
    const destinationLabel = total === 1 ? 'destination' : 'destinations'
    const locationLabel = count === 1 ? 'location' : 'locations'
    const qualifier = catalogue.source === 'development-mock' ? ' preliminary' : ''
    const countDescription = `${count} of ${total} loaded ${destinationLabel} have${qualifier} map ${locationLabel}.`
    const missingCount = total - count
    const missingDescription =
        missingCount > 0
            ? catalogue.source === 'development-mock'
                ? ` ${missingCount} ${missingCount === 1 ? 'destination has' : 'destinations have'} no recorded coordinates.`
                : ` ${missingCount} ${missingCount === 1 ? 'destination lacks' : 'destinations lack'} verified coordinates.`
            : ''
    return catalogue.source === 'development-mock'
        ? `${countDescription} Coordinates are preliminary and unverified.${missingDescription}`
        : `${countDescription}${missingDescription}`
})
const mapPanel = ref<HTMLElement | null>(null)
const showingText = computed(() => {
    if (catalogue.totalItems === null) return ''
    if (catalogue.totalItems === 0) return 'No destinations found'
    if (catalogue.totalItems === 1) return 'Showing 1 destination'
    return `Showing ${catalogue.items.length} of ${catalogue.totalItems} destinations`
})
const hasActiveFilters = computed(() =>
    Boolean(query.value.name || query.value.category || query.value.district),
)

let debounceTimer: ReturnType<typeof setTimeout> | undefined
let mediaQuery: MediaQueryList | undefined
function updateCompactMode(event?: MediaQueryListEvent) {
    isCompact.value = event?.matches ?? mediaQuery?.matches ?? false
}

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(max-width: 47.999rem)')
    updateCompactMode()
}

watch(
    () => query.value.name,
    (name) => {
        if (nameInput.value !== name) nameInput.value = name
    },
)

watch(nameInput, (name) => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
        if (name.trim() !== query.value.name) void updateQuery({ name: name.trim() }, true)
    }, 250)
})

watch(
    () => query.value.district,
    (district) => {
        draftDistrict.value = district
    },
)

function chooseCategory(category: DestinationCategoryValue | null) {
    void updateQuery({ category })
}

function setSort(value: string | number | null) {
    if (value === 'curated' || value === 'name_asc' || value === 'name_desc') {
        void updateQuery({ sort: value })
    }
}

function applyDistrict() {
    void updateQuery({ district: draftDistrict.value })
    filtersOpen.value = false
}

function clearAllFilters() {
    nameInput.value = ''
    void updateQuery({ name: '', category: null, district: null, sort: 'curated' })
}

function closeFilters() {
    draftDistrict.value = query.value.district
    filtersOpen.value = false
}

function removeName() {
    nameInput.value = ''
    void updateQuery({ name: '' })
}

function handleMediaChange(event: MediaQueryListEvent) {
    updateCompactMode(event)
    if (event.matches) filtersOpen.value = false
}

mediaQuery?.addEventListener('change', handleMediaChange)
onScopeDispose(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
    mediaQuery?.removeEventListener('change', handleMediaChange)
})

const announcement = computed(() => showingText.value)

onMounted(async () => {
    const districts = await destinationCatalogueService.getDistrictOptions()
    districtOptions.value = districts.map((district) => ({ value: district, label: district }))
})

watch(mapDestinations, (destinations) => {
    selectedDestinationId.value = retainMapSelection(
        selectedDestinationId.value,
        destinations,
        catalogueSource.value,
    )
})

function setCatalogueView(view: CatalogueView) {
    void updateView(view)
}

function selectDestination(destinationId: string) {
    selectedDestinationId.value = destinationId
    const isStackedMap =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 63.999rem)').matches
    if (isStackedMap) {
        mapPanel.value?.scrollIntoView({
            block: 'nearest',
            behavior:
                typeof window.matchMedia === 'function' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'auto'
                    : 'smooth',
        })
    }
}
</script>

<template>
    <main class="explore-page" aria-labelledby="explore-title">
        <section class="explore-intro">
            <PageContainer class="explore-intro__inner">
                <p class="explore-eyebrow">Find your next adventure</p>
                <h1 id="explore-title">Explore Siem Reap.</h1>
                <p class="explore-intro__description">
                    Discover extraordinary places, living traditions and hidden stories.
                </p>
            </PageContainer>
        </section>

        <PageContainer class="explore-content" role="region" aria-label="Destination catalogue">
            <div class="catalogue-toolbar">
                <label class="catalogue-search">
                    <span class="sr-only">Find a destination by name</span>
                    <Search :size="20" aria-hidden="true" />
                    <BaseInput
                        v-model="nameInput"
                        type="search"
                        placeholder="Find a destination"
                        aria-label="Find a destination by name"
                        autocomplete="off"
                    />
                </label>

                <BaseButton variant="outline" @click="filtersOpen = true">
                    <template #leading><SlidersHorizontal :size="18" /></template>
                    Advanced filters
                    <span v-if="query.district" class="filter-count">1</span>
                </BaseButton>

                <label class="sort-control">
                    <span>Sort</span>
                    <BaseSelect
                        :model-value="query.sort"
                        :options="sortOptions"
                        aria-label="Sort destinations"
                        @update:model-value="setSort"
                    />
                </label>
            </div>

            <nav class="category-selector" aria-label="Filter destinations by category">
                <button
                    class="category-selector__item"
                    :class="{ 'is-selected': !query.category }"
                    type="button"
                    :aria-pressed="!query.category"
                    @click="chooseCategory(null)"
                >
                    All destinations
                </button>
                <button
                    v-for="category in categories"
                    :key="category.canonicalValue"
                    class="category-selector__item"
                    :class="{ 'is-selected': query.category === category.canonicalValue }"
                    type="button"
                    :aria-pressed="query.category === category.canonicalValue"
                    @click="chooseCategory(category.canonicalValue)"
                >
                    {{ category.label }}
                </button>
            </nav>

            <div class="catalogue-heading-row">
                <div>
                    <h2 class="sr-only">Destinations</h2>
                    <p v-if="catalogue.source === 'development-mock'" class="sr-only">
                        This development catalogue contains preliminary destination candidates that
                        are not verified or available as production records.
                    </p>
                    <p v-if="query.district" class="active-filter">
                        District: {{ query.district }}
                        <button
                            type="button"
                            aria-label="Remove district filter"
                            @click="updateQuery({ district: null })"
                        >
                            <X :size="14" aria-hidden="true" />
                        </button>
                    </p>
                    <p v-if="query.name" class="active-filter">
                        Name: {{ query.name }}
                        <button type="button" aria-label="Remove name filter" @click="removeName">
                            <X :size="14" aria-hidden="true" />
                        </button>
                    </p>
                    <BaseButton
                        v-if="hasActiveFilters"
                        class="clear-filters"
                        variant="text"
                        size="small"
                        @click="clearAllFilters"
                    >
                        Clear all filters
                    </BaseButton>
                </div>
                <div class="view-switch" role="group" aria-label="Catalogue view">
                    <BaseButton
                        variant="primary"
                        :aria-pressed="!isMapRequested"
                        @click="setCatalogueView('grid')"
                    >
                        <template #leading><Grid2x2 :size="17" /></template>
                        Grid
                    </BaseButton>
                    <BaseButton
                        :variant="isMapRequested ? 'primary' : 'outline'"
                        :disabled="
                            catalogue.error !== null ||
                            (catalogue.source === null && !catalogue.isLoading)
                        "
                        :aria-pressed="isMapRequested"
                        :aria-describedby="!isMapAvailable ? 'map-unavailable-reason' : undefined"
                        @click="setCatalogueView('map')"
                    >
                        <template #leading><MapIcon :size="17" /></template>
                        Map
                    </BaseButton>
                    <span id="map-unavailable-reason" class="sr-only">
                        Map view is available in development mock mode while the production
                        catalogue is unavailable.
                    </span>
                </div>
            </div>

            <p
                v-if="isMapRequested && !isMapActive && !catalogue.isLoading"
                class="map-message"
                role="status"
            >
                Map view is unavailable because catalogue locations are not available.
                <button type="button" @click="setCatalogueView('grid')">Continue to grid</button>
            </p>

            <LiveAnnouncer :message="announcement" />

            <ErrorState
                v-if="catalogue.error"
                class="catalogue-error"
                title="Destinations are unavailable"
                :description="catalogue.error.message"
                :retry-label="catalogue.error.retryable ? 'Try again' : undefined"
                @retry="catalogue.load()"
            />

            <div
                v-else-if="catalogue.isLoading"
                class="destination-grid"
                aria-label="Loading destinations"
            >
                <article v-for="item in 12" :key="item" class="destination-skeleton">
                    <BaseSkeleton shape="image" :aspect-ratio="4 / 3" />
                    <BaseSkeleton shape="text" width="40%" />
                    <BaseSkeleton shape="text" width="75%" />
                    <BaseSkeleton shape="text" width="90%" />
                </article>
            </div>

            <EmptyState
                v-else-if="catalogue.totalItems === 0"
                title="No destinations found."
                description="Try changing your search or clearing the selected filters."
            >
                <template #action>
                    <BaseButton variant="outline" @click="clearAllFilters"
                        >Clear filters</BaseButton
                    >
                </template>
            </EmptyState>

            <template v-else-if="catalogue.totalItems !== null">
                <p class="result-summary" aria-live="polite">{{ showingText }}</p>
                <div v-if="isMapActive" class="catalogue-map-layout">
                    <section class="map-destination-list" aria-labelledby="map-list-title">
                        <h2 id="map-list-title" class="sr-only">Loaded destination list</h2>
                        <article
                            v-for="destination in catalogue.items"
                            :key="destination.id"
                            class="map-destination-card"
                            :class="{
                                'is-selected': selectedDestinationId === destination.id,
                            }"
                        >
                            <DestinationCard :destination="destination" />
                            <BaseButton
                                v-if="mapDestinations.some(({ id }) => id === destination.id)"
                                class="map-location-action"
                                variant="text"
                                size="small"
                                :aria-pressed="selectedDestinationId === destination.id"
                                @click="selectDestination(destination.id)"
                            >
                                <template #leading><MapPin :size="16" /></template>
                                Show on map
                            </BaseButton>
                            <p v-else class="missing-map-location">No recorded map location</p>
                        </article>

                        <div v-if="catalogue.moreError" class="load-more-error" role="alert">
                            <p>
                                More destinations could not be loaded. Your current results are
                                still available.
                            </p>
                            <BaseButton variant="outline" @click="catalogue.loadMore()">
                                Retry loading
                            </BaseButton>
                        </div>
                        <div v-else-if="catalogue.hasNext" class="load-more-area">
                            <p>
                                {{ catalogue.items.length }} of {{ catalogue.totalItems }}
                                destinations loaded
                            </p>
                            <BaseButton
                                variant="outline"
                                :loading="catalogue.isLoadingMore"
                                :disabled="catalogue.isLoadingMore"
                                @click="loadMore"
                            >
                                Load more destinations
                            </BaseButton>
                        </div>
                    </section>

                    <section
                        ref="mapPanel"
                        class="map-panel"
                        aria-label="Map and selected destination"
                    >
                        <p class="map-location-summary" role="status">{{ mapLocationSummary }}</p>
                        <div v-if="mapDestinations.length === 0" class="map-empty-message">
                            No loaded destinations have a recorded location. All destinations remain
                            available in the list.
                        </div>
                        <DestinationMap
                            :destinations="catalogue.items"
                            :selected-destination-id="selectedDestinationId"
                            :source="catalogue.source === 'api' ? 'api' : 'development-mock'"
                            @select="selectDestination"
                        />

                        <article v-if="selectedDestination" class="map-preview">
                            <BaseImage
                                :src="selectedDestination.coverImage?.src"
                                :src-set="selectedDestination.coverImage?.srcSet"
                                :sizes="selectedDestination.coverImage?.sizes"
                                :alt="selectedDestination.coverImage?.altText ?? ''"
                                :width="selectedDestination.coverImage?.width"
                                :height="selectedDestination.coverImage?.height"
                                :focal-point="selectedDestination.coverImage?.focalPoint"
                                :aspect-ratio="4 / 3"
                                fit="cover"
                            />
                            <div class="map-preview__content">
                                <p>{{ selectedDestination.categoryLabel }}</p>
                                <h2>{{ selectedDestination.nameEn }}</h2>
                                <p v-if="selectedDestination.district">
                                    {{ selectedDestination.district.name }}
                                </p>
                                <RouterLink
                                    :to="{
                                        name: 'destination-details',
                                        params: { slug: selectedDestination.slug },
                                    }"
                                >
                                    View destination
                                </RouterLink>
                            </div>
                            <button
                                class="map-preview__dismiss"
                                type="button"
                                aria-label="Dismiss destination preview"
                                @click="selectedDestinationId = null"
                            >
                                <X :size="18" aria-hidden="true" />
                            </button>
                        </article>
                    </section>
                </div>

                <template v-else>
                    <div class="destination-grid">
                        <DestinationCard
                            v-for="destination in catalogue.items"
                            :key="destination.id"
                            :destination="destination"
                        />
                    </div>

                    <div v-if="catalogue.moreError" class="load-more-error" role="alert">
                        <p>
                            More destinations could not be loaded. Your current results are still
                            available.
                        </p>
                        <BaseButton variant="outline" @click="catalogue.loadMore()">
                            Retry loading
                        </BaseButton>
                    </div>
                    <div v-else-if="catalogue.hasNext" class="load-more-area">
                        <p>
                            {{ catalogue.items.length }} of {{ catalogue.totalItems }} destinations
                            loaded
                        </p>
                        <BaseButton
                            variant="outline"
                            :loading="catalogue.isLoadingMore"
                            :disabled="catalogue.isLoadingMore"
                            @click="loadMore"
                        >
                            Load more destinations
                        </BaseButton>
                    </div>
                </template>
            </template>

            <p v-else-if="!catalogue.isLoading" class="unavailable-message" role="status">
                The destination catalogue is unavailable until its API contract is approved.
            </p>
        </PageContainer>

        <BaseBottomSheet
            v-if="isCompact"
            :open="filtersOpen"
            title="Advanced filters"
            description="Choose a recorded district, then apply your selection."
            @update:open="filtersOpen = $event"
            @closed="closeFilters"
        >
            <div class="filter-panel">
                <label for="district-filter-mobile">District</label>
                <BaseSelect
                    id="district-filter-mobile"
                    v-model="draftDistrict"
                    :options="districtOptions"
                    placeholder="All districts"
                />
            </div>
            <template #footer>
                <BaseButton variant="text" @click="draftDistrict = null">Clear filters</BaseButton>
                <BaseButton @click="applyDistrict">Apply filters</BaseButton>
            </template>
        </BaseBottomSheet>
        <BaseDialog
            v-else
            :open="filtersOpen"
            title="Advanced filters"
            description="Choose a recorded district, then apply your selection."
            @update:open="filtersOpen = $event"
            @closed="closeFilters"
        >
            <div class="filter-panel">
                <label for="district-filter-desktop">District</label>
                <BaseSelect
                    id="district-filter-desktop"
                    v-model="draftDistrict"
                    :options="districtOptions"
                    placeholder="All districts"
                />
            </div>
            <template #footer>
                <BaseButton variant="text" @click="draftDistrict = null">Clear filters</BaseButton>
                <BaseButton @click="applyDistrict">Apply filters</BaseButton>
            </template>
        </BaseDialog>
    </main>
</template>

<style scoped>
.explore-page {
    min-height: 60vh;
    background: var(--semantic-surface-primary);
}

.explore-intro {
    padding-block: var(--space-6);
    background: var(--semantic-surface-story);
}

.explore-intro__inner {
    width: 100%;
    max-width: none;
    margin-inline: 0;
    padding-inline: var(--layout-container-padding);
    display: grid;
    gap: 0;
}

.explore-eyebrow {
    margin: 0 0 var(--space-1);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.explore-intro h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.explore-intro__description {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.explore-content {
    width: 100%;
    max-width: none;
    margin-inline: 0;
    padding-inline: var(--layout-container-padding);
    padding-block: var(--space-8) var(--space-16);
}

.catalogue-toolbar {
    display: flex;
    align-items: center;
    gap: var(--space-4);
}

.catalogue-search {
    position: relative;
    display: flex;
    min-width: 14rem;
    flex: 1 1 24rem;
    align-items: center;
    color: var(--semantic-text-secondary);
}

.catalogue-search > svg {
    position: absolute;
    z-index: 1;
    left: var(--space-3);
    pointer-events: none;
}

.catalogue-search :deep(.base-input-control) {
    padding-left: 2.75rem;
}

.catalogue-search :deep(.base-input-control__clear) {
    margin-left: var(--space-2);
}

.catalogue-search :deep(.base-input-control) {
    min-height: 44px;
}

.sort-control {
    display: flex;
    min-width: 15rem;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.sort-control :deep(.base-select) {
    min-height: 44px;
    font-size: var(--type-metadata-size);
}

.filter-count {
    display: inline-grid;
    width: 1.25rem;
    height: 1.25rem;
    place-items: center;
    border-radius: 50%;
    color: var(--palette-white);
    background: var(--semantic-action-primary);
    font-size: 0.75rem;
}

.category-selector {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-block: var(--space-6);
}

.category-selector__item {
    min-height: 44px;
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-radius: var(--radius-button);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-secondary);
    font: inherit;
    font-size: var(--type-metadata-size);
    cursor: pointer;
}

.category-selector__item:hover {
    border-color: var(--semantic-border-functional);
}

.category-selector__item.is-selected {
    color: var(--palette-white);
    background: var(--semantic-action-primary);
}

.catalogue-heading-row {
    display: flex;
    min-height: 3rem;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    margin-block-end: var(--space-4);
}

.catalogue-notice,
.result-summary,
.load-more-area p,
.load-more-error p {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.active-filter {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    margin: var(--space-2) var(--space-2) 0 0;
    color: var(--semantic-text-primary);
    font-size: var(--type-metadata-size);
}

.clear-filters {
    margin-block-start: var(--space-2);
}

.active-filter button {
    display: inline-grid;
    width: 2rem;
    height: 2rem;
    place-items: center;
    border: 0;
    border-radius: var(--radius-button);
    color: inherit;
    background: var(--semantic-surface-secondary);
    cursor: pointer;
}

.view-switch {
    display: flex;
    align-items: center;
    gap: var(--space-2);
}

.view-switch :deep(.base-button) {
    min-height: 44px;
}

.view-switch__current,
.map-unavailable {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    gap: var(--space-2);
    padding-inline: var(--space-3);
    border-radius: var(--radius-button);
    font-size: var(--type-metadata-size);
}

.view-switch__current {
    color: var(--palette-white);
    background: var(--semantic-action-primary);
}

.map-unavailable {
    color: var(--semantic-text-disabled);
    background: var(--semantic-surface-secondary);
    cursor: not-allowed;
}

.map-message,
.unavailable-message {
    margin-block: var(--space-4);
    padding: var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-secondary);
}

.map-message button {
    margin-inline-start: var(--space-2);
    border: 0;
    color: var(--semantic-action-primary);
    background: none;
    font: inherit;
    font-weight: var(--type-button-weight);
    text-decoration: underline;
    cursor: pointer;
}

.result-summary {
    margin-block-end: var(--space-4);
}

.destination-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    column-gap: var(--space-8);
    row-gap: var(--space-8);
}

.catalogue-map-layout {
    display: grid;
    min-width: 0;
    gap: var(--space-6);
}

.map-destination-list {
    display: grid;
    min-width: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: start;
    gap: var(--space-8) var(--space-6);
}

.map-destination-card {
    min-width: 0;
}

.map-destination-card.is-selected {
    outline: 3px solid var(--semantic-action-link);
    outline-offset: 4px;
}

.map-location-action {
    margin-block-start: var(--space-2);
}

.missing-map-location {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.map-panel {
    position: relative;
    min-width: 0;
}

.map-location-summary {
    margin: 0 0 var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.map-empty-message {
    position: absolute;
    z-index: 600;
    top: 50%;
    right: var(--space-4);
    left: var(--space-4);
    padding: var(--space-4);
    color: var(--semantic-text-primary);
    background: var(--glass-background);
    text-align: center;
    transform: translateY(-50%);
}

.map-loading {
    width: 100%;
    height: clamp(28rem, 68vh, 42rem);
}

.map-preview {
    position: absolute;
    z-index: 700;
    right: var(--space-3);
    bottom: calc(var(--space-3) + 1.5rem);
    left: var(--space-3);
    display: grid;
    min-height: 8rem;
    grid-template-columns: minmax(14rem, 42%) minmax(0, 1fr);
    align-items: stretch;
    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur-min));
    -webkit-backdrop-filter: blur(var(--glass-blur-min));
}

.map-preview :deep(.base-image) {
    width: 100%;
    height: 100%;
    aspect-ratio: auto !important;
}

.map-preview__content {
    min-width: 0;
    align-self: center;
    padding: var(--space-3) 3.5rem var(--space-3) var(--space-3);
}

.map-preview__content p,
.map-preview__content h2 {
    margin: 0 0 var(--space-1);
}

.map-preview__content p {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.map-preview__content h2 {
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
    overflow-wrap: anywhere;
}

.map-preview__content a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--semantic-action-link);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-button-weight);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.map-preview__dismiss {
    position: absolute;
    top: var(--space-1);
    right: var(--space-1);
    display: inline-grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border: 0;
    color: var(--semantic-text-heading);
    background: transparent;
    cursor: pointer;
}

.map-preview__dismiss:focus-visible {
    outline: 3px solid var(--semantic-action-link);
    outline-offset: 2px;
}

.destination-skeleton {
    display: grid;
    align-content: start;
    gap: var(--space-3);
}

.load-more-area,
.load-more-error {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    margin-block-start: var(--space-8);
    text-align: center;
}

.filter-panel {
    display: grid;
    gap: var(--space-2);
    padding-block: var(--space-2) var(--space-6);
}

.filter-panel label {
    color: var(--semantic-text-primary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
}

@media (max-width: 63.999rem) {
    .destination-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: var(--space-6);
        row-gap: var(--space-8);
    }

    .catalogue-toolbar {
        flex-wrap: wrap;
    }

    .catalogue-search {
        flex-basis: 100%;
    }

    .sort-control {
        flex: 1;
    }

    .catalogue-map-layout {
        grid-template-columns: minmax(0, 1fr);
    }

    .map-panel {
        order: -1;
    }
}

@media (min-width: 64rem) {
    .catalogue-map-layout {
        grid-template-columns: minmax(0, 3fr) minmax(24rem, 2fr);
        align-items: start;
        gap: var(--space-8);
    }

    .map-panel {
        position: sticky;
        top: calc(var(--layout-header-height) + var(--space-4));
    }
}

@media (max-width: 47.999rem) {
    .explore-intro {
        padding-block: var(--space-4);
    }

    .explore-content {
        padding-block: var(--space-6) var(--space-12);
    }

    .catalogue-toolbar > :deep(.base-button) {
        flex: 1;
    }

    .sort-control {
        min-width: 100%;
    }

    .category-selector {
        gap: var(--space-1);
        margin-block: var(--space-4);
    }

    .category-selector__item {
        min-height: 40px;
        padding-inline: var(--space-2);
        font-size: 0.75rem;
    }

    .catalogue-heading-row {
        align-items: flex-start;
    }

    .destination-grid {
        grid-template-columns: minmax(0, 1fr);
        row-gap: var(--space-6);
    }

    .map-preview {
        grid-template-columns: minmax(9rem, 45%) minmax(0, 1fr);
    }
}
</style>
