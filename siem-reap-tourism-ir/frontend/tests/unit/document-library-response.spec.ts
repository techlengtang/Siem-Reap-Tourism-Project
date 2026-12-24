import { describe, expect, it } from 'vitest'

import { ServiceError } from '@/services/apiError'
import { mapDocumentLibraryResponse } from '@/services/documentLibraryResponseMapper'
import { DEFAULT_DOCUMENT_LIBRARY_QUERY } from '@/types/document-library.types'

function makeResponse() {
    return {
        items: [
            {
                document_id: 'DOC-01',
                document_version_id: 'DOC-01-V1',
                title: 'A restricted document',
                publisher: null,
                author: null,
                source_url: 'https://example.org/source',
                canonical_url: 'https://example.org/canonical',
                doc_type: null,
                format: null,
                language: null,
                publication_date: null,
                retrieved_at: null,
                verified_at: null,
                description: null,
                word_count: null,
                passage_count: null,
                verification_status: 'pending',
                access_status: 'restricted',
                indexing_status: 'excluded',
                display_permission: 'restricted',
                indexing_permitted: false,
                rag_permitted: false,
                destination_ids: [],
            },
        ],
        pagination: {
            page: 1,
            limit: 20,
            total_items: 1,
            total_pages: 1,
            has_next: false,
            has_previous: false,
        },
    }
}

describe('document library response boundary', () => {
    it('maps the proposed response and redacts source URLs for restricted display', () => {
        const result = mapDocumentLibraryResponse(makeResponse(), DEFAULT_DOCUMENT_LIBRARY_QUERY)

        expect(result.items[0]).toMatchObject({
            id: 'DOC-01',
            versionId: 'DOC-01-V1',
            displayPermission: 'restricted',
            sourceUrl: null,
            canonicalUrl: null,
        })
        expect(result.pagination.totalItems).toBe(1)
    })

    it('rejects malformed pagination, duplicate identities and invalid required metadata', () => {
        const inconsistent = makeResponse()
        inconsistent.pagination.total_pages = 2
        expect(() =>
            mapDocumentLibraryResponse(inconsistent, DEFAULT_DOCUMENT_LIBRARY_QUERY),
        ).toThrowError(ServiceError)

        const duplicate = makeResponse()
        duplicate.items.push({ ...duplicate.items[0]! })
        duplicate.pagination.total_items = 2
        duplicate.pagination.total_pages = 1
        expect(() =>
            mapDocumentLibraryResponse(duplicate, DEFAULT_DOCUMENT_LIBRARY_QUERY),
        ).toThrowError(ServiceError)

        const malformed = makeResponse()
        malformed.items[0]!.title = ''
        expect(() =>
            mapDocumentLibraryResponse(malformed, DEFAULT_DOCUMENT_LIBRARY_QUERY),
        ).toThrowError(ServiceError)
    })
})
