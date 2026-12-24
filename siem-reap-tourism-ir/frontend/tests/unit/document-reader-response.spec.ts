import { describe, expect, it } from 'vitest'

import { ServiceError } from '@/services/apiError'
import {
    mapDocumentPassageResponse,
    mapDocumentReaderResponse,
    mapDocumentVersionsResponse,
    mapExactPassageResponse,
} from '@/services/documentReaderResponseMapper'
import type { DocumentPassage } from '@/types/document-reader.types'
import { passageOffsetsAreValid } from '@/utils/documentPassageOffsets'
import { passageFragment, passageIdFromFragment } from '@/utils/documentReaderRoute'

const rawDocument = (overrides: Record<string, unknown> = {}) => ({
    document_id: 'DOC-1',
    document_version_id: 'opaque-version-alpha',
    version_number: 1,
    title: 'Synthetic text',
    publisher: { id: 'publisher-opaque', name: 'Synthetic publisher' },
    author: null,
    source_url: 'https://example.org/source',
    doc_type: 'report',
    format: null,
    language: 'en',
    publication_date: null,
    retrieved_at: null,
    verified_at: null,
    description: null,
    verification_status: 'pending',
    access_status: 'unknown',
    indexing_status: 'pending',
    display_permission: 'full_text',
    content: '<script>plain text only</script>',
    content_hash: 'private-hash',
    related_destinations: [],
    ...overrides,
})

const rawPassage = (overrides: Record<string, unknown> = {}) => ({
    passage_id: 'passage-exact',
    document_version_id: 'opaque-version-alpha',
    passage_order: 2,
    heading: null,
    text: 'ប្រាសាទ 👋 café',
    char_start: 0,
    char_end: 14,
    page_start: 2,
    page_end: 2,
    line_start: null,
    line_end: null,
    highlight_spans: [],
    ...overrides,
})

describe('document reader response contracts', () => {
    it('maps the approved passage hash suffix back to its exact opaque version ID', () => {
        expect(passageFragment('opaque-version-alpha', 'opaque-version-alpha-P004')).toBe('P004')
        expect(passageIdFromFragment('opaque-version-alpha', 'P004')).toBe(
            'opaque-version-alpha-P004',
        )
        expect(passageFragment('opaque-version-alpha', 'other-version-P004')).toBeNull()
        expect(passageIdFromFragment('opaque-version-alpha', 'P0')).toBeNull()
    })

    it('preserves opaque version identity while checking the exact requested number', () => {
        const result = mapDocumentReaderResponse(rawDocument(), {
            documentId: 'DOC-1',
            versionNumber: 1,
        })
        expect(result.documentVersionId).toBe('opaque-version-alpha')
        expect(result.versionNumber).toBe(1)
        expect(result.publisher).toBe('Synthetic publisher')
        expect(result.documentType).toBe('report')
        expect(() =>
            mapDocumentReaderResponse(rawDocument(), { documentId: 'DOC-1', versionNumber: 2 }),
        ).toThrow(ServiceError)
        expect(() =>
            mapDocumentReaderResponse(rawDocument(), { documentId: 'DOC-2', versionNumber: 1 }),
        ).toThrow(ServiceError)
    })

    it('fails closed for unauthorized content, URLs and technical values', () => {
        const linkOnly = mapDocumentReaderResponse(
            rawDocument({
                display_permission: 'link_only',
                content: 'must not be exposed',
                content_hash: 'must not be exposed',
                technical_display_permitted: false,
            }),
            { documentId: 'DOC-1', versionNumber: 1 },
        )
        expect(linkOnly.content).toBeNull()
        expect(linkOnly.contentHash).toBeNull()
        expect(linkOnly.technicalDisclosure).toBe('not_permitted')

        const restricted = mapDocumentReaderResponse(
            rawDocument({
                display_permission: 'restricted',
                source_url: 'https://example.org/private',
                description: 'private description',
                content: 'private text',
            }),
            { documentId: 'DOC-1', versionNumber: 1 },
        )
        expect(restricted.sourceUrl).toBeNull()
        expect(restricted.description).toBeNull()
        expect(restricted.content).toBeNull()
    })

    it('rejects unsafe URLs and malformed passage/version identities', () => {
        expect(() =>
            mapDocumentReaderResponse(rawDocument({ source_url: 'javascript:alert(1)' }), {
                documentId: 'DOC-1',
                versionNumber: 1,
            }),
        ).toThrow(ServiceError)
        expect(() =>
            mapDocumentVersionsResponse([
                {
                    document_version_id: 'x',
                    version_number: 0,
                    publication_date: null,
                    retrieved_at: null,
                },
            ]),
        ).toThrow(ServiceError)
        expect(() =>
            mapExactPassageResponse(rawPassage({ passage_id: 'other' }), 'passage-exact', {
                documentId: 'DOC-1',
                documentVersionId: 'opaque-version-alpha',
                versionNumber: 1,
            }),
        ).toThrow(ServiceError)
        expect(() =>
            mapDocumentPassageResponse(
                {
                    items: [rawPassage({ document_version_id: 'another-version' })],
                    pagination: {
                        page: 1,
                        limit: 20,
                        total_items: 1,
                        total_pages: 1,
                        has_next: false,
                        has_previous: false,
                    },
                },
                {
                    documentId: 'DOC-1',
                    versionNumber: 1,
                    documentVersionId: 'opaque-version-alpha',
                    page: 1,
                },
            ),
        ).toThrow(ServiceError)
    })

    it('validates passage offsets as Unicode code points and half-open ranges', () => {
        const base = mapExactPassageResponse(rawPassage(), 'passage-exact', {
            documentId: 'DOC-1',
            documentVersionId: 'opaque-version-alpha',
            versionNumber: 1,
        })
        const sample = 'ប្រាសាទ 👋 café'
        expect(Array.from(sample)).toHaveLength(14)
        expect(passageOffsetsAreValid(base, sample)).toBe(true)
        expect(passageOffsetsAreValid({ ...base, charEnd: 15 }, sample)).toBe(false)
        expect(passageOffsetsAreValid({ ...base, charStart: null }, sample)).toBe(false)
        expect(passageOffsetsAreValid({ ...base, charStart: 1, charEnd: 1 }, sample)).toBe(false)
        const combiningSample = 'e\u0301'
        expect(Array.from(combiningSample)).toHaveLength(2)
        expect(passageOffsetsAreValid({ ...base, charStart: 0, charEnd: 2 }, combiningSample)).toBe(
            true,
        )
        expect(passageOffsetsAreValid({ ...base, charStart: null, charEnd: null }, sample)).toBe(
            true,
        )
    })
})

describe('document reader fixture service boundary', () => {
    it('keeps version, passage and permissions exact in synthetic development fixtures', async () => {
        const { createDocumentReaderMockProvider } =
            await import('@/mocks/documentReaderMockProvider')
        const provider = createDocumentReaderMockProvider()
        const versions = await provider.getVersions('FIXTURE-DOC-01')
        expect(versions.map((item) => item.versionNumber)).toEqual([2, 1])
        const latest = await provider.getDocument({
            documentId: 'FIXTURE-DOC-01',
            versionNumber: null,
        })
        expect(latest.versionNumber).toBe(2)
        expect(latest.displayPermission).toBe('full_text')
        expect(
            (await provider.getDocument({ documentId: 'FIXTURE-DOC-02', versionNumber: 2 }))
                .displayPermission,
        ).toBe('excerpts')
        expect(
            (await provider.getDocument({ documentId: 'FIXTURE-DOC-03', versionNumber: 2 }))
                .displayPermission,
        ).toBe('restricted')
        await expect(
            provider.getDocument({ documentId: 'FIXTURE-DOC-01', versionNumber: 99 }),
        ).rejects.toMatchObject({ httpStatus: 404 })
        await expect(provider.getPassage('FIXTURE-DOC-01-V002-P025')).resolves.toMatchObject({
            passageOrder: 25,
            versionNumber: 2,
        })
    })

    it('keeps restricted fixture passages free of displayed text and uses no factual records', async () => {
        const { createDocumentReaderMockProvider } =
            await import('@/mocks/documentReaderMockProvider')
        const result = await createDocumentReaderMockProvider().getPassages({
            documentId: 'FIXTURE-DOC-03',
            documentVersionId: 'FIXTURE-DOC-03-V002',
            versionNumber: 2,
            page: 1,
        })
        expect(result.items).toEqual([])
        const permitted: DocumentPassage = await createDocumentReaderMockProvider().getPassage(
            'FIXTURE-DOC-02-V002-P001',
        )
        expect(permitted.text).toContain('Synthetic')
    })
})
