
import type { RouteLocationRaw } from 'vue-router'

import type { SearchDisplayPermission } from '@/types/search.types'
import type { DestinationCardModel } from '@/types/destination.types'

export type AskMode = 'extractive' | 'llm'

export type AskResponseStatus =
    | 'answered'
    | 'insufficient_evidence'
    | 'out_of_scope'
    | 'unavailable'

export interface AskTextSegment {
    type: 'text'
    text: string
}

export interface AskCitationSegment {
    type: 'citation'
    citationId: string
}

export type AskAnswerSegment = AskTextSegment | AskCitationSegment

export interface AskParagraph {
    segments: AskAnswerSegment[]
}

export interface AskCitation {
    id: string
    documentId: string
    documentVersionId: string | null
    versionNumber: number | null
    passageId: string
    title: string
    publisher: string | null
    sourceUrl: string | null
    excerpt: string | null
    displayPermission: SearchDisplayPermission
    ragPermitted: boolean | null
}

export interface AskRelatedDestination {
    destination: DestinationCardModel
    citationIds: string[]
}

export interface AskResponse {
    submittedQuestion: string
    status: AskResponseStatus
    paragraphs: AskParagraph[]
    citations: AskCitation[]
    relatedDestinations: AskRelatedDestination[]
    mode?: AskMode
    confidence?: string | null
    questionType?: string | null
}

export interface AskRequest {
    question: string
    mode?: AskMode
}

export interface AskProvider {
    ask(request: AskRequest, signal?: AbortSignal): Promise<unknown>
}

export interface NumberedAskCitation extends AskCitation {
    number: number
    location: RouteLocationRaw | null
}
