import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import DestinationMap from '@/components/explore/DestinationMap.vue'
import type { CatalogueDestination } from '@/types/catalogue.types'

const leafletState = vi.hoisted(() => ({
    mapOptions: [] as Array<Record<string, unknown>>,
    maps: [] as Array<Record<string, ReturnType<typeof vi.fn>>>,
    markers: [] as Array<Record<string, unknown>>,
    tileLayers: [] as Array<Record<string, unknown>>,
}))

vi.mock('leaflet', () => ({
    map: vi.fn((_element, options) => {
        const instance = {
            setView: vi.fn(),
            fitBounds: vi.fn(),
            panTo: vi.fn(),
            invalidateSize: vi.fn(),
            zoomIn: vi.fn(),
            zoomOut: vi.fn(),
            remove: vi.fn(),
        }
        leafletState.mapOptions.push(options)
        leafletState.maps.push(instance)
        return instance
    }),
    tileLayer: vi.fn(() => {
        const handlers: Record<string, (event?: unknown) => void> = {}
        const instance = {
            handlers,
            on: vi.fn((event: string, handler: (event?: unknown) => void) => {
                handlers[event] = handler
                return instance
            }),
            off: vi.fn(),
            remove: vi.fn(),
            addTo: vi.fn(),
        }
        leafletState.tileLayers.push(instance)
        return instance
    }),
    marker: vi.fn((position, options) => {
        const handlers: Record<string, () => void> = {}
        const element = document.createElement('div')
        let currentPosition = { lat: position[0], lng: position[1] }
        const instance = {
            position,
            options,
            handlers,
            element,
            on: vi.fn((event: string, handler: () => void) => {
                handlers[event] = handler
                return instance
            }),
            addTo: vi.fn(),
            remove: vi.fn(),
            getElement: vi.fn(() => element),
            getLatLng: vi.fn(() => currentPosition),
            setLatLng: vi.fn((nextPosition: [number, number]) => {
                currentPosition = { lat: nextPosition[0], lng: nextPosition[1] }
                return instance
            }),
            setIcon: vi.fn(),
        }
        leafletState.markers.push(instance)
        return instance
    }),
    divIcon: vi.fn((options) => options),
    latLngBounds: vi.fn((points) => points),
}))

describe('DestinationMap', () => {
    beforeEach(() => {
        leafletState.mapOptions.length = 0
        leafletState.maps.length = 0
        leafletState.markers.length = 0
        leafletState.tileLayers.length = 0
    })

    it('creates keyboard-operable preliminary markers and supports wheel zoom', async () => {
        const wrapper = mount(DestinationMap, {
            props: {
                destinations: [
                    destination('DEST001', 13.4, 103.8),
                    destination('DEST002', 13.5, 103.9),
                ],
                selectedDestinationId: null,
                source: 'development-mock',
            },
        })
        await flushPromises()

        expect(leafletState.markers).toHaveLength(2)
        expect(leafletState.mapOptions[0]).toMatchObject({
            scrollWheelZoom: true,
            keyboard: true,
        })
        expect((leafletState.markers[0].element as HTMLElement).getAttribute('aria-label')).toBe(
            'Select Destination DEST001 on map',
        )

        const handlers = leafletState.markers[0].handlers as Record<string, () => void>
        handlers.click()
        expect(wrapper.emitted('select')).toEqual([['DEST001']])

        await wrapper.setProps({ selectedDestinationId: 'DEST001' })
        expect(leafletState.markers[0].setIcon).toHaveBeenCalled()
        expect(leafletState.maps[0].panTo).toHaveBeenCalledWith([13.4, 103.8], {
            animate: true,
        })
        wrapper.unmount()
    })

    it('appends markers without duplication and removes markers excluded by filtering', async () => {
        const first = destination('DEST001', 13.4, 103.8)
        const second = destination('DEST002', 13.5, 103.9)
        const wrapper = mount(DestinationMap, {
            props: {
                destinations: [first, second],
                selectedDestinationId: null,
                source: 'development-mock',
            },
        })
        await flushPromises()
        const initialFitCount = leafletState.maps[0].fitBounds.mock.calls.length

        await wrapper.setProps({ destinations: [first, second, destination('DEST003', 13.6, 104)] })
        expect(leafletState.markers).toHaveLength(3)
        expect(leafletState.maps[0].fitBounds).toHaveBeenCalledTimes(initialFitCount)

        await wrapper.setProps({ destinations: [second, destination('DEST003', 13.6, 104)] })
        expect(leafletState.markers[0].remove as ReturnType<typeof vi.fn>).toHaveBeenCalled()
        expect(leafletState.maps[0].fitBounds).toHaveBeenCalledTimes(initialFitCount + 1)

        wrapper.unmount()
        expect(leafletState.maps[0].remove).toHaveBeenCalled()
    })

    it('keeps entries without coordinates out of markers and handles tile errors with retry', async () => {
        const wrapper = mount(DestinationMap, {
            props: {
                destinations: [destination('DEST064', null, null)],
                selectedDestinationId: null,
                source: 'development-mock',
            },
        })
        await flushPromises()

        expect(leafletState.markers).toHaveLength(0)
        const tileErrorHandler = leafletState.tileLayers[0].handlers as Record<
            string,
            (event?: unknown) => void
        >
        tileErrorHandler.tileerror()
        await wrapper.vm.$nextTick()
        expect(wrapper.text()).toContain('Some map tiles could not be loaded')

        await wrapper.get('button').trigger('click')
        expect(leafletState.tileLayers).toHaveLength(2)
        wrapper.unmount()
    })
})

function destination(
    id: string,
    latitude: number | null,
    longitude: number | null,
): CatalogueDestination {
    return {
        id,
        slug: id,
        nameEn: `Destination ${id}`,
        category: null,
        district: null,
        coordinates: latitude === null || longitude === null ? null : { latitude, longitude },
        coordinateVerification: latitude === null || longitude === null ? null : 'preliminary',
        coverImage: null,
    }
}
