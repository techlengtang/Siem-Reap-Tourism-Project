<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import BaseSkeleton from '@/components/common/BaseSkeleton.vue'
import type { DestinationDetails } from '@/types/destination-details.types'
import { isValidCoordinatePair } from '@/utils/destinationMap'

const props = defineProps<{
    destination: DestinationDetails
    source: 'development-mock' | 'api'
}>()

const sectionElement = ref<HTMLElement | null>(null)
const shouldLoadMap = ref(false)
const selectedMapDestinationId = ref<string | null>(null)
let observer: IntersectionObserver | null = null

const coordinates = computed(() =>
    isValidCoordinatePair(props.destination.location.coordinates)
        ? props.destination.location.coordinates
        : null,
)
const developmentMapAvailable = computed(
    () =>
        import.meta.env.DEV &&
        props.source === 'development-mock' &&
        coordinates.value !== null &&
        props.destination.location.verification === 'preliminary',
)
const verifiedProductionLocation = computed(
    () =>
        props.source === 'api' &&
        coordinates.value !== null &&
        props.destination.location.verification === 'verified',
)
const MapForLocation = defineAsyncComponent({
    loader: () => import('@/components/explore/DestinationMap.vue'),
    loadingComponent: BaseSkeleton,
    delay: 150,
    timeout: 15000,
})

function selectMapDestination(destinationId: string) {
    selectedMapDestinationId.value = destinationId
}

watch(
    () => props.destination.id,
    () => {
        selectedMapDestinationId.value = null
    },
)

onMounted(() => {
    if (!developmentMapAvailable.value) return
    if (typeof IntersectionObserver === 'undefined') {
        shouldLoadMap.value = true
        return
    }

    observer = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                shouldLoadMap.value = true
                observer?.disconnect()
                observer = null
            }
        },
        { rootMargin: '240px' },
    )
    if (sectionElement.value) observer.observe(sectionElement.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
    <section
        ref="sectionElement"
        class="destination-location"
        aria-labelledby="destination-location-title"
    >
        <h2 id="destination-location-title">Location</h2>
        <dl class="destination-location__facts">
            <div v-if="destination.location.province">
                <dt>Province</dt>
                <dd>{{ destination.location.province }} Province</dd>
            </div>
            <div v-if="destination.location.district">
                <dt>District</dt>
                <dd>{{ destination.location.district }}</dd>
            </div>
            <div v-if="destination.location.commune">
                <dt>Commune</dt>
                <dd>{{ destination.location.commune }}</dd>
            </div>
            <div v-if="destination.location.village">
                <dt>Village</dt>
                <dd>{{ destination.location.village }}</dd>
            </div>
            <div v-if="destination.location.address">
                <dt>Address</dt>
                <dd>{{ destination.location.address }}</dd>
            </div>
            <div v-if="coordinates">
                <dt>Recorded coordinates</dt>
                <dd>{{ coordinates.latitude }}, {{ coordinates.longitude }}</dd>
            </div>
        </dl>

        <p v-if="developmentMapAvailable" class="destination-location__notice">
            The available coordinates are preliminary and have not been independently verified.
        </p>
        <div v-if="developmentMapAvailable && shouldLoadMap" class="destination-location__map">
            <MapForLocation
                :destinations="[
                    {
                        id: destination.id,
                        slug: destination.slug,
                        nameEn: destination.nameEn,
                        category: null,
                        district: null,
                        coordinates: coordinates,
                        coordinateVerification: 'preliminary',
                        coverImage: destination.images[0] ?? null,
                    },
                ]"
                :selected-destination-id="selectedMapDestinationId"
                source="development-mock"
                @select="selectMapDestination"
            />
        </div>
        <BaseSkeleton
            v-else-if="developmentMapAvailable"
            class="destination-location__skeleton"
            shape="rectangle"
            height="20rem"
        />
        <p v-else-if="!coordinates" class="destination-location__unavailable">
            Map information is unavailable because no coordinates are recorded for this destination.
        </p>
        <p v-else-if="verifiedProductionLocation" class="destination-location__unavailable">
            The production map is unavailable until a map provider is approved.
        </p>
        <p v-else class="destination-location__unavailable">
            A map is unavailable for this location in the current data mode.
        </p>
    </section>
</template>

<style scoped>
.destination-location h2 {
    margin: 0 0 var(--space-4);
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.destination-location__facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4) var(--space-8);
    margin: 0 0 var(--space-4);
}

.destination-location__facts div {
    display: grid;
    gap: var(--space-1);
}

.destination-location__facts dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
}

.destination-location__facts dd {
    margin: 0;
    color: var(--semantic-text-primary);
}

.destination-location__notice,
.destination-location__unavailable {
    margin: 0 0 var(--space-3);
    color: var(--semantic-text-secondary);
}

.destination-location__map :deep(.destination-map) {
    height: clamp(20rem, 50vh, 32rem);
}

.destination-location__skeleton {
    width: 100%;
    min-height: 20rem;
}
</style>
