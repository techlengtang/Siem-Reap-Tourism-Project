import type { RouteLocationRaw } from 'vue-router'

export interface NavigationItem {
    label: string
    to: RouteLocationRaw
    routeNames: string[]
}

export const PRIMARY_NAVIGATION: NavigationItem[] = [
    { label: 'Home', to: { name: 'home' }, routeNames: ['home'] },
    { label: 'Explore', to: { name: 'explore' }, routeNames: ['explore', 'destination-details'] },
    { label: 'Search', to: { name: 'search' }, routeNames: ['search'] },
    { label: 'Compare', to: { name: 'compare' }, routeNames: ['compare'] },
    {
        label: 'About',
        to: { name: 'about' },
        routeNames: ['about', 'methodology', 'evaluation', 'sources'],
    },
]

export const FOOTER_GROUPS = [
    {
        title: 'Discover',
        links: PRIMARY_NAVIGATION.slice(0, 4),
    },
    {
        title: 'The Project',
        links: [
            PRIMARY_NAVIGATION[4],
            { label: 'Methodology', to: { name: 'methodology' }, routeNames: ['methodology'] },
            { label: 'Evaluation', to: { name: 'evaluation' }, routeNames: ['evaluation'] },
            { label: 'Sources', to: { name: 'sources' }, routeNames: ['sources'] },
        ],
    },
    {
        title: 'Resources',
        links: [
            {
                label: 'Documents',
                to: { name: 'documents' },
                routeNames: ['documents', 'document-details'],
            },
            { label: 'Credits', to: { name: 'credits' }, routeNames: ['credits'] },
            { label: 'Privacy', to: { name: 'privacy' }, routeNames: ['privacy'] },
            { label: 'Terms', to: { name: 'terms' }, routeNames: ['terms'] },
        ],
    },
]
