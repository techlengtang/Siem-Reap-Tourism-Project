<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute, type RouteLocationRaw } from 'vue-router'

import DestinationGallery from '@/components/destination/DestinationGallery.vue'
import DestinationLocation from '@/components/destination/DestinationLocation.vue'
import DestinationVisitorInfo from '@/components/destination/DestinationVisitorInfo.vue'
import RelatedDestinations from '@/components/destination/RelatedDestinations.vue'
import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import { destinationDetailsService } from '@/services/destinationDetailsService'
import { ServiceError } from '@/services/apiError'
import type {
    DestinationDetails,
    DestinationDetailsResult,
} from '@/types/destination-details.types'
import { parseCatalogueQuery, serializeCatalogueQuery } from '@/utils/catalogueQuery'

const DevelopmentRecordNotice = import.meta.env.DEV
    ? defineAsyncComponent(() => import('@/components/destination/DevelopmentRecordNotice.vue'))
    : null

type DetailPageState = 'loading' | 'success' | 'not-found' | 'error'

interface DetailSection {
    id: string
    label: string
}

const route = useRoute()
const pageState = ref<DetailPageState>('loading')
const destination = ref<DestinationDetails | null>(null)
const relatedDestinations = ref<DestinationDetails[]>([])
const requestError = ref<ServiceError | null>(null)
const providerSource = ref<DestinationDetailsResult['source'] | null>(null)
const sections = computed<DetailSection[]>(() => {
    const current = destination.value
    if (!current) return []

    const available: DetailSection[] = [{ id: 'overview', label: 'Overview' }]
    if (
        current.historicalBackground ||
        current.culturalSignificance ||
        current.historicalPeriod ||
        current.builtBy ||
        current.architecturalStyle ||
        current.heritageStatus
    ) {
        available.push({ id: 'history', label: 'History' })
    }
    if (current.highlights.length || current.activities.length) {
        available.push({ id: 'things-to-do', label: 'Things to do' })
    }
    available.push({ id: 'location', label: 'Location' }, { id: 'sources', label: 'Sources' })
    return available
})

let currentRequest = 0
let requestController: AbortController | null = null
const originalDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]')
const initialDescription = originalDescription?.content ?? null

function exploreBreadcrumbTarget(): RouteLocationRaw {
    if (typeof window === 'undefined') return { name: 'explore' }

    const back = window.history.state?.back
    if (typeof back !== 'string') return { name: 'explore' }

    try {
        const previous = new URL(back, window.location.origin)
        if (previous.origin !== window.location.origin || !previous.pathname.endsWith('/explore')) {
            return { name: 'explore' }
        }

        const rawQuery = Object.fromEntries(previous.searchParams.entries())
        return {
            name: 'explore',
            query: serializeCatalogueQuery(parseCatalogueQuery(rawQuery)),
        }
    } catch {
        return { name: 'explore' }
    }
}

const breadcrumbItems = computed(() => [
    { label: 'Home', to: { name: 'home' } },
    { label: 'Explore', to: exploreBreadcrumbTarget() },
    { label: destination.value?.nameEn ?? 'Destination' },
])

function setDescription(value: string | null) {
    if (!originalDescription) return
    if (value) originalDescription.content = value
    else if (initialDescription !== null) originalDescription.content = initialDescription
}

function updatePageTitle(title: string) {
    document.title = `${title} | Beyond Angkor`
}

function safeHttpsUrl(value: string): boolean {
    try {
        return new URL(value).protocol === 'https:'
    } catch {
        return false
    }
}

async function loadDestination(slugValue: unknown) {
    const slug = typeof slugValue === 'string' ? slugValue : ''
    const requestId = ++currentRequest
    requestController?.abort()
    requestController = new AbortController()
    destination.value = null
    relatedDestinations.value = []
    providerSource.value = null
    requestError.value = null
    pageState.value = 'loading'
    updatePageTitle('Destination details')
    setDescription(null)

    if (!slug) {
        pageState.value = 'not-found'
        updatePageTitle('Destination not found')
        return
    }

    try {
        const result = await destinationDetailsService.getBySlug(slug, requestController.signal)
        if (requestId !== currentRequest) return

        providerSource.value = result.source
        if (!result.destination) {
            pageState.value = 'not-found'
            updatePageTitle('Destination not found')
            return
        }

        destination.value = result.destination
        relatedDestinations.value = result.relatedDestinations.slice(0, 3)
        pageState.value = 'success'
        updatePageTitle(result.destination.nameEn)
        setDescription(result.destination.summary)
    } catch (cause) {
        if (requestId !== currentRequest) return
        const error =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({
                      kind: 'unexpected',
                      message: 'Destination details could not be loaded.',
                  })
        if (error.kind === 'cancelled') return

        if (error.kind === 'http' && error.httpStatus === 404) {
            pageState.value = 'not-found'
            updatePageTitle('Destination not found')
            return
        }

        requestError.value = error
        pageState.value = 'error'
        setDescription(null)
    }
}

function scrollToSection(sectionId: string) {
    const target = document.getElementById(sectionId)
    if (!target) return

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

watch(() => route.params.slug, loadDestination, { immediate: true })

onBeforeUnmount(() => {
    currentRequest += 1
    requestController?.abort()
    setDescription(initialDescription)
})
</script>

<template>
    <PageContainer>
        <div class="destination-details-page">
            <BaseBreadcrumb :items="breadcrumbItems" />

            <div v-if="pageState === 'loading'" class="details-loading" aria-busy="true">
                <BaseSkeleton width="10rem" />
                <BaseSkeleton width="min(32rem, 80%)" height="3.5rem" />
                <BaseSkeleton shape="image" :aspect-ratio="1.8" />
                <span class="sr-only">Loading destination details</span>
            </div>

            <ErrorState
                v-else-if="pageState === 'error'"
                :title="
                    requestError?.kind === 'config'
                        ? 'Destination details are not available yet.'
                        : 'Destination details could not be loaded.'
                "
                :description="
                    requestError?.kind === 'config'
                        ? requestError.message
                        : requestError?.retryable
                          ? 'Please try again. The destination record has not been treated as missing.'
                          : 'The destination record has not been treated as missing.'
                "
                :retry-label="requestError?.retryable ? 'Retry' : undefined"
                @retry="loadDestination(route.params.slug)"
            />

            <section v-else-if="pageState === 'not-found'" class="details-not-found">
                <h1>Destination not found</h1>
                <p>No destination record matches this exact address in the current data source.</p>
                <RouterLink :to="exploreBreadcrumbTarget()">Return to Explore</RouterLink>
            </section>

            <article v-else-if="destination" class="destination-details">
                <header class="destination-details__header">
                    <p v-if="destination.categoryLabel" class="destination-details__category">
                        {{ destination.categoryLabel }}
                    </p>
                    <h1>{{ destination.nameEn }}</h1>
                    <p v-if="destination.nameKm" class="destination-details__khmer" lang="km">
                        {{ destination.nameKm }}
                    </p>
                    <p
                        v-if="destination.location.province || destination.location.district"
                        class="destination-details__location-label"
                    >
                        <template v-if="destination.location.district">
                            {{ destination.location.district }} District<span
                                v-if="destination.location.province"
                                >,
                            </span>
                        </template>
                        <template v-if="destination.location.province">
                            {{ destination.location.province }} Province
                        </template>
                    </p>
                </header>

                <DevelopmentRecordNotice
                    v-if="DevelopmentRecordNotice"
                    :destination="destination"
                />

                <DestinationGallery
                    class="destination-details__gallery"
                    :destination-name="destination.nameEn"
                    :images="destination.images"
                />

                <nav class="destination-section-nav" aria-label="On this page">
                    <a
                        v-for="section in sections"
                        :key="section.id"
                        :href="`#${section.id}`"
                        @click.prevent="scrollToSection(section.id)"
                    >
                        {{ section.label }}
                    </a>
                </nav>

                <div class="destination-details__columns">
                    <div class="destination-details__main">
                        <section id="overview" class="destination-section">
                            <h2>About {{ destination.nameEn }}</h2>
                            <p v-if="destination.fullDescription ?? destination.summary">
                                {{ destination.fullDescription ?? destination.summary }}
                            </p>
                            <p v-else class="destination-section__unavailable">
                                Description information is not available.
                            </p>
                        </section>

                        <section
                            v-if="sections.some(({ id }) => id === 'history')"
                            id="history"
                            class="destination-section"
                        >
                            <h2>History and cultural significance</h2>
                            <p v-if="destination.historicalBackground">
                                {{ destination.historicalBackground }}
                            </p>
                            <p v-if="destination.culturalSignificance">
                                {{ destination.culturalSignificance }}
                            </p>
                            <dl class="destination-facts">
                                <div v-if="destination.historicalPeriod">
                                    <dt>Historical period</dt>
                                    <dd>{{ destination.historicalPeriod }}</dd>
                                </div>
                                <div v-if="destination.builtBy">
                                    <dt>Built by</dt>
                                    <dd>{{ destination.builtBy }}</dd>
                                </div>
                                <div v-if="destination.architecturalStyle">
                                    <dt>Architectural style</dt>
                                    <dd>{{ destination.architecturalStyle }}</dd>
                                </div>
                                <div v-if="destination.heritageStatus">
                                    <dt>Heritage status</dt>
                                    <dd>{{ destination.heritageStatus }}</dd>
                                </div>
                            </dl>
                        </section>

                        <section
                            v-if="sections.some(({ id }) => id === 'things-to-do')"
                            id="things-to-do"
                            class="destination-section"
                        >
                            <h2>Things to do</h2>
                            <h3 v-if="destination.highlights.length">Highlights</h3>
                            <ul v-if="destination.highlights.length">
                                <li v-for="highlight in destination.highlights" :key="highlight">
                                    {{ highlight }}
                                </li>
                            </ul>
                            <h3 v-if="destination.activities.length">Activities</h3>
                            <ul v-if="destination.activities.length">
                                <li v-for="activity in destination.activities" :key="activity">
                                    {{ activity }}
                                </li>
                            </ul>
                        </section>
                    </div>

                    <DestinationVisitorInfo :information="destination.visitorInformation" />
                </div>

                <DestinationLocation
                    id="location"
                    class="destination-details__section"
                    :destination="destination"
                    :source="providerSource ?? 'api'"
                />

                <section id="sources" class="destination-details__sources">
                    <h2>Supporting sources</h2>
                    <ul v-if="destination.sourceReferences.length">
                        <li v-for="source in destination.sourceReferences" :key="source.id">
                            <a
                                v-if="safeHttpsUrl(source.sourceUrl)"
                                :href="source.sourceUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {{ source.title }}
                            </a>
                            <span v-else>{{ source.title }}</span>
                            <span v-if="source.publisher"> — {{ source.publisher }}</span>
                            <span v-if="source.lastVerifiedDate">
                                · Last verified {{ source.lastVerifiedDate }}
                            </span>
                            <RouterLink
                                v-if="source.documentId"
                                :to="{
                                    name: 'document-details',
                                    params: { documentId: source.documentId },
                                }"
                            >
                                View supporting document
                            </RouterLink>
                        </li>
                    </ul>
                    <p v-else class="destination-details__source-unavailable">
                        No verified supporting source references are available for this record.
                        Photo credits are listed with their images and are not destination evidence.
                    </p>
                </section>

                <RelatedDestinations
                    v-if="relatedDestinations.length"
                    class="destination-details__section"
                    :destinations="relatedDestinations"
                />
            </article>
        </div>
    </PageContainer>
</template>

<style scoped>
.destination-details-page {
    width: min(100%, var(--layout-max-detail));
    margin-inline: auto;
    padding-block: var(--space-6) var(--space-12);
}

.details-loading {
    display: grid;
    gap: var(--space-5);
    margin-block-start: var(--space-8);
}

.details-not-found {
    display: grid;
    justify-items: start;
    gap: var(--space-3);
    padding-block: var(--space-12);
}

.details-not-found h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
}

.details-not-found p {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.details-not-found a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.destination-details {
    display: grid;
    gap: var(--space-8);
    margin-block-start: var(--space-6);
}

.destination-details__header {
    display: grid;
    justify-items: start;
    gap: var(--space-2);
}

.destination-details__category,
.destination-details__khmer,
.destination-details__location-label {
    margin: 0;
}

.destination-details__category {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
}

.destination-details__header h1 {
    max-width: 100%;
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-heading-leading);
    overflow-wrap: anywhere;
}

.destination-details__khmer {
    color: var(--semantic-text-primary);
    font-family: var(--font-family-khmer);
    font-size: var(--type-h3-size);
    line-height: var(--type-body-leading);
}

.destination-details__location-label {
    color: var(--semantic-text-secondary);
}

.destination-details__gallery {
    margin-block-start: calc(-1 * var(--space-3));
}

.destination-section-nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-5);
    padding-block: var(--space-3);
    border-block: 1px solid var(--semantic-border-decorative);
}

.destination-section-nav a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--semantic-link);
    text-decoration: none;
    text-underline-offset: 0.2em;
}

.destination-section-nav a:hover {
    text-decoration: underline;
}

.destination-section-nav a:focus-visible,
.destination-details__sources a:focus-visible {
    outline: 3px solid var(--semantic-focus-light);
    outline-offset: 4px;
}

.destination-details__columns {
    display: grid;
    align-items: start;
    gap: var(--space-8);
}

.destination-details__main {
    display: grid;
    gap: var(--space-8);
    min-width: 0;
}

.destination-section h2,
.destination-details__sources h2 {
    margin: 0 0 var(--space-4);
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.destination-section p,
.destination-details__sources p {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}

.destination-section p + p {
    margin-block-start: var(--space-4);
}

.destination-section h3 {
    margin: var(--space-5) 0 var(--space-2);
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}

.destination-section ul,
.destination-details__sources ul {
    display: grid;
    gap: var(--space-2);
    margin: 0;
    padding-inline-start: var(--space-5);
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.destination-facts {
    display: grid;
    gap: var(--space-4);
    margin: var(--space-5) 0 0;
}

.destination-facts div {
    display: grid;
    gap: var(--space-1);
}

.destination-facts dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
}

.destination-facts dd {
    margin: 0;
    color: var(--semantic-text-primary);
}

.destination-details__section,
.destination-details__sources {
    scroll-margin-top: calc(var(--layout-header-height) + var(--space-4));
}

.destination-details__source-unavailable {
    max-width: var(--layout-max-reading);
    color: var(--semantic-text-secondary) !important;
}

.destination-details__sources a {
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

@media (min-width: 64rem) {
    .destination-details__columns {
        grid-template-columns: minmax(0, 7fr) minmax(17rem, 3fr);
    }
}

@media (prefers-reduced-motion: reduce) {
    .destination-section-nav {
        scroll-behavior: auto;
    }
}
</style>
