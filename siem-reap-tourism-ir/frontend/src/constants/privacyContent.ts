import type { InformationDocument } from '@/types/information-document.types'

export const PRIVACY_DOCUMENT: InformationDocument = {
    eyebrow: 'Transparency matters',
    title: 'Privacy Policy',
    description: 'Understanding how information is handled when you explore Beyond Angkor.',
    metaDescription:
        'Learn how information is handled when using Beyond Angkor, a student tourism Information Retrieval project.',
    revisionLabel: 'Revised 20 November 2026',
    sections: [
        {
            id: 'about-this-policy',
            title: 'About this policy',
            paragraphs: [
                'Beyond Angkor is a student academic project developed to make tourism information about Siem Reap easier to discover and understand. This policy describes information flows confirmed in the current frontend and identifies operational details that have not yet been established.',
                'The application is still under development. This document is a project draft, not a statement of legal approval or a complete account of a future production service.',
            ],
        },
        {
            id: 'information-we-handle',
            title: 'Information we handle',
            paragraphs: [
                'You do not need to register, sign in or provide a personal profile to use the current website. Visitor accounts, favorites and saved searches are not part of the approved product scope.',
                'That does not mean every visit is anonymous. A browser must make requests to the website host to load pages and files. The hosting provider and any future backend may receive technical request information; this repository does not establish what those services record or retain.',
            ],
        },
        {
            id: 'search-and-browsing',
            title: 'Search and browsing',
            paragraphs: [
                'The homepage search handoff places the entered query in the Search page URL. Explore browsing can place a name query, category, district, sort order, page and view mode in its URL. These values may appear in the address bar, browser history, bookmarks or links you choose to share.',
                'The Search page and production catalogue/retrieval services are not yet operational. Current Explore fixtures run only in the configured development mock mode. The current frontend does not submit homepage search terms to an operational retrieval API. When backend search is introduced, its request handling and retention must be documented before release.',
                'Please avoid putting sensitive personal information into a search field or URL.',
            ],
        },
        {
            id: 'cookies-and-browser-storage',
            title: 'Cookies and browser storage',
            paragraphs: [
                'The application source reviewed for this draft does not set or read cookies and does not use localStorage, sessionStorage or IndexedDB. Search and catalogue selections are represented in the URL or held in temporary page state.',
                'Your browser may keep its own history or cache according to your settings. The website hosting configuration may also set cookies or use other mechanisms; that behavior has not been confirmed, so this draft does not describe the deployed site as cookie-free.',
            ],
        },
        {
            id: 'external-services',
            title: 'External services and resources',
            paragraphs: [
                'The development map uses OpenStreetMap Standard tiles when the map is opened in development mock mode. The development fixtures also use temporary Wikimedia Commons image URLs. When your browser loads an external tile or image, the relevant provider receives that request and ordinary connection information such as the requested resource and network address.',
                'These temporary image fixtures are not approved production assets, and a production map provider has not been selected. External providers operate under their own terms and privacy practices. Hosting, fonts and other production delivery services also depend on deployment configuration that is not present in this repository.',
                'The frontend does not include an analytics or error-monitoring SDK. This does not establish what a hosting provider or external service logs.',
            ],
        },
        {
            id: 'question-answering',
            title: 'Optional question answering',
            paragraphs: [
                'A locally hosted question-answering feature is a future project capability and is not available in the current website. The current routes do not accept or transmit question-answering prompts.',
                'Before this feature is activated, the project must establish what prompt and source information is processed, which services receive it, and whether any request or response information is logged or retained. Local hosting alone does not answer those questions.',
            ],
        },
        {
            id: 'retention-and-security',
            title: 'Retention and security',
            paragraphs: [
                'This frontend repository does not define server access logs, hosting retention periods, backend storage or a request deletion process. Those arrangements depend on services and deployment decisions that have not been confirmed.',
                'The project will need to document applicable technical and organizational practices before deployment. This draft does not promise a retention period, deletion timeline, security certification or particular security guarantee.',
            ],
        },
        {
            id: 'policy-updates',
            title: 'Policy updates',
            paragraphs: [
                'This page may be revised as the project and its actual information flows change. The revision label above records this document version; the website does not currently provide a separate policy-change notification service.',
            ],
        },
        {
            id: 'privacy-questions',
            title: 'Privacy questions',
            paragraphs: [
                'A dedicated public privacy contact channel has not yet been approved. No personal student contact details or unverified email address are published here. Establishing an appropriate project contact is a prerequisite for public deployment.',
            ],
        },
    ],
    relatedLinks: [
        { label: 'Read the Terms of Use', to: { name: 'terms' } },
        { label: 'About the project', to: { name: 'about' } },
    ],
}
