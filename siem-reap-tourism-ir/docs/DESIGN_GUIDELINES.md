# Beyond Angkor — Design Guidelines

**Version 1.0 | 18 November 2026 | Design decisions approved, implementation pending**

Every Place Has a Story

Project: Siem Reap Tourism Information Retrieval and Question Answering System. CADT, Information Web Retrieval Analytics, Group 03. Lecturer: Mr Korat Natt. Team: Khy Pichsereyvathanak, Tang Techleng, Chum Phalla, Soeun Sokchetra. Individual responsibilities and publication consent remain to be confirmed.

## Document authority and scope

Groups A–L are approved. This consolidated implementation reference preserves the available approved specifications. It is not a verbatim transcript. Page-specific rules override general rules; accessibility and factual accuracy override decoration. Where exact earlier values could not be recovered, do not invent them: consult the original approved discussion before implementing that detail. Proposed technical parameters remain subject to validation. Changes require explicit approval. No implementation, accessibility audit, corpus verification or benchmark results are certified by this document.

Scope: English-first public tourism website for Siem Reap province, Cambodia, excluding hotels and restaurants. The site is accessible without visitor registration or authentication. Visitor accounts, profiles, favorites, saved searches, personal collections and account-based personalization are out of scope. Target 100 verified destinations and approximately 300 distinct supporting documents (three per destination where available), not achieved counts. No Wikipedia in retrieval corpus. Wikimedia Commons photographs may be used only with verified individual licensing. Custom Boolean, TF-IDF/cosine and BM25 retrieval; optional publicly accessible locally hosted pretrained RAG. No external AI API or training from scratch. Tourism discovery and academic transparency remain priorities. Never invent facts, citations, scores or performance.

## A — Branding and visual identity

Beyond Angkor; tagline “Every Place Has a Story”. Joyful, adventurous, cultural and trustworthy. The project owner now selects the local `logo-primary.png` character-and-BA mark as the logo, superseding the earlier Concept 3 selection. It is raster artwork, not a production-ready vector; its background, legibility and delivery variants require review during asset intake. The broader Cambodian Watercolor Storybook direction remains for decorative illustrations, while real photographs serve destination facts. Expressive homepage, clean editorial inner pages. White space, square image edges, restrained decoration. No generic dashboard look. The approved desktop hero is the single text-safe composition for all viewports, cropped without distortion. Avoid heavy glass, excessive handwriting, enclosing card borders or shadows.

## B — Color system

| Token role                    | Value                       |
| ----------------------------- | --------------------------- |
| Forest / primary              | #234B35                     |
| Leaf                          | #568649                     |
| Sage / selected surface       | #DCE8D3                     |
| Ivory                         | #F6F5EE                     |
| Sunshine                      | #F5CC42                     |
| White                         | #FFFFFF                     |
| Pale sage                     | #F0F5ED                     |
| Sky                           | #C5E3F3                     |
| Lotus                         | #E7B2B9                     |
| Sandstone                     | #D8BC96                     |
| Heading                       | #234B35                     |
| Body                          | #29332D                     |
| Secondary text                | #5C6B60                     |
| Muted text                    | #68756C                     |
| Link / light focus            | #326B43                     |
| Disabled text                 | #A0ABA3                     |
| Primary hover                 | #326344                     |
| Primary pressed               | #193C2D                     |
| Secondary hover               | #C9DBBF                     |
| Disabled surface              | #E5E9E3                     |
| Decorative border             | #D3DDD0                     |
| Functional border candidate   | #87968A                     |
| Outline hover                 | #E8EFE4                     |
| Success foreground/background | #267346 / #EDF6EE           |
| Info foreground/background    | #285E8A / #EDF5FC           |
| Warning foreground/background | #92620C / #FFF7E3           |
| Error foreground/background   | #AD3838 / #FCEFEF           |
| Boolean / TF-IDF / BM25       | #64748B / #4279A8 / #568649 |
| Evidence highlight            | #F5E4A2                     |

White for functional pages and navigation, ivory for storytelling, pale sage for secondary sections, forest for footer and selected promotions. Approximate 75% neutral, 20% green, 5% accents, not a rigid ratio. Algorithm colors identify methods, not performance; use written labels and accessible text colors. White text on forest primary buttons. Form controls use secondary gray #5C6B60 at rest and forest #234B35 on hover and focus, maintaining the approved 1px border width; the resting gray provides at least 3:1 contrast on approved control surfaces. The earlier #87968A candidate remains unused because it fails 3:1 on ivory, pale sage and sage. Muted #68756C text is for white or separately contrast-validated backgrounds; subtle text on tinted surfaces uses secondary #5C6B60. Glass limited to selected hero search, image overlay and floating map controls: white at .75 opacity, blur 12–16px, white border at .5 opacity, shadow 0 4px 16px rgba(35,75,53,.06). No glow or glass cards.

## C — Typography

Self-host licensed WOFF2, font-display swap. Plus Jakarta Sans primary, Caveat selectively decorative, JetBrains Mono technical, Noto Sans Khmer language-specific fallback. No additional general fonts without approval.

| Role                | Desktop/tablet/mobile px | Weight | Line height | Tracking |
| ------------------- | ------------------------ | ------ | ----------- | -------- |
| Hero                | 72/56/40                 | 800    | 1.10        | -.035em  |
| H1                  | 48/40/32                 | 700    | 1.20        | -.025em  |
| H2                  | 36/32/28                 | 700    | 1.25        | -.020em  |
| H3                  | 28/24/22                 | 600    | 1.25        | -.020em  |
| H4                  | 20/20/18                 | 600    | 1.25        | -.020em  |
| Card title          | 22/20/18                 | 700    | 1.35        | -.010em  |
| Large description   | 18/17/16                 | 400    | 1.70        | normal   |
| Body                | 16/16/16                 | 400    | 1.70        | normal   |
| Navigation          | 14/14/14                 | 500    | 1.50        | normal   |
| Button              | 14/14/14                 | 600    | 1.40        | normal   |
| Search input        | 16/16/16                 | 400    | normal      | normal   |
| Card description    | 14/14/14                 | 400    | 1.60        | normal   |
| Metadata            | 12/12/12                 | 500    | normal      | normal   |
| Handwritten caption | 28/24/22                 | 600    | 1.25        | normal   |
| Technical values    | 14/14/12                 | 500    | normal      | normal   |

Uppercase captions: line height 1.50, tracking .08em. Use rem and responsive tokens. Reading measure 65–75 characters. Hero mixed heading: sans “Discover the wonders”, Caveat “of Siem Reap.” with sunshine underline. Never use handwriting for instructions, fees, evidence, legal or technical text. Semantic heading order independent of visual size. Support zoom and user spacing.

## D — Layout, spacing and dimensions

| Property                  | Desktop/tablet/mobile                                   |
| ------------------------- | ------------------------------------------------------- |
| Grid columns              | 12/8/4                                                  |
| Horizontal padding        | 64/32/20px                                              |
| Grid gap                  | 32/24/16px                                              |
| Section spacing           | 96/72/48px                                              |
| Header                    | 64/60/56px desktop/tablet/mobile                        |
| Header logo               | 56/48/40px desktop/tablet/mobile                        |
| Footer section padding    | 32/24/20px desktop/tablet/mobile; content-driven height |
| Footer bottom bar padding | 12px vertical                                           |
| Hero minimum height       | 720px desktop, 560px mobile                             |
| Hero top padding          | 80px desktop, 48px mobile                               |
| Hero search height        | 60px desktop, 52px mobile                               |

Content max 1440px, detail and academic max 1200px, reading max 760px, dialogs 560px. Hero heading max 900px, description 640px, search 680px. Full-width illustrations. Spacing scale 4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 128px. Form gap 20px, card image-to-text 16px, major homepage sections 96–128px. Cards 4:3 cover, square edges, no enclosing border/shadow, no horizontal card padding, two-line description. Home grid 3/2/1; Explore 4/2/1. Buttons radius 4px, inputs/dropdowns 6px, dialogs 8px, categories 4px, round icon buttons. Standard button 44px; large CTA 52px desktop/48px mobile; small 36px with accessible targets; input 48px; icon button 44×44, icon 20px, inline 16px. Details 70/30 editorial layout with mobile stacking. Center hero and empty states, left-align other prose, right-align numeric tables.

## E — Components and states

Buttons: primary, secondary, outline, ghost, text. Horizontal padding 20px, gap 8px, 14px/600, 180ms transition; focus 3px outline offset 4px; pressed scale .98. Destination cards: featured, explore, horizontal search; title/category/description/location, rank and evidence only where meaningful. Hover image scale 1.03, title underline and arrow movement 3px diagonal; reduced-motion alternative. Filters: flat icon+label, pale sage unselected, forest selected, 4px radius; only actual dataset fields. Underline section tabs, segmented algorithm controls. Inputs white, 48px, label 14/500, input 16/400, helper 12px, accessible functional border and focus. Main search for tourists, advanced algorithm controls on search page; BM25 default subject to evaluation.

Use actual loading skeletons, not simulated progress. Distinguish empty, validation, unavailable data and network failure. Copy: “No destinations found.”; “Your next adventure starts here.”; “No supporting documents match this query.”; “This information has not been verified yet.”; “We couldn't load this information. Please try again.”; “Looks like you've taken a little detour.”; “We couldn't find enough reliable information to answer this question.” Toast bottom-right desktop/bottom mobile, success 4 seconds, critical errors persistent. Evidence includes title, publisher, source URL, verification date, actual passage and version IDs, page/line where available; expandable technical scores. No fictional evidence. Explore 12 initial/load more, homepage 6, search 10/page, comparison K 5/10/20, related 3.

Shared components: BaseButton, BaseIconButton, BaseInput, BaseSelect, BaseCheckbox, BaseRadio, FormField, BaseTabs, BaseBreadcrumb, BasePagination, BaseDialog, BaseBottomSheet, BasePopover, BaseTooltip, BaseToast, BaseSkeleton, EmptyState, ErrorState, BaseImage, ImageGallery, PageContainer, SectionContainer, ResponsiveGrid, ResponsiveTable, AccessibleChart, SkipLink, LiveAnnouncer, ScreenReaderText. Domain components: DestinationCard/Grid/Gallery/Map, CategoryFilter, VisitorInformation, SearchBar/Filters/Result, AlgorithmSelector, DocumentCard, EvidencePassage, SourceReference, AlgorithmResult, RankingTable, MetricComparison. Reuse typed props/events; separate presentation and fetching.

## F — Navigation and website structure

The header is full viewport width with a fluid inner row and responsive side padding, without a max-width cap. The home header is transparent over the photographic hero at the top, then uses the approved translucent glass surface after 32px of scroll. At the Home top only, navigation uses warm ivory text and a sunshine active/hover accent to remain legible over the photograph. Scrolled Home restores forest navigation colors. The open mobile menu remains opaque white with its normal dark navigation. Explore matches its warm-ivory introduction at the top; About, Privacy, Terms, Credits and Sources match their ivory introductions at the top. These routes return to the glass surface after scrolling. Other internal routes use glass immediately. No divider or shadow. Logo left, Home, Explore, Search, Compare, Ask AI (only operational), About centered. Header heights 64/60/56px and logo heights 56/48/40px desktop/tablet/mobile; nav 14/500, 28px gap, active underline 2px. Compact full-width dropdown tablet/mobile; keep it opaque white while open. Footer forest, light text, four columns for brand/discovery/project/resources, with full-width fluid content rows and responsive side padding; stacked navigation groups on narrow screens; logo link, tagline, concise tourism description and current-year project-materials copyright notice. Preserve actual third-party attribution separately. Breadcrumbs nested pages, not home. All visitor-facing routes are public and require no registration or authentication. Stable slugs and internal IDs.

| Route                      | Purpose                                            |
| -------------------------- | -------------------------------------------------- |
| /                          | Home                                               |
| /explore                   | Catalogue                                          |
| /explore?view=map          | Map                                                |
| /destinations/:slug        | Details                                            |
| /search                    | IR results                                         |
| /compare                   | Comparison                                         |
| /documents                 | Supporting document library (secondary navigation) |
| /documents/:documentId     | Versioned reader                                   |
| /about                     | Project                                            |
| /about/methodology         | Methodology                                        |
| /about/evaluation          | Benchmark                                          |
| /about/sources             | Sources                                            |
| /privacy, /terms, /credits | Utility                                            |
| Catchall                   | 404                                                |

Privacy Policy and Terms of Use share a static, typed document-reading layout with an anchor table of contents, sticky desktop navigation and native mobile disclosure. Content is informational and provisional where deployment behavior is unconfirmed; do not invent legal approval, retention periods, contact details or security guarantees.

Preserve query, method, filters, page, cutoff and view in shareable URLs. Search owns the optional Ask Angkor mode at `/search?mode=ask`; Search remains the default and Ask questions/answers stay in current-page memory only. Preserve approved routes only; `/favorites` and `/ask` are not registered. Priorities are destination discovery, IR, comparison, documents/evidence and evaluation. Optional local RAG remains public and later than core IR. Academic benchmark is required for the final project, not optional.

## G — Page-specific requirements

### G1 Homepage

The current owner-selected photographic hero uses the local `hero-siem-reap-desktop.jpg` at every viewport with cover sizing and centered positioning. It supersedes the former watercolor hero implementation. Use the separate deep-forest gradient overlay to support light foreground text while retaining the golden light, temple silhouettes and landscape. The photo's provenance and publication rights remain unresolved, and foreground contrast is not browser-verified. Fill at least the current viewport height and never fall below 720px desktop, 640px tablet, or 560px mobile. Use the single approved composition with cover sizing and centered positioning. A restrained 2px backdrop blur spans the photo, with the existing stronger top blur fading down the hero; text and controls remain sharp. Keep the forest overlay separate from hero content and do not use parallax. Group the editorial eyebrow, mixed headline, supporting copy and discovery controls with compact relationships. Eyebrow: “Every Place Has a Story.” in uppercase 12px desktop/tablet and 11px mobile, 500 weight, .12em tracking. Main heading “Discover the wonders” uses Plus Jakarta Sans at 64/52/36px desktop/tablet/mobile, 700 weight, 1.10 line height and -.035em tracking. “of Siem Reap.” uses Caveat at 80/64/48px, 600 weight, 1.05–1.10 line height and sunshine underline; both lines form one H1. Description remains “From ancient temples to peaceful landscapes, discover the places, people, and stories that make Siem Reap extraordinary.” at 17/16/15px. Search placeholder “What do you want to discover?” types in once on page entry; it is shown fully when reduced motion is preferred or when the visitor starts typing. The placeholder appears in one unified 680px-wide native search form with an inset primary button; retain the existing query and BM25 navigation contract. Search dominates. “Try searching:” and the five approved queries are understated underlined text links, not filled buttons. “Start exploring” is a secondary text link with a right arrow. Target group spacing: 12px eyebrow/headline, 0–4px title lines, 20–24px title/description, 24–28px description/search, 12–16px search/suggestions, 16–20px suggestions/explore. Center content is shifted up through asymmetric section padding rather than offsets. Six curated verified destinations, 3×2 desktop/2×3 tablet/1 mobile. “Places worth discovering.” Category discovery “Discover your kind of adventure.” Category discovery follows the owner-confirmed P03-03 taxonomy and illustrated bento override below; additional custom category illustrations remain deferred. Link /explore?category=… . Story “There's more beyond Angkor.” editorial photo/text and non-temple discovery intent; current development photo is temporary and mock-only. Its Commons attribution and license metadata are recorded in the development fixture; it is not production artwork. The story action uses the normal Explore route because a non-temple filter is not supported. The map preview uses an icon and explanatory text, not geographic artwork; map navigation remains unavailable while Explore is a placeholder and map capability is disabled. Trust items describe project purpose, not verified or operational capabilities. Ask Beyond Angkor promotion is omitted while capability is disabled and no operational route exists. All three new sections use the established responsive section spacing. No target or capability is claimed as achieved.

#### P03-03 category discovery override

The owner-confirmed canonical taxonomy is `Temple and Archaeological Site`, `Natural Attraction`, `Historical Landmark`, `Museum and Cultural Heritage`, `Village and Community Tourism`, `Market and Shopping`, `Religious Site`, `Arts and Cultural Experience`, and `Other`. Homepage labels are presentation-only mappings: Temples & Archaeology, Nature, Historical Landmarks, Museums & Heritage, Villages & Communities, Markets & Shopping, Religious Sites, Arts & Culture, and Other Attractions. Do not display candidate record counts. The first eight categories use an asymmetrical CSS bento grid, not conventional equal cards or an icon grid; Other remains a separate Explore link. Category routes pass the canonical string in `/explore?category=...`; the Explore catalogue filter and stable backend category IDs remain unimplemented and require API contract reconciliation. Temporary Commons art is development/mock-only, with attribution and license metadata; it is not production-cleared artwork. The default composition uses the image as the tile, title and directional arrow; hover/focus reveals the description, while touch and no-art fallback keep it visible. No tile border, radius, shadow or arrow background.

HomeView composes HeroSection with the owner-selected photographic background, SearchBar and SuggestedSearches, followed by FeaturedDestinations, CategoryDiscovery/CategoryTile, CulturalStorySection, MapDiscoverySection and TrustSection. Ask Beyond Angkor promotion remains omitted until a supported operational route and capability exist. Prioritize the hero; lazy load below fold; hero target 500KB, thumbnails 150KB, reserve dimensions.

### G2 Explore and map

Compact introduction with small watercolor illustration. Grid default; split-screen desktop map, mobile full-width map/bottom preview. Catalogue name/category browsing separate from ranked IR. Structured filters from actual dataset; expandable advanced filters, curated sorting default. Grid 4/2/1; 12 initial. Leaflet compatible tiles, provider attribution; markers category-specific icon and color; verified coordinates only in production. Synchronize list/map selection, accessible list alternative, popup and directions, preserve URL filters/view. Missing coordinates must not become fabricated locations. Detailed popup dimensions not recovered; consult original G2 before implementing exact geometry. The current P04-02 Explore interface uses full-width content with responsive side gutters, an intro banner, horizontal category selector, destination-name search, sort control and district-only advanced filters. P04-03 provides a lazy development map using preliminary owner-supplied coordinates; production remains unavailable until the catalogue API provides verified coordinates and tile-provider use is approved.

### G3 Destination details

70/30 editorial max 1200px, English title and optional Khmer name. Mosaic gallery with mobile carousel, sticky anchor section navigation, overview/highlights, category-specific history/culture and optional historical timeline. Sticky ivory visitor information sidebar; mobile stacked accessible equivalent. Missing or unverified fees/hours/access explicitly labeled, never assume free. Real location/directions from verified data. Hybrid inline citations and section references; expandable supporting documents with exact versioned passages. three related destinations (category/proximity first, later similarity). Handle missing record/gallery/coordinates/evidence independently. Exact gallery mosaic dimensions and section spacing not recovered beyond D/H; consult original G3.

### G4 Search results

/search compact ivory header min 220px, H1 48/32px, max 1440px, desktop filters 260px with gap 32px; search input/button 56px; result gap 24px, subtle separator, 10/page. BM25/TF-IDF/Boolean selector reruns query preserving filters. Destination default and Documents tab. Document retrieval first, filter then group by destination using maximum matching document score before pagination, no duplicate destinations across pages. Boolean alphabetical deterministic order, no inherent rank/score; TF-IDF descending cosine, BM25 descending raw score. Boolean AND/OR/NOT parentheses, precedence NOT > AND > OR; parse operators before stopword removal, syntax assistance and examples; no phrase/wildcard v1. No automatic search on typing.

Horizontal card image 224×168, title 22/700, desc 14, metadata 12–14, initial evidence 3 lines; mobile stacked. Case-insensitive token-boundary highlighting using actual normalized-to-original mapping, soft yellow and matched terms text; no operators, sanitize, preserve exact evidence. Expand matching docs, IDs/source/page or line. Technical toggle rank/score 4 decimals where applicable, Boolean null; never interpret BM25 as percent. Show actual backend preprocessing. Filter category/district/publisher/document type before grouping, global IDF unchanged. Sort relevance, A–Z/Z–A, most matching docs (destinations only). Counts both docs/destinations; optional actual retrieval time/index version; distinguish API latency. Document page size optional 20/50. Reset page on query/method/filter/type change. Preserve input on errors. URL q,method,type,category,district,publisher,docType,sort,page,limit; Compare link /compare?q=… . Execute selected method only. Cancel stale requests, target retrieval under 500ms subject measurement.

API contract candidate: query, method, result_type, processed_terms, total_matching_documents, total_matching_destinations, retrieval_time_ms, page, page_size, results; IDs, slug/name, rank/score, matching_document_count, evidence document/passage IDs, doc score, snippet, matched_terms, source_url. SearchView, SearchIntro, SearchBar, AlgorithmSelector/BooleanQueryHelper, SearchResultSummary, SearchFilters, ResultTypeSwitcher, SearchSortSelector, DestinationSearchResults/Card, DocumentSearchResults/Card, EvidencePreview/HighlightedText/MatchingDocuments, SearchTechnicalDetails/QueryPreprocessing/RelevanceScore, SearchPagination, ComparePrompt, SearchSkeleton/EmptyState/ErrorState; useSearchStore/searchService.

### G5 Algorithm comparison

/compare ivory intro min 240px, “Explore how search works.” / “One query, different perspectives.” max 1440px, three equal columns gap 24px, section gap 48px, panel padding 24px/radius 4px, charts 280–320px. Mobile/tablet tabs. Live comparison and benchmark separate. Automatic Boolean AND default or OR from compatible terms; custom expression option; ranked methods natural query; show actual transformations. Top K default 10, 5/10/20; optional live 50. Same corpus/index and compatible preprocessing, independent original document outputs and timings. Boolean deterministic alphabetical items not ranked scores. Document cards title/ID/destination/publisher/passage/score; distinguish total matched vs displayed. Cross-method highlight by ID; absence in displayed K not proof of no match. Overlap schematic and Jaccard (intersection/union). Rank movement only ranked methods, optional. Actual explanation of Boolean conditions, TF-IDF weights/norm/dot product, BM25 IDF/frequency/length/avgdl/k1/b; read-only configuration initially; candidate k1=1.5,b=.75. No invented explanations.

Benchmark judged queries only. P@K denominator K, R@K known relevant pool, F1 harmonic, AP/MAP@K, NDCG@K. G8 supersedes 30-query proposal with 50. Binary grade 1/2 relevant, graded NDCG. Boolean full-set P/R/F1; ranked metrics primarily ranked methods; disclose deterministic arbitrary ordering if used for Boolean. Unjudged distinct. Final AP denominator and macro F1 convention must be documented before running experiments. Same hardware/index/cache and repeat timings; average/median, preprocessing boundary. Config corpus/vocab/build/version/tokenizer/stopwords/stem or lemma/formulas/params/benchmark/cutoff. CSV results, evaluation per query and aggregate, judgments; JSON config. URL q,operator,booleanQuery,k,view,metric,queryId,experimentId. Live URL not reproducible after corpus changes unless version pinned. Partial failure preserve others, index mismatch warn. Mobile accessible table. Stage 1 query/Boolean/columns/scores/time/overlap; stage 2 benchmark charts/table/judgments/export required; stage 3 rank movement/explanations/tuning optional. CompareView, ComparisonQueryForm, BooleanQueryConfig, ResultCutoffSelector, ComparisonSummary, AlgorithmSummaryCard, SideBySideResults, AlgorithmResultColumn, DocumentOverlap, OverlapDiagram, JaccardSimilarityTable, RankComparison, RetrievalExplanation, BenchmarkEvaluation, EvaluationMetricSelector, EvaluationChart/Table, PerQueryEvaluation, RelevanceJudgmentTable, RetrievalPerformance, ExperimentConfiguration, ComparisonExport/ErrorState; useCompareStore/useEvaluationStore, compareService/evaluationService, retrieval/evaluation types.

### G6 Supporting documents

/documents metadata browse, /documents/:documentId reader. Search full text via /search?q=…&type=documents&method=bm25. Max 1200px, reading 760px, intro min 200px, H1 48/32, gap 24px, sidebar ~300px, icon 24 in 48px container, title 20/600, body 16/1.7. Library 20/page, white borderless list, licensed covers only. Filters publisher/destination/content type/format, sorting recently added default/A–Z/Z–A/recent verified. Reader 70/30 sticky metadata, mobile collapsible. Reading default permitted original content, Passages, Technical (actual preprocessing/counts/index/version). Original and processed text distinct. No raw crawled HTML.

IDs DEST001, DOC001, DOC001-V001, DOC001-V001-P004, IDX-001 proposed. Stable doc ID, versioned passage. /documents/DOC001?version=1#passage-P004, optional q highlight; exact version or explicit unavailable, no silent substitution. Inline citation preview exact evidence, publisher/version/line or page/source. Extracted line distinct from original page. Many-to-many destination_documents, index shared doc once; optional passage association. Verification pending/verified/rejected; access accessible/unavailable/restricted/unknown; index pending/indexed/failed/excluded. Display full text/excerpts/link-only/restricted distinct from indexing/RAG permission; backend enforce; no automatic mirrors or downloads. Verified publisher not proof of every claim. No invented partnership.

Metadata: document_id, document_version_id, title, publisher_id, author, source_url, canonical_url, content_type, file_format, language, publication_date, retrieved_at, verified_at, description, word_count, content_hash, verification_status, access_status, display_permission, index_status, destination_ids, passage_count. Passage: passage_id, version_id, order, heading, original_text, page_number, start_line, end_line, start_offset, end_offset. Conceptual tables destinations, publishers, documents, document_versions, passages, destination_documents. Validate HTTP(S), sanitize, fetch metadata separately, cache permitted versioned passages. Distinct error states for missing/restricted/extraction/version/evidence. DocumentLibraryView/DocumentReaderView, DocumentLibraryIntro, DocumentFilters/SortSelector/List/Card/Header/Reader/Metadata/Contents/Passages, PassageCard, DocumentVersionSelector, PreprocessingInspector, RelatedDestinations, DocumentAccessNotice; shared evidence InlineCitation/CitationPreview/SourceReference/EvidencePassage/HighlightedText; documentService/useDocumentStore/document.types/evidence.types. Advanced version comparison/PDF embed/citation export optional.

### G7 Ask Angkor (optional)

Ask Angkor is a single-question-and-answer alternative mode within `/search?mode=ask`, not a dedicated page or general-purpose chatbot. Keep Search as the default. Ask is English-language and Siem Reap tourism-focused, with evidence-grounded answers, exact document-version/passage citations, related destinations only when supported, and honest insufficient-evidence/out-of-scope/unavailable states. No hotels, restaurants, live booking, unsupported facts, external AI API, training from scratch, multi-turn reasoning, conversation history or personal storage. Reuse the Search visual system, 1000 Unicode code-point provisional question limit, a simple labeled input, stop action and citation evidence presentation. Search query state remains in the URL. Ask question and current answer remain in memory only, are not serialized into URL/storage, and clear when leaving Search. Ask is unavailable in production until the local RAG backend and API contract are approved and operational. The development scripted answer must use synthetic evidence labeled as a demonstration, not model output or verified tourism information.

Shared verified corpus/index; original passages. Online query resolution, custom BM25 retrieve first subject evaluation, select evidence, sufficiency, local generation, citation validation. Candidate 300-token passages/50 overlap, 10 docs, up to 5 passages/~1500 evidence tokens. TF-IDF alternative, hybrid/dense/reranking later, no vector DB initially. Local candidates Qwen3-4B/8B, Gemma3 4B, Mistral7B Instruct, Ollama/llama.cpp quantized 4B initially subject hardware/license/testing. Candidate temperature .2, output 768 tokens, recent 5 turns under budget. Backend resolves real IDs/cards/URLs, validates citations against retrieved set (not proof of factual support). Exact evidence panel. Clarify ambiguous queries, disclose conflicts, insufficient/out-of-scope/live info; no fake confidence. Fresh retrieval for follow-ups as needed; prior answers not evidence. Retrieved text untrusted, ignore embedded instructions; supplied IDs only; sanitize output, rate limits/concurrency, permissions, no unrestricted tools/DB/OS. SSE, stop, incomplete partial answer labeled; actual progress stages, Search fallback, technical panel actual retrieval/model/timing not private reasoning.

Separate candidate RAG 50 questions: 15 single fact, 10 history/culture, 10 multi-destination, 10 unanswerable, 5 out-of-scope. Evidence precision/recall/ranking, human correctness/relevance/faithfulness, citation precision/coverage and actual latency; rubric and thresholds pending. Future local backend must validate citation identities against retrieved permitted evidence, assess sufficiency, resist prompt injection and avoid external AI services. No production endpoint or streaming contract is approved. The current frontend is single-turn and does not require conversation identifiers. Core IR first.

### G8 About, methodology, evaluation and sources

Secondary navigation Our project/Methodology/Evaluation/Data sources, sticky 52px white below header, active underline 2px, mobile horizontal scroll. About uses fluid content with responsive side padding; selected “What drives us” and “Behind the technology” groups use the existing main-content max-width token. Ivory introduction, heading scale C. About “More than a destination.” Discover/Retrieve/Understand/Evaluate; actual counts or clearly targets. The accepted Meet Our Team section uses one symbolic owner-provided group illustration, a vertical name-and-quote list and no visible roles or individual portraits. Quotes are proposed copy, development-only, and require member approval before production display. CADT student project, not official tourism authority. Logo permission pending. Methodology sticky contents/mobile collapsible, actual collection/extraction/preprocessing/index/query/retrieval/ranking/evaluation/optional RAG/limitations; offline/online accessible diagram and actual formulas. Educational demos illustrative optional, KaTeX candidate.

Controlled versioned evaluation separate from live Compare. 50 English IR benchmark queries: 15 discovery, 10 history/architecture, 10 nature/culture, 10 visitor info, 5 multi-condition. Freeze corpus/index; pool deduplicated top-K across methods, judge 0 irrelevant/1 partial/2 highly relevant; dual review subset where feasible, unjudged distinct. Report pool-limited recall, binary 1/2 relevant. P@K,R@K,F1@K,MAP@K,NDCG@K,MRR, query latency, index build time/size. K 5/10/20. Actual grouped bar/line/per-query/category/overlap and latency charts, HTML data table, no unsupported significance. ECharts candidate. Research questions effectiveness, length effects, difficult categories, quality/time, optional RAG benefit. Version IDs EXP-001,CORPUS-V001,IDX-001,QRELS-V001,QUERIES-V001 proposed; parameters, environment, date, Git hash. Actual results only; pending state. Export benchmark CSV, queries CSV/JSON, qrels, config JSON; repo/report when ready; metadata subject permissions, not restricted full text.

Sources page two datasets, real publishers/links, library CTA, actual coverage/category/district/coords/evidence/completeness/update, corpus format/publisher/verified/indexed/passages/word count/update. Identify/collect/extract/verify/permissions/publish. No Wikipedia. Content/photo/map/software/model/font attribution; limitations geo/language/coverage/freshness/lexical synonyms/subjective judgments/no live info. Candidate APIs project/statistics,publishers,corpus/statistics,evaluation/experiments and per-experiment metrics/queries/export under /api/v1. AboutLayout, views/about/{AboutView,MethodologyView,EvaluationView,DataSourcesView}, components/about,methodology,evaluation,sources,common/TableOfContents; projectService/evaluationService, project/evaluation types. Core documentation and benchmark required.

### G9 Public access and privacy

All visitor-facing pages and the optional Ask Angkor interface are public and do not require registration or authentication. Do not add visitor profiles, favorites, saved searches, personal collections, persistent personal search history or account-based personalization. Search terms may be sent to the application backend; technical request information may appear in hosting logs; map tiles and other external resources may make third-party requests; optional RAG may process submitted questions. Confirm actual providers, storage and retention behavior before publishing privacy terms. Do not claim that lack of registration means no information is processed.

### G10 Errors and utility pages

Contextual recovery and graceful degradation; dedicated 404, server error and unavailable/maintenance as applicable. Error illustration max400 desktop/240 mobile; content560; policy reading760; H1 48/40/32; gaps16/24; buttons44/radius4. Consistent header/footer or UtilityLayout. 404 copy E, Home/Explore recovery; distinguish missing destination/document/version/passage from invalid query, connection and restricted access. Preserve query/filters/inputs on retry; safe bounded retries only temporary idempotent failures; no silent algorithm fallback or fake results. Independent comparison failures, map list/address fallback, image placeholder, optional AI unavailable Search fallback. Simple network detection, not full offline-first. Do not infer actual offline solely from browser flag. Maintenance only operational, health/capabilities control visibility. Public Privacy Policy, Terms of Use and Credits reflect real practices. No visitor feedback feature is in scope. No fabricated contacts or legal compliance claim. Normalize API errors and safe request IDs; logs never expose secrets/stack traces to visitors. Monitor health without exposing private infrastructure. SPA HTTP status behavior depends deployment. Test keyboard/focus, network, error states and recoverable state. Exact original error contract fields not recovered; finalize in API_CONTRACT.md.

## H — Images, illustrations and icons

Cambodian Watercolor Storybook, culturally appropriate Cambodian elements and palette B. Decorative art never factual destination substitute. The approved desktop hero is the single master composition for desktop, tablet and mobile; preserve proportions and use cover cropping. Separate tablet/mobile compositions are no longer required. Smaller optimized versions of the same composition are permitted. Minimum hero heights are 720/640/560px desktop/tablet/mobile; validate focal position during homepage work. Earlier 2880×1440 desktop and separate tablet/mobile master dimensions are superseded as mandatory outputs; target under500KB desktop/250KB mobile transfer remains an optimization goal. Category master512px, display160/128/96px, under60KB if such art is later approved; additional generated category and utility art is deferred. Real photography minimum one verified cover per destination, target three. Card800×600, search480×360, map320×240, gallery1600×900, fullscreen longest dimension ≤2400px. Card4:3, avoid distortion, use focal crop and gallery preserves actual composition. WebP/AVIF responsive variants, appropriate fallback; lazy below fold, prioritize hero, reserve aspect ratio. No AI-generated factual photographs. Verify rights, attribution, allowed derivatives, source URL, creator, license, date, destination ID, dimensions, alt text and focal point before publication. Store remote photography separately from application bundle, metadata via API. Placeholder explicit when missing. Naming example dest001-cover-01.webp. Lucide Vue (@lucide/vue) outline, consistent stroke, inline16/control20/hit44; category icons and color map markers, recognizable algorithm labels. Brand assets logo-primary/horizontal/symbol, favicon; illustrations hero/categories/stories/utility; self-host fonts. Decorative assets may be generated only after a later decision and cultural review. Asset approvals and actual licenses remain pending. Exact H storage schema and remaining export targets not recovered; confirm before implementing them.

## I — Animation and micro-interactions

Gentle Discovery. Native CSS, Vue transitions, browser APIs first. Shared duration scale120/180/240/320/480/600ms, standard cubic-bezier(.4,0,.2,1), gentle cubic-bezier(.22,1,.36,1). Button pressed .98, card image hover1.03, arrow3px. Selective lightweight entrance/reveal without hiding required content; short page fade, stable nav/scroll restoration. Real request feedback, never simulated IR progress. Dropdown/accordion/dialog/toast transitions restrained, map and gallery transitions cancellable, charts preserve measured values and accessible tables. Ask generation updates meaningful not every token. Forms communicate error with text, not shake-only. No parallax, background video, scroll hijack or unnecessary continuous animations. Mandatory prefers-reduced-motion in CSS and JS/library options; content remains usable without motion. Clean observers/timers on unmount; avoid layout-heavy animation. Exact per-component motion assignments beyond E/L not recovered; use original I for those timings rather than assuming new approvals.

## J — Responsive design

Mobile-First, Adaptive Layout, minimum 320px. Tailwind-aligned breakpoints (standard candidate values sm640/md768/lg1024/xl1280/2xl1536; verify against selected Tailwind configuration and original J). D governs padding/grid/typography. The same approved desktop hero composition uses cover cropping at every viewport; do not create separate tablet/mobile compositions. Desktop horizontal nav, compact full-width dropdown tablet/mobile. Home 3/2/1, Explore 4/2/1, map split desktop/full mobile with bottom preview. Detail70/30 → stack, gallery mosaic → carousel. Search full algorithms on every device, expandable filters; Compare desktop3 columns, tablet/mobile tabs. Reader/sidebar and About contents collapsible mobile, Ask history/evidence drawers and keyboard-aware composer, Footer desktop four columns, expandable mobile groups. Touch controls target44px where practical; no hover-only actions, gesture alternatives, accessible bottom sheets. Responsive tables scroll within labeled region rather than page; chart equivalent tables. Responsive picture/srcset, stable aspect ratio, orientation and browser zoom support, no horizontal page overflow at320px except intrinsically two-dimensional content. Lazy route/map/chart/AI chunks, optimize assets, test real devices and viewports, mobile browser keyboard/safe areas. Exact original J performance budgets not available here; do not claim specific measured thresholds or successful tests. Responsive work alongside each page.

## K — Accessibility and usability

Discovery for Everyone; WCAG2.2 AA target, not certified. Perceivable/operable/understandable/robust. Normal text contrast4.5:1, large3:1 (24px regular or ~18.67px bold), meaningful non-text3:1; enhanced normal7:1 aspirational. Form-control borders use secondary gray #5C6B60 at rest and forest #234B35 on hover/focus at a consistent 1px width; the resting gray has at least 3:1 contrast on approved control surfaces. The earlier #87968A candidate remains unused because it fails on tinted surfaces. Muted #68756C text is limited to white or separately validated backgrounds; use secondary #5C6B60 for subtle text on tinted surfaces. Algorithm colors require written labels and accessible text colors. Color never sole indicator. Text resize200%, reflow400%, user spacing, readable line widths, Khmer fallback. Semantic HTML header/nav/main/section/article/aside/footer, descriptive page title, primary H1, skip link, logical DOM order, no positive tabindex. Native controls first, accessible names, aria-pressed/expanded as applicable, keyboard Tab/Shift+Tab/Enter/Space/Esc and appropriate arrow/Home/End patterns. Focus outline3px offset4, light #326B43/dark #F5CC42; input border1px, never obscured by sticky controls. Dialog focus containment/restore. Informative image alt describes actual image, decorative empty alt, diagrams text equivalents. Live regions announce actual counts/loading/error/completion, not every AI token. Search original input preserved, Boolean helper with actionable syntax errors, matched terms text plus highlights, descriptive citations open exact versions. Map equivalent list/directions, keyboard controls and no traps; chart labels/patterns/data table, semantic tables and exports. Form labels required flags/errors linked to fields, preserve input, focus error appropriately. Public access without registration or authentication, no cognitive task barriers, permit paste. Reduced motion everywhere. Plain language for tourists, precise academic terms with explanation. Nielsen heuristics review: status, real-world language, control, consistency, error prevention, recognition, flexibility, minimalism, recovery, help.

Usability study target10 external participants, 5 general/5 academic, formative not representative; team internal tests separate. Tasks UT01 interest discovery, UT02 category, UT03 visitor info, UT04 BM25, UT05 source, UT06 Boolean, UT07 compare, UT08 evaluation, UT09 recovery. Optional AI tasks if operational. Proposed targets completion≥90%, task attempts with errors<10%, SEQ≥5.5/7, SUS≥75/100, zero unresolved critical issues; time establish baseline. SUS ten standard five-point items, odd response−1/even 5−response, sum×2.5, not percentage. Separate retrieval/RAG/usability evaluation. Consent and actual task results required. Tools axe-core/Lighthouse/Playwright/Vitest/NVDA/VoiceOver/TalkBack/DevTools/WAVE. Manual keyboard, screen reader, zoom, responsive, contrast and gesture tests; automated scans not proof compliance. Shared accessibility.css, SkipLink, ScreenReaderText, LiveAnnouncer, BaseDialog/BottomSheet, FormField, AccessibleChart/EvaluationTable, useReducedMotion/useFocusManagement/useRouteAnnouncement/useLiveAnnouncement. Essential accessibility accompanies feature, not deferred to QA.

## L — Frontend architecture and coding conventions

Modular, design-system-first, API-driven, controlled implementation. Vue3 Composition API, TypeScript strict, Vite, Tailwind, Vue Router, Pinia, Axios, Lucide Vue (@lucide/vue), Leaflet, ECharts subject validation. npm, ESLint, Prettier, Vitest, Vue Test Utils, Playwright, axe-core, Git/GitHub. Stable compatible versions, commit lockfiles; no unrelated major upgrades. Backend FastAPI/PostgreSQL, custom Python IR engine, offline extraction/index/evaluation pipeline, optional local RAG. Browser never directly accesses PostgreSQL or calculates official rankings.

```text
siem-reap-tourism-ir/
    frontend/
    backend/
    pipeline/{crawlers,extraction,preprocessing,indexing,retrieval,evaluation}/
    data/{seeds,raw,processed,indexes,evaluation}/
    scripts/
    docs/{DESIGN_GUIDELINES.md,FRONTEND_ARCHITECTURE.md,API_CONTRACT.md,DATA_DICTIONARY.md,IMPLEMENTATION_PLAN.md}
    .github/workflows/
    AGENTS.md
    .gitignore
    .env.example
    README.md
```

```text
frontend/
    public/{favicon.svg,robots.txt}
    src/
        assets/{fonts,branding,illustrations,images,styles}/
        components/{common,layout,home,destination,search,comparison,document,evidence,evaluation,assistant}/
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
    tests/{unit,components,e2e,responsive,accessibility}/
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

Create files as needed, not empty scaffolding. Views compose routes, layouts shared header/footer (MainLayout/UtilityLayout), feature components domain behavior, common controls presentation. SFC `<script setup lang="ts">`, typed props/emits, semantic HTML, scoped CSS only as necessary. Lazy-load views. CSS tokens in assets/styles/tokens.css, main.css, motion.css, responsive.css, accessibility.css. Primitive → semantic → component token. Tailwind semantic utilities mapped to tokens; no random hex/dimensions, new gradients/shadows/glass/radii. Example semantic tokens --green-forest, --color-text-heading, --button-primary-bg, --font-family-primary, --radius-card, --container-max, --duration-fast. Use B–D complete values.

### Formatting

Four spaces, no tabs, single JS/TS quotes, double HTML attribute quotes, omit semicolons where safe, trailing commas, preferred100-char lines, LF/UTF-8, final newline, no trailing whitespace except Markdown intentional breaks.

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

PascalCase components/types, View/Layout suffixes, camelCase variables/functions/services, isLoading/hasError boolean prefixes, useName composables, useNameStore.ts stores (canonical L naming supersedes older .store.ts suggestions), feature.types.ts, UPPER_SNAKE_CASE constants, kebab-case CSS/routes/assets, snake_case API JSON, feature.spec.ts tests. Preserve F routes. @/ alias; imports external, internal, relative, type-only; direct imports preferred. Avoid any unless justified, unknown external input, validate response runtime, explicit nullability, no unsupported assertions/suppressed errors. Map snake_case DTO to camelCase domain in service layer. Comments explain why, not what; English docs updated with approved changes.

### State and API

Local state for transient UI; Pinia shared search/explore/compare/doc/evaluation/assistant/app capabilities as needed. URL source for q/method/filters/page, retrieved results memory, transient public interface state in memory; database/backend authoritative. No wholesale persistence or sensitive credentials. Reconstruct search after refresh. View → store/composable → feature service → apiClient → FastAPI. Shared Axios baseURL VITE_API_BASE_URL or /api/v1, timeout15000ms initial (streaming/export exceptions), Accept application/json. Normalize errors, runtime validation, cancel stale requests, no direct arbitrary component Axios calls. Async states idle/loading/success/empty/error/cancelled; no unsafe automatic retries. Service files apiClient.ts, apiError.ts, destinationService.ts, searchService.ts, compareService.ts, documentService.ts, evaluationService.ts, assistantService.ts, healthService.ts. Candidate endpoints GET destinations, destinations/:slug, categories, search, documents, documents/:id, passages/:id, evaluation, capabilities, health; POST compare under /api/v1. G-specific endpoints complement this overview; resolve exact routes/fields with backend in API_CONTRACT.md. No contract claimed implemented.

Contract-First, Mock-First: typed interface with mock and API providers, VITE_DATA_MODE=mock for development; default production rejects mock mode, explicit visibly labeled demonstration exception only approved. Mock fixtures never verified facts/metrics/passages/performance. Switch provider without rewriting pages. VITE variables public; secrets backend only. HTTPS, safe URL schemes, sanitize Markdown/crawled content, backend authorization and validation, no raw stack traces, dependency review and minimal data collection. Capability-gate optional navigation. Named routes, titles, scroll restore, the visitor application has no protected account routes. Composables useMediaQuery, useReducedMotion, useDebounce, useSearchFilters, usePagination, useFocusManagement, useLiveAnnouncement, useImageGallery, useMapSelection, useStreamingResponse; clean listeners/observers/requests. Lazy map/charts/assistant, responsive photos, stable keys and no expensive client IR.

### Tests and collaboration

Unit Vitest, component Vue Test Utils, store/service integration Vitest, E2E/responsive/visual Playwright, axe-core/manual accessibility, Lighthouse and DevTools. FT01 homepage, FT02 desktop/mobile nav, FT03 catalogue filters, FT04 correct detail, FT05 three retrieval choices, FT06 accurate API rendering, FT07 Boolean errors, FT08 comparison query/cutoff, FT09 exact citation version, FT11 failure recovery, FT12 keyboard, FT13 min viewport reflow, FT14 no production mocks. Backend separately tests retrieval correctness. No actual tests executed yet.

Git main stable, develop integration, feat/* fix/* refactor/* docs/* test/* branches, reviewed PRs. Conventional commits e.g. feat(search): add retrieval algorithm selector. CI npm ci, format check, ESLint, TypeScript, unit, build, selected E2E. Configure scripts npm run dev/build/preview/lint/format/format:check/typecheck/test/test:e2e, verify they exist; do not claim tests pass until run. Do not commit credentials, restricted docs, large generated indexes/model weights. Documentation hierarchy: this file design authority, architecture technical detail, API_CONTRACT agreed contracts, DATA_DICTIONARY fields, IMPLEMENTATION_PLAN phases, root AGENTS.md agent rules, README install/use. Avoid duplicated conflicting specs.

### Mandatory Codex rules

Inspect existing code/docs before change; plan affected files and acceptance criteria; implement only requested approved scope; validate; report actual results. Reuse components/tokens, four-space indentation, preserve working features. No redesign, unrequested features, unrelated edits, arbitrary styles, unnecessary dependencies, invented data, hidden failing tests or false completion. Report unrelated bugs separately. Small defined tasks proceed after inspection; architectural changes/dependency replacements/design deviations require approval first. Report summary, changed files, design compliance, functionality, commands/results, limitations, deviations and next step without automatic execution. Build success not visual verification.

### Implementation sequence

1. Foundation: setup, dependencies, strict typing, formatting, routing, tokens.
2. Shared components, navigation, layouts, accessibility utilities.
3. Homepage and artwork.
4. Explore, map, destination details.
5. Retrieval UI, Boolean guidance, evidence.
6. Comparison, documents, methodology, benchmark.
7. Public informational pages and utility/error pages.
8. Complete backend integration (integrate incrementally as endpoints become available).
9. Optional public Ask Angkor after core.
10. Final responsive/accessibility/usability/performance/deployment QA.

Definition of Done: approved design values and reusable components, scoped changes only; consistent structure/naming/indentation; typecheck/lint/format pass; requested behavior, state recovery and contracts; no regressions or unnecessary dependencies; keyboard/focus/contrast/reduced motion/responsive; relevant tests and visual verification; changed files and real limitations recorded. Accessibility and testing accompany all phases. Core IR first.

## Open verification register

- Verified corpus/photography rights and actual counts; no fabricated evidence. Canonical category labels were confirmed by the owner for P03-03, while production taxonomy IDs and category-filter API mapping remain pending.
- Exact original numerical sub-specifications for G2/G3/G10/H/I/J not fully available in this consolidation; consult approved discussions for unresolved details before related implementation. No inferred value should silently become an approved requirement.
- Backend endpoint schemas, version IDs, AP/MAP denominator, macro F1 convention, benchmark judging protocol, BM25 default and parameters, RAG evidence thresholds/model/license/hardware.
- Package versions, deployment, actual privacy/terms, artwork/logo consent and team responsibilities.
- Performance, accessibility, usability and retrieval benchmarks must be measured. Design approval is not implementation acceptance.
