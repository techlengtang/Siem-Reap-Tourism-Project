import type { RouteLocationRaw } from 'vue-router'

export interface InformationDocumentSection {
    id: string
    title: string
    paragraphs: readonly string[]
    items?: readonly string[]
}

export interface InformationDocumentLink {
    label: string
    to: RouteLocationRaw
}

export interface InformationDocument {
    eyebrow: string
    title: string
    description: string
    metaDescription: string
    revisionLabel: string
    statusNote?: string
    sections: readonly InformationDocumentSection[]
    relatedLinks: readonly InformationDocumentLink[]
}
