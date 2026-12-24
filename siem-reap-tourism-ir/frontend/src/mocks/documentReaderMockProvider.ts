import { ServiceError } from '@/services/apiError'
import type {
    DocumentPassage,
    DocumentPassagePage,
    DocumentPassageRequest,
    DocumentReaderProvider,
    DocumentReaderRecord,
    DocumentVersionSummary,
} from '@/types/document-reader.types'
import type { SearchDisplayPermission } from '@/types/search.types'

const passageTexts = [
    'Synthetic reader content for testing an authorized passage. Khmer: សៀមរាប. Unicode: café and a traveler 👋.',
    'A second synthetic passage ensures pagination and exact passage navigation can be exercised.',
    '<script>synthetic text is rendered as text, never as markup</script>',
]

function version(documentId: string, number: number): DocumentVersionSummary {
    return {
        documentVersionId: `${documentId}-V${String(number).padStart(3, '0')}`,
        versionNumber: number,
        publicationDate: null,
        retrievedAt: null,
    }
}

function permissionFor(documentNumber: number, versionNumber: number): SearchDisplayPermission {
    if (versionNumber === 1) return 'link_only'
    if (documentNumber === 1) return 'full_text'
    if (documentNumber === 2) return 'excerpts'
    if (documentNumber === 3) return 'restricted'
    return 'link_only'
}

function passage(documentId: string, versionNumber: number, order: number): DocumentPassage {
    const text = passageTexts[(order - 1) % passageTexts.length] ?? ''
    const hasSyntheticOriginalOffset =
        documentId === 'FIXTURE-DOC-01' && versionNumber === 2 && order === 1
    return {
        passageId: `${documentId}-V${String(versionNumber).padStart(3, '0')}-P${String(order).padStart(3, '0')}`,
        documentId,
        documentVersionId: version(documentId, versionNumber).documentVersionId,
        versionNumber,
        passageOrder: order,
        heading: null,
        text,
        charStart: hasSyntheticOriginalOffset ? 0 : null,
        charEnd: hasSyntheticOriginalOffset ? Array.from(text).length : null,
        pageStart: null,
        pageEnd: null,
        lineStart: null,
        lineEnd: null,
        highlightSpans: [],
    }
}

function createRecord(documentId: string, versionNumber: number): DocumentReaderRecord {
    const documentNumber = Number(documentId.slice(-2))
    const displayPermission = permissionFor(documentNumber, versionNumber)
    const permittedText = displayPermission === 'full_text' ? passageTexts.join('\n\n') : null
    return {
        documentId,
        documentVersionId: version(documentId, versionNumber).documentVersionId,
        versionNumber,
        title: `Synthetic reader demonstration ${documentNumber}`,
        publisher: 'Synthetic fixture publisher',
        author: null,
        sourceUrl: null,
        documentType: 'synthetic-fixture',
        format: 'text/plain',
        language: 'en',
        publicationDate: null,
        retrievedAt: null,
        verifiedAt: null,
        description:
            displayPermission === 'restricted' ? null : 'Synthetic demonstration metadata only.',
        verificationStatus: 'pending',
        accessStatus: displayPermission === 'restricted' ? 'restricted' : 'unknown',
        indexingStatus: 'pending',
        displayPermission,
        content: permittedText,
        contentHash: null,
        technicalDisclosure: documentNumber === 1 && versionNumber > 1 ? 'permitted' : 'unknown',
        technical:
            documentNumber === 1 && versionNumber > 1
                ? {
                      preprocessingVersion: 'synthetic-demo-only',
                      tokenizationMethod: 'synthetic example, not backend output',
                      processedTokens: ['synthetic', 'example', 'unicode'],
                      processedText: 'synthetic example unicode',
                      wordCount: null,
                      passageCount: 3,
                      indexVersion: null,
                      corpusVersion: null,
                  }
                : null,
        relatedDestinations: [],
    }
}

function assertActive(signal?: AbortSignal): void {
    if (signal?.aborted)
        throw new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
}

export function createDocumentReaderMockProvider(): DocumentReaderProvider {
    function getDocumentRecord(
        documentId: string,
        requestedVersion: number | null,
    ): DocumentReaderRecord {
        const documentNumber = Number(documentId.slice(-2))
        if (!/^FIXTURE-DOC-\d{2}$/.test(documentId) || documentNumber < 1 || documentNumber > 13) {
            throw new ServiceError({
                kind: 'http',
                httpStatus: 404,
                message: 'The requested document was not found.',
            })
        }
        const versionNumber = requestedVersion ?? (documentNumber <= 3 ? 2 : 1)
        if (versionNumber === 1 || (versionNumber === 2 && documentNumber <= 3))
            return createRecord(documentId, versionNumber)
        throw new ServiceError({
            kind: 'http',
            httpStatus: 404,
            message: 'The requested document version is unavailable.',
        })
    }
    return {
        async getDocument(request, signal) {
            assertActive(signal)
            return getDocumentRecord(request.documentId, request.versionNumber)
        },
        async getVersions(documentId, signal) {
            assertActive(signal)
            const documentNumber = Number(documentId.slice(-2))
            if (
                !/^FIXTURE-DOC-\d{2}$/.test(documentId) ||
                documentNumber < 1 ||
                documentNumber > 13
            ) {
                throw new ServiceError({
                    kind: 'http',
                    httpStatus: 404,
                    message: 'The requested document was not found.',
                })
            }
            return documentNumber <= 3
                ? [version(documentId, 2), version(documentId, 1)]
                : [version(documentId, 1)]
        },
        async getPassages(request: DocumentPassageRequest, signal): Promise<DocumentPassagePage> {
            assertActive(signal)
            const record = getDocumentRecord(request.documentId, request.versionNumber)
            if (
                record.displayPermission === 'restricted' ||
                record.displayPermission === 'link_only'
            ) {
                return {
                    items: [],
                    page: request.page,
                    limit: 20,
                    totalItems: 0,
                    totalPages: 0,
                    hasNext: false,
                    hasPrevious: false,
                }
            }
            const all = Array.from({ length: 25 }, (_, index) =>
                passage(request.documentId, record.versionNumber, index + 1),
            )
            const items = all.slice((request.page - 1) * 20, request.page * 20)
            return {
                items,
                page: request.page,
                limit: 20,
                totalItems: all.length,
                totalPages: 2,
                hasNext: request.page < 2,
                hasPrevious: request.page > 1,
            }
        },
        async getPassage(passageId, signal) {
            assertActive(signal)
            const match = /^(FIXTURE-DOC-\d{2})-V(\d{3})-P(\d{3})$/.exec(passageId)
            if (!match)
                throw new ServiceError({
                    kind: 'http',
                    httpStatus: 404,
                    message: 'The requested passage was not found.',
                })
            const docId = match[1] ?? ''
            const versionNumber = Number(match[2])
            const order = Number(match[3])
            const record = getDocumentRecord(docId, versionNumber)
            if (
                record.displayPermission !== 'full_text' &&
                record.displayPermission !== 'excerpts'
            ) {
                throw new ServiceError({
                    kind: 'http',
                    httpStatus: 403,
                    message: 'Access to this passage is restricted.',
                })
            }
            if (order < 1 || order > 25)
                throw new ServiceError({
                    kind: 'http',
                    httpStatus: 404,
                    message: 'The requested passage was not found.',
                })
            return passage(docId, versionNumber, order)
        },
        async getTechnical(request, signal) {
            assertActive(signal)
            const record = getDocumentRecord(request.documentId, request.versionNumber)
            if (record.technicalDisclosure !== 'permitted') return null
            return record.technical
        },
    }
}
