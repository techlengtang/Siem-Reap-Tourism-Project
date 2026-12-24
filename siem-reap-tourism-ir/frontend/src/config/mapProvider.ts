export const OPEN_STREET_MAP_TILE_PROVIDER = {
    name: 'OpenStreetMap Standard',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19,
    usagePolicyUrl: 'https://operations.osmfoundation.org/policies/tiles/',
} as const
