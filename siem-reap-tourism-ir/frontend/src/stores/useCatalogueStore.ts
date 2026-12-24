import { defineStore } from 'pinia'
import { ref } from 'vue'

import { destinationCatalogueService } from '@/services/destinationCatalogueService'
import { ServiceError } from '@/services/apiError'
import { DEFAULT_CATALOGUE_QUERY } from '@/types/catalogue.types'
import type { CatalogueDestination, CatalogueQuery } from '@/types/catalogue.types'

export const useCatalogueStore = defineStore('catalogue', () => {
    const query = ref<CatalogueQuery>({ ...DEFAULT_CATALOGUE_QUERY })
    const items = ref<CatalogueDestination[]>([])
    const totalItems = ref<number | null>(null)
    const hasNext = ref(false)
    const isLoading = ref(false)
    const isLoadingMore = ref(false)
    const error = ref<ServiceError | null>(null)
    const moreError = ref<ServiceError | null>(null)
    const source = ref<'development-mock' | 'api' | null>(null)
    let generation = 0
    let controller: AbortController | null = null

    function uniqueAppend(existing: CatalogueDestination[], incoming: CatalogueDestination[]) {
        const seen = new Set(existing.map((item) => item.id))
        const appended = incoming.filter((item) => {
            if (seen.has(item.id)) return false
            seen.add(item.id)
            return true
        })
        return [...existing, ...appended]
    }

    async function load(nextQuery: CatalogueQuery = query.value) {
        generation += 1
        const requestGeneration = generation
        controller?.abort()
        controller = new AbortController()
        query.value = { ...nextQuery, page: 1 }
        items.value = []
        totalItems.value = null
        hasNext.value = false
        error.value = null
        moreError.value = null
        source.value = null
        isLoading.value = true

        try {
            const response = await destinationCatalogueService.getPage(
                query.value,
                controller.signal,
            )
            if (requestGeneration !== generation) return
            items.value = response.items
            totalItems.value = response.totalItems
            hasNext.value = response.hasNext
            source.value = response.source
        } catch (cause) {
            if (requestGeneration !== generation) return
            const serviceError =
                cause instanceof ServiceError
                    ? cause
                    : new ServiceError({
                          kind: 'unexpected',
                          message: 'Catalogue could not be loaded.',
                      })
            if (serviceError.kind !== 'cancelled') error.value = serviceError
        } finally {
            if (requestGeneration === generation) isLoading.value = false
        }
    }

    async function loadMore() {
        if (isLoading.value || isLoadingMore.value || !hasNext.value) return
        const requestGeneration = generation
        const nextQuery = { ...query.value, page: query.value.page + 1 }
        isLoadingMore.value = true
        moreError.value = null
        const nextController = new AbortController()
        controller = nextController

        try {
            const response = await destinationCatalogueService.getPage(
                nextQuery,
                nextController.signal,
            )
            if (requestGeneration !== generation) return
            items.value = uniqueAppend(items.value, response.items)
            query.value = nextQuery
            totalItems.value = response.totalItems
            hasNext.value = response.hasNext
        } catch (cause) {
            if (requestGeneration !== generation) return
            const serviceError =
                cause instanceof ServiceError
                    ? cause
                    : new ServiceError({
                          kind: 'unexpected',
                          message: 'More destinations could not be loaded.',
                      })
            if (serviceError.kind !== 'cancelled') moreError.value = serviceError
        } finally {
            if (requestGeneration === generation) isLoadingMore.value = false
        }
    }

    function cancel() {
        generation += 1
        controller?.abort()
        controller = null
        isLoading.value = false
        isLoadingMore.value = false
    }

    function reset() {
        cancel()
        query.value = { ...DEFAULT_CATALOGUE_QUERY }
        items.value = []
        totalItems.value = null
        hasNext.value = false
        error.value = null
        moreError.value = null
        source.value = null
    }

    return {
        query,
        items,
        totalItems,
        hasNext,
        isLoading,
        isLoadingMore,
        error,
        moreError,
        source,
        load,
        loadMore,
        cancel,
        reset,
    }
})
