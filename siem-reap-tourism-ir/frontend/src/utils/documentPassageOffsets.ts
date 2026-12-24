import type { DocumentPassage } from '@/types/document-reader.types'

export function passageOffsetsAreValid(passage: DocumentPassage, originalText: string): boolean {
    if (passage.charStart === null && passage.charEnd === null) return true
    if (passage.charStart === null || passage.charEnd === null) return false
    const length = Array.from(originalText).length
    return (
        Number.isSafeInteger(passage.charStart) &&
        Number.isSafeInteger(passage.charEnd) &&
        passage.charStart >= 0 &&
        passage.charEnd > passage.charStart &&
        passage.charEnd <= length
    )
}
