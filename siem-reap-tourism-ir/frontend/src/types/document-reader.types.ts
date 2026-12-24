import type { SearchDisplayPermission, SearchHighlightSpan } from '@/types/search.types'

export interface DocumentReaderRequest {
    documentId: string
    versionNumber: number | null
    documentVersionId?: string
}

export interface DocumentVersionSummary {
    documentVersionId: string
    versionNumber: number
    publicationDate: string | null
    retrievedAt: string | null
}

export interface DocumentPassage {
    passageId: string
    documentId: string
    documentVersionId: string
    versionNumber: number
    passageOrder: number
    heading: string | null
    text: string | null
    charStart: number | null
    charEnd: number | null
    pageStart: number | null
    pageEnd: number | null
    lineStart: number | null
    lineEnd: number | null
    highlightSpans: SearchHighlightSpan[]
}

export interface DocumentReaderRecord {
    documentId: string
    documentVersionId: string
    versionNumber: number
    title: string
    publisher: string | null
    author: string | null
    sourceUrl: string | null
    documentType: string | null
    format: string | null
    language: string | null
    publicationDate: string | null
    retrievedAt: string | null
    verifiedAt: string | null
    description: string | null
    verificationStatus: 'pending' | 'verified' | 'rejected'
    accessStatus: 'accessible' | 'unavailable' | 'restricted' | 'unknown'
    indexingStatus: 'pending' | 'indexed' | 'failed' | 'excluded'
    displayPermission: SearchDisplayPermission
    content: string | null
    contentHash: string | null
    technicalDisclosure: 'permitted' | 'not_permitted' | 'unknown'
    technical: DocumentTechnicalDetails | null
    relatedDestinations: Array<{ id: string; slug: string; nameEn: string }>
}

export interface DocumentTechnicalDetails {
    preprocessingVersion: string | null
    tokenizationMethod: string | null
    processedTokens: string[] | null
    processedText: string | null
    wordCount: number | null
    passageCount: number | null
    indexVersion: string | null
    corpusVersion: string | null
}

export interface DocumentPassagePage {
    items: DocumentPassage[]
    page: number
    limit: 20
    totalItems: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
}

export interface DocumentPassageRequest {
    documentId: string
    documentVersionId: string
    versionNumber: number
    page: number
}

export interface DocumentReaderProvider {
    getDocument(request: DocumentReaderRequest, signal?: AbortSignal): Promise<DocumentReaderRecord>
    getVersions(documentId: string, signal?: AbortSignal): Promise<DocumentVersionSummary[]>
    getPassages(request: DocumentPassageRequest, signal?: AbortSignal): Promise<DocumentPassagePage>
    getPassage(passageId: string, signal?: AbortSignal): Promise<DocumentPassage>
    getTechnical(
        request: DocumentReaderRequest,
        signal?: AbortSignal,
    ): Promise<DocumentTechnicalDetails | null>
}
