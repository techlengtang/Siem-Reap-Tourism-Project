export interface CreditArtwork {
    id: string
    title: string
    description: string
    src: string
    alt: string
    width: number
    height: number
    attribution: string
    rightsNote: string
}

export interface CreditFont {
    id: string
    name: string
    sample: string
    className: string
    usage: string
    creator: string
    licenseName: string
    licenseHref: string
}

export interface CreditTechnology {
    id: string
    name: string
    usage: string
    version: string
    licenseName: string
    licenseNoticeHref?: string
    projectUrl: string
    group: 'Application' | 'Build and development' | 'Mapping' | 'Visualization'
}
