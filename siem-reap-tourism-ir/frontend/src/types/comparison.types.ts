import type { SearchResponse } from '@/types/search.types'

export type ComparisonOperator = 'and' | 'or' | 'custom'
export type ComparisonMethod = 'boolean' | 'tfidf' | 'bm25'
export type ComparisonTopK = 5 | 10 | 20

export interface ComparisonRequest {
    query: string
    operator: ComparisonOperator
    booleanQuery: string | null
    topK: ComparisonTopK
}

export interface ComparisonMethodResult {
    method: ComparisonMethod
    response: SearchResponse | null
    error: string | null
}

export interface ComparisonOverlap {
    pairs: Array<{
        methodA: ComparisonMethod
        methodB: ComparisonMethod
        intersectionCount: number
        unionCount: number
        jaccard: number | null
    }>
    allThreeCount: number
}

export interface ComparisonResponse {
    query: string
    topK: ComparisonTopK
    methods: Record<ComparisonMethod, ComparisonMethodResult>
    overlap: ComparisonOverlap | null
    warnings: string[]
}

export interface ComparisonProvider {
    compare(request: ComparisonRequest, signal?: AbortSignal): Promise<ComparisonResponse>
}
