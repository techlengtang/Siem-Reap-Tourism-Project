<script setup lang="ts">
import * as L from 'leaflet'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Maximize, Minus, Plus } from '@lucide/vue'

import { OPEN_STREET_MAP_TILE_PROVIDER } from '@/config/mapProvider'
import type { CatalogueDestination } from '@/types/catalogue.types'
import { isMapEligibleDestination, type CatalogueSource } from '@/utils/destinationMap'

import 'leaflet/dist/leaflet.css'

const props = defineProps<{
    destinations: CatalogueDestination[]
    selectedDestinationId: string | null
    source: Exclude<CatalogueSource, null>
}>()

const emit = defineEmits<{
    select: [destinationId: string]
}>()

const mapElement = ref<HTMLDivElement | null>(null)
const hasTileError = ref(false)
const hasMapError = ref(false)
const eligibleDestinations = computed(() =>
    props.destinations.filter((destination) => isMapEligibleDestination(destination, props.source)),
)
const markerSignature = computed(() =>
    eligibleDestinations.value
        .map(({ id, coordinates }) => `${id}:${coordinates?.latitude},${coordinates?.longitude}`)
        .sort()
        .join('|'),
)

const DEFAULT_CENTER: L.LatLngExpression = [13.36, 103.85]
const DEFAULT_ZOOM = 9

let map: L.Map | null = null
let tileLayer: L.TileLayer | null = null
let resizeObserver: ResizeObserver | null = null
const markers = new Map<string, L.Marker>()
const recordsById = new Map<string, CatalogueDestination>()

function prefersReducedMotion(): boolean {
    return (
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
}

function iconFor(isSelected: boolean): L.DivIcon {
    return L.divIcon({
        className: `beyond-angkor-map-marker${isSelected ? ' is-selected' : ''}`,
        iconSize: [36, 42],
        iconAnchor: [18, 39],
        tooltipAnchor: [0, -34],
    })
}

function updateMarkerAccessibleState(marker: L.Marker, destination: CatalogueDestination) {
    const isSelected = destination.id === props.selectedDestinationId
    marker.getElement()?.setAttribute('aria-label', `Select ${destination.nameEn} on map`)
    marker.getElement()?.setAttribute('aria-pressed', String(isSelected))
}

function fitDestinations() {
    if (!map) return

    const points = eligibleDestinations.value.flatMap((destination) => {
        const coordinates = destination.coordinates
        return coordinates ? [[coordinates.latitude, coordinates.longitude] as L.LatLngTuple] : []
    })

    if (points.length === 0) {
        map.setView(DEFAULT_CENTER, DEFAULT_ZOOM)
        return
    }

    if (points.length === 1) {
        map.setView(points[0], 12)
        return
    }

    map.fitBounds(L.latLngBounds(points), {
        padding: [36, 36],
        maxZoom: 12,
        animate: !prefersReducedMotion(),
    })
}

function createTileLayer() {
    if (!map) return

    tileLayer?.off('tileerror', handleTileError)
    tileLayer?.remove()
    hasTileError.value = false
    tileLayer = L.tileLayer(OPEN_STREET_MAP_TILE_PROVIDER.url, {
        attribution: OPEN_STREET_MAP_TILE_PROVIDER.attribution,
        maxZoom: OPEN_STREET_MAP_TILE_PROVIDER.maxZoom,
        keepBuffer: 2,
    })
    tileLayer.on('tileerror', handleTileError)
    tileLayer.addTo(map)
}

function handleTileError() {
    hasTileError.value = true
}

function syncMarkers() {
    if (!map) return

    const nextIds = new Set(eligibleDestinations.value.map(({ id }) => id))

    for (const [id, marker] of markers) {
        if (!nextIds.has(id)) {
            marker.remove()
            markers.delete(id)
            recordsById.delete(id)
        }
    }

    for (const destination of eligibleDestinations.value) {
        const coordinates = destination.coordinates
        if (!coordinates) continue

        recordsById.set(destination.id, destination)
        const existingMarker = markers.get(destination.id)
        if (existingMarker) {
            const currentPosition = existingMarker.getLatLng()
            if (
                currentPosition.lat !== coordinates.latitude ||
                currentPosition.lng !== coordinates.longitude
            ) {
                existingMarker.setLatLng([coordinates.latitude, coordinates.longitude])
            }
            existingMarker.setIcon(iconFor(destination.id === props.selectedDestinationId))
            updateMarkerAccessibleState(existingMarker, destination)
            continue
        }

        const marker = L.marker([coordinates.latitude, coordinates.longitude], {
            icon: iconFor(destination.id === props.selectedDestinationId),
            title: destination.nameEn,
            alt: `Show ${destination.nameEn} on the map`,
            keyboard: true,
            riseOnHover: true,
            autoPanOnFocus: true,
        })
        marker.on('click', () => emit('select', destination.id))
        marker.addTo(map)
        updateMarkerAccessibleState(marker, destination)
        markers.set(destination.id, marker)
    }
}

function initializeMap() {
    if (!mapElement.value || map) return

    try {
        map = L.map(mapElement.value, {
            zoomControl: false,
            scrollWheelZoom: true,
            attributionControl: true,
            keyboard: true,
            fadeAnimation: !prefersReducedMotion(),
            zoomAnimation: !prefersReducedMotion(),
            markerZoomAnimation: !prefersReducedMotion(),
        })
        map.setView(DEFAULT_CENTER, DEFAULT_ZOOM)
        createTileLayer()
        syncMarkers()
        fitDestinations()
        hasMapError.value = false
    } catch {
        hasMapError.value = true
        map?.remove()
        map = null
    }
}

function retryMap() {
    hasMapError.value = false
    initializeMap()
}

function destroyMap() {
    tileLayer?.off('tileerror', handleTileError)
    tileLayer = null
    for (const marker of markers.values()) marker.remove()
    markers.clear()
    recordsById.clear()
    map?.remove()
    map = null
}

watch(markerSignature, (nextSignature, previousSignature) => {
    if (!map) return
    const previousLocations = new Map(
        previousSignature
            ? previousSignature.split('|').map((entry) => {
                  const [id, latitude, longitude] = entry.split(/[:,]/)
                  return [id, `${latitude},${longitude}`]
              })
            : [],
    )
    const nextLocations = new Map(
        nextSignature
            ? nextSignature.split('|').map((entry) => {
                  const [id, latitude, longitude] = entry.split(/[:,]/)
                  return [id, `${latitude},${longitude}`]
              })
            : [],
    )
    const onlyAdded = [...previousLocations].every(
        ([id, location]) => nextLocations.get(id) === location,
    )
    syncMarkers()

    if (!onlyAdded && previousLocations.size > 0) fitDestinations()
})

watch(
    () => props.selectedDestinationId,
    (selectedId) => {
        for (const [id, marker] of markers) {
            marker.setIcon(iconFor(id === selectedId))
            const destination = recordsById.get(id)
            if (destination) updateMarkerAccessibleState(marker, destination)
        }

        if (selectedId) {
            const destination = recordsById.get(selectedId)
            const coordinates = destination?.coordinates
            if (coordinates) {
                map?.panTo([coordinates.latitude, coordinates.longitude], {
                    animate: !prefersReducedMotion(),
                })
            }
        }
    },
)

onMounted(async () => {
    await nextTick()
    initializeMap()

    if (mapElement.value && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => map?.invalidateSize({ pan: false }))
        resizeObserver.observe(mapElement.value)
    }
})

onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    destroyMap()
})
</script>

<template>
    <section class="destination-map" aria-label="Interactive destination map">
        <div ref="mapElement" class="destination-map__canvas" />

        <div v-if="hasMapError" class="destination-map__message" role="alert">
            <p>The map could not be started. The destination list remains available.</p>
            <button type="button" @click="retryMap">Retry map</button>
        </div>
        <div v-else-if="hasTileError" class="destination-map__message" role="status">
            <p>Some map tiles could not be loaded. The destination list remains available.</p>
            <button type="button" @click="createTileLayer">Retry map tiles</button>
        </div>
        <div class="destination-map__controls" role="group" aria-label="Map controls">
            <button
                type="button"
                aria-label="Zoom in"
                @click="map?.zoomIn(1, { animate: !prefersReducedMotion() })"
            >
                <Plus :size="18" aria-hidden="true" />
            </button>
            <button
                type="button"
                aria-label="Zoom out"
                @click="map?.zoomOut(1, { animate: !prefersReducedMotion() })"
            >
                <Minus :size="18" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Fit destinations" @click="fitDestinations">
                <Maximize :size="18" aria-hidden="true" />
            </button>
        </div>
    </section>
</template>

<style scoped>
.destination-map {
    position: relative;
    min-width: 0;
    height: clamp(28rem, 68vh, 42rem);
    overflow: hidden;
    background: var(--semantic-surface-secondary);
}

.destination-map__canvas {
    width: 100%;
    height: 100%;
}

.destination-map__controls {
    position: absolute;
    z-index: 500;
    top: var(--space-3);
    right: var(--space-3);
    display: grid;
    gap: var(--space-1);
}

.destination-map__controls button,
.destination-map__message button {
    display: inline-grid;
    min-width: 44px;
    min-height: 44px;
    place-items: center;
    border: 1px solid var(--semantic-border-functional);
    border-radius: var(--radius-button);
    color: var(--semantic-text-heading);
    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur-min));
    -webkit-backdrop-filter: blur(var(--glass-blur-min));
    cursor: pointer;
}

.destination-map__message {
    position: absolute;
    z-index: 600;
    top: var(--space-3);
    left: var(--space-3);
    max-width: min(24rem, calc(100% - 7rem));
    padding: var(--space-3);
    color: var(--semantic-text-primary);
    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur-min));
    -webkit-backdrop-filter: blur(var(--glass-blur-min));
}

.destination-map__message p {
    margin: 0 0 var(--space-2);
    font-size: var(--type-metadata-size);
}

.destination-map__message button {
    display: inline-flex;
    padding-inline: var(--space-3);
    font: inherit;
}

:global(.beyond-angkor-map-marker) {
    border: 0;
    background: transparent;
}

:global(.beyond-angkor-map-marker::before) {
    position: absolute;
    top: 4px;
    left: 5px;
    width: 24px;
    height: 24px;
    border: 2px solid var(--palette-white);
    border-radius: 50% 50% 50% 0;
    background: var(--palette-forest);
    box-shadow: 0 0 0 1px var(--palette-forest);
    content: '';
    transform: rotate(-45deg);
}

:global(.beyond-angkor-map-marker::after) {
    position: absolute;
    top: 12px;
    left: 13px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--palette-white);
    content: '';
}

:global(.beyond-angkor-map-marker.is-selected::before) {
    outline: 3px solid var(--palette-sunshine);
    outline-offset: 2px;
}

:global(.beyond-angkor-map-marker:focus-visible) {
    outline: 3px solid var(--semantic-action-link);
    outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
    .destination-map__controls button,
    .destination-map__message button {
        scroll-behavior: auto;
    }
}
</style>
