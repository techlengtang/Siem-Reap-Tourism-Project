export interface DocumentSetOverlap {
    intersectionCount: number
    unionCount: number
    jaccard: number | null
}

export function calculateDocumentSetOverlap(
    firstDocumentIds: readonly string[],
    secondDocumentIds: readonly string[],
): DocumentSetOverlap {
    const first = new Set(firstDocumentIds)
    const second = new Set(secondDocumentIds)
    const intersectionCount = [...first].filter((id) => second.has(id)).length
    const unionCount = new Set([...first, ...second]).size

    return {
        intersectionCount,
        unionCount,
        jaccard: unionCount === 0 ? null : intersectionCount / unionCount,
    }
}
