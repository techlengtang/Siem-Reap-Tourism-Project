
import { ServiceError } from '@/services/apiError'
import type {
    AskAnswerSegment,
    AskCitation,
    AskParagraph,
    AskRelatedDestination,
    AskResponse,
    AskMode,
} from '@/types/ask.types'
import { readerLocation, passageFragment } from '@/utils/documentReaderRoute'

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function invalidResponse(): never {
    throw new ServiceError({
        kind: 'invalid-response',
        message: 'The answer could not be verified. Please try another question.',
    })
}

function safeHttpUrl(value: unknown): string | null {
    if (typeof value !== 'string' || !value.trim()) return null

    try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
    } catch {
        return null
    }
}

function readCitation(value: unknown): AskCitation {
    if (!isRecord(value)) return invalidResponse()

    const permission = value.displayPermission

    if (
        typeof value.id !== 'string' ||
        typeof value.documentId !== 'string' ||
        typeof value.documentVersionId !== 'string' ||
        !Number.isSafeInteger(value.versionNumber) ||
        (value.versionNumber as number) < 1 ||
        typeof value.passageId !== 'string' ||
        !value.passageId ||
        typeof value.title !== 'string' ||
        (value.publisher !== null && typeof value.publisher !== 'string') ||
        (value.sourceUrl !== null && typeof value.sourceUrl !== 'string') ||
        (value.excerpt !== null && typeof value.excerpt !== 'string') ||
        (permission !== 'full_text' && permission !== 'excerpts') ||
        value.ragPermitted !== true ||
        !passageFragment(value.documentVersionId, value.passageId)
    ) {
        return invalidResponse()
    }

    const sourceUrl = value.sourceUrl === null ? null : safeHttpUrl(value.sourceUrl)

    if (value.sourceUrl !== null && !sourceUrl) return invalidResponse()
    if (permission === 'excerpts' && value.excerpt === null) return invalidResponse()

    return {
        id: value.id,
        documentId: value.documentId,
        documentVersionId: value.documentVersionId,
        versionNumber: value.versionNumber as number,
        passageId: value.passageId,
        title: value.title,
        publisher: value.publisher as string | null,
        sourceUrl,
        excerpt: value.excerpt as string | null,
        displayPermission: permission,
        ragPermitted: true,
    }
}

function readParagraph(value: unknown): AskParagraph {
    if (!isRecord(value) || !Array.isArray(value.segments)) return invalidResponse()

    const segments: AskAnswerSegment[] = value.segments.map((segment) => {
        if (!isRecord(segment)) return invalidResponse()

        if (segment.type === 'text' && typeof segment.text === 'string') {
            return { type: 'text', text: segment.text }
        }

        if (segment.type === 'citation' && typeof segment.citationId === 'string') {
            return { type: 'citation', citationId: segment.citationId }
        }

        return invalidResponse()
    })

    return { segments }
}

function readRelatedDestination(value: unknown): AskRelatedDestination {
    if (!isRecord(value) || !isRecord(value.destination) || !Array.isArray(value.citationIds)) {
        return invalidResponse()
    }

    const destination = value.destination

    if (
        typeof destination.slug !== 'string' ||
        !destination.slug.trim() ||
        typeof destination.nameEn !== 'string' ||
        !destination.nameEn.trim() ||
        (destination.nameKm !== undefined &&
            destination.nameKm !== null &&
            typeof destination.nameKm !== 'string') ||
        (destination.categoryLabel !== undefined &&
            destination.categoryLabel !== null &&
            typeof destination.categoryLabel !== 'string') ||
        (destination.locationLabel !== undefined &&
            destination.locationLabel !== null &&
            typeof destination.locationLabel !== 'string') ||
        (destination.summary !== undefined &&
            destination.summary !== null &&
            typeof destination.summary !== 'string') ||
        value.citationIds.length === 0 ||
        value.citationIds.some((id) => typeof id !== 'string')
    ) {
        return invalidResponse()
    }

    return {
        destination: {
            slug: destination.slug,
            nameEn: destination.nameEn,
            detailsAvailable:
                typeof destination.detailsAvailable === 'boolean'
                    ? destination.detailsAvailable
                    : undefined,
            nameKm: typeof destination.nameKm === 'string' ? destination.nameKm : null,
            categoryLabel:
                typeof destination.categoryLabel === 'string' ? destination.categoryLabel : null,
            locationLabel:
                typeof destination.locationLabel === 'string' ? destination.locationLabel : null,
            summary: typeof destination.summary === 'string' ? destination.summary : null,
            coverImage: null,
        },
        citationIds: value.citationIds as string[],
    }
}

function mapBackendAnswer(value: unknown, submittedQuestion: string): AskResponse {
    if (
        !isRecord(value) ||
        value.question !== submittedQuestion ||
        typeof value.answered !== 'boolean' ||
        typeof value.answer !== 'string' ||
        !Array.isArray(value.sources) ||
        (value.mode !== 'extractive' && value.mode !== 'llm')
    ) {
        return invalidResponse()
    }

    const mode = value.mode as AskMode

    const citations: AskCitation[] = value.sources.map((source) => {
        if (
            !isRecord(source) ||
            typeof source.doc_id !== 'string' ||
            typeof source.passage_id !== 'string' ||
            typeof source.title !== 'string'
        ) {
            return invalidResponse()
        }

        return {
            id: `${source.doc_id}:${source.passage_id}`,
            documentId: source.doc_id,
            documentVersionId: null,
            versionNumber: null,
            passageId: source.passage_id,
            title: source.title,
            publisher: typeof source.publisher === 'string' ? source.publisher : null,
            sourceUrl: safeHttpUrl(source.source_url),
            excerpt: typeof source.text === 'string' ? source.text : null,
            displayPermission: 'excerpts',
            ragPermitted: null,
        }
    })

    const citationByNumber = new Map<number, AskCitation>()

    value.sources.forEach((source, index) => {
        if (isRecord(source)) {
            const number = Number.isSafeInteger(source.n)
                ? (source.n as number)
                : index + 1

            const citation = citations[index]

            if (citation) {
                citationByNumber.set(number, citation)
            }
        }
    })

    const paragraphs: AskParagraph[] = []

    if (value.answer.trim()) {
        for (const paragraphText of value.answer.split(/\n+/).filter(Boolean)) {
            const segments: AskAnswerSegment[] = []
            const citationPattern = /\[(\d+)\]/g
            let lastIndex = 0
            let match: RegExpExecArray | null

            while ((match = citationPattern.exec(paragraphText)) !== null) {
                if (match.index > lastIndex) {
                    segments.push({
                        type: 'text',
                        text: paragraphText.slice(lastIndex, match.index),
                    })
                }

                const citation = citationByNumber.get(Number(match[1]))

                if (citation) {
                    segments.push({
                        type: 'citation',
                        citationId: citation.id,
                    })
                } else {
                    segments.push({
                        type: 'text',
                        text: match[0],
                    })
                }

                lastIndex = match.index + match[0].length
            }

            if (lastIndex < paragraphText.length) {
                segments.push({
                    type: 'text',
                    text: paragraphText.slice(lastIndex),
                })
            }

            if (segments.length) {
                paragraphs.push({ segments })
            }
        }
    }

    const status = value.answered ? 'answered' : 'insufficient_evidence'

    return {
        submittedQuestion,
        status,
        paragraphs,
        citations,
        relatedDestinations: [],
        mode,
        confidence: typeof value.confidence === 'string' ? value.confidence : null,
        questionType: typeof value.question_type === 'string' ? value.question_type : null,
    }
}

export function mapAskResponse(value: unknown, submittedQuestion: string): AskResponse {
    if (isRecord(value) && 'question' in value) {
        return mapBackendAnswer(value, submittedQuestion)
    }

    if (
        !isRecord(value) ||
        value.submittedQuestion !== submittedQuestion ||
        !['answered', 'insufficient_evidence', 'out_of_scope', 'unavailable'].includes(
            String(value.status),
        ) ||
        !Array.isArray(value.paragraphs) ||
        !Array.isArray(value.citations) ||
        (value.relatedDestinations !== undefined && !Array.isArray(value.relatedDestinations))
    ) {
        return invalidResponse()
    }

    const status = value.status as AskResponse['status']
    const citations = value.citations.map(readCitation)
    const citationIds = new Set(citations.map((citation) => citation.id))

    if (citationIds.size !== citations.length) return invalidResponse()

    const paragraphs = value.paragraphs.map(readParagraph)
    const relatedDestinations = (value.relatedDestinations ?? []).map(readRelatedDestination)

    const references = paragraphs.flatMap((paragraph) =>
        paragraph.segments.flatMap((segment) =>
            segment.type === 'citation' ? [segment.citationId] : [],
        ),
    )

    if (references.some((citationId) => !citationIds.has(citationId))) {
        return invalidResponse()
    }

    if (
        relatedDestinations.some((item) =>
            item.citationIds.some((citationId) => !citationIds.has(citationId)),
        )
    ) {
        return invalidResponse()
    }

    if (status === 'answered') {
        if (paragraphs.length === 0 || citations.length === 0 || references.length === 0) {
            return invalidResponse()
        }
    } else if (paragraphs.length > 0 || citations.length > 0) {
        return invalidResponse()
    }

    return {
        submittedQuestion,
        status,
        paragraphs,
        citations,
        relatedDestinations,
    }
}

export function numberedAskCitations(response: AskResponse) {
    const ordered = new Map<string, AskCitation>()

    for (const paragraph of response.paragraphs) {
        for (const segment of paragraph.segments) {
            if (segment.type !== 'citation') continue

            const citation = response.citations.find((item) => item.id === segment.citationId)

            if (citation && !ordered.has(citation.id)) {
                ordered.set(citation.id, citation)
            }
        }
    }

    return [...ordered.values()].map((citation, index) => ({
        ...citation,
        number: index + 1,
        location:
            citation.documentVersionId && citation.versionNumber
                ? readerLocation({
                      documentId: citation.documentId,
                      documentVersionId: citation.documentVersionId,
                      versionNumber: citation.versionNumber,
                      passageId: citation.passageId,
                  })
                : null,
    }))
}
