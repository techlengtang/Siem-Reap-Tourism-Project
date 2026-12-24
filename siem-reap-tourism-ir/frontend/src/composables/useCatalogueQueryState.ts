import { computed, onScopeDispose, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useCatalogueStore } from '@/stores/useCatalogueStore'
import type { CatalogueQuery } from '@/types/catalogue.types'
import { parseCatalogueQuery, serializeCatalogueQuery } from '@/utils/catalogueQuery'

const CATALOGUE_KEYS = ['q', 'category', 'district', 'sort', 'page', 'view']

export function useCatalogueQueryState() {
    const route = useRoute()
    const router = useRouter()
    const store = useCatalogueStore()
    const routeQuery = computed(() => parseCatalogueQuery(route.query))
    let disposed = false
    let lastLoadedQuery: CatalogueQuery | null = null

    function hasSameCriteria(left: CatalogueQuery, right: CatalogueQuery): boolean {
        return (
            left.name === right.name &&
            left.category === right.category &&
            left.district === right.district &&
            left.sort === right.sort &&
            left.limit === right.limit
        )
    }

    async function loadThroughPage(targetPage: number) {
        await store.load({ ...routeQuery.value, page: 1 })
        for (let page = 2; page <= targetPage && !disposed; page += 1) {
            if (!store.hasNext || store.error) break
            await store.loadMore()
            if (store.moreError) break
        }
    }

    watch(
        () => route.query,
        async (rawQuery) => {
            const next = parseCatalogueQuery(rawQuery)
            const normalized = serializeCatalogueQuery(next)
            const needsNormalization = CATALOGUE_KEYS.some((key) => {
                const current = rawQuery[key]
                const expected = normalized[key]
                return expected === undefined ? current !== undefined : current !== expected
            })
            if (needsNormalization) {
                const preserved = Object.fromEntries(
                    Object.entries(rawQuery).filter(([key]) => !CATALOGUE_KEYS.includes(key)),
                )
                await router.replace({ query: { ...preserved, ...normalized } })
                return
            }

            if (store.isLoading && hasSameCriteria(store.query, next)) {
                lastLoadedQuery = next
                return
            }

            if (
                lastLoadedQuery &&
                hasSameCriteria(lastLoadedQuery, next) &&
                next.page > store.query.page &&
                store.items.length > 0
            ) {
                while (store.query.page < next.page && store.hasNext && !store.moreError) {
                    await store.loadMore()
                    if (disposed) return
                }
                lastLoadedQuery = { ...next, page: store.query.page }
                return
            }

            if (
                lastLoadedQuery &&
                hasSameCriteria(lastLoadedQuery, next) &&
                next.page === store.query.page
            ) {
                return
            }

            await loadThroughPage(next.page)
            if (!disposed) {
                lastLoadedQuery = { ...routeQuery.value, page: store.query.page }
            }
        },
        { immediate: true, deep: true },
    )

    onScopeDispose(() => {
        disposed = true
        store.cancel()
    })

    async function updateQuery(
        patch: Partial<ReturnType<typeof parseCatalogueQuery>>,
        replace = false,
    ) {
        const next = {
            ...routeQuery.value,
            ...patch,
            page: 1,
        }
        const preserved = Object.fromEntries(
            Object.entries(route.query).filter(([key]) => !CATALOGUE_KEYS.includes(key)),
        )
        await router[replace ? 'replace' : 'push']({
            name: 'explore',
            query: { ...preserved, ...serializeCatalogueQuery(next) },
        })
    }

    async function loadMore() {
        if (!store.hasNext || store.isLoadingMore) return
        const nextPage = store.query.page + 1
        const preserved = Object.fromEntries(
            Object.entries(route.query).filter(([key]) => !CATALOGUE_KEYS.includes(key)),
        )
        await router.push({
            name: 'explore',
            query: {
                ...preserved,
                ...serializeCatalogueQuery({ ...routeQuery.value, page: nextPage }),
            },
        })
    }

    async function updateView(view: CatalogueQuery['view']) {
        const next = { ...routeQuery.value, view }
        const preserved = Object.fromEntries(
            Object.entries(route.query).filter(([key]) => !CATALOGUE_KEYS.includes(key)),
        )
        await router.push({
            name: 'explore',
            query: { ...preserved, ...serializeCatalogueQuery(next) },
        })
    }

    return { query: routeQuery, updateQuery, updateView, loadMore }
}
