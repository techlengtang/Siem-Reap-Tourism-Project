import { createRouter, createWebHistory } from 'vue-router'

import { routes } from './routes'

const defaultDescription =
    'Discover Siem Reap beyond Angkor. Explore ancient temples, natural attractions, cultural heritage, and local communities through Beyond Angkor. Every place has a story.'

function hasHashTarget(hash: string): boolean {
    try {
        return document.getElementById(decodeURIComponent(hash.slice(1))) !== null
    } catch {
        return false
    }
}

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        }

        if (to.hash && hasHashTarget(to.hash)) {
            return { el: to.hash, behavior: 'auto' }
        }

        if (to.path === from.path) {
            return false
        }

        return { top: 0 }
    },
})

router.afterEach((to) => {
    document.title = to.name === 'home' ? 'Beyond Angkor' : `${to.meta.title} | Beyond Angkor`

    const descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (descriptionMeta) {
        descriptionMeta.content = to.meta.description ?? defaultDescription
    }
})

export default router
