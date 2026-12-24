import type { CatalogueDestination, DestinationCoordinates } from '@/types/catalogue.types'

export type CatalogueSource = 'development-mock' | 'api' | null

export function isValidCoordinatePair(value: unknown): value is DestinationCoordinates {
    if (typeof value !== 'object' || value === null) return false

    const coordinates = value as Partial<DestinationCoordinates>
    return (
        typeof coordinates.latitude === 'number' &&
        Number.isFinite(coordinates.latitude) &&
        coordinates.latitude >= -90 &&
        coordinates.latitude <= 90 &&
        typeof coordinates.longitude === 'number' &&
        Number.isFinite(coordinates.longitude) &&
        coordinates.longitude >= -180 &&
        coordinates.longitude <= 180
    )
}

export function isMapEligibleDestination(
    destination: CatalogueDestination,
    source: CatalogueSource,
): boolean {
    if (!isValidCoordinatePair(destination.coordinates)) return false

    if (source === 'development-mock') {
        return destination.coordinateVerification === 'preliminary'
    }

    return source === 'api' && destination.coordinateVerification === 'verified'
}

export function getMapEligibleDestinations(
    destinations: CatalogueDestination[],
    source: CatalogueSource,
): CatalogueDestination[] {
    return destinations.filter((destination) => isMapEligibleDestination(destination, source))
}

export function retainMapSelection(
    selectedDestinationId: string | null,
    destinations: CatalogueDestination[],
    source: CatalogueSource,
): string | null {
    if (!selectedDestinationId) return null

    return destinations.some(
        (destination) =>
            destination.id === selectedDestinationId &&
            isMapEligibleDestination(destination, source),
    )
        ? selectedDestinationId
        : null
}
