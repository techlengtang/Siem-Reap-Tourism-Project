# Beyond Angkor — Data Dictionary

**Version:** 1.0 — proposed PostgreSQL schema, review required  
**Date:** 18 November 2026  
**Location:** `docs/DATA_DICTIONARY.md`

## 1. Authority and scope

Basis: DESIGN_GUIDELINES.md (A–L, particularly G2–G8 and H), AGENTS.md, FRONTEND_ARCHITECTURE.md, API_CONTRACT.md v1.0, and the five inspected XLSX workbooks listed below. C = confirmed requirement; E = existing spreadsheet field/value; P = proposed schema or mapping; V = pending validation. All physical tables, types, constraints and SQL below are P, not existing database objects. API names remain proposed wire contracts. This document does not authorize migrations or optional feature implementation.

C: Siem Reap province only, English primary, optional Khmer names, no hotels/restaurants or Wikipedia factual corpus. Target 100 verified destinations and approximately 300 unique documents; three distinct supporting documents per destination is a research target, not a guarantee of independent sources. Shared documents must be stored/indexed once. PostgreSQL stores structured records and metadata; Python owns custom Boolean, TF-IDF cosine and BM25. Preserve original extracted text separately from preprocessing. Exact versioned citations, permission controls and reproducible evaluation required. No invented facts, URLs, scores or counts.

## 2. Inspected spreadsheet inventory (E)

All five have `Destination Candidates`, `Overview`, `Document Evidence`, and `Research Notes`. Later files have additional research/catalog/audit tabs. Counts below calculated from populated cells, not dashboard claims. Filenames have `.xlsx` suffix.

| Workbook                                   | Candidate rows | Populated Doc 1–3 URL slots | Distinct exact URL strings in slots | Identified evidence-slot rows |
| ------------------------------------------ | -------------: | --------------------------: | ----------------------------------: | ----------------------------: |
| siem_reap_destination_master_list          |            125 |                           0 |                                   0 |                             0 |
| siem_reap_destination_sources_updated      |            125 |                          15 |                                  10 |                           375 |
| siem_reap_sources_research_in_progress     |            125 |                          17 |                                  12 |                           375 |
| siem_reap_sources_researched_v2            |            125 |                          24 |                                  19 |                           375 |
| siem_reap_destinations_doc1_doc2_doc3_urls |            125 |                          24 |                                  19 |                           375 |

The master has 300 blank evidence template rows. Later 375 evidence rows represent slots, not 375 collected documents. The last named workbook includes `Doc1 Doc2 Doc3 URLs`, `Coverage Audit`, `Research Status 2026-11-03`, `Read Me - Coverage`, and `Trusted Source Catalog`. Use that workbook as proposed staging baseline because it includes explicit URL coverage; do not infer chronological authority from its name. All 125 rows have area `To verify`, rights/location/duplicate flags `No`. Its status values include 121 `Research needed` and four individual review warnings. Preserve warnings; do not automatically merge or reject those candidates. It has 24 populated evidence URLs but 360 `Not collected` and 15 `Not extracted` status labels; reconcile status against actual extraction logs. Retrieved dates and passage counts are blank. No actual source content, accessibility, ownership, license or location was validated in this audit. 24/375 = 6.4% filled slots; 351 missing. Nineteen literal URLs are not necessarily nineteen unique canonical documents. Do not sum snapshots or include evidence-lead URLs in slot counts.

Historical category labels and counts from the audited workbooks: Temples & archaeology 73; Nature & water 17; Museums & arts 13; Markets & urban sites 12; Communities & villages 10. These values are not the owner-confirmed taxonomy in the separate 2026-11 Google Sheets workbook and must not be used as current category values or UI counts. The owner-confirmed nine canonical labels are recorded in DESIGN_GUIDELINES.md; production category IDs and workbook-to-schema mapping remain pending validation. The proposed 72-column Google Sheets master is not among the inspected files. No evidence that its fields exist in the current workbooks.

## 3. Source-to-target mapping

All source columns below are E, destination schema targets P. Retain raw cells, workbook hash, sheet and row before normalization. No direct public import.

| Destination Candidates header | Proposed target / rule                                                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Candidate ID                  | research_candidates.candidate_id; e.g. SR-C001, never overwrite permanent DEST ID                                                       |
| Destination name (English)    | research_candidates.name_en; reviewed destinations.name_en                                                                              |
| Category                      | Preserve raw category; canonical values per owner-confirmed taxonomy, with production category ID mapping pending API/backend agreement |
| Area / district (verify)      | district_raw; `To verify` is null in canonical district_id                                                                              |
| Candidate status              | status_raw; reviewed state separately                                                                                                   |
| Owner                         | owner_label; team alias not public identity                                                                                             |
| Evidence lead URL             | lead_url; discovery only, not evidence                                                                                                  |
| Source count verified         | reported_source_count; audit only, derive actual verified count separately                                                              |
| Doc 1 URL                     | research_source_slots slot_no 1                                                                                                         |
| Doc 2 URL                     | research_source_slots slot_no 2                                                                                                         |
| Doc 3 URL                     | research_source_slots slot_no 3                                                                                                         |
| Image rights checked          | image_rights_checked_raw; No does not establish rejection/license                                                                       |
| Location verified             | location_verified_raw; no coordinate inference                                                                                          |
| Duplicate checked             | duplicate_checked_raw; manual review required                                                                                           |
| Notes / next action           | notes; retain original warnings                                                                                                         |

| Document Evidence header | Proposed target / rule                                         |
| ------------------------ | -------------------------------------------------------------- |
| Document ID              | legacy_slot_id, e.g. SR-C001-D1, NOT canonical document ID     |
| Candidate ID             | candidate_id FK                                                |
| Destination              | destination_name_raw; cross-check candidate ID                 |
| Document focus           | focus_raw; not final doc_type                                  |
| Title                    | title_raw; verify before version title                         |
| Publisher                | publisher_raw; resolve manually to publishers                  |
| Source URL               | source_url; canonicalize only with review                      |
| Language                 | language_raw; English label not proof of text language         |
| License / use review     | license_raw; Not reviewed means permission unknown             |
| Retrieved date           | retrieved_date_raw; blank not now; date alone is not timestamp |
| Text extraction status   | extraction_status_raw; verify against actual text              |
| Passage count            | passage_count_raw; derive from actual passage rows             |
| Line reference method    | reference_method_raw; do not invent original page references   |
| Reviewer                 | reviewer_label                                                 |
| Notes                    | notes                                                          |

`Doc1 Doc2 Doc3 URLs` repeats candidate/owner/category/URL fields and adds Doc 1/2/3 Publisher, URLs Found, Missing URLs, Research Status. Map publishers to slot raw fields and retain counts/status as audit metadata; compare with both source tabs. Overview, coverage audit and research status are summaries, not canonical facts. Trusted Source Catalog contains Publisher / resource, URL, Coverage, Status / caution; import as leads only. Research Notes has SOURCE / GUIDANCE and DETAILS; preserve as project guidance, not indexed tourism text.

## 4. Modeling conventions (P)

Use snake_case tables/columns; text stable opaque IDs for public entities (DEST001, DOC001, DOC001-V001, DOC001-V001-P004, CORPUS-V001, IDX-001, EXP-001 illustrative). Generate server-side only once, never derive from mutable names. Internal audit and result rows use bigint identity. Use timestamptz UTC, date for date-only facts, numeric for fees/coordinates, double precision for measured scores and timings, jsonb only for bounded configs/raw audit or genuinely variable metadata. All timestamps are real events; default now() for record creation only. Text must be nonblank when required. Unknown nullable values remain null. Empty list means known empty. No magic zero, unknown string, fabricated date or default verified status. All FK deletion RESTRICT by default unless explicitly stated. Use transactions for multi-table promotion and publishing. Database checks plus application validation; cross-table constraints cannot be enforced by ordinary CHECK alone. No unreviewed PostGIS or other extension requirement.

## 5. Relationship model (P)

```mermaid
 erDiagram
    IMPORT_BATCHES ||--o{ IMPORT_ROWS : contains
    RESEARCH_CANDIDATES ||--o{ RESEARCH_SOURCE_SLOTS : has
    DESTINATIONS o|--o{ RESEARCH_CANDIDATES : resolves
    CATEGORIES ||--o{ DESTINATIONS : classifies
    DISTRICTS o|--o{ DESTINATIONS : locates
    DESTINATIONS ||--o{ DESTINATION_DOCUMENTS : associates
    DOCUMENTS ||--o{ DESTINATION_DOCUMENTS : associates
    PUBLISHERS o|--o{ DOCUMENTS : publishes
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENT_VERSIONS ||--o{ PASSAGES : contains
    DESTINATIONS ||--o{ DESTINATION_FACTS : describes
    DESTINATION_FACTS ||--o{ FACT_EVIDENCE : supports
    PASSAGES ||--o{ FACT_EVIDENCE : cited
    DESTINATIONS ||--o{ DESTINATION_IMAGES : depicts
    CORPUS_SNAPSHOTS ||--o{ CORPUS_MEMBERS : freezes
    DOCUMENT_VERSIONS ||--o{ CORPUS_MEMBERS : includes
    CORPUS_SNAPSHOTS ||--o{ INDEX_BUILDS : indexes
    INDEX_BUILDS ||--o{ EVALUATION_EXPERIMENTS : evaluates
    QUERY_SETS ||--o{ BENCHMARK_QUERIES : contains
    QRELS_SETS ||--o{ QRELS : contains
    BENCHMARK_QUERIES ||--o{ QRELS : judges
    EVALUATION_EXPERIMENTS ||--o{ EVALUATION_RUNS : executes
    EVALUATION_RUNS ||--o{ RUN_RESULTS : returns
    EVALUATION_RUNS ||--o{ METRIC_VALUES : measures
```

The following SQL is a candidate schema specification in dependency order, not an executed migration. Column names, types, nullability, defaults, keys and inline comments form the physical dictionary; accompanying sections specify semantics and application checks. Every CREATE TABLE is proposed, including fields mapped from existing sheets.

## 6. Research staging and import provenance

```sql
CREATE TABLE import_batches (
    batch_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    filename text NOT NULL,
    file_sha256 char(64) NOT NULL UNIQUE,
    imported_at timestamptz NOT NULL DEFAULT now(),
    imported_by text NOT NULL,
    notes text
);

CREATE TABLE import_rows (
    row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    batch_id bigint NOT NULL REFERENCES import_batches,
    sheet_name text NOT NULL,
    row_number integer NOT NULL CHECK (row_number > 0),
    raw_cells jsonb NOT NULL,
    validation_errors jsonb NOT NULL DEFAULT '[]',
    UNIQUE (batch_id, sheet_name, row_number)
);

CREATE TABLE research_candidates (
    candidate_id text PRIMARY KEY,
    row_id bigint NOT NULL REFERENCES import_rows,
    name_en text NOT NULL,
    category_raw text,
    district_raw text,
    status_raw text,
    owner_label text,
    lead_url text,
    reported_source_count integer CHECK (reported_source_count >= 0),
    image_rights_checked_raw text,
    location_verified_raw text,
    duplicate_checked_raw text,
    notes text,
    review_status text NOT NULL DEFAULT 'pending'
        CHECK (review_status IN ('pending', 'accepted', 'rejected', 'duplicate')),
    reviewed_at timestamptz,
    reviewed_by text
);

CREATE TABLE research_source_slots (
    candidate_id text NOT NULL REFERENCES research_candidates,
    slot_no smallint NOT NULL CHECK (slot_no BETWEEN 1 AND 3),
    row_id bigint REFERENCES import_rows,
    legacy_slot_id text UNIQUE,
    destination_name_raw text,
    focus_raw text,
    title_raw text,
    publisher_raw text,
    source_url text,
    language_raw text,
    license_raw text,
    retrieved_date_raw text,
    extraction_status_raw text,
    passage_count_raw integer CHECK (passage_count_raw >= 0),
    reference_method_raw text,
    reviewer_label text,
    notes text,
    PRIMARY KEY (candidate_id, slot_no)
);
```

Raw import_rows are append-only snapshots. research_candidates and slots are current reviewed working projections; preserve previous data in raw rows before replacing a projection. Import conflicts across tabs produce review issues rather than silently favoring one cell. Raw URL strings are not safe public links. `reviewed_by` is private team identifier. Accepted candidates require independent location, identity and scope checks; acceptance alone is not publication.

## 7. Destination core and geography

```sql
CREATE TABLE categories (
    category_id text PRIMARY KEY,
    name text NOT NULL UNIQUE,
    description text,
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE districts (
    district_id text PRIMARY KEY,
    name_en text NOT NULL UNIQUE,
    name_km text,
    province text NOT NULL DEFAULT 'Siem Reap'
        CHECK (province = 'Siem Reap')
);

CREATE TABLE destinations (
    destination_id text PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name_en text NOT NULL,
    name_km text,
    category_id text NOT NULL REFERENCES categories,
    district_id text REFERENCES districts,
    address text,
    latitude numeric(9,6) CHECK (latitude BETWEEN -90 AND 90),
    longitude numeric(9,6) CHECK (longitude BETWEEN -180 AND 180),
    location_verified_at timestamptz,
    summary text,
    overview text,
    history text,
    verification_status text NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_at timestamptz,
    verified_by text,
    publication_status text NOT NULL DEFAULT 'draft'
        CHECK (publication_status IN ('draft', 'published', 'withdrawn')),
    curated_order integer CHECK (curated_order >= 0),
    featured_order integer UNIQUE CHECK (featured_order BETWEEN 1 AND 6),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((latitude IS NULL) = (longitude IS NULL)),
    CHECK (verification_status <> 'verified' OR verified_at IS NOT NULL),
    CHECK (publication_status <> 'published' OR verification_status = 'verified')
);

ALTER TABLE research_candidates
    ADD COLUMN destination_id text REFERENCES destinations;

CREATE TABLE visitor_information (
    destination_id text PRIMARY KEY REFERENCES destinations,
    opening_hours text,
    entrance_fee_amount numeric(12,2) CHECK (entrance_fee_amount >= 0),
    entrance_fee_currency char(3),
    entrance_fee_notes text,
    best_time_to_visit text,
    visitor_notes text,
    directions_url text,
    verified_at timestamptz,
    CHECK (entrance_fee_amount IS NULL OR entrance_fee_currency IS NOT NULL)
);
```

| Fields                                        | Meaning / validation                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| destination_id, slug                          | Permanent identity vs stable URL name; redirects if slug changes (policy V)                          |
| name_en, name_km                              | Reviewed names; Khmer optional; do not machine-invent transliterations                               |
| category_id, district_id                      | Approved taxonomy and geography, not raw spreadsheet strings                                         |
| address, latitude, longitude                  | Evidence-backed location; WGS84 decimal degrees; range checks alone do not prove province membership |
| location_verified_at                          | Actual check; expose coordinates only after scope verification                                       |
| summary, overview, history                    | Reviewed editorial fields; maintain evidence and consistent section projection                       |
| verification_status, verified_at, verified_by | Identity/content review; stale facts may need independent review                                     |
| publication_status                            | Explicit visibility decision; only verified published records public                                 |
| curated_order, featured_order                 | Manual order, null not featured; no artificial popularity claim                                      |
| created_at, updated_at                        | Record lifecycle; update timestamp explicitly on write                                               |
| opening_hours                                 | Text preserving seasonal/conditional restrictions; no live availability inference                    |
| entrance_fee_amount/currency/notes            | Verified amount, ISO currency, applicable visitor conditions; zero only confirmed free; null unknown |
| best_time_to_visit, visitor_notes             | Evidence-backed guidance; never fabricate                                                            |
| directions_url                                | Validated HTTPS link to the verified location                                                        |

A single fee object follows API v1 proposal; multiple visitor classes or price bands require schema/API review, not flattening into an invented price. Highlights and sections are represented by reviewed facts below. Destination editorial columns and fact records must be updated transactionally; prefer deriving API section values from reviewed facts to avoid inconsistent copies. Featured six is a maximum, not an obligation to invent records.

## 8. Publishers, documents, permissions and immutable versions

```sql
CREATE TABLE publishers (
    publisher_id text PRIMARY KEY,
    name text NOT NULL UNIQUE,
    website_url text,
    notes text
);

CREATE TABLE documents (
    document_id text PRIMARY KEY,
    publisher_id text REFERENCES publishers,
    canonical_url text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    withdrawn_at timestamptz
);

CREATE TABLE document_versions (
    document_version_id text PRIMARY KEY,
    document_id text NOT NULL REFERENCES documents,
    version_number integer NOT NULL CHECK (version_number > 0),
    source_url text NOT NULL,
    title text NOT NULL,
    author text,
    doc_type text,
    format text,
    language text,
    publication_date date,
    retrieved_at timestamptz NOT NULL,
    description text,
    original_text text,
    raw_asset_path text,
    content_hash char(64),
    word_count integer CHECK (word_count >= 0),
    extraction_method text,
    extraction_version text,
    extraction_status text NOT NULL DEFAULT 'pending'
        CHECK (extraction_status IN ('pending', 'extracted', 'failed')),
    verification_status text NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_at timestamptz,
    verified_by text,
    access_status text NOT NULL DEFAULT 'unknown'
        CHECK (access_status IN ('accessible', 'unavailable', 'restricted', 'unknown')),
    indexing_status text NOT NULL DEFAULT 'pending'
        CHECK (indexing_status IN ('pending', 'indexed', 'failed', 'excluded')),
    UNIQUE (document_id, version_number),
    UNIQUE (document_id, document_version_id),
    CHECK (verification_status <> 'verified' OR verified_at IS NOT NULL)
);

CREATE TABLE document_permission_reviews (
    review_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    document_version_id text NOT NULL REFERENCES document_versions,
    reviewed_at timestamptz NOT NULL,
    reviewed_by text NOT NULL,
    license_type text,
    license_url text,
    permission_basis text,
    processing_permitted boolean,
    indexing_permitted boolean,
    rag_permitted boolean,
    display_permission text NOT NULL DEFAULT 'restricted'
        CHECK (display_permission IN ('full_text', 'excerpts', 'link_only', 'restricted')),
    technical_display_permitted boolean,
    restrictions text,
    expires_at timestamptz
);

CREATE TABLE destination_documents (
    destination_id text NOT NULL REFERENCES destinations,
    document_id text NOT NULL REFERENCES documents,
    relevance_notes text,
    verification_status text NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_at timestamptz,
    PRIMARY KEY (destination_id, document_id)
);

ALTER TABLE research_source_slots
    ADD COLUMN document_id text REFERENCES documents;
```

`documents` represents source identity, not download events. `document_versions` represents an exact content snapshot and its extraction provenance. A source update or materially changed extraction creates a new version; never overwrite cited text. Review/access/index status may change independently of immutable content. Store old review history; select latest applicable review ordered by reviewed_at then review_id, no expired authorization fallback. Unknown or expired permission fails closed. Raw storage requires processing permission; if denied, keep allowed metadata only. `content_hash` proposed SHA-256 over exact UTF-8 extracted text; separate raw-byte hash may be added after extraction protocol approval. Canonical URLs preserve meaningful parameters, remove only confirmed tracking parameters, record redirects and resolve aliases after human review. Exact URL duplicates and content hash duplicates are candidates for deduplication, not proof that distinct works are identical. Do not automatically combine different publishers or versions. Publisher names and title metadata verified independently. Language code convention proposed BCP 47 (`en`, `km`); format MIME type, doc_type content taxonomy (both V). `word_count` derived from documented counting policy, not indexed tokens. Source URL and canonical URL may be withheld in public DTO as required. `indexing_status` is operational summary only; authoritative membership comes from selected index snapshot.

## 9. Passages, fact-level verification and evidence

```sql
CREATE TABLE passages (
    passage_id text PRIMARY KEY,
    document_version_id text NOT NULL REFERENCES document_versions,
    passage_order integer NOT NULL CHECK (passage_order > 0),
    heading text,
    original_text text NOT NULL,
    char_start integer NOT NULL CHECK (char_start >= 0),
    char_end integer NOT NULL CHECK (char_end > char_start),
    page_start integer CHECK (page_start > 0),
    page_end integer CHECK (page_end >= page_start),
    line_start integer CHECK (line_start > 0),
    line_end integer CHECK (line_end >= line_start),
    UNIQUE (document_version_id, passage_order),
    UNIQUE (document_version_id, passage_id),
    CHECK ((page_start IS NULL) = (page_end IS NULL)),
    CHECK ((line_start IS NULL) = (line_end IS NULL))
);

CREATE TABLE destination_facts (
    fact_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    destination_id text NOT NULL REFERENCES destinations,
    field_key text NOT NULL,
    section_id text,
    heading text,
    value_json jsonb NOT NULL,
    sort_order integer NOT NULL DEFAULT 0,
    verification_status text NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_at timestamptz,
    verified_by text,
    review_due_at timestamptz,
    superseded_at timestamptz
);

CREATE TABLE fact_evidence (
    fact_id bigint NOT NULL REFERENCES destination_facts,
    passage_id text NOT NULL REFERENCES passages,
    support_notes text,
    PRIMARY KEY (fact_id, passage_id)
);

CREATE TABLE passage_destinations (
    passage_id text NOT NULL REFERENCES passages,
    destination_id text NOT NULL REFERENCES destinations,
    PRIMARY KEY (passage_id, destination_id)
);
```

`field_key` candidate controlled registry: name_en, name_km, category, district, address, coordinates, summary, overview, history, highlight, opening_hours, entrance_fee, best_time_to_visit, visitor_notes. `value_json` supports field-specific scalar or structured claims; validate against that registry, not arbitrary untyped data. Each claim review links exact supporting passages; conflicting claims retained for review, not simultaneously presented as established fact. Optional non-text evidence such as direct field observation must have a separately approved provenance format before publishing. `passage_destinations` is optional finer association, not additional copies of documents. Validate passage text equals original extracted substring (Unicode code points, zero-based half-open). Page and line bounds one-based inclusive; original PDF page differs from extracted line. Line normalization protocol and passage segmentation version V. Changing segmentation must create distinct immutable passage IDs (candidate: new document version when segmentation changes; approve exact policy). Do not grant public excerpt rights solely because a fact is supported. Expose version metadata/link only if allowed. API `passage_count` computed; `matched_terms` and `highlight_spans` derived per query, not stored as permanent facts. Exact citation `/documents/DOC001?version=1#passage-P004` fixture. Never silently substitute latest.

## 10. Image library and variants

```sql
CREATE TABLE destination_images (
    image_id text PRIMARY KEY,
    destination_id text NOT NULL REFERENCES destinations,
    image_role text NOT NULL,
    original_url text,
    source_page_url text,
    stored_asset_path text,
    photographer text,
    publisher text,
    license_type text,
    license_url text,
    permission_status text NOT NULL DEFAULT 'pending'
        CHECK (permission_status IN ('pending', 'approved', 'rejected', 'revoked')),
    permission_basis text,
    alt_text text,
    caption text,
    width integer CHECK (width > 0),
    height integer CHECK (height > 0),
    focal_x numeric(5,4) CHECK (focal_x BETWEEN 0 AND 1),
    focal_y numeric(5,4) CHECK (focal_y BETWEEN 0 AND 1),
    verified_at timestamptz,
    is_cover boolean NOT NULL DEFAULT false,
    sort_order integer NOT NULL DEFAULT 0,
    CHECK ((focal_x IS NULL) = (focal_y IS NULL))
);

CREATE UNIQUE INDEX destination_one_cover
    ON destination_images (destination_id)
    WHERE is_cover;

CREATE TABLE image_variants (
    variant_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    image_id text NOT NULL REFERENCES destination_images,
    stored_asset_path text NOT NULL UNIQUE,
    width integer NOT NULL CHECK (width > 0),
    height integer NOT NULL CHECK (height > 0),
    format text NOT NULL,
    size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
    UNIQUE (image_id, width, height, format)
);
```

All image metadata P; spreadsheet only contains rights-check flags. Verify real subject, license, attribution, derivative rights and actual pixel dimensions. `original_url` may be null for team-owned photos; provenance/permission basis still mandatory. Store binaries outside PostgreSQL; paths private and map to permitted URLs in DTO. Approved cover target one per destination, gallery target three photos, not achieved. AI artwork decorative only, separate brand assets. Variant dimensions follow H (card 800x600, search 480x360, map 320x240, gallery 1600x900); no artificial upscaling. Do not expose unlicensed photo or fabricate creator. Public cover requires permission approved, reviewed date and descriptive alt text; otherwise placeholder, not wrong photo.

## 11. Corpus, preprocessing and retrieval metadata

```sql
CREATE TABLE corpus_snapshots (
    corpus_version text PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    manifest_sha256 char(64) NOT NULL,
    status text NOT NULL CHECK (status IN ('draft', 'frozen', 'retired')),
    notes text
);

CREATE TABLE corpus_members (
    corpus_version text NOT NULL REFERENCES corpus_snapshots,
    document_id text NOT NULL REFERENCES documents,
    document_version_id text NOT NULL,
    PRIMARY KEY (corpus_version, document_id),
    UNIQUE (corpus_version, document_version_id),
    FOREIGN KEY (document_id, document_version_id)
        REFERENCES document_versions (document_id, document_version_id)
);

CREATE TABLE preprocessing_configs (
    preprocessing_version text PRIMARY KEY,
    configuration jsonb NOT NULL,
    config_sha256 char(64) NOT NULL,
    git_commit text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE preprocessed_documents (
    document_version_id text NOT NULL REFERENCES document_versions,
    preprocessing_version text NOT NULL REFERENCES preprocessing_configs,
    tokens_path text NOT NULL,
    token_count integer NOT NULL CHECK (token_count >= 0),
    token_hash char(64) NOT NULL,
    PRIMARY KEY (document_version_id, preprocessing_version)
);

CREATE TABLE index_builds (
    index_version text PRIMARY KEY,
    corpus_version text NOT NULL REFERENCES corpus_snapshots,
    preprocessing_version text NOT NULL REFERENCES preprocessing_configs,
    status text NOT NULL CHECK (status IN ('pending', 'building', 'ready', 'failed', 'retired')),
    started_at timestamptz,
    completed_at timestamptz,
    build_duration_ms double precision CHECK (build_duration_ms >= 0),
    indexed_document_count integer CHECK (indexed_document_count >= 0),
    average_document_length double precision CHECK (average_document_length >= 0),
    vocabulary_size integer CHECK (vocabulary_size >= 0),
    configuration jsonb NOT NULL,
    git_commit text,
    environment jsonb,
    manifest_sha256 char(64),
    UNIQUE (index_version, corpus_version)
);

CREATE TABLE index_artifacts (
    artifact_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    index_version text NOT NULL REFERENCES index_builds,
    artifact_kind text NOT NULL,
    storage_path text NOT NULL,
    sha256 char(64) NOT NULL,
    size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
    UNIQUE (index_version, artifact_kind)
);
```

Python index artifacts, not PostgreSQL full-text ranking, implement the three algorithms. Proposed artifact logical fields: vocabulary term, document frequency, postings (document ID/version, term frequency, optional token positions), document lengths, TF-IDF weights and norms, global document count and average length. Store one posting per term/document, sorted deterministic IDs; df = distinct documents, tf = actual occurrence count, length = actual indexed token count. Artifact format and compression V; do not load untrusted serialized executable objects. Configuration records actual tokenizer, normalization, stopword set/hash, stemming/lemmatization choices, library versions and weighting formulas; none inferred from course names. Frozen membership and artifact hashes must be verified before activation. A snapshot must contain at most one version per document and only permitted content; rights revocation blocks serving affected snapshot, rebuild before reactivation. Maintain active index pointer in deployment configuration or separately approved registry. Count actual included documents; verify against manifest. Filter before destination grouping/pagination; maintain global IDF. Boolean NOT > AND > OR, operators parsed before preprocessing, no phrases/wildcards v1; rank and score null. TF-IDF cosine and BM25 raw finite descending scores, no probability interpretation. BM25 k1=1.5,b=.75 and default retrieval method provisional. Query results ephemeral unless benchmark; no raw personal search history default.

## 12. Benchmark queries, relevance judgments and evaluation

C: 50 judged IR queries, proposed category split 15 discovery, 10 history/architecture, 10 nature/culture, 10 visitor information, 5 multi-condition. Pool deduplicated documents from all three methods, review subset twice, adjudicate disagreements. Grades 0 irrelevant, 1 relevant, 2 highly relevant; null unjudged, absence outside pool. Grades 1/2 binary relevant. Freeze exact versions before experiments. Separate optional RAG benchmark.

```sql
CREATE TABLE query_sets (
    query_set_version text PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL CHECK (status IN ('draft', 'frozen', 'retired')),
    notes text
);

CREATE TABLE benchmark_queries (
    query_set_version text NOT NULL REFERENCES query_sets,
    query_id text NOT NULL,
    query_text text NOT NULL,
    category text NOT NULL,
    intent_notes text,
    boolean_expression text,
    PRIMARY KEY (query_set_version, query_id)
);

CREATE TABLE qrels_sets (
    qrels_version text PRIMARY KEY,
    query_set_version text NOT NULL REFERENCES query_sets,
    corpus_version text NOT NULL REFERENCES corpus_snapshots,
    pooling_configuration jsonb NOT NULL,
    grading_rubric text NOT NULL,
    status text NOT NULL CHECK (status IN ('draft', 'frozen', 'retired')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (qrels_version, query_set_version, corpus_version)
);

CREATE TABLE qrels (
    qrels_version text NOT NULL REFERENCES qrels_sets,
    query_id text NOT NULL,
    document_version_id text NOT NULL REFERENCES document_versions,
    grade smallint CHECK (grade BETWEEN 0 AND 2),
    adjudicated_at timestamptz,
    adjudicated_by text,
    notes text,
    PRIMARY KEY (qrels_version, query_id, document_version_id)
);

CREATE TABLE relevance_reviews (
    review_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    qrels_version text NOT NULL,
    query_id text NOT NULL,
    document_version_id text NOT NULL,
    reviewer_label text NOT NULL,
    grade smallint NOT NULL CHECK (grade BETWEEN 0 AND 2),
    reviewed_at timestamptz NOT NULL,
    rationale text,
    FOREIGN KEY (qrels_version, query_id, document_version_id)
        REFERENCES qrels (qrels_version, query_id, document_version_id),
    UNIQUE (qrels_version, query_id, document_version_id, reviewer_label)
);

CREATE TABLE evaluation_experiments (
    experiment_id text PRIMARY KEY,
    corpus_version text NOT NULL REFERENCES corpus_snapshots,
    index_version text NOT NULL,
    query_set_version text NOT NULL REFERENCES query_sets,
    qrels_version text NOT NULL,
    status text NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    git_commit text NOT NULL,
    environment jsonb NOT NULL,
    metric_definitions jsonb NOT NULL,
    cutoffs integer[] NOT NULL DEFAULT ARRAY[5, 10, 20],
    limitations text,
    FOREIGN KEY (index_version, corpus_version)
        REFERENCES index_builds (index_version, corpus_version),
    FOREIGN KEY (qrels_version, query_set_version, corpus_version)
        REFERENCES qrels_sets (qrels_version, query_set_version, corpus_version)
);

CREATE TABLE evaluation_runs (
    run_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    experiment_id text NOT NULL REFERENCES evaluation_experiments,
    method text NOT NULL CHECK (method IN ('boolean', 'tfidf', 'bm25')),
    method_configuration jsonb NOT NULL,
    repetition integer NOT NULL CHECK (repetition > 0),
    timing_protocol jsonb NOT NULL,
    status text NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    UNIQUE (experiment_id, method, repetition)
);

CREATE TABLE run_queries (
    run_id bigint NOT NULL REFERENCES evaluation_runs,
    query_id text NOT NULL,
    processed_terms text[],
    boolean_expression text,
    total_documents integer CHECK (total_documents >= 0),
    retrieval_time_ms double precision CHECK (retrieval_time_ms >= 0),
    ordering text NOT NULL,
    status text NOT NULL CHECK (status IN ('success', 'error')),
    error_code text,
    PRIMARY KEY (run_id, query_id)
);

CREATE TABLE run_results (
    run_id bigint NOT NULL,
    query_id text NOT NULL,
    document_version_id text NOT NULL REFERENCES document_versions,
    position integer NOT NULL CHECK (position > 0),
    rank integer CHECK (rank > 0),
    score double precision,
    PRIMARY KEY (run_id, query_id, document_version_id),
    UNIQUE (run_id, query_id, position),
    FOREIGN KEY (run_id, query_id)
        REFERENCES run_queries (run_id, query_id)
);

CREATE TABLE metric_values (
    metric_value_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    run_id bigint NOT NULL REFERENCES evaluation_runs,
    query_id text,
    category text,
    metric text NOT NULL,
    cutoff integer CHECK (cutoff > 0),
    aggregation text NOT NULL,
    value double precision,
    unit text NOT NULL,
    evaluated_query_count integer CHECK (evaluated_query_count >= 0),
    excluded_query_count integer CHECK (excluded_query_count >= 0),
    judged_count integer CHECK (judged_count >= 0),
    unjudged_count integer CHECK (unjudged_count >= 0),
    known_relevant_count integer CHECK (known_relevant_count >= 0),
    judgment_coverage double precision CHECK (judgment_coverage BETWEEN 0 AND 1),
    unavailable_reason text,
    CHECK (value IS NOT NULL OR unavailable_reason IS NOT NULL)
);
```

Cross-table validation required: qrels query belongs to qrels set query version and document belongs to its corpus; run query belongs to experiment query set; run result version belongs to experiment corpus; metric query belongs to run query set. Enforce with transactional validator or additional composite FKs/triggers during migration review. All floats must be finite (application validation plus explicit database checks in final migration). Boolean run results contain null rank/score, position is deterministic presentation order, full set retained for full-set metrics. Ranked results have true rank/score, deterministic ties. Failed run queries not represented as empty successes. Preserve raw actual timings including repetition and warm/cold boundaries. Add uniqueness for metric logical key including nullable query/category/cutoff after PostgreSQL version choice; no duplicate aggregate rows. Freeze completed experiment configs and results; reruns use new run/experiment identity according to recorded config. Store raw exports only with permission, protect CSV injection.

| Metric                  | Unit / convention                                                           |
| ----------------------- | --------------------------------------------------------------------------- |
| precision@K             | ratio, relevant top K / K                                                   |
| recall@K                | ratio, relevant top K / known relevant pool; disclose incompleteness        |
| F1@K                    | harmonic mean of P and R                                                    |
| AP@K, MAP@K             | denominator V; candidate min(K, known relevant total)                       |
| NDCG@K                  | graded; gain 2^grade - 1 and log2(i+1) discount candidate V                 |
| MRR@K                   | reciprocal rank of first relevant, mean across eligible queries             |
| Boolean full-set P/R/F1 | cutoff null, actual set; ranked metrics omitted unless explicitly justified |
| latency/build duration  | milliseconds, actual timing protocol and sample count                       |
| index size              | bytes from actual artifacts                                                 |

Unjudged handling, zero-relevant cases, F1 aggregation, AP denominator, exact MRR cutoff and rubric/adjudication procedure V. Recommend macro mean per-query F1, pooled metrics treating unjudged as nonrelevant with explicit coverage, null/omit undefined ratios and disclose excluded counts; these are not approved formulas. No live quality metric for arbitrary unjudged queries. Do not compare scores between algorithms as if same scale. `metric_values.value` null means not available, measured zero is valid. Benchmark exports must include query set, qrels, corpus and index identifiers plus configuration and environment. Usability metrics (SUS, SEQ, task completion) are a separate study; do not store as retrieval performance or include personally identifying participant data.

## 13. Optional public features — separate scope

SR-01 withdraws the proposed `users` and `user_favorites` tables and all visitor-account, OAuth, session, favorite, saved-search and account-sync data requirements. No such tables or migrations have been implemented. The remaining active proposed schema contains 35 table definitions in sections 4–12; this is a documentation count, not a deployed database count. No research-team identity table is currently defined; any future reviewer attribution must be scoped separately and must not be modeled as a public visitor account.

Ask Angkor is scoped to one question and one answer in current-page memory. Do not persist conversation identifiers, question history or answer history. RAG benchmark tables remain future proposals subject to their separate approval and data-minimization review.

## 14. API mapping and derived statistics

| API field / endpoint                | Source                                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| /destinations, /featured            | destinations + categories/districts + permitted cover; published verified only               |
| coordinates                         | verified latitude/longitude pair, otherwise null                                             |
| visitor_information                 | visitor_information + reviewed destination_facts/evidence                                    |
| sections, highlights                | ordered verified destination_facts with exact passage links                                  |
| /documents                          | documents + explicitly selected document_versions + publisher + latest applicable permission |
| document_version_id, version_number | immutable document_versions                                                                  |
| evidence_refs                       | fact_evidence or actual retrieval match, permission-filtered passages                        |
| destination_ids                     | verified destination_documents association joined to eligible destinations                   |
| passage_count                       | count exact version passages, null if not extracted/unknown                                  |
| /search, /compare                   | selected Python index and live request, not fabricated stored ranks                          |
| total_documents                     | unique matching doc IDs after applicable filters                                             |
| total_destinations                  | unique eligible linked destinations after filters                                            |
| matching_document_count             | distinct matched docs per destination                                                        |
| best_document_id, score             | max matching doc score ranked methods, deterministic tie; Boolean score null                 |
| /evaluation/experiments             | evaluation_experiments + actual runs/configs/metrics                                         |
| /project/statistics                 | targets separately configured; actual counts derived from eligible records                   |
| /corpus/statistics                  | corpus_members and selected index_builds, distinct IDs, versioned denominator                |
| /system/capabilities                | runtime readiness and feature config, not assumed from schema existence                      |

API snake_case to frontend camelCase in service DTO mapping only. Public metadata excludes internal reviewer labels, raw file paths, permission evidence containing personal details and credentials. Never expose restricted content merely because a historical version or benchmark references it. Error statuses and request IDs follow API_CONTRACT.md; not-found and unavailable distinct from empty lists. Exact snapshot replay needs active permission and available artifact, 409 if unavailable per proposed API. API contract is not yet implemented.

## 15. Import, validation and publication workflow

1. Hash workbook bytes, create import batch and preserve source sheet/row/cells. Read formulas separately where present; summary counts are not authoritative.
2. Reject duplicate candidate IDs in one sheet, check source slot consistency, record conflicts and missing values, normalize whitespace without changing factual text.
3. Review candidate identity, geographic scope, category, duplicate warnings and actual location. Assign permanent destination ID after acceptance; retain candidate mapping. Do not auto-promote 125 candidates into 100 verified rows.
4. Resolve source URL leads to canonical document identity; validate publisher and destination relevance, actual contents and independent-source requirements. Review processing/storage/index/display/RAG permissions separately before fetching or retaining text as applicable.
5. Extract permitted content, record actual retrieval/event time and extraction version; hash original text and create immutable version. Segment with recorded offsets and provenance. Link only substantively relevant destinations and verified claims.
6. Review genuine photographs and rights, store approved variants, validate location and visitor facts. Promote only after documented reviewer decision; unresolved values remain null. Publish via transaction; no fake verified dates. Whether missing approved cover blocks publication or uses explicit placeholder is V; do not invent photo.
7. Freeze eligible corpus, build indexes, verify hashes and counts, activate atomically. Index shared documents once. On withdrawn/restricted source, suppress public content and affected retrieval until safe rebuild; retain allowed provenance only.
8. Freeze query set and qrels, run experiments, validate metric definitions and publish actual measured values. Core public UI never substitutes mock data for unavailable production API.

### Missing-value and validation rules

| Input                          | Handling                                                            |
| ------------------------------ | ------------------------------------------------------------------- |
| Blank, To verify, Not reviewed | Null or explicit pending status as appropriate; preserve raw cell   |
| No in existing check column    | Raw negative check flag, not proof of rejection or completed review |
| Empty URL slot                 | No document record created                                          |
| Source count reported          | Audit field only, recompute from distinct eligible reviewed docs    |
| Missing fee                    | Null, not zero/free                                                 |
| Missing coordinates            | Null pair, no guessed marker                                        |
| Missing publisher/date         | Null unless independently verified; do not use import date          |
| Missing text                   | No searchable content; no synthetic excerpt                         |
| Missing grade                  | Null unjudged or no pool row, never automatic grade 0               |
| Missing score                  | Null Boolean/unavailable; never fake zero                           |
| Duplicate URL                  | Review canonical identity and shared associations                   |
| Restricted source              | Fail closed for processing/index/display/RAG individually           |

## 16. Recommended database indexes and integrity gate

```sql
CREATE INDEX destinations_public_category_district
    ON destinations (category_id, district_id, destination_id)
    WHERE publication_status = 'published';

CREATE INDEX destination_documents_document
    ON destination_documents (document_id, destination_id);

CREATE INDEX document_versions_hash
    ON document_versions (content_hash);

CREATE INDEX document_permission_reviews_latest
    ON document_permission_reviews (document_version_id, reviewed_at DESC, review_id DESC);

CREATE INDEX fact_evidence_passage
    ON fact_evidence (passage_id);

CREATE INDEX destination_facts_active
    ON destination_facts (destination_id, field_key, sort_order)
    WHERE superseded_at IS NULL;

CREATE INDEX qrels_document_version
    ON qrels (document_version_id);
```

Primary/unique constraints already create indexes; avoid duplicates. Inspect actual query plans before adding further indexes. No database search index replaces custom IR engine. Example audit query (candidate schema, not executed):

```sql
SELECT
    COUNT(*) AS populated_slots,
    COUNT(DISTINCT source_url) AS distinct_literal_urls
FROM research_source_slots
WHERE NULLIF(BTRIM(source_url), '') IS NOT NULL;
```

Acceptance tests: staging import idempotency and conflict preservation; candidate ID mapping; duplicate source deduplication; no orphan FKs; exact passage substring and version resolution; rights revocation; invalid coordinate rejection and unverified map exclusion; zero/free vs null fee; no publication of pending destination; one eligible cover; one version per document per corpus; no stale active index; qrels membership and unjudged preservation; Boolean null rank/score; rank/position distinction; finite numeric results; metric units and null reasons; actual export reconciliation; access restrictions and optional user ownership. Run migrations in disposable PostgreSQL first, then integration tests against real API and Python retrieval; no production destructive operation without approval.

## 17. Open decisions and limitations

- Spreadsheet baseline proposed, not approved as canonical; reconcile all snapshots, especially extraction status. No final 72-column master available in inspected files.
- Final categories/district registry, slug policy, permanent ID allocation, candidate promotion thresholds, source independence and verification reviewer process pending.
- Document type/language/format taxonomy, canonical URL/hash policy, extraction line protocol, immutable segmentation and permission retention/revocation details pending.
- SQL is proposed; cross-table validation, nonblank strings, finite floats, metric uniqueness, audit history and immutable snapshot enforcement require migration-level implementation and tests. PostgreSQL version and migration tooling not chosen here.
- Image storage/derivative rights, publication gate for missing cover, field-level evidence registry and complex fee representation pending.
- Index artifact format, active pointer, preprocessing and weighting variants, BM25 parameters/default, evaluation metric edge cases and pooling rubric pending.
- Local RAG runtime and usability-study persistence remain outside this frontend task. Visitor feedback is out of scope by SR-02. Visitor accounts and favorites remain out of scope by SR-01.
- The source audit counts populated cells only. No external URL content, geographic facts, source rights, PostgreSQL DDL, API integration or actual retrieval results have been verified. No source workbook modified. No real database created.

Maintain four-space indentation, meaningful newlines, SQL clauses on separate lines and no compressed source. Update this dictionary, API contract and implementation plan together only after approved schema changes. Follow AGENTS.md for scope, testing and reporting.

### P04-02 development catalogue data note

The 24 Explore development candidates are an owner-supplied extraction of `Destination Master` dated 2026-11-19. All records remain Research In Progress with all stated verification/review flags false and `ready_for_import=false`. Seven records contain one of the five recorded district labels; all other district values stay null. The corresponding fixture module retains these statuses and does not promote candidates into production. These records, the development-only district label mapping and temporary Commons image metadata are not API IDs or verified production facts. The production category/district identifier mapping and endpoint contract remain unresolved.

### P04-03 development coordinates

The 24 preliminary coordinate pairs/null values in the Explore development fixture were supplied from the owner's `Destination Master` columns X (latitude) and Y (longitude), extraction date 2026-11-19. Twenty-two records have finite range-valid pairs; DEST064 and DEST079 remain null. They are marked preliminary, never location-verified, and the map eligibility helper admits them only for the explicit development mock source. The first curated page contains 12 located records; page two adds 10. Production map eligibility requires a verified coordinate status from the API boundary, which is not implemented or available. These coordinates do not establish location scope or publication verification.

### P04-04 destination details projection

The details development provider adapts those same 24 candidate records by their exact existing slugs. It presently has the existing English/Khmer names, canonical category/display label, summary, recorded province/district, preliminary coordinates, and the existing cover image/credit metadata where available. It has no additional image gallery, historical or cultural narrative, visitor information, destination source-reference list, or verified-date value. Those fields remain null/empty rather than being inferred from category, image attribution, or general knowledge. The current source descriptions and coordinates remain preliminary candidate data, not independently verified public facts. The proposed detail endpoint and field-level evidence mapping are not approved/implemented; production details are unavailable, with no mock fallback.
