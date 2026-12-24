import type { RouteRecordRaw } from 'vue-router'

import MainLayout from '@/layouts/MainLayout.vue'

declare module 'vue-router' {
    interface RouteMeta {
        title: string
        description?: string
    }
}

export const routes: RouteRecordRaw[] = [
    ...(import.meta.env.DEV
        ? [
              {
                  path: '/_dev/components',
                  name: 'dev-component-preview',
                  component: () => import('@/dev/ComponentPreview.vue'),
                  meta: { title: 'Component Preview' },
              } satisfies RouteRecordRaw,
          ]
        : []),
    {
        path: '/',
        component: MainLayout,
        children: [
            {
                path: '',
                name: 'home',
                component: () => import('@/views/HomeView.vue'),
                meta: { title: 'Beyond Angkor' },
            },
            {
                path: 'explore',
                name: 'explore',
                component: () => import('@/views/ExploreCatalogueView.vue'),
                meta: { title: 'Explore Siem Reap' },
            },
            {
                path: 'destinations/:slug',
                name: 'destination-details',
                component: () => import('@/views/DestinationDetailsView.vue'),
                meta: { title: 'Destination Details' },
            },
            {
                path: 'search',
                name: 'search',
                component: () => import('@/views/SearchView.vue'),
                meta: { title: 'Search' },
            },
            {
                path: 'compare',
                name: 'compare',
                component: () => import('@/views/CompareView.vue'),
                meta: { title: 'Compare Retrieval Methods' },
            },
            {
                path: 'documents',
                name: 'documents',
                component: () => import('@/views/DocumentLibraryView.vue'),
                meta: { title: 'Supporting Documents' },
            },
            {
                path: 'documents/:documentId',
                name: 'document-details',
                component: () => import('@/views/DocumentReaderView.vue'),
                meta: { title: 'Document Details' },
            },
            {
                path: 'about',
                name: 'about',
                component: () => import('@/views/AboutView.vue'),
                meta: { title: 'About Us' },
            },
            {
                path: 'about/methodology',
                name: 'methodology',
                component: () => import('@/views/about/MethodologyView.vue'),
                meta: {
                    title: 'Methodology',
                    description:
                        'Explore the principles, processes and retrieval methods behind Beyond Angkor.',
                },
            },
            {
                path: 'about/evaluation',
                name: 'evaluation',
                component: () => import('@/views/about/EvaluationView.vue'),
                meta: { title: 'Evaluation' },
            },
            {
                path: 'about/sources',
                name: 'sources',
                component: () => import('@/views/SourcesView.vue'),
                meta: {
                    title: 'Sources',
                    description:
                        "Learn where Beyond Angkor's tourism information comes from and how sources are selected, reviewed and prepared for Information Retrieval.",
                },
            },
            {
                path: 'privacy',
                name: 'privacy',
                component: () => import('@/views/PrivacyView.vue'),
                meta: {
                    title: 'Privacy Policy',
                    description:
                        'Learn how information is handled when using Beyond Angkor, a student tourism Information Retrieval project.',
                },
            },
            {
                path: 'terms',
                name: 'terms',
                component: () => import('@/views/TermsView.vue'),
                meta: {
                    title: 'Terms of Use',
                    description:
                        'Understand the academic purpose, appropriate use and informational limitations of Beyond Angkor.',
                },
            },
            {
                path: 'credits',
                name: 'credits',
                component: () => import('@/views/CreditsView.vue'),
                meta: {
                    title: 'Credits',
                    description:
                        'Recognize the academic guidance, creative resources, fonts and open-source technology behind Beyond Angkor.',
                },
            },
            {
                path: ':pathMatch(.*)*',
                name: 'not-found',
                component: () => import('@/views/NotFoundView.vue'),
                meta: { title: 'Page Not Found' },
            },
        ],
    },
]
