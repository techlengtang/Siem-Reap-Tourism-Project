import { BookOpen, Compass, Search } from '@lucide/vue'

import type { ProjectTeamMember } from '@/types/about.types'

export const ABOUT_PURPOSES = [
    {
        title: 'Discover',
        description:
            "Explore destinations beyond the familiar landmarks and discover more of Siem Reap's cultural and natural diversity.",
        icon: Compass,
    },
    {
        title: 'Retrieve',
        description:
            'Apply Information Retrieval techniques to help users find information relevant to their questions and interests.',
        icon: Search,
    },
    {
        title: 'Understand',
        description:
            'Connect destination information with its supporting sources so visitors can better understand where the information comes from.',
        icon: BookOpen,
    },
]

export const RETRIEVAL_METHODS = [
    {
        number: '01',
        title: 'Boolean Retrieval',
        description: 'Finds matching documents using logical conditions such as AND, OR and NOT.',
        color: 'boolean',
    },
    {
        number: '02',
        title: 'TF-IDF and Cosine Similarity',
        description:
            'Represents queries and documents using weighted terms and compares their similarity to rank relevant information.',
        color: 'tfidf',
    },
    {
        number: '03',
        title: 'BM25',
        description:
            'Ranks documents by considering factors such as term frequency, term importance and document length.',
        color: 'bm25',
    },
] as const

export const PROJECT_TEAM: ProjectTeamMember[] = [
    {
        id: 'khy-pichsereyvathanak',
        name: 'Khy Pichsereyvathanak',
        role: null,
        quote: null,
        quoteApproved: false,
    },
    {
        id: 'tang-techleng',
        name: 'Tang Techleng',
        role: null,
        quote: null,
        quoteApproved: false,
    },
    {
        id: 'chum-phalla',
        name: 'Chum Phalla',
        role: null,
        quote: null,
        quoteApproved: false,
    },
    {
        id: 'soeun-sokchetra',
        name: 'Soeun Sokchetra',
        role: null,
        quote: null,
        quoteApproved: false,
    },
]
