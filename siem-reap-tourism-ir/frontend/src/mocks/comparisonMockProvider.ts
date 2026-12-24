import { ServiceError } from '@/services/apiError'
import { createSearchMockProvider } from '@/mocks/searchMockProvider'
import { calculateDocumentSetOverlap } from '@/utils/comparisonOverlap'
import type { ComparisonProvider, ComparisonResponse } from '@/types/comparison.types'
import type { RetrievalMethod, SearchRequest } from '@/types/search.types'

const methods: RetrievalMethod[] = ['boolean', 'tfidf', 'bm25']

type PairOverlap = NonNullable<ComparisonResponse['overlap']>['pairs'][number]

export function createComparisonMockProvider(): ComparisonProvider {
    const searchProvider = createSearchMockProvider()

    return {
        async compare(request, signal): Promise<ComparisonResponse> {
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }
            const outcomes = await Promise.allSettled(
                methods.map((method) => {
                    const searchRequest: SearchRequest = {
                        query:
                            method === 'boolean' && request.operator === 'custom'
                                ? (request.booleanQuery ?? '')
                                : request.query,
                        method,
                        resultType: 'documents',
                        filters: {
                            categoryId: null,
                            districtId: null,
                            publisherId: null,
                            documentTypeId: null,
                        },
                        sort: 'relevance',
                        page: 1,
                        limit: request.topK === 5 ? 10 : request.topK,
                    }
                    return searchProvider.search(searchRequest, signal)
                }),
            )
            if (signal?.aborted) {
                throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
            }

            const methodResults = Object.fromEntries(
                methods.map((method, index) => {
                    const outcome = outcomes[index]
                    if (!outcome || outcome.status === 'rejected') {
                        return [
                            method,
                            {
                                method,
                                response: null,
                                error:
                                    outcome?.status === 'rejected' &&
                                    outcome.reason instanceof Error
                                        ? outcome.reason.message
                                        : 'This method could not return results.',
                            },
                        ]
                    }
                    return [
                        method,
                        {
                            method,
                            response: {
                                ...outcome.value,
                                results: outcome.value.results.slice(0, request.topK),
                            },
                            error: null,
                        },
                    ]
                }),
            ) as ComparisonResponse['methods']

            const successful = methods
                .map((method) => methodResults[method])
                .filter((result) => result.response !== null)
            const ids = methods.map((method) => {
                const response = methodResults[method].response
                return new Set(
                    response?.results.flatMap((item) =>
                        item.resultType === 'documents' ? [item.document.id] : [],
                    ) ?? [],
                )
            })
            const allSame = successful.length === methods.length
            const pairs: PairOverlap[] = [
                [0, 1],
                [0, 2],
                [1, 2],
            ].map(([firstIndex, secondIndex]) => {
                const methodA = methods[firstIndex]
                const methodB = methods[secondIndex]
                const first = ids[firstIndex]
                const second = ids[secondIndex]
                if (!methodA || !methodB || !first || !second) {
                    throw new Error('Comparison methods are incomplete.')
                }
                return {
                    methodA,
                    methodB,
                    ...calculateDocumentSetOverlap([...first], [...second]),
                }
            })
            const overlap = allSame
                ? {
                      pairs,
                      allThreeCount: [...(ids[0] ?? [])].filter(
                          (id) => ids[1]?.has(id) && ids[2]?.has(id),
                      ).length,
                  }
                : null

            return {
                query: request.query,
                topK: request.topK,
                methods: methodResults,
                overlap,
                warnings: [
                    'Development-only synthetic fixtures. These results are not retrieval measurements.',
                ],
            }
        },
    }
}
