import type { InformationDocument } from '@/types/information-document.types'

export const TERMS_DOCUMENT: InformationDocument = {
    eyebrow: 'Explore responsibly',
    title: 'Terms of Use',
    description: 'Understanding the purpose, conditions and limitations of using Beyond Angkor.',
    metaDescription:
        'Understand the academic purpose, appropriate use and informational limitations of Beyond Angkor.',
    revisionLabel: 'Revised 20 November 2026',
    sections: [
        {
            id: 'about-beyond-angkor',
            title: 'About Beyond Angkor',
            paragraphs: [
                'Beyond Angkor is an academic Information Retrieval project developed by Data Science students at the Cambodia Academy of Digital Technology. It explores ways to help people discover tourism information about Siem Reap.',
                'The project is a student work and is not an official tourism authority, travel agency or booking service. No institutional endorsement is claimed by this page.',
            ],
        },
        {
            id: 'using-the-website',
            title: 'Using the website',
            paragraphs: [
                'The website is intended for lawful informational and educational use. You can browse its public pages without creating an account.',
                'Please do not deliberately disrupt the website, attempt to bypass security controls, access restricted resources without authorization, or send automated requests that materially interfere with normal operation. Ordinary browsing and legitimate academic research are welcome.',
            ],
        },
        {
            id: 'academic-purpose',
            title: 'Academic and informational purpose',
            paragraphs: [
                'Beyond Angkor is a student academic project. It is not an official tourism authority, travel agency or booking service, and it does not replace current guidance from destination operators or public authorities.',
                'Features and information may be incomplete, unavailable or changed as the project develops.',
            ],
        },
        {
            id: 'tourism-information',
            title: 'Tourism information',
            paragraphs: [
                'Tourism information can change. Opening hours, admission fees, accessibility, travel conditions, visitor restrictions and destination availability should be checked with an appropriate current source before you travel.',
                'Development builds may show demonstration records and preliminary information that have not been independently verified. Do not treat those records as confirmed visitor guidance.',
            ],
        },
        {
            id: 'search-and-retrieval',
            title: 'Search and retrieval',
            paragraphs: [
                'Boolean Retrieval, TF-IDF with Cosine Similarity and BM25 are planned academic methods for the project. The current Search route is a placeholder and these methods are not operational in the production application.',
                'When retrieval becomes available, result ordering will represent the behavior of a retrieval method, not a guarantee of factual accuracy, an official endorsement or a travel recommendation. Visitors should consult supporting sources and current official information where available.',
                'Any future question-answering feature may be incomplete and must be checked against its supporting sources. It is not currently available.',
            ],
        },
        {
            id: 'content-and-attribution',
            title: 'Content and attribution',
            paragraphs: [
                'The website may include project-written material, third-party photographs, research sources, software, fonts and conceptual AI-generated illustrations. These materials can have different creators, permissions and license terms.',
                'No project-wide license granting reuse of all website content is declared here. A resource being visible on the website does not mean it is free to copy or republish. Respect the applicable rights and attribution conditions for each item. Temporary development images are not approved for production publication.',
                'Detailed project asset credits and source transparency are planned for separate pages and are not yet available.',
            ],
        },
        {
            id: 'external-resources',
            title: 'External resources',
            paragraphs: [
                'Links and development resources may lead to services operated by other organizations. Beyond Angkor does not control those services or guarantee their content, availability or privacy practices.',
                'The development map uses OpenStreetMap Standard tiles, and temporary Wikimedia Commons photographs may appear in development mockups. The production map provider and permanent image library have not been approved.',
            ],
        },
        {
            id: 'availability-and-limitations',
            title: 'Availability and limitations',
            paragraphs: [
                'This is a developing academic project. Pages, information and features may be incomplete, unavailable or updated. We aim to describe the current implementation accurately, but this page does not promise uninterrupted availability or that every item of information is complete or current.',
                'No broad exclusion of legal rights or remedies is intended by this informational project draft.',
            ],
        },
        {
            id: 'changes-and-inquiries',
            title: 'Changes and inquiries',
            paragraphs: [
                'These terms may be revised as the project changes. The revision label above identifies this document version; no separate change-notification service is currently provided.',
                'A dedicated public project contact channel has not yet been approved. No unverified contact details are published here.',
            ],
        },
    ],
    relatedLinks: [
        { label: 'Read the Privacy Policy', to: { name: 'privacy' } },
        { label: 'About the project', to: { name: 'about' } },
    ],
}
