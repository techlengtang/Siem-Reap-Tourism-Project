import { ServiceError } from '@/services/apiError'
import type {
    DocumentPassage,
    DocumentPassagePage,
    DocumentPassageRequest,
    DocumentReaderRecord,
    DocumentReaderRequest,
    DocumentTechnicalDetails,
    DocumentVersionSummary,
} from '@/types/document-reader.types'
import type { SearchDisplayPermission, SearchHighlightSpan } from '@/types/search.types'

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function invalid(): never {
    throw new ServiceError({
        kind: 'invalid-response',
        message: 'The document service returned an invalid response.',
    })
}

function nullableString(value: unknown): value is string | null {
    return value === null || typeof value === 'string'
}

function nullableInteger(value: unknown, minimum = 0): value is number | null {
    return (
        value === null ||
        (typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum)
    )
}

function permission(value: unknown): value is SearchDisplayPermission {
    return (
        value === 'full_text' ||
        value === 'excerpts' ||
        value === 'link_only' ||
        value === 'restricted'
    )
}

function safeUrl(value: unknown): value is string | null {
    if (value === null) return true
    if (typeof value !== 'string') return false
    try {
        const parsed = new URL(value)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
        return false
    }
}

function mapVersion(value: unknown): DocumentVersionSummary {
    if (
        !isRecord(value) ||
        typeof value.document_version_id !== 'string' ||
        !value.document_version_id.trim() ||
        !Number.isSafeInteger(value.version_number) ||
        (value.version_number as number) < 1 ||
        !nullableString(value.publication_date) ||
        !nullableString(value.retrieved_at)
    )
        return invalid()
    return {
        documentVersionId: value.document_version_id,
        versionNumber: value.version_number as number,
        publicationDate: value.publication_date,
        retrievedAt: value.retrieved_at,
    }
}

function mapTechnical(value: unknown): DocumentTechnicalDetails | null {
    if (value === null) return null
    if (
        !isRecord(value) ||
        !nullableString(value.preprocessing_version) ||
        !nullableString(value.tokenization_method) ||
        !(
            value.processed_tokens === null ||
            (Array.isArray(value.processed_tokens) &&
                value.processed_tokens.every((token) => typeof token === 'string'))
        ) ||
        !nullableString(value.processed_text) ||
        !nullableInteger(value.word_count) ||
        !nullableInteger(value.passage_count) ||
        !nullableString(value.index_version) ||
        !nullableString(value.corpus_version)
    )
        return invalid()
    return {
        preprocessingVersion: value.preprocessing_version,
        tokenizationMethod: value.tokenization_method,
        processedTokens: value.processed_tokens as string[] | null,
        processedText: value.processed_text,
        wordCount: value.word_count,
        passageCount: value.passage_count,
        indexVersion: value.index_version,
        corpusVersion: value.corpus_version,
    }
}

function mapPassage(
    value: unknown,
    expected: Pick<DocumentPassageRequest, 'documentId' | 'documentVersionId' | 'versionNumber'>,
): DocumentPassage {
    if (
        !isRecord(value) ||
        typeof value.passage_id !== 'string' ||
        !value.passage_id.trim() ||
        typeof value.document_version_id !== 'string' ||
        !value.document_version_id.trim() ||
        value.document_version_id !== expected.documentVersionId ||
        !Number.isSafeInteger(value.passage_order) ||
        (value.passage_order as number) < 1 ||
        !nullableString(value.heading) ||
        !nullableString(value.text) ||
        !nullableInteger(value.char_start) ||
        !nullableInteger(value.char_end) ||
        !nullableInteger(value.page_start, 1) ||
        !nullableInteger(value.page_end, 1) ||
        !nullableInteger(value.line_start, 1) ||
        !nullableInteger(value.line_end, 1) ||
        !Array.isArray(value.highlight_spans)
    )
        return invalid()
    if (
        (value.char_start === null) !== (value.char_end === null) ||
        (value.char_start !== null &&
            value.char_end !== null &&
            (value.char_end as number) <= (value.char_start as number)) ||
        (value.page_start === null) !== (value.page_end === null) ||
        (value.page_start !== null &&
            value.page_end !== null &&
            (value.page_end as number) < (value.page_start as number)) ||
        (value.line_start === null) !== (value.line_end === null) ||
        (value.line_start !== null &&
            value.line_end !== null &&
            (value.line_end as number) < (value.line_start as number))
    )
        return invalid()
    const spans: SearchHighlightSpan[] = value.highlight_spans.map((span) => {
        if (
            !isRecord(span) ||
            !Number.isSafeInteger(span.start) ||
            !Number.isSafeInteger(span.end) ||
            (span.start as number) < 0 ||
            (span.end as number) <= (span.start as number) ||
            typeof span.term !== 'string'
        )
            return invalid()
        if (value.text !== null && (span.end as number) > Array.from(value.text as string).length)
            return invalid()
        return { start: span.start as number, end: span.end as number, term: span.term }
    })
    return {
        passageId: value.passage_id,
        documentId: expected.documentId,
        documentVersionId: value.document_version_id,
        versionNumber: expected.versionNumber,
        passageOrder: value.passage_order as number,
        heading: value.heading,
        text: value.text,
        charStart: value.char_start,
        charEnd: value.char_end,
        pageStart: value.page_start,
        pageEnd: value.page_end,
        lineStart: value.line_start,
        lineEnd: value.line_end,
        highlightSpans: spans,
    }
}

export function mapDocumentReaderResponse(
    value: unknown,
    request: DocumentReaderRequest,
): DocumentReaderRecord {
    if (!isRecord(value) || !Array.isArray(value.related_destinations)) return invalid()
    if (
        value.document_id !== request.documentId ||
        typeof value.document_version_id !== 'string' ||
        !value.document_version_id.trim() ||
        !Number.isSafeInteger(value.version_number) ||
        (value.version_number as number) < 1 ||
        (request.versionNumber !== null && request.versionNumber !== value.version_number) ||
        typeof value.title !== 'string' ||
        !value.title.trim() ||
        !(
            value.publisher === null ||
            (isRecord(value.publisher) &&
                typeof value.publisher.id === 'string' &&
                value.publisher.id.trim().length > 0 &&
                typeof value.publisher.name === 'string' &&
                value.publisher.name.trim().length > 0)
        ) ||
        !nullableString(value.author) ||
        !safeUrl(value.source_url) ||
        !nullableString(value.doc_type) ||
        !nullableString(value.format) ||
        !nullableString(value.language) ||
        !nullableString(value.publication_date) ||
        !nullableString(value.retrieved_at) ||
        !nullableString(value.verified_at) ||
        !nullableString(value.description) ||
        !nullableString(value.content) ||
        !nullableString(value.content_hash) ||
        !['pending', 'verified', 'rejected'].includes(String(value.verification_status)) ||
        !['accessible', 'unavailable', 'restricted', 'unknown'].includes(
            String(value.access_status),
        ) ||
        !['pending', 'indexed', 'failed', 'excluded'].includes(String(value.indexing_status)) ||
        !permission(value.display_permission) ||
        (value.technical_display_permitted !== undefined &&
            typeof value.technical_display_permitted !== 'boolean')
    )
        return invalid()
    const relatedDestinations = value.related_destinations.map((item) => {
        if (
            !isRecord(item) ||
            typeof item.destination_id !== 'string' ||
            !item.destination_id.trim() ||
            typeof item.slug !== 'string' ||
            !item.slug.trim() ||
            typeof item.name_en !== 'string' ||
            !item.name_en.trim()
        )
            return invalid()
        return { id: item.destination_id, slug: item.slug, nameEn: item.name_en }
    })
    const technicalDisclosure =
        value.technical_display_permitted === true
            ? 'permitted'
            : value.technical_display_permitted === false
              ? 'not_permitted'
              : 'unknown'
    const technical = technicalDisclosure === 'permitted' ? mapTechnical(value.technical) : null
    return {
        documentId: value.document_id,
        documentVersionId: value.document_version_id,
        versionNumber: value.version_number as number,
        title: value.title,
        publisher:
            value.publisher === null ? null : ((value.publisher as RecordValue).name as string),
        author: value.author,
        sourceUrl: value.display_permission === 'restricted' ? null : value.source_url,
        documentType: value.doc_type,
        format: value.format,
        language: value.language,
        publicationDate: value.publication_date,
        retrievedAt: value.retrieved_at,
        verifiedAt: value.verified_at,
        description: value.display_permission === 'full_text' ? value.description : null,
        verificationStatus: value.verification_status as DocumentReaderRecord['verificationStatus'],
        accessStatus: value.access_status as DocumentReaderRecord['accessStatus'],
        indexingStatus: value.indexing_status as DocumentReaderRecord['indexingStatus'],
        displayPermission: value.display_permission,
        content: value.display_permission === 'full_text' ? value.content : null,
        contentHash: technicalDisclosure === 'permitted' ? value.content_hash : null,
        technicalDisclosure,
        technical,
        relatedDestinations,
    }
}

export function mapDocumentVersionsResponse(value: unknown): DocumentVersionSummary[] {
    if (!Array.isArray(value)) return invalid()
    const versions = value.map(mapVersion)
    if (
        new Set(versions.map((version) => version.versionNumber)).size !== versions.length ||
        new Set(versions.map((version) => version.documentVersionId)).size !== versions.length
    )
        return invalid()
    return versions.sort((first, second) => second.versionNumber - first.versionNumber)
}

export function mapDocumentPassageResponse(
    value: unknown,
    expected: DocumentPassageRequest,
): DocumentPassagePage {
    if (!isRecord(value) || !Array.isArray(value.items) || !isRecord(value.pagination))
        return invalid()
    const page = value.pagination
    if (
        page.page !== expected.page ||
        page.limit !== 20 ||
        !Number.isSafeInteger(page.total_items) ||
        !Number.isSafeInteger(page.total_pages) ||
        typeof page.has_next !== 'boolean' ||
        typeof page.has_previous !== 'boolean' ||
        page.total_pages !== Math.ceil((page.total_items as number) / 20) ||
        page.has_next !== expected.page < page.total_pages ||
        page.has_previous !== expected.page > 1 ||
        value.items.length > 20
    )
        return invalid()
    const items = value.items.map((item) => mapPassage(item, expected))
    if (
        items.some(
            (passage) =>
                passage.documentId !== expected.documentId ||
                passage.versionNumber !== expected.versionNumber ||
                passage.documentVersionId !== expected.documentVersionId,
        )
    )
        return invalid()
    return {
        items,
        page: page.page as number,
        limit: 20,
        totalItems: page.total_items as number,
        totalPages: page.total_pages as number,
        hasNext: page.has_next,
        hasPrevious: page.has_previous,
    }
}

export function mapExactPassageResponse(
    value: unknown,
    passageId: string,
    expected: Pick<DocumentPassageRequest, 'documentId' | 'documentVersionId' | 'versionNumber'>,
): DocumentPassage {
    const passage = mapPassage(value, expected)
    if (passage.passageId !== passageId) return invalid()
    return passage
}

export { mapTechnical }
