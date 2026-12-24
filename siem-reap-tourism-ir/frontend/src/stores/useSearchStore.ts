import { defineStore } from 'pinia'
import { ref } from 'vue'

import { searchService } from '@/services/searchService'
import { ServiceError } from '@/services/apiError'
import { DEFAULT_SEARCH_REQUEST } from '@/types/search.types'
import type {
    SearchRequest,
    SearchResponse,
    LiveSearchResponse,
} from '@/types/search.types'

export const useSearchStore = defineStore('search', () => {
    const request = ref<SearchRequest>({
        ...DEFAULT_SEARCH_REQUEST,
        filters: { ...DEFAULT_SEARCH_REQUEST.filters },
    })
    const response = ref<SearchResponse | LiveSearchResponse | null>(null)
    const isLoading = ref(false)
    const error = ref<ServiceError | null>(null)
    let generation = 0
    let controller: AbortController | null = null

    async function search(nextRequest: SearchRequest) {
        generation += 1
        const requestGeneration = generation
        controller?.abort()
        controller = new AbortController()
        request.value = { ...nextRequest, filters: { ...nextRequest.filters } }
        response.value = null
        error.value = null
        isLoading.value = true

        try {
            const result = await searchService.search(request.value, controller.signal)
            if (requestGeneration === generation) response.value = result
        } catch (cause) {
            if (requestGeneration !== generation) return
            const serviceError =
                cause instanceof ServiceError
                    ? cause
                    : new ServiceError({
                          kind: 'unexpected',
                          message: 'Search could not be completed.',
                      })
            if (serviceError.kind !== 'cancelled') error.value = serviceError
        } finally {
            if (requestGeneration === generation) isLoading.value = false
        }
    }

    function cancel() {
        generation += 1
        controller?.abort()
        controller = null
        isLoading.value = false
    }

    function reset() {
        cancel()
        request.value = {
            ...DEFAULT_SEARCH_REQUEST,
            filters: { ...DEFAULT_SEARCH_REQUEST.filters },
        }
        response.value = null
        error.value = null
    }

    return { request, response, isLoading, error, search, cancel, reset }
})
