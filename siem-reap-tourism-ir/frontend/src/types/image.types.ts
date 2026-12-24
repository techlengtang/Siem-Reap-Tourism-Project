export interface ImageFocalPoint {
    x: number
    y: number
}

export interface ImagePresentation {
    src?: string | null
    srcSet?: string
    sizes?: string
    altText?: string | null
    width?: number
    height?: number
    focalPoint?: ImageFocalPoint | null
}
