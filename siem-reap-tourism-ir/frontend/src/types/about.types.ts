export interface ProjectTeamMember {
    id: string
    name: string
    role: string | null
    quote: string | null
    quoteApproved: boolean
}

export interface ProjectTeamQuote {
    id: string
    quote: string
    quoteApproved: boolean
}
