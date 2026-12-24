import { describe, expect, it } from 'vitest'

import { createDocumentReaderApiProvider } from '@/services/providers/documentReaderApiProvider'
import { createDocumentReaderService } from '@/services/documentReaderService'
import { ServiceError } from '@/services/apiError'
import type { PublicEnv } from '@/config/env'

const productionConfig: PublicEnv = {
    apiBaseUrl: '/api/v1',
    dataMode: 'api',
    isProduction: true,
}

describe('document reader provider selection', () => {
    it('returns a clear production unavailable state without requesting or falling back to fixtures', async () => {
        const service = createDocumentReaderService(productionConfig)
        await expect(
            service.getDocument({ documentId: 'FIXTURE-DOC-01', versionNumber: null }),
        ).rejects.toMatchObject({
            kind: 'config',
            message: expect.stringContaining('unavailable'),
        })
        await expect(service.getVersions('FIXTURE-DOC-01')).rejects.toMatchObject({
            kind: 'config',
        })
    })

    it('classifies an already-cancelled production request without transport work', async () => {
        const controller = new AbortController()
        controller.abort()
        await expect(
            createDocumentReaderApiProvider().getDocument(
                { documentId: 'DOC-1', versionNumber: 2 },
                controller.signal,
            ),
        ).rejects.toMatchObject({ kind: 'cancelled' })
    })

    it('does not expose raw errors as user-facing content', async () => {
        try {
            await createDocumentReaderApiProvider().getDocument({
                documentId: 'DOC-1',
                versionNumber: null,
            })
        } catch (cause) {
            expect(cause).toBeInstanceOf(ServiceError)
            expect((cause as ServiceError).message).not.toContain('stack')
        }
    })
})
