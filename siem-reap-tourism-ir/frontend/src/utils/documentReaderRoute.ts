import type { RouteLocationRaw } from 'vue-router'

export interface ReaderIdentity {
    documentId: string
    versionNumber: number
    documentVersionId?: string
    passageId?: string | null
}

export function passageFragment(documentVersionId: string, passageId: string): string | null {
    const prefix = `${documentVersionId}-`
    if (!passageId.startsWith(prefix)) return null
    const suffix = passageId.slice(prefix.length)
    return isValidPassageReference(suffix) ? suffix : null
}

export function passageIdFromFragment(documentVersionId: string, fragment: string): string | null {
    return isValidPassageReference(fragment) ? `${documentVersionId}-${fragment}` : null
}

function isValidPassageReference(value: string): boolean {
    return /^P\d+$/.test(value) && Number(value.slice(1)) > 0
}

export function readerLocation(identity: ReaderIdentity): RouteLocationRaw {
    const query = { version: String(identity.versionNumber) }
    const passageReference =
        identity.passageId && identity.documentVersionId
            ? passageFragment(identity.documentVersionId, identity.passageId)
            : null
    const hash = passageReference ? `#passage-${passageReference}` : undefined
    return {
        name: 'document-details',
        params: { documentId: identity.documentId },
        query,
        hash,
    }
}

export function readerLocationForDocument(documentId: string): RouteLocationRaw {
    return { name: 'document-details', params: { documentId } }
}

export function validatedEvidenceLocation(evidence: {
    documentId: string
    documentVersionId: string
    versionNumber: number
    passageId: string | null
    displayPermission: string
}): RouteLocationRaw | null {
    if (
        evidence.displayPermission === 'restricted' ||
        !evidence.documentId.trim() ||
        !evidence.documentVersionId.trim() ||
        !Number.isSafeInteger(evidence.versionNumber) ||
        evidence.versionNumber < 1
    )
        return null
    return readerLocation({
        documentId: evidence.documentId,
        versionNumber: evidence.versionNumber,
        documentVersionId: evidence.documentVersionId,
        passageId: evidence.passageId?.trim() || null,
    })
}
