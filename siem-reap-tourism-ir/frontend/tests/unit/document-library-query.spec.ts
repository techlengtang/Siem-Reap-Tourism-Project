import { describe, expect, it } from 'vitest'

import { DEFAULT_DOCUMENT_LIBRARY_QUERY } from '@/types/document-library.types'
import {
    normalizeDocumentLibraryQuery,
    parseDocumentLibraryRouteQuery,
    serializeDocumentLibraryRouteQuery,
    toDocumentLibraryWireParams,
} from '@/utils/documentLibraryQuery'

describe('document library query state', () => {
    it('uses the approved 20-item default and omits defaults from the URL', () => {
        expect(parseDocumentLibraryRouteQuery({}).query).toEqual(DEFAULT_DOCUMENT_LIBRARY_QUERY)
        expect(serializeDocumentLibraryRouteQuery(DEFAULT_DOCUMENT_LIBRARY_QUERY)).toEqual({})
        expect(toDocumentLibraryWireParams(DEFAULT_DOCUMENT_LIBRARY_QUERY)).toEqual({
            page: 1,
            limit: 20,
        })
    })

    it('round trips metadata filters and encodes only the approved wire keys', () => {
        const query = normalizeDocumentLibraryQuery({
            ...DEFAULT_DOCUMENT_LIBRARY_QUERY,
            q: '  heritage & culture  ',
            destinationId: 'dest-opaque',
            publisherId: 'publisher-opaque',
            documentType: 'research report',
            format: 'pdf',
            sort: 'name_asc',
            page: 3,
        })

        expect(query.q).toBe('heritage & culture')
        expect(
            parseDocumentLibraryRouteQuery(serializeDocumentLibraryRouteQuery(query)).query,
        ).toEqual(query)
        expect(toDocumentLibraryWireParams(query)).toEqual({
            q: 'heritage & culture',
            destination_id: 'dest-opaque',
            publisher: 'publisher-opaque',
            doc_type: 'research report',
            format: 'pdf',
            sort: 'name_asc',
            page: 3,
            limit: 20,
        })
    })

    it.each([
        [{ page: '0' }, 'positive integer'],
        [{ page: ['1', '2'] }, 'repeated'],
        [{ sort: 'name_desc' }, 'unsupported sort'],
        [{ limit: '50' }, 'page size'],
    ])('rejects unsafe or unsupported URL values: %j', (routeQuery, expectedMessage) => {
        expect(parseDocumentLibraryRouteQuery(routeQuery).error?.message).toContain(expectedMessage)
    })
})
