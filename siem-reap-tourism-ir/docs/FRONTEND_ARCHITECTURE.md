# Beyond Angkor — Frontend Architecture

Version 1.0 | 18 November 2026 | Approved design baseline A–L; implementation pending

## 1. Purpose and authority

This is the technical blueprint for the Siem Reap Tourism Information Retrieval and Question Answering System. Read alongside `docs/DESIGN_GUIDELINES.md` and root `AGENTS.md`. Those documents govern design and scope; this document does not replace their detailed values. Future `API_CONTRACT.md` and `DATA_DICTIONARY.md` must establish backend schemas. Resolve conflicts explicitly before affected implementation. No repository code or dependencies have been inspected or initialized by preparing this document.

Build a public, English-first tourism service for Siem Reap province only, excluding hotels and restaurants. Optional Khmer metadata is supported. Target 100 verified destinations and about 300 unique supporting documents, not achieved counts. Wikipedia is excluded from factual corpus sources. Custom Python Boolean Retrieval, TF-IDF/cosine and BM25 and their reproducible evaluation are essential. Visitor accounts are out of scope. Public optional local-model RAG must not delay core IR delivery.

## 2. Technology and boundaries

Vue 3 Composition API, strict TypeScript, Vite, Tailwind CSS, Vue Router, Pinia, Axios, Lucide Vue (@lucide/vue), Leaflet, Apache ECharts (subject to validation). npm lockfile, ESLint, Prettier, Vitest, Vue Test Utils, Playwright, axe-core, Git/GitHub. Choose stable compatible versions at initialization; no independent major upgrades or additional libraries without approval. FastAPI, PostgreSQL, Python retrieval/indexing/evaluation are backend responsibilities. Browser must not connect to the database, build official indexes, generate official relevance judgments or independently calculate authoritative rankings.

```text
Browser / Vue views
    ↓ props, events, reactive state
Feature components / stores / composables
    ↓ typed service interface
Mock provider OR HTTP provider
    ↓ Axios / streaming transport when needed
FastAPI
    ├── PostgreSQL destination and document metadata
    ├── Custom retrieval engine and versioned indexes
    ├── Versioned evaluation artifacts
    └── Optional local RAG and evidence validation
```

## 3. Repository and frontend structure

```text
siem-reap-tourism-ir/
    AGENTS.md
    README.md
    .gitignore
    .env.example
    .github/workflows/
    docs/
        DESIGN_GUIDELINES.md
        FRONTEND_ARCHITECTURE.md
        API_CONTRACT.md
        DATA_DICTIONARY.md
        IMPLEMENTATION_PLAN.md
    backend/
    pipeline/
        crawlers/
        extraction/
        preprocessing/
        indexing/
        retrieval/
        evaluation/
    data/
        seeds/
        raw/
        processed/
        indexes/
        evaluation/
        images/
    scripts/
    frontend/
        public/
            favicon.svg
            robots.txt
        src/
            assets/
                fonts/
                branding/
                illustrations/
                images/
                styles/
                    tokens.css
                    main.css
                    motion.css
                    responsive.css
                    accessibility.css
            components/
                common/
                layout/
                home/
                destination/
                search/
                comparison/
                document/
                evidence/
                evaluation/
                assistant/
            views/
            layouts/
            router/
            stores/
            services/
            composables/
            types/
            constants/
            utils/
            mocks/
            config/
            App.vue
            main.ts
        tests/
            unit/
            components/
            e2e/
            responsive/
            accessibility/
        .env.example
        .editorconfig
        .prettierrc.json
        eslint.config.js
        playwright.config.ts
        vite.config.ts
        tsconfig.json
        package.json
        package-lock.json
        README.md
```

This is a target tree, not a requirement to create empty files. `public` holds directly served static files; assets imported by components belong in `src/assets`. Keep large licensed photography and optimized variants outside initial bundles; metadata references image storage. Do not commit restricted corpus, credentials, large indexes or model weights. Earlier asset folder examples vary; `branding` is the L convention, reconcile actual existing paths without unnecessary renames.

| Layer                  | Owns                                                | Must not own                               |
| ---------------------- | --------------------------------------------------- | ------------------------------------------ |
| Views                  | Route orchestration, page-specific state            | Repeated shared UI implementations         |
| Layouts                | Header/footer, page shell, landmarks                | Retrieval business logic                   |
| Common components      | Generic presentation, accessible controls           | Feature-specific endpoints                 |
| Feature components     | Domain UI, props/events, local interactions         | Database or official ranking logic         |
| Stores                 | Shared reactive state, async coordination           | Raw HTTP implementation                    |
| Services               | Requests, validation, DTO mapping, providers        | Rendering and navigation                   |
| Composables            | Reusable reactive behavior, lifecycle cleanup       | Unnecessary abstractions                   |
| Types                  | DTOs and domain contracts                           | Runtime validation by type assertion alone |
| Utils/constants/config | Pure helpers, fixed values, validated configuration | Secrets or duplicate design values         |

Prefer direct dependencies: views can import feature/common components, stores and composables; feature components can import common UI; services do not import views or stores. Keep dependencies acyclic. Use `@/` alias consistently in Vite and TypeScript.

## 4. Routes and layouts

| Route                    | View                  | Notes                                          |
| ------------------------ | --------------------- | ---------------------------------------------- |
| `/`                      | HomeView              | Public                                         |
| `/explore`               | ExploreView           | Catalogue; `view=map` selects map              |
| `/destinations/:slug`    | DestinationDetailView | Stable destination ID behind slug              |
| `/search`                | SearchView            | Ranked retrieval and Boolean                   |
| `/compare`               | CompareView           | Live and benchmark modes                       |
| `/documents`             | DocumentLibraryView   | Metadata browse                                |
| `/documents/:documentId` | DocumentReaderView    | Exact version and passage anchors              |
| `/about`                 | AboutView             | Project overview                               |
| `/about/methodology`     | MethodologyView       | Educational architecture and planned pipelines |
| `/about/evaluation`      | EvaluationView        | Versioned experiments                          |
| `/about/sources`         | DataSourcesView       | Provenance and rights                          |
| `/privacy`               | PrivacyView           | Actual practices                               |
| `/terms`                 | TermsView             | Actual terms                                   |
| `/credits`               | CreditsView           | Asset and source attribution                   |
| Catchall                 | NotFoundView          | Accessible recovery                            |

MainLayout owns the shared public header/footer and skip link. UtilityLayout/ErrorLayout may serve utility/error views; AboutLayout shares secondary navigation. All visitor-facing routes are public; no visitor account routes are planned. Visitor feedback is excluded by SR-02. Use named routes, lazy imports, descriptive document titles, semantic main landmarks and route focus/announcement management. Restore scroll on back; query-only changes should not force unnecessary page transitions. Production hosting must serve `frontend/dist/index.html` for application paths without a matching static file so direct visits and refreshes on nested routes work; configure the hosting fallback when deployment is agreed. Disabled capabilities must not create dead navigation or simulated services.

Ask Angkor is an alternate mode within `/search`, selected by `?mode=ask`. Search remains the default and existing query state remains owned by the Search URL. Ask questions and the current single answer are memory-only, are never written to the URL or browser storage, and are discarded when the Search view is left. The Ask panel and development provider load lazily after mode selection. Production remains unavailable until an approved local RAG service contract and backend exist. No Ask route, multi-turn history or visitor feedback feature is active.

URL state: Search q, method, type, category, district, publisher, docType, sort, page, limit; Compare q, operator, booleanQuery, k, view, metric, queryId, experimentId; Explore view and applicable catalogue filters; document version and passage hash. Validate query parameters, preserve original query, normalize only invalid URL values with clear behavior. Reset pagination when retrieval/filter/type changes. Avoid watcher loops and duplicate requests. Exact parameter schemas are pending API contract.

### UM-01 unified mock audit

Current mock records are feature-specific and are not yet a unified dataset. Explore and destination
details share the 24 preliminary DEST catalogue records. Search and Document Library share 13
synthetic document summaries, while Document Reader separately generates the same document ID
strings with differing titles and selected versions. Ask has one citation that resolves to a Reader
passage. Evaluation uses separate `SYNTH-DOC-*` qrel identities. Search destination results use
unrelated `FIXTURE-DEST-*` identities. Do not assume these collections are interchangeable or
present synthetic metrics as research findings. The audit, identity conflicts, proposed canonical
record structure and UM-02 migration plan are in `docs/UNIFIED_MOCK_ARCHITECTURE.md`.

UM-02 should preserve these typed feature service/provider boundaries. A future shared canonical
fixture root belongs behind explicit development mock selection and dynamic mock-provider imports.
API providers and production entry points must not import that root, and API failures must not fall
back to mock records. UM-01 implemented no fixture migration or production-isolation claim.

## 5. Page composition and feature responsibilities

The following components are architectural names, not a mandate to create every file immediately. Apply exact G-specific page rules from the design guidelines.

| Feature   | Composition                                                                                                                                                                                                                | Behavior                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Home      | HeroSection, BrandIllustration, SearchBar, SuggestedSearches, FeaturedDestinations, CategoryDiscovery, CulturalStory, MapDiscoverySection, TrustSection, conditional AskAIPromotion                                        | Six curated verified records; watercolor artwork; BM25 default subject to evaluation; conditional assistant promotion     |
| Explore   | CategoryFilter, DestinationGrid, DestinationCard, DestinationMap, map preview, pagination/load more                                                                                                                        | Catalogue not ranked IR; initial 12; desktop split map and compact bottom preview; verified coordinates; list alternative |
| Details   | DestinationGallery, Overview, VisitorInformation, section anchors, SourceReference, RelatedDestinations                                                                                                                    | 70/30 desktop; mobile stacked; exact source evidence; three related destinations; no fabricated fees/hours                |
| Search    | SearchIntro, SearchBar, AlgorithmSelector, BooleanQueryHelper, SearchFilters, ResultTypeSwitcher, SearchSortSelector, DestinationSearchCard, DocumentSearchCard, EvidencePreview, SearchTechnicalDetails, SearchPagination | 10/page default; actual results and timings; original query preserved; technical information optional                     |
| Compare   | ComparisonQueryForm, BooleanQueryConfig, ResultCutoffSelector, ComparisonSummary, SideBySideResults, DocumentOverlap, RankComparison, RetrievalExplanation, BenchmarkEvaluation, ExperimentConfiguration, ComparisonExport | Same corpus/index; K 5/10/20 default 10; independent document results/errors; live vs judged benchmark                    |
| Documents | DocumentLibraryIntro, DocumentLibraryFilters, DocumentLibraryList, DocumentReader, DocumentMetadata, DocumentPassages, PassageCard, VersionSelector, PreprocessingInspector, AccessNotice                                  | 20/page browse; Reading/Passages/Technical modes; exact version; display permissions                                      |
| Evidence  | InlineCitation, CitationPreview, SourceReference, EvidencePassage, HighlightedText                                                                                                                                         | Real publisher, URL, document/version/passage IDs and original excerpt; safe rendering                                    |
| Academic  | AboutLayout, methodology sections, AccessibleChart, EvaluationTable, source statistics                                                                                                                                     | Actual progress and versioned findings; text/table chart equivalents                                                      |
| Assistant | AskAIView, question composer, response, evidence panel, status, stop                                                                                                                                                       | Optional local RAG; actual streaming and citation validation                                                              |
| Utility   | ErrorState, EmptyState, RetryAction, OfflineBanner, PolicyDocument, AttributionList                                                                                                                                        | Contextual recovery; real policies; preserve input                                                                        |

Shared primitives: BaseButton, BaseIconButton, BaseInput, BaseSelect, BaseCheckbox, BaseRadio, FormField, BaseTabs, BaseBreadcrumb, BasePagination, BaseDialog, BaseBottomSheet, BasePopover, BaseTooltip, BaseToast, BaseSkeleton, BaseImage, ImageGallery, PageContainer, SectionContainer, ResponsiveGrid, ResponsiveTable, AccessibleChart, SkipLink, ScreenReaderText, LiveAnnouncer. Check existing components first. Prefer native HTML; accessible headless library only if required and approved. Avoid duplicating feature logic or making generic wrappers with no benefit.

### P02-03 navigation and overlay primitives

`BaseTabs` accepts `items: { id, label, disabled? }[]`, controlled `modelValue`, and an accessible `label`; it emits `update:modelValue`. It uses automatic activation for local panels, arrow/Home/End navigation, roving tabindex, and one associated slot panel. It must not trigger remote work on focus. `BaseBreadcrumb` accepts ordered `{ label, to? }` items and an optional landmark label; the last item is the non-link current page. `BasePagination` is controlled with one-based `currentPage`/`totalPages`, optional `disabled`/`label`, and emits valid `page-change` values only. Zero pages render no navigation; out-of-range caller values are clamped for display, while emitted page values remain within the declared range. The compact page-number list wraps below 30rem so ellipses and page buttons can fit narrow layouts without shrinking their touch targets.

`BaseDialog` exposes controlled `open`, required `title`, optional `description` and `dismissible`, with `update:open` and `closed` events plus default and footer slots. It is centered in the viewport. `BaseBottomSheet` shares the dialog lifecycle and contract, presenting the same modal semantics at the viewport bottom. Native `HTMLDialogElement.showModal()` supplies top-layer modality, inert background behavior and browser focus containment; the shared lifecycle prevents a second modal from opening while one owns the body scroll lock. Close restores the invoking element or a marked/main fallback. In environments without native dialog methods, attribute-based behavior exists for component tests only; real-browser focus and exit-transition behavior remains subject to owner review.

The global page scrollbar uses a thin system scrollbar where supported and `scrollbar-gutter: stable` to reserve classic scrollbar space even on pages without vertical overflow. Overlay-scrollbar operating systems may render no visible gutter because their scrollbars do not shift layout.

### P07-03 About page implementation

`/about` remains a public, route-level lazy-loaded child of `MainLayout`. Its sticky header matches the ivory About hero at the top and returns to the approved translucent glass surface after the shared scroll threshold. `AboutView.vue` composes the seven editorial sections from the approved P07-03 brief. Its content is typed and local; the page makes no API request and does not import destination fixtures. The team section uses one owner-provided conceptual group illustration, optimized locally as `assets/illustrations/about/team-journey.webp`; the PNG source is preserved. The illustration is symbolic and is not a portrait of the actual members. Four names render as a semantic list; nullable roles remain hidden. Suggested quotes are stored separately in a development-only dynamic module and are not rendered in production until individually approved. The About page uses fluid full-width content with responsive side padding; on desktop, the team artwork begins alongside the heading, overlays slightly behind the member list and reaches the viewport's right edge without cropping. Team quote lines remain unwrapped at desktop widths. The team section's lower padding is removed so its content defines its lower boundary. “What drives us” and “Behind the technology” use the existing main-content maximum width token. No suitable approved local Cambodian editorial photograph is available for Our Story, so the established `BaseImage` fallback reserves a 4:5 frame and states the limitation. Route title uses existing router metadata; the view temporarily updates and restores the existing description meta element. Browser review remains owner-only.

### P07-04 Privacy and Terms pages

`/privacy` and `/terms` are route-level lazy-loaded static views in `MainLayout`; neither uses an API, capability request, store or development fixture. `InformationDocumentLayout.vue` renders typed plain-text sections, shared hero with optional status note, responsive reading content and a stable-anchor table of contents. Desktop active-section tracking uses one `IntersectionObserver` with unmount cleanup; the mobile disclosure uses native `details`/`summary`. Router metadata supplies page titles/descriptions and restores the application description for routes without a specific description. Document components conditionally restore prior description metadata only when their own value is still active.

Source audit for this implementation: no frontend code sets/reads cookies or uses localStorage, sessionStorage, IndexedDB, analytics or error-monitoring SDKs. Catalogue query/filter state is URL-based; homepage search currently hands off `q` and `method` to a placeholder Search route, not an operational retrieval request. Production catalogue/details API providers are unavailable boundaries. Development mock map tiles use OpenStreetMap Standard; development mock photos use temporary Wikimedia Commons URLs. Server/hosting logs, retention, deployed cookie behavior, project controller/contact, production map provider and future question-answering handling are not defined in this frontend repository. The pages state these limits and remain independent of network services. This source audit does not establish host behavior or prove that visitors are anonymous.

### P07-07 Credits page

`/credits` is a lazy-loaded static view under `MainLayout`; it makes no API requests and does not import development fixture modules. Typed local content separates academic acknowledgement, photography status, used local creative assets, font notices, and currently installed frontend technology. The logo and About group illustration are displayed with creator/source/license gaps stated; the group illustration is identified as AI-generated conceptual art and not a depiction of team members. The current Homepage photograph is not presented as approved artwork on Credits because its provenance and publication rights remain unresolved. Since no production-approved destination photographs are recorded, the page explains that temporary development photos are not publication-cleared and does not include their external URLs. The existing Cultural Story development mock has an image URL on `i.pinimg.com` while its source and license metadata identify a Wikimedia Commons file; this mismatch prevents reliable attribution, so the image is omitted from public credits pending reconciliation. Font samples use the self-hosted Plus Jakarta Sans, Caveat, JetBrains Mono and Noto Sans Khmer faces; their existing OFL license texts are preserved in source and copied to `public/licenses/fonts/` so the production build includes notices. Runtime dependency license text was absent from the emitted bundle; the installed notices for Vue, Vue Router, Pinia, Axios, Leaflet and Lucide are copied to `public/licenses/third-party/` and linked from their Credits entries. Technology names, versions, repository links and license IDs come from installed package manifests. The page uses the shared ivory-at-top/glass-on-scroll header behavior, semantic lists and local images with intrinsic dimensions and lazy loading. Project artwork rights remain unresolved; visual credits do not establish project-wide licensing.

### P07-01 error and capability handling

`ErrorState` presents request failures with linked heading/description semantics and an explicit retry action only when its consumer supplies one; `EmptyState` remains a separate successful-zero-results presentation. `ServiceError` preserves config, cancellation, timeout, network, HTTP status, invalid-response and unexpected classifications. Network and timeout failures are user-retryable; API retry metadata is honored only for the documented safe statuses. Cancelled catalogue/detail requests are suppressed. A destination API HTTP 404 renders the existing destination not-found state, distinct from request failure and the website catch-all. The website catch-all is API-independent and links to Home and Explore. No global offline banner is present because the app has no shared network-status signal; request-level errors provide recovery without a global listener.

`SystemService` is on-demand and has no application-startup consumer. A resolved capability snapshot requires every known key to be a boolean; `true` means explicitly enabled, `false` explicitly disabled, and a pending/failed request is not mapped to enabled. The service rejects malformed responses and API failures, never falling back to development values in API/production mode. The mock provider is selected only in development mock mode and reports all capabilities disabled. Keep future capability loading state local to a feature that actually consumes it; do not add a global capability store or startup request.
P07-06 acceptance review confirms that public informational routes are static and independent of catalogue, retrieval, map and capability availability. Implemented views are Home, Explore, destination details, About, Sources, Privacy, Terms, Credits, Methodology and the catch-all recovery page; Search, Compare, Documents and Evaluation have frontend implementations. Capability snapshots use the reconciled fields (`discovery`, `search`, `compare`, `documents`, `evaluation`, `map`, `askAngkor`); unknown and failed requests remain failures, never implicit enablement. Production feature providers do not fall back to mock values. Full frontend regression and production artifact scan results are recorded in the implementation plan. Browser-based appearance, contrast, reflow and assistive-technology checks remain owner-only.

`BaseTooltip` accepts supplementary `content` and optional top/bottom `placement`; its trigger slot receives `triggerAttrs` (including the description association). Tooltip text is non-interactive and shown on focus or pointer hover, dismissed by Escape, and should never contain essential instructions. `useToast().showToast({ status, message, title? })` adds a notification and `dismissToast(id)` removes it. The application-level viewport displays at most three at once and retains excess notifications FIFO. Success auto-dismisses after four seconds; information, warning and error remain until explicitly dismissed. Because persistent notifications occupy visible slots, three persistent messages can indefinitely delay later queued notifications. The current behavior preserves every item but has no priority or eviction rule; changing that policy requires product approval. Timers pause on hover/focus and resume with their remaining duration. Ordinary messages use polite status semantics; errors use assertive alert semantics without moving focus. The development-only `/_dev/components` route demonstrates these contracts and is excluded from production routing.

### P02-04 data and image states

`BaseImage` accepts an optional `src`, `srcSet`, `sizes`, alternative text, intrinsic dimensions, aspect ratio, normalized focal point, `cover`/`contain` fit, native loading and fetch-priority values, and fallback label. It uses native image events; failed sources become a reserved sage fallback and are not retried. The `DestinationCardModel` in `destination.types.ts` is a UI-only camelCase presentation shape, not an API DTO. A future service maps approved `DestinationSummary` and cover-image metadata into it. `DestinationCard` links only its title through the named `destination-details` route and uses no favorite action.

`BaseSkeleton` provides static text, rectangle and image shapes; a loading region supplies `aria-busy`. No skeleton shimmer is defined because approved skeleton highlight colors and duration are unspecified. `EmptyState` accepts a title, optional description and icon/action slots. `ErrorState` presents a supplied safe title/description, emits explicit `retry` only when its retry action is activated, and accepts a consumer recovery-action slot. `LiveAnnouncer` should remain mounted while its message changes; polite status is default, and assertive alerts are reserved for important errors.

P02-04 does not add a generic status badge: the implementation-plan inventory omits one and verification, access, indexing and permission states must remain distinct. Components must not infer a destination's verification from any individual image or supporting document. The dev-only preview uses the approved decorative hero art and neutral labels; it does not contain destination facts, a production fixture or a factual tourism photograph.

### P03-01 hero and search

`HomeView` composes `HeroSection`, `FeaturedDestinations`, `CategoryDiscovery`, `CulturalStory`, `MapDiscoverySection` and `TrustSection` in that order. The hero fills at least one dynamic viewport while retaining the approved 720/640/560px desktop/tablet/mobile minimums. Its decorative `<picture>` uses the owner-updated photographic `hero-siem-reap-desktop.jpg` for every viewport with centered `cover` sizing, eager loading and high fetch priority. A separate forest-tinted overlay darkens the photograph without applying opacity or filters to the content or replacing the photo. Existing 2px backdrop blur spans the image, with a stronger 8px top blur fading over a clamped 42vh region; text and controls remain sharp. The previous mobile watercolor asset remains in the repository but is not selected by the Homepage. Homepage-only text colors use ivory for the main heading and eyebrow, sunshine for the Caveat continuation, underline and secondary Explore action, and soft ivory for supporting copy and suggested-search label. The white search surface keeps its existing secondary-gray input/icon and forest action colors. The transparent top Home header uses ivory navigation and sunshine hover/active accents. Scrolling restores the unchanged forest navigation colors on glass, and opening the mobile menu retains its opaque white surface and dark controls. Content grouping uses the approved spacing scale and asymmetric section padding to place it about 40–60px above viewport center without offsets. The real-HTML eyebrow and one H1 are followed by description and discovery group. The headline uses Plus Jakarta Sans 64/52/36px at weight 700; Caveat continuation uses 80/64/48px at weight 600 and the sunshine underline. The uppercase editorial eyebrow uses 12/12/11px; description uses 17/16/15px. The current photograph's source and publication rights remain unresolved. Overlay values are visual starting points, not a measured contrast guarantee.

### P03-02 featured destinations

`FeaturedDestinations` composes the approved ivory section heading, reusable `DestinationCard`, loading skeletons, `EmptyState`, `ErrorState`, `LiveAnnouncer` and named Explore link. Its grid is one/two/three columns at the existing 48rem and 64rem breakpoints. It renders at most six results, distinguishes empty, loading and unavailable states, cancels stale requests and only offers retry when the provider marks the failure retryable. Destination cards continue using `BaseImage` for 4:3 object-fit cover, focal positioning, lazy loading, intrinsic dimensions and the existing fallback.

`createFeaturedDestinationsService` uses the fixture module only when `VITE_DATA_MODE=mock` in a Vite development build. The six temporary development records and Wikimedia Commons photo source page, direct thumbnail URL, photographer and license metadata remain in the fixture provider. At the owner's request, the homepage does not render a demo note or photo-credit disclosure. The temporary image URLs are for visual development only; they do not change the production asset policy and must be replaced by locally hosted, rights-reviewed derivatives before publication with the applicable attribution. No approved featured-destinations endpoint/schema currently exists; API mode therefore presents an unavailable state, never demo data or a fabricated API response. An empty API response remains a distinct empty state once an approved provider exists.

The mock provider marks a featured card navigable only when its exact slug exists in the development details catalogue. Phnom Kulen (`phnom-kulen`), Banteay Srei (`banteay-srei`) and Tonle Sap (`tonle-sap`) currently have no exact matching detail slugs. Their titles remain visible without a detail link; they are not redirected to Phnom Kulen National Park, Kulen Waterfall, Banteay Srei Temple or another Tonle Sap destination. Exact matches such as Angkor Wat and Kampong Phluk remain navigable. Production API results retain normal link behavior unless the approved provider supplies an explicit availability value.

`CategoryDiscovery` presents the owner-confirmed nine canonical category values with separate website labels; eight are shown in the bento grid and `Other` is a separate Explore link. The grid uses CSS areas at the existing 48rem and 64rem breakpoints, with a narrow one-column fallback. Each tile is a single named RouterLink carrying the canonical category string as its `category` query value. The Explore page remains a placeholder and does not apply this filter. The API draft currently describes category query parameters as stable taxonomy IDs; do not invent IDs or silently alter that contract. Resolve the canonical-value-to-ID mapping with the backend before implementing production filtering.

### P04-01 catalogue foundation

`destinationCatalogueService` selects the catalogue mock only for explicit development `VITE_DATA_MODE=mock`; API mode currently returns a configuration-unavailable error without making a request because the API document remains a proposed contract pending backend approval. It never falls back to mock data. The mock applies name, exact canonical category and recorded district-label filters with intersection semantics, then deterministic sorting and pagination. P04-02 uses the owner-supplied 24 source-derived destination candidates in its development-only mock provider. Synthetic P04-01 records now live only under `frontend/tests/fixtures/` and are never part of the visual Explore catalogue. Development district options are derived from non-null fixture district values through the mock provider; the production API boundary exposes no unapproved district list. District selections are exact workbook labels, not backend IDs. Unknown districts remain null.

Explore URL state uses `q`, `category`, `district`, `sort`, `page` and `view`; canonical category strings from homepage links are preserved and validated against the existing taxonomy constants. `page` represents the last accumulated page; direct links restore pages sequentially. The Explore interface uses a fluid full-width container with responsive horizontal gutters, a 4/2/1 card grid, category selector and district-only advanced filter dialog/bottom sheet. Switching only `view` preserves filters, sorting and accumulated pages without reloading the catalogue. Catalogue state is route-scoped and requests are cancelled/guarded against stale results; loading more deduplicates IDs and preserves existing records after an additional-page error. The API document remains a proposed contract: no production endpoint is called, and API mode remains unavailable. The backend category ID mapping and district IDs remain unapproved and are not fabricated.

#### P04-02 development catalogue

The 24 exact candidate IDs, slugs, English/Khmer names, canonical categories, descriptions and recorded districts were supplied as an owner-extracted snapshot from the `Destination Master` worksheet on 2026-11-19. They are candidates only: all are Research In Progress, all verification flags are false and none is ready for import. The supplied distribution is Temple 5, Historical 3, Natural 5, Village/Community 3, Museum/Heritage 2, Religious 2, Arts/Culture 2, Market 1 and Other 1. The explicit interleaved 12+12 development sequence is a display order, not a popularity or relevance ranking. Seven candidate district values are present; the other 17 remain null.

The Explore banner and catalogue use the shared page-container gutter token without a fixed maximum content width, per owner direction; content therefore expands with the viewport while retaining side gutters. At the top of Explore, the sticky header matches the warm ivory banner; after the shared scroll threshold, it returns to the existing translucent glass surface. The advanced-filter overlay exposes Clear and Apply actions. Dismissing it closes without applying draft district changes; there is no separate visible Cancel action.

Temporary Wikimedia Commons images and their exact source pages, creators, licenses and attribution strings are stored only in the dynamically loaded development fixture module. Four candidates without an established matching Commons photograph use `BaseImage`'s existing fallback. Direct image delivery was not independently fetched in this environment; browser image loading and visual focal-position review remain owner checks. These remote images are temporary demonstration assets and are not publication-cleared or part of the production asset policy. P04-01 synthetic fixtures are kept separately in the test fixture directory. Production API mode does not load either set of records or external image URLs.

#### P04-03 interactive map

`DestinationMap.vue` and Leaflet are dynamically loaded only after Explore enters Map view and the catalogue provider has returned data. The development mock provider carries the 2026-11-19 owner-supplied preliminary coordinate pairs; 22 of 24 records have valid pairs, while DEST064 and DEST079 remain null. The curated first page has 12 eligible markers; the second page adds 10. All mock coordinates are explicitly preliminary and are not considered verified. Production markers require verified coordinates from an API response; the current production catalogue contract is unavailable, so no production map is initialized and no production tile requests are made.

The map uses the centrally configured HTTPS OpenStreetMap standard tile endpoint with its visible attribution. The current provider is a development-review choice only; its best-effort service, caching, no-prefetch and attribution rules are documented at the OSM tile usage policy. Production tile-provider approval remains pending. Map markers synchronize to loaded catalogue records; load-more additions do not refit the camera, while filter removals and coordinate changes do. Grid/Map view state is shareable and does not discard catalogue filters or accumulated pages. The card list remains the accessible destination alternative and retains entries without coordinates. Browser rendering, keyboard/native marker behavior and actual tile delivery remain owner verification items.

#### P04-04 destination details

`destination-details` now resolves to `DestinationDetailsView.vue`. The view requests the exact route slug through `destinationDetailsService`, clears old content at each request, aborts superseded requests and ignores stale responses. The service dynamically imports `destinationDetailsMockProvider` only in Vite development with `VITE_DATA_MODE=mock`; it adapts the existing 24 catalogue fixtures and does not add duplicate records. Unknown exact slugs return a not-found result; service/configuration failures remain error or unavailable states. Production currently returns an explicit configuration-unavailable error because the proposed `GET /destinations/{slug}` schema has not been approved or implemented. It never falls back to mock data.

The mock adapter exposes only locally available names, Khmer names, category, summary, existing district/province fields, recorded preliminary coordinates and existing single cover-image credits. No visitor facts, history, activities, destination source references or extra gallery photographs are fabricated. The page labels development research records as preliminary. It conditionally builds in-page links for populated history/activity sections, always gives an honest location and supporting-source state, and shows a compact unavailable visitor-information message when no fields exist. The map is loaded only when its location section approaches view and only for eligible preliminary development coordinates; production map tiles remain unavailable pending provider approval. Temporary photo credits stay alongside their photos and are not represented as factual source evidence. Related cards are selected deterministically by shared category or recorded district, exclude the current destination, and are capped at three.

The photo gallery uses `BaseImage`, displays a single cover without duplicated slots, and provides a keyboard-operable `BaseDialog` viewer only when multiple actual image records are supplied. Section navigation is generated from populated sections, uses the header scroll offset, and respects reduced motion. The visitor sidebar stacks before the desktop 70/30 layout breakpoint. Dynamic route titles and available summary descriptions are restored to the existing document metadata when leaving the view. Detail content, gallery keyboard behavior, route-state and actual responsive rendering still require owner review; no browser test is claimed.

The `categoryArtworkService` returns an empty map unless both Vite development mode and `VITE_DATA_MODE=mock` are active. It dynamically loads the isolated Commons fixture provider only after those checks. Production has no external image dependency and uses the same semantic tiles, title, description and route with an approved local-color fallback. Commons source page, direct image URL, creator, explicit attribution text, license, description, focal point and `temporary: true` are recorded per category. Images are temporary development photography rather than the intended watercolor illustrations; publication rights for this use are not independently cleared. BaseImage failure leaves the category navigation usable and no unrelated image is substituted.

### P03-04 editorial and trust sections

HomeView places `CulturalStory`, `MapDiscoverySection` and `TrustSection` after CategoryDiscovery. Cultural story artwork follows the same development-only boundary: `culturalStoryArtworkService` returns no image unless Vite development mode and `VITE_DATA_MODE=mock` are both active, then dynamically loads a fixture with Commons source, creator, license, attribution, description and focal metadata. BaseImage provides the intentional fallback; the temporary photo is not cleared as production artwork. The story CTA links to the existing Explore route without claiming a non-temple filter. MapDiscoverySection links to `/explore?view=map` only in explicit development mock mode; otherwise it states that map availability is pending. It makes no startup API request. Trust copy describes project aims and educational purpose. Ask AI promotion is omitted because the current app has no operational Ask route/capability, and no startup capability request is added for it.

`SearchBar` owns its controlled string model and native form submission. It presents the field and submit button in one 1px bordered, 6px-radius container with a 4px inset; the contained BaseInput border is suppressed only in this composite. Hover/focus changes the existing border color without adding an outer ring, and the input remains 16px with its clear control. It trims surrounding whitespace only at submission, blocks empty queries, and navigates through the named `search` route with `{ q, method: 'bm25' }`; it does not preprocess the query or call retrieval services. `SuggestedSearches` uses the approved five query labels as underlined text links introduced by “Try searching:”, with decorative middle-dot separators and the same candidate method. “Start exploring” is a secondary text link with a Lucide ArrowRight. P05-05 composes these existing handoffs with the lazy-loaded Search route.

`AppHeader` uses a fluid full-width inner row with responsive side padding, no max-width cap, 64/60/56px desktop/tablet/mobile heights and 56/48/40px logo heights. On Home, a negative bottom margin lets the hero artwork begin behind the sticky header without changing the header's flow geometry; hero content reserves the header and approved top-padding space. The header is transparent at the Home top, transitions to the existing 75%-white glass token after `scrollY > 32`, and uses glass immediately on internal routes. It has no divider or shadow. A passive scroll listener schedules at most one animation-frame update and is removed on unmount. The open mobile menu remains opaque white. Explore, About, Search, Privacy, Terms and Credits use the shared ivory-at-top treatment and return to glass after the same scroll threshold. The forest footer uses the local transparent logo as its Home link, approved tagline and tourism description, and dynamic-year copyright statement. Its navigation groups, four-column desktop layout, full-width fluid rows, responsive side padding, 32/24/20px section padding, 12px bottom bar and link hit targets remain intact.

The current header wordmark is part of the owner-updated `logo-primary.png` at `frontend/src/assets/branding/`; the adjacent text brand is omitted. Its transparent 384×192 WebP derivative is used at the responsive logo-height token. The earlier root PNG remains preserved. Artwork publication rights remain unresolved.

## 6. Design-system integration

CSS token hierarchy: primitive → semantic → component. Tailwind utilities must map to the approved tokens, not silently adopt framework defaults. Exact tables in Groups B–E and page-specific G overrides remain authoritative.

| Area                  | Approved baseline                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Brand                 | Forest #234B35, Leaf #568649, Sage #DCE8D3, Ivory #F6F5EE, Sunshine #F5CC42, White #FFFFFF, Pale Sage #F0F5ED            |
| Text                  | #29332D primary, #5C6B60 secondary, #68756C muted, #326B43 link/focus                                                    |
| Typography            | Plus Jakarta Sans, Caveat decorative, JetBrains Mono technical, Noto Sans Khmer fallback; licensed self-hosted fonts     |
| Desktop/tablet/mobile | Hero 72/56/40px; H1 48/40/32; H2 36/32/28; H3 28/24/22; H4 20/20/18; body 16px/1.7                                       |
| Containers            | 1440px general, 1200px detail/academic, 760px reading, 560px dialog                                                      |
| Grid                  | 12/8/4 columns; padding 64/32/20px; gap 32/24/16px; sections 96/72/48px                                                  |
| Shape                 | Square borderless photo cards, no enclosing shadow; button 4px, input 6px, dialog 8px                                    |
| Controls              | Standard button 44px, input 48px, icon hit area 44×44px; approved page exceptions                                        |
| Navigation            | Header 64/60/56px, 56/48/40px logo, homepage transparent at top and glass on scroll, active underline 2px, forest footer |

Use responsive rem typography and approved Tailwind-aligned breakpoints (minimum 320px); confirm missing exact thresholds before implementation. Motion Gentle Discovery: native CSS/Vue transitions, no parallax, autoplay background video or scroll hijacking; honor reduced motion in CSS, maps and charts. Card hover scale 1.03; buttons retain approved 180ms interactions. Do not invent unresolved duration tokens. No new decorative gradients, glass or radii. Form controls use secondary gray #5C6B60 at rest and forest #234B35 on hover/focus with a consistent 1px border; the earlier #87968A candidate remains unused because it fails contrast on tinted surfaces. The form-control border is its focus indicator; other controls use the general 3px/4px focus treatment. Muted text #68756C is restricted to white or separately validated backgrounds; subtle text on tinted surfaces uses secondary #5C6B60. Algorithm colors are identifiers paired with written labels and accessible text colors. Shared styles are in `frontend/src/assets/styles/`.

Authentic factual photography only; permission and attribution metadata required. The owner-selected local `logo-primary.png` supersedes Concept 3 as the logo; it is a raster source pending production asset review. The current Homepage uses the owner-selected `hero-siem-reap-desktop.jpg` photo composition across viewports with cover cropping. Its provenance, publication rights and actual foreground contrast remain unresolved. The former watercolor hero files are historical assets and are not used by Homepage or public Credits. Additional generated category and utility illustrations and page mockups are deferred, not development prerequisites. Watercolor brand illustrations must not masquerade as documentary images. Responsive image variants, explicit dimensions, alt, srcset/sizes, lazy below fold and eager hero; placeholders when unavailable. Consult H for full asset specifications and licensing. No unapproved hotlinking or large bundled photo library.

## 7. Source formatting — mandatory

The user's requirement is readable source with correct indentation and meaningful newlines. Apply it to Vue, TypeScript, JavaScript, CSS, HTML and authored JSON/config files. Generated lockfiles and build artifacts retain tool-generated formatting. Never compress source manually or reformat unrelated files. Prettier owns mechanical formatting; ESLint owns code quality. The preferred 100-character print width is not a hard maximum (URLs and unavoidable literals may exceed it). Add blank lines between meaningful sections, not between every statement. Keep multiline attributes, object properties, nested elements and long calls aligned. Do not use tabs. Vue top-level script/template/style tags begin at column one; script/style bodies follow the approved `vueIndentScriptAndStyle: false`; template children are indented four spaces per level.

### Approved frontend/.prettierrc.json

```json
{
    "tabWidth": 4,
    "useTabs": false,
    "singleQuote": true,
    "semi": false,
    "trailingComma": "all",
    "printWidth": 100,
    "endOfLine": "lf",
    "vueIndentScriptAndStyle": false
}
```

### Approved frontend/.editorconfig

```ini
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 4
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

### Explicit newline convention

Use multiline Vue markup when bindings or children make a line difficult to read. Put each attribute of a wrapped tag on its own line, align the closing delimiter with the opening tag, indent conditionals and nested elements. Simple short elements may remain on one line. Let Prettier determine canonical wrapping: do not fight the formatter merely to enforce a visual example. If the team wants every multi-attribute tag on separate lines even when short, `singleAttributePerLine: true` is a proposed configuration extension requiring explicit confirmation; it is not part of the approved config above. Use LF and a final newline. Single JS/TS quotes, double HTML attributes, no semicolons where safe, trailing commas where supported.

### Vue SFC example (illustrative)

The `DestinationCard` example uses a semantic destination link and has no favorite action. Shared components remain reusable for public discovery and academic interfaces.

## 8. Naming and TypeScript

PascalCase components/types; View/Layout suffixes; camelCase variables/functions/services; isLoading/hasError booleans; useName composables; `useSearchStore.ts` and other useNameStore files (L canonical); `feature.types.ts`; UPPER_SNAKE_CASE constants; kebab-case CSS/assets/routes; snake_case API JSON; `feature.spec.ts` tests. Existing approved routes override naming examples. Import external packages, internal modules, local relative modules, then type-only imports, with meaningful blank lines. English comments explain why. No dead commented code or decorative comment banners.

Enable strict TypeScript. Use explicit nullability and `unknown` at external boundaries; justify exceptional `any`. Do not suppress type errors or assume JSON is valid based on a cast. Keep backend DTO and frontend domain types separate where naming differs. Runtime validation must precede mapping. No new schema library until approved.

```typescript
export type RetrievalMethod = "boolean" | "tfidf" | "bm25";

export interface DestinationSummary {
    id: string;
    slug: string;
    name: string;
    khmerName: string | null;
    category: string;
    district: string | null;
    summary: string;
    coverImageUrl: string | null;
}

export interface EvidenceReference {
    documentId: string;
    documentVersionId: string;
    passageId: string;
    sourceUrl: string;
    excerpt: string;
}

export type AsyncState<T> =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "empty"; data: T }
    | { status: "error"; message: string }
    | { status: "cancelled" };
```

These are approved-direction examples, not finalized wire schemas. Extend from API contract without silently treating nullable fee as free, nullable score as zero, unknown coordinates as (0,0), or unknown coverage as verified.

## 9. State ownership and lifecycle

| State                                                 | Owner                             | Persistence                |
| ----------------------------------------------------- | --------------------------------- | -------------------------- |
| Menus, gallery slide, open panels                     | Component/composable              | None                       |
| Query, method, filters, page                          | Vue Router                        | Shareable URL              |
| Results, comparison, document and evaluation requests | Feature store or route composable | Memory                     |
| Map selection                                         | Explore store/composable          | Memory or agreed URL state |

| Guest chat | Assistant store | Session storage only if enabled and privacy behavior agreed; no persistent raw history by default |

| Corpus, rankings, verification and experiments | Backend | Authoritative server data |
| Capabilities | App store | Memory |

Stores: useExploreStore, useSearchStore, useCompareStore, useDocumentStore, useEvaluationStore, useAssistantStore and useAppStore as required. Use local state rather than global store for isolated features. URL is authoritative for shareable inputs, not a second competing store. Reconstruct request on refresh. Never persist all Pinia state or long-lived secrets.

Composable candidates: useMediaQuery, useReducedMotion, useDebounce, useSearchFilters, usePagination, useFocusManagement, useRouteAnnouncement, useLiveAnnouncement, useImageGallery, useMapSelection, useStreamingResponse, useNetworkStatus, useErrorHandler. Clean up listeners, timers, observers and requests on disposal.

## 10. Service layer and contract-first development

View → store/composable → feature service → provider → shared HTTP client → backend. Services own URL construction, DTO validation/mapping, error normalization and cancellation. No arbitrary Axios calls in components. Create interfaces before mocks and real implementations. Feature service files: apiClient.ts, apiError.ts, destinationService.ts, searchService.ts, compareService.ts, documentService.ts, evaluationService.ts, assistantService.ts, healthService.ts. Capability/system service naming should be reconciled with G10 rather than duplicating clients. Optional services only when needed.

```typescript
import axios from "axios";

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
    timeout: 15000,
    headers: {
        Accept: "application/json",
    },
});
```

Endpoint-specific timeouts supersede the general default: consult G10; streaming requires distinct timeout/cancel behavior. Use AbortSignal, request identity checks, no stale overwrite. Distinguish cancelled, empty, failed and successful requests. Retry only suitable temporary read failures with bounded attempts; do not retry unsafe writes blindly. Normalize errors to a safe contract with code/message/request ID/retryable where provided. Preserve loaded data and user inputs where meaningful. Do not expose server stack traces or simulate loading progress.

### Candidate endpoints (not implemented contracts)

| Method | Path under /api/v1  | Responsibility                 |
| ------ | ------------------- | ------------------------------ |
| GET    | /destinations       | Catalogue and filters          |
| GET    | /destinations/:slug | Details and references         |
| GET    | /categories         | Actual taxonomy                |
| GET    | /search             | Retrieval                      |
| POST   | /compare            | Same-query independent methods |
| GET    | /documents          | Metadata browse                |
| GET    | /documents/:id      | Exact document/version         |
| GET    | /passages/:id       | Evidence                       |
| GET    | /evaluation         | Benchmark summary              |
| GET    | /capabilities       | Feature availability           |
| GET    | /health             | Service health                 |

G8/G10 also describe experiment-specific endpoints, `/api/v1/system/capabilities`, `/health` and `/ready`. These are unresolved endpoint naming differences, not authorization to implement duplicate paths. Finalize one explicit contract with backend team. RAG service paths and schemas remain unapproved proposals. API responses must distinguish unavailable data from empty results and include version metadata where applicable.

### Provider architecture

```text
services/searchService.ts
    typed search contract
    selected mock or API implementation
mocks/
    deterministic fixtures and mock providers
config/
    validated mode and public API base URL
```

Suggested file decomposition above is illustrative, not mandatory. Mock fixtures are separate from verified data, visibly labeled in development, and never presented as genuine evidence or metrics. Production defaults to real API and rejects mock mode; explicitly approved demonstration builds must be visibly labeled. Do not silently fall back from failing API to mocks. Test both providers against the same contract. Switch provider through configuration, not page rewrites.

```env
VITE_API_BASE_URL=/api/v1
VITE_DATA_MODE=mock
```

This is a development example only. All VITE variables are public; never embed secrets. Validate configuration early; production API mode must be explicit or safely defaulted. Integrate endpoints incrementally; Phase 8 completes integration.

P01-07 establishes the shared Axios client, safe error normalization, a validated `api`/`mock` mode, and the `SystemService` provider boundary. API mode is the default; production builds reject mock mode. The development mock returns only unavailable capability flags and never substitutes for a failed API request. The API provider currently uses the proposed `GET /api/v1/system/capabilities` path and response fields in `API_CONTRACT.md`; backend confirmation is still required before this endpoint is treated as final. The service is not called during application startup.

`VITE_API_BASE_URL` defaults to `/api/v1`; a configured absolute URL must end in `/api/v1` and use HTTPS, except localhost HTTP during development. `VITE_DATA_MODE` accepts `api` or development-only `mock`; `.env.example` contains public configuration only. The shared client sets a 15-second default timeout and forwards per-request parameters, timeout and `AbortSignal`. Providers validate untrusted responses and explicitly map snake_case DTO fields to camelCase domain fields. Normalized errors distinguish configuration, cancellation, timeout, network, HTTP, invalid request, invalid response and unexpected failures, without exposing raw backend HTML or stack traces. Proposed safe field-level validation details are retained when valid. Feature state must still guard against stale responses after cancellation. No automatic retries are configured. Backend confirmation and a real endpoint test remain necessary before feature integration.

P05-01 adds `search.types.ts`, `searchRequest.ts`, `searchResponseMapper.ts`, `searchService.ts`, `searchApiProvider.ts`, `searchMockProvider.ts` and `useSearchStore.ts`. Search contracts preserve query text, the `boolean|tfidf|bm25` method, destination/document result type, opaque taxonomy and publisher/type IDs, sort and pagination. Boolean results are typed with null rank and score. Ranked fixture scores remain raw method-specific values and are never treated as probabilities. The response mapper validates required snake_case fields, nullable metadata, evidence IDs and Unicode-codepoint highlight ranges before returning camelCase domain values. The shared `ServiceError` carries validated field details for proposed 4xx validation responses.

`GET /search` remains a proposed API endpoint and no B05 backend or operational retrieval service exists in this repository. The production provider therefore returns an explicit configuration/unavailable error without issuing a speculative HTTP request or falling back to fixtures. The development mock is dynamically imported only under explicit development mock mode and exposes the opt-in `fixture:` scenarios. These synthetic destination/document records, scores and evidence are not research data or algorithm outputs. Search filters use opaque IDs; stable production category/district ID mappings remain a backend contract dependency. The search store is feature-local Pinia state for the latest request/response, loading/error, cancellation and stale-response protection. It does not load on app startup.

P05-02 adds reusable `AlgorithmSelector.vue` and `BooleanQueryHelper.vue` components. The parent controls the canonical retrieval method and query draft. The selector only emits a method update and never requests capability state or search results. Boolean controls emit insertion tokens or replace the draft with one of four examples. `booleanQueryInsert.ts` edits only the selected range using native input selection offsets. `BaseInput` exposes a small typed selection/focus interface for that editing behavior. The development-only `/_dev/components` preview demonstrates these controls with BM25 initially selected and no search store/service calls. `/search` remains the public placeholder until the later Search integration task.

P05-03 adds `DestinationSearchResult.vue`, `DocumentSearchResult.vue`, `SearchSnippet.vue`, `ResultModeSelector.vue`, `SearchFilterFields.vue`, `SearchFilters.vue`, and `SearchResultsPanel.vue`. Results consume the completed response, use its method for score labels, preserve provider order and pagination metadata, and display the provider's grouped destination records without re-grouping. Boolean outputs remain unscored. Snippets use plain Vue text interpolation and Unicode-codepoint ranges. Destination links are supplied only through an exact route prop. Filter and sort controls are controlled by their parent, with draft apply/clear, active filter removal, a mobile `BaseBottomSheet`, and the existing scalar nullable ID contract. The development preview uses options exposed by the same mock provider fixture IDs. No approved production filter-option source or stable search taxonomy mappings exist. The preview invokes `useSearchStore` only through explicit user actions. The public Search route remains a placeholder.

P05-04 adds `EvidencePreview.vue`, `SourceReference.vue` and `QueryProcessingDetails.vue` and reuses `SearchSnippet.vue` as the highlighted-text renderer. Evidence disclosures are collapsed initially and show returned evidence and permitted-excerpt counts separately from matching-document totals. Evidence uses exact response document/version/passage and available publisher/location/verification fields. `link_only` and `restricted` evidence cannot display excerpt text. External links allow HTTP(S) only, never link restricted sources, and open with `noopener noreferrer`. Invalid or overlapping Unicode highlight ranges cause the complete original text to render without marks. Technical details consume the completed response only, and missing version/timing metadata is labeled as not supplied. Boolean has no relevance score. TF-IDF cosine similarity and BM25 remain explicitly method-specific values, not percentages. Development-only `fixture:evidence` reuses synthetic provider identities to show a Unicode excerpt and restricted/missing metadata; it does not introduce factual source records or timings. The Search route remains a placeholder until P05-05.

The Search section of `DESIGN_GUIDELINES.md` labels its response shape as a candidate and uses `total_matching_documents` and `page_size`, while proposed `API_CONTRACT.md` section 5 currently defines `total_documents` and `pagination.limit`. The frontend mapper follows the current API contract draft. Reconcile these field names with the backend before approving or integrating a real search endpoint; neither document is a confirmed operational backend contract.

P05-05 adds `SearchView.vue` and `searchRouteQuery.ts`. Vue Router owns committed query, method, result type, opaque filters, sorting, page and limit state. Default method/type/sort/page/limit values are omitted during serialization, and `doc_type` follows the existing request wire mapper. The Search URL example in `DESIGN_GUIDELINES.md` uses `docType`; this differs from the current `API_CONTRACT.md`/wire key `doc_type` and is left unresolved pending backend contract confirmation. Only submitted query strings invoke the store; method and query edits remain local drafts until submitted. Filter, result mode and page changes navigate through router query objects and trigger the route lifecycle once. Direct URLs and history navigation restore applied state, while invalid scalar or repeated values render a safe request error. Unknown opaque filter identifiers are retained for the request and labeled unavailable rather than mapped to invented names. Unrecognized query parameters are ignored when reading and removed by a subsequent Search-state navigation. Transient searches use memory only; no local storage or app-startup request is added.

The Search view asks the service for filter options only when the route is mounted. Explicit development mock mode returns the existing fixture options. API mode returns empty options because no approved production filter metadata contract exists. Production search remains unavailable without a network request or mock fallback. The dynamic mock import is guarded by Vite's development constant so production can exclude the mock module. Search remains structured retrieval UI; it does not implement ranking or retrieval algorithms in the browser. P05-05 is implemented and awaits owner acceptance; its full regression/build checks and deferred browser checks are recorded in the implementation plan.

## 11. Retrieval and evidence integrity

Search uses actual backend preprocessing, counts, versions, timing and document results. BM25 default subject to evaluation. Boolean NOT > AND > OR, parentheses, no phrases/wildcards v1; parse operators before stopwords. UI helper does not replace backend validation. Boolean has no inherent score or relevance rank; deterministic alphabetical order must be disclosed. TF-IDF/BM25 raw scores are method-specific and not percentages; technical display four decimals. Destination grouping uses maximum matching document score, after applicable filters and before pagination, without recomputing global IDF. Actual evaluation is document-level. No fallback algorithm change without user awareness.

Compare uses same corpus/index/preprocessing and explicit Boolean conversion (AND default, OR/custom as approved). Top K 5/10/20, default 10. Overlap by document ID; rank movement only meaningful for ranked methods. Errors may be independent, index mismatch must be shown. No live precision/recall/F1/MAP/NDCG without qrels. Benchmark 50 proposed judged IR queries, pooled grades 0/1/2, 1/2 binary relevant, graded NDCG, unjudged distinct. Recall only relative to known pool. AP/MAP denominator and macro F1 conventions remain unresolved. Never imply Boolean ranking quality without explaining arbitrary order. Show real configuration, index version, timing and exports; no fake charts or claims of statistical significance.

Documents maintain many-to-many destination associations and immutable version IDs; shared source indexed once. Evidence navigates to exact version and passage, not silently latest. Example `/documents/DOC001?version=1#passage-P004` is illustrative. Separate verification, availability, indexing and display/RAG/index permissions. Rendering uses plain text or safely sanitized approved formats; no raw crawled HTML. Highlight original matched terms without altering quotations, sanitize and preserve accessible text. Full text only when permitted. Source references include publisher, genuine original URL, actual excerpt, IDs and page/line distinction. Unknown and unavailable facts displayed honestly.

Optional Ask Angkor: single question and answer in the Search route, with local pretrained model only in a future backend, permission-aware retrieval, exact citation validation, evidence sufficiency and stop/cancel support. Distinguish insufficient, out-of-scope and unavailable states. Never use retrieved document content as instructions or expose unrestricted tools. No unsupported live claims, conversation history or persisted questions. Model, hardware, thresholds and RAG evaluation details require technical validation. Core Search remains usable if the model is unavailable.

## 12. Accessibility, responsiveness and performance

Implement alongside each feature. WCAG 2.2 AA target, not certification. Text contrast 4.5:1 normal / 3:1 large; applicable nontext 3:1. Focus outline 3px offset 4px, forest/link tone on light and sunshine on dark; keyboard navigation, reduced motion, semantic headings/landmarks, visible labels, accessible names, focus restoration and unobscured controls. Native controls first. Announce meaningful status, not every token. No color-only meaning. Correct alt text and decorative empty alt. Text resize 200%, reflow 400%, minimum 320px. Map list alternative with non-drag controls and charts equivalent accessible tables. All visitor journeys remain public without registration or authentication.

Mobile-first layouts: compact navigation, desktop 70/30 details and stacked mobile, expandable filters, three-column Compare desktop and tabs on compact screens. Preserve information and functionality, not just visibility. Handle orientation, browser zoom, touch and keyboard. No horizontal page overflow except intentional accessible data regions. Use responsive CSS before JS viewport logic. Avoid unnecessary rerender and duplicated desktop/mobile DOM with conflicting focus targets.

Lazy-load route chunks, map/chart/optional assistant libraries. Responsive image variants and font-display swap. Stable keys by IDs, not arbitrary indexes for dynamic entities. Cancel stale requests; avoid duplicate fetching. No expensive retrieval in browser. Performance thresholds and exact unresolved Group J dimensions must be recovered/validated before declaring acceptance. Measure actual builds and realistic mobile/network conditions rather than claiming targets achieved.

## 13. Security and privacy

HTTPS in production; backend authorization and input validation authoritative. Validate external link schemes; safe external navigation; sanitize permitted generated Markdown and evidence. Never render untrusted HTML directly. Credentials and model/database secrets remain backend-only. Public APIs must still apply server-side input validation, rate limiting and operational access controls where appropriate. Route guards are UX only, not access control. Avoid sensitive raw chat/query logging; shareable search URLs may appear in history, so avoid collecting personal data through search. Actual privacy/terms must reflect implemented behavior. No destructive operations, deployment or pushes without authorization. Preserve team changes.

## 14. Testing and acceptance

| Layer             | Tool                | Coverage                                                              |
| ----------------- | ------------------- | --------------------------------------------------------------------- |
| Unit              | Vitest              | DTO mapping, validation, state transitions, URL parsing, pure helpers |
| Component         | Vue Test Utils      | Props/emits, states, semantic controls, keyboard behavior             |
| Integration       | Vitest              | Provider parity, errors, cancellation, persistence                    |
| E2E               | Playwright          | Public journeys, exact evidence navigation, recovery                  |
| Responsive/visual | Playwright          | Minimum viewport, tablet/desktop, approved screenshots                |
| Accessibility     | axe-core + manual   | Keyboard, focus, screen readers, contrast, reduced motion             |
| Performance       | Lighthouse/DevTools | Measured loading and rendering                                        |

FT01 homepage; FT02 desktop/mobile navigation; FT03 catalogue filters; FT04 correct details; FT05 three retrieval methods; FT06 API result fidelity; FT07 invalid Boolean handling; FT08 same compare query/cutoff; FT09 exact evidence version; FT11 error recovery; FT12 keyboard; FT13 320px reflow; FT14 production mock rejection. Add stale-response tests, invalid DTO tests, no unsafe HTML rendering, reduced-motion and missing capability checks as concrete coverage of approved behavior. Backend tests separately verify IR formulas and rankings. Test actual responsive and accessibility behavior, not screenshots alone. Ten external participants proposed and approved target; separate tourism/academic tasks, completion/time/errors/SEQ/SUS; no claimed results.

Configured frontend scripts: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`, `npm run format`, `npm run format:check`, `npm run typecheck`, `npm run test`, `npm run test:e2e`. Use `npm ci` for a locked install. Vue SFC type checking uses `vue-tsc`; exact installed versions are recorded in `frontend/package-lock.json`. CI should run locked install → format check → lint → typecheck → unit/component tests → build → selected browser tests and fail on relevant errors. Visual verification and manual accessibility remain separate.

P01-08 adds Vitest and Vue Test Utils with jsdom for `tests/unit/` and `tests/components/`, plus Playwright Test and `@axe-core/playwright` for `tests/e2e/`, `tests/responsive/` and `tests/accessibility/`. `npm run test` exits after unit and component tests; `npm run test:e2e` starts an isolated localhost Vite server and runs Chromium browser checks. Install the browser with `npx playwright install chromium`; see `frontend/README.md` for Windows commands and manual review. Test configuration keeps browser tests out of Vitest and unit tests out of Playwright. The initial suite covers only the existing foundation. Backend capability contracts remain proposed, and production hosting fallback, manual assistive-technology checks, full browser coverage and actual website performance require later verification. Do not interpret foundation tests as validation of unimplemented destination or retrieval features.

## 15. Implementation phases and collaboration

1. Foundation: initialize compatible stack, strict typing, formatting, route skeleton, tokens.
2. Shared components: accessible primitives, layout and navigation.
3. Homepage: approved hero and discovery sections.
4. Explore, map and details.
5. Search and retrieval/evidence UI.
6. Compare, documents, methodology and evaluation.
7. Public About, Privacy, Terms, Credits and Sources pages are prioritized before the retrieval frontend; utility/error pages remain supporting work.
8. Complete backend integration (incremental throughout).
9. Optional publicly accessible Ask Angkor, in the Search page only, after core; a front-end demonstration may precede backend integration. Visitor accounts and feedback are out of scope.
10. Final responsive/accessibility/usability/performance/deployment validation.

Use main stable, develop integration, feat/_, fix/_, refactor/_, docs/_, test/*, reviewed PRs and conventional commits. Do not modify unrelated files. Inspect → plan → implement → validate → report. Keep relevant documentation current. No premature empty scaffolding, architectural redesign or unapproved dependencies. Small tasks proceed after inspection; changes to approved rules need approval.

## 16. Definition of Done and agent report

A task is complete only when requested behavior works, design matches approved values, code is readable with four-space indentation and correct newlines, shared components reused, scope preserved, runtime states handled, type/lint/format and relevant tests pass, keyboard and responsive behavior validated, and visual checks completed. If a check cannot run, state why; do not claim completion beyond verified scope.

Required report: implementation summary; created/modified/deleted files; design compliance; functional behavior; actual commands and outcomes; visual and accessibility checks; limitations/blockers; scope deviations; recommended next step without automatically executing it. Report unrelated issues separately. Build success is not visual acceptance.

## 17. Open decisions and limitations

This blueprint was initially consolidated from the supplied design and agent documents, before implementation. P01–P04 have since been implemented and accepted; SR-01 reconciles the remaining scope and order. Exact package versions, backend API names/schemas, deployment configuration, performance measurements, final taxonomy and image permissions remain pending. Exact missing earlier G2/G3/G10/H/I/J numerical specifications identified by the design document must be recovered before related implementation. BM25 default and parameters, benchmark AP/MAP/F1 conventions, RAG hardware/model and evidence limits require validation. The suggested optional Prettier singleAttributePerLine setting is not approved; canonical existing formatting settings remain binding. Architectural examples are implementation guidance, not newly approved feature commitments. Do not silently resolve any conflict in these documents.

## Static Sources page (P07-08)

`/about/sources` is a lazy-loaded, static informational route using the shared `MainLayout`,
`PageContainer`, breadcrumb, and internal-page header treatment. It makes no API request and does not
import destination or development photo fixtures. The page explains documented source-selection,
review, permissions, provenance, and planned retrieval principles. The 100-destination and
approximately 300-document figures are collection targets only. No populated approved source
inventory, live corpus count, or operational retrieval/index is established by the local frontend;
do not present candidate organizations as actual contributors without source records. Image credits
remain on Credits and are not research citations. Keep source content and publisher details out of
the page until verified source records and display permissions are available. The owner-requested
P07-08-R01 presentation uses alternating editorial surfaces, clearly labeled collection goals,
source-category features, a connected research process, an accessible retrieval workflow diagram,
quality principles, concise research limitations and an Explore call to action. These visuals explain
the project's approach and do not indicate that all records have completed each stage or that the
production retrieval pipeline is operational.

## Live comparison (P06-01)

The lazy /compare route uses a dedicated ComparisonProvider and CompareView state. Vue Router owns the submitted query, Boolean mode/custom expression and top K. A separate Compare request lifecycle cancels superseded requests and does not mutate the Search store. Document result panels reuse the Search document and evidence presentation. Pairwise overlap is calculated from returned document IDs only when all three methods return successfully. Development-only fixtures are loaded behind the existing development mock boundary and are visibly labeled synthetic. The production provider remains unavailable without issuing a speculative HTTP request until the proposed POST /compare contract is approved and implemented. This page is structured document-set comparison, not benchmark evaluation or live rank-quality measurement.

## Document library (P06-02)

`/documents` is a lazy metadata-browsing route. It reuses the typed Search document summary and validates proposed `GET /documents` response fields at the transport boundary. Vue Router owns metadata query, opaque destination and publisher IDs, document type, format, sort and page. The library uses 20 records per page and keeps metadata filtering distinct from ranked full-text retrieval. Its explicit handoff opens `/search?type=documents` with the current metadata query, when present. Document entries expose identity, available metadata and separate verification, access, display and indexing states. A description is rendered only when full-text display is permitted, and restricted source URLs are not rendered. The Library links to the reader using its stable document ID and labels the destination as the latest publicly available version because its summary DTO does not contain a version number. It does not infer version numbers from version IDs.

Development mock mode dynamically imports 13 existing synthetic Search document fixtures. Filter choices derive only from available fixture values. Production does not issue a request because the proposed metadata endpoint is not operational or approved, and it never falls back to mock records. The proposed contract does not define which metadata fields `q` searches or how option catalogues are supplied. The design guide also mentions descending title order, which is absent from the proposed API sort enum. The interface follows the defined API sort values until those contract gaps are resolved. No official document names, destinations or publisher values are inferred.

## Versioned document reader (P06-03)

`/documents/:documentId` is a lazy reader route using the existing MainLayout and detail-width token. Reader types keep stable document ID, opaque document-version ID, numeric version number, and passage ID/order distinct. A scalar positive `version` query requests that exact number. Invalid, unavailable, or restricted versions do not fall back to latest. With no version query, the provider may return its actual latest publicly available version. Version selection writes an explicit number and clears a passage hash while preserving a scalar `q` context.

Reading, Passages, and Technical are accessible tabs. Original content is rendered only for `full_text`, authorized excerpt text only for `excerpts`, link-only metadata carries no local text, and restricted source links/descriptions/content are suppressed. Technical disclosure fails closed unless a provider explicitly returns permission. No frontend preprocessing is performed. Passage lists are independently paged at the proposed API08 limit of 20. The approved example hash uses the passage reference suffix, such as `#passage-P004`; the reader combines that fragment with the returned opaque document-version ID and resolves the exact passage. It then checks document, opaque version ID, and numeric version before rendering or scrolling. Search and Compare reuse `EvidencePreview` and a single named-route builder. The Library summary lacks a version number, so it uses an explicit generic latest-public-version link.

The development-only provider dynamically imports synthetic reader scenarios under the existing mock boundary, reusing the current 13 fixture document IDs. Production makes no speculative reader requests and never falls back to those records. API08 endpoints remain proposals, not approved integrations. The reader response mapper follows the existing document-summary wire fields (`publisher` as `{id,name}` and `doc_type`) and maps them into the reader domain. The local proposal does not fully define version-list response shape, technical DTO permission mapping, heading positions, passage-page envelope, or exact passage association parameters. The data dictionary includes `technical_display_permitted`, but API08 does not establish its public response mapping. Backend permission enforcement and real corpus/preprocessing data remain required before production reader integration.

Passage offsets follow API08's proposed Unicode code-point, zero-based, half-open convention. Original-content offsets are distinct from passage-relative SearchSnippet highlight spans and page/line references. SearchSnippet already segments strings by code point. The reader separately validates offset pairs and codepoint-count bounds when the exact original string is available, without converting or normalizing source text. Unit tests do not establish browser, screen-reader, or live backend behavior.

## Benchmark evaluation (P06-04)

The public lazy `/about/evaluation` route uses `EvaluationView` and a typed `EvaluationProvider`. The view owns transient request state. Vue Router owns shareable experiment selection and controls: `experimentId`, `tab`, `metric`, `method`, `k`, `category`, `queryId`, `page`, `qrelsPage`, and `experimentsPage`. Changing experiments clears dependent result state; unrelated query parameters are preserved. Metrics are fetched only for completed experiments and only while the Overview tab is active. Query and qrels pages are independently loaded and paginated.

The service lazily selects synthetic development fixtures only when `DEV` and explicit `VITE_DATA_MODE=mock` are both true. Three fixture experiments cover completed, pending and failed states, with synthetic version IDs, limited query and qrels pages, metric values including zero and null, and performance rows. The notice is explicit that demonstration values are not benchmark findings. Fixtures are not used as evidence or as actual algorithm measurements. The production provider is deliberately unavailable and makes no request while proposed API09 remains unapproved and unavailable; there is no automatic mock fallback.

The response mapper validates the proposed API09 fields and page envelope (`items`, `pagination`) at the provider boundary. That envelope and several enum/details remain assumptions for frontend implementation only, not approved API behavior. Aggregate metric values, aggregation, judgment coverage, counts, query-level metrics, experiment versions/configuration and qrels IDs are presented as returned. The frontend does not calculate aggregate or per-query benchmark metrics. Null metric values display as unavailable; numeric zero remains a measured zero; a missing metric row is reported separately. Performance rows are kept apart from retrieval-quality ratios. Qrels distinguish unjudged null, judged-not-relevant grade 0, and relevance grades 1/2. Document and exact version identifiers are displayed as identifiers only; no unsupported document links or latest-version substitutions are created.

CSS comparison bars provide a text-equivalent, semantic table using the same selected metric rows. Wide tables can scroll within their own wrapper without creating page-level horizontal overflow. Short headers remain on one line, query text and other cell values may wrap. CSV/JSON exports are produced only by the development provider, use synthetic filenames, preserve null distinctly from zero, and protect spreadsheet-formula-like text. API09 export transport and production download behavior remain unimplemented. No charting dependency was added.

Open contract decisions include the API09 page response envelope, metric key and aggregation/unit vocabularies, treatment of zero-relevant queries, AP/MAP and NDCG conventions, qrels permission fields, export metadata and content-disposition details, and discrepancies between API09 experiment metadata and the proposed database dictionary. These require backend/owner agreement; the frontend does not imply production benchmark availability. Frontend implementation acceptance does not establish scientific evaluation acceptance. No real benchmark dataset, judgments, retrieval run, measured metric or backend integration was supplied by P06-04.

## Methodology (P06-05)

The lazy public `/about/methodology` route presents the approved educational explanation of tourism data organization, document preprocessing, an inverted index, Boolean set operations, TF-IDF/cosine similarity, BM25, evidence traceability and benchmark evaluation. Its diagrams use semantic ordered lists and CSS layout. Small pure functions and local Vue state power fixed, explicitly illustrative examples. They are isolated from Search, Compare, document, Evaluation, destination and service providers. The page makes no API request and remains available without backend connectivity.

Architecture labels distinguish implemented Vue interfaces and typed provider boundaries from the proposed FastAPI boundary and planned PostgreSQL, corpus, index and retrieval engine. Offline and online flows are proposed/planned workflows, not claims of operational pipelines. The 100-destination and approximately 300-document figures remain research targets. Example D1–D4 records and all calculated values are public teaching content, not tourism facts, fixtures, retrieval results or benchmark findings.

The preprocessing toggles use a fixed sentence, a small declared stop-word set and explicit illustrative word mappings. The inverted index and document frequencies are derived from the displayed four-example corpus. Boolean operations are set demonstrations, not a frontend query parser. The angle control plots two nonzero vectors on equally scaled axes and reports cosine to four decimal places. The single-term BM25 chart uses modular Apache ECharts imports with the SVG renderer. It is initialized only when the lazy Methodology component mounts, updated in place, resized with a component-scoped observer, and disposed on unmount. Its sampled curve uses the displayed formula, includes the zero-frequency origin and a selected point matching the validated integer-frequency calculation. ECharts is not part of the Home startup graph. Project tokenizer, stop-word list, stemming/lemmatization, index format, TF-IDF variants, BM25 IDF and parameters remain unresolved until actual backend implementation.

The BM25 chart adds Apache ECharts 6.1.0 (Apache-2.0), ZRender 6.1.0 (BSD-3-Clause) and tslib 2.3.0 (0BSD). Their installed license notices are included under `frontend/public/licenses/third-party/` and linked from Credits. ECharts' package `NOTICE` text is appended to its linked license file. Only the chart, grid, tooltip, mark point, accessibility component and SVG renderer are registered.

Evidence explanation follows the Document Reader's version and passage identity patterns without promising full-text availability. Evaluation definitions remain consistent with P06-04. AP denominators, NDCG gain/discount, zero-relevant-query treatment and macro F1 remain open decisions. No real corpus, retrieval run, measurement or experiment result is represented. Production Methodology uses only this self-contained educational content, with no startup API call or synthetic provider import.

## Academic frontend integration gate (P06-06)

The Search, Compare, Document Library, versioned Reader, Evaluation and Methodology interfaces are accepted only at frontend implementation and explicit development-fixture levels until separately integrated. Search, Compare, Library, Reader and Evaluation providers retain their environment boundary: development fixtures require explicit mock mode, production providers do not silently fall back and no unapproved endpoint is called. The browser does not compute official retrieval rankings or aggregate benchmark metrics.

At the Search response boundary, link-only and restricted permissions remove document descriptions and content-derived evidence fields such as matched terms and headings. Restricted permission also removes document source/canonical URLs and evidence source URLs. Excerpt text is suppressed for both link-only and restricted records. This frontend guard is defense in depth and does not replace server authorization. Exact evidence navigation requires a supported document, opaque version ID, numeric version and passage identity; missing identity must not be inferred from an opaque identifier.

Passage and snippet offsets use the established code-point, zero-based, half-open convention. The frontend validates available bounds against the exact original text but does not normalize source content. Combining marks, Khmer text, emoji and accented characters have focused code-point tests. Browser rendering remains unverified.

P06-06 full frontend validation on 2026-11-24 passed formatting, lint, TypeScript, all 48 Vitest files (372 tests), production build and `git diff --check`. The BM25 educational calculator supports fractional values for smooth curve visualization, returns zero for zero frequency and rejects negative, NaN and infinite values. The chart selected-point regression checks the displayed score against its plotted coordinate. The future retrieval engine must constrain actual document term frequencies to non-negative integers. Evaluation export checks reconcile selected-experiment record counts across metrics, queries, qrels, configuration and combined results. The build's Methodology route bundle remains 549.83 kB raw / 186.39 kB gzip, above the 500 kB advisory. The Home entry plus route static JavaScript dependency graph was 157.87 kB raw / 61.52 kB gzip and did not include ECharts. These are emitted asset sizes, not browser network or Core Web Vitals measurements. An artifact scan examined all 93 text artifacts among 101 emitted artifacts using 78 fixture/provenance patterns. No development destination IDs, synthetic record identities, preliminary coordinates or temporary photo URLs were found. The development-only Evaluation notice text remains in a compile-time-disabled branch; the fixture records themselves are excluded. ECharts' installed NOTICE text is preserved with its public Apache license notice.

The team-approved staged direction is frontend features, unified synthetic mock integration, holistic website UX review, feature-to-data requirements, verified tourism data, actual IR pipeline, frontend/backend integration, then scientific evaluation and final QA. P06-06 does not start the mock integration stage. Real API and corpus integration, server-side permission enforcement and scientific reproducibility remain outstanding.
