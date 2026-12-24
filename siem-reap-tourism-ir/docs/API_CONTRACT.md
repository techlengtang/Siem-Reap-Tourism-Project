# Beyond Angkor — API Contract

**Version:** 1.0 (proposed wire contract; backend approval pending)  
**Date:** 18 November 2026  
**Project:** Siem Reap Tourism Information Retrieval and Question Answering System  
**Location:** `docs/API_CONTRACT.md`

## 1. Authority and scope

Basis: `DESIGN_GUIDELINES.md` Groups A–L, root `AGENTS.md`, and `FRONTEND_ARCHITECTURE.md` (all reviewed). Confirmed requirements are marked **C**; proposed implementation contracts are **P**; unresolved decisions are **V**. Unless expressly marked C, every endpoint, field, enum, limit and wire example below is P and requires backend agreement. This document does not authorize implementation of optional features or changes to existing approved routes. Examples are synthetic contract fixtures, not verified tourism facts or measured results.

**C:** English-first, Siem Reap province only, no hotels/restaurants, no Wikipedia factual corpus. Target 100 verified destinations and approximately 300 unique supporting documents, not achieved counts. Public core discovery, custom Python Boolean, TF-IDF cosine and BM25, evidence and benchmark evaluation. PostgreSQL and FastAPI own authoritative data. The visitor application is public and does not use visitor authentication. Optional local RAG follows core IR. No frontend official ranking or direct database access.

## 2. Transport and common conventions

**P:** HTTPS in production; JSON UTF-8; API prefix `/api/v1`; GET for reads, POST for comparison and optional operations, PUT for idempotent favorite creation, DELETE for removal. Paths in endpoint tables are relative to the prefix unless expressly stated. API JSON snake_case, frontend domain objects camelCase. ISO 8601 UTC timestamps, YYYY-MM-DD for dates without time, stable string IDs, explicit null for unknown scalar data, empty arrays for known empty collections. IDs are opaque to clients. Return 200 for successful reads including empty collections, 201 for new resources where applicable, 204 for successful bodyless operations. Reject malformed or unsupported parameters rather than silently substituting an algorithm. Encode URL query strings using the HTTP client. No secrets in URL parameters or VITE variables.

**P:** Successful responses use endpoint-specific objects; collections use `items` and `pagination` (search uses `results`). Errors use the common error object in section 11. Request tracing via `X-Request-ID` response header. Public cache policy must respect content version and permission changes; sensitive or non-cacheable responses use `Cache-Control: no-store`. Pin a consistent corpus/index snapshot per retrieval request.

### 2.1 Pagination

| Parameter | Type    | Proposed behavior                                                            |
| --------- | ------- | ---------------------------------------------------------------------------- |
| page      | integer | One-based, default 1                                                         |
| limit     | integer | Catalogue 12, search 10, document library 20; search documents may use 20/50 |
| sort      | enum    | Endpoint-specific, stable ID tie-break                                       |

Maximum list limit 50 proposed. Reject invalid or excessive values with 422. A page beyond the end returns an empty list and actual totals. Reset page when input/filter/method/type changes. Stable ordering for a fixed snapshot; catalogue changes between requests may alter pages. No fabricated totals.

```json
{
    "items": [],
    "pagination": {
        "page": 1,
        "limit": 12,
        "total_items": 0,
        "total_pages": 0,
        "has_next": false,
        "has_previous": false
    }
}
```

## 3. Endpoint register and reconciliation

| Method | Path                                            | Scope           | Service            |
| ------ | ----------------------------------------------- | --------------- | ------------------ |
| GET    | /destinations                                   | Core            | destinationService |
| GET    | /destinations/featured                          | Core candidate  | destinationService |
| GET    | /destinations/{slug}                            | Core            | destinationService |
| GET    | /categories                                     | Core            | destinationService |
| GET    | /districts                                      | Core candidate  | destinationService |
| GET    | /search                                         | Core            | searchService      |
| POST   | /compare                                        | Core            | compareService     |
| GET    | /documents                                      | Core            | documentService    |
| GET    | /documents/{document_id}                        | Core            | documentService    |
| GET    | /documents/{document_id}/versions               | Core candidate  | documentService    |
| GET    | /documents/{document_id}/passages               | Core            | documentService    |
| GET    | /passages/{passage_id}                          | Core            | documentService    |
| GET    | /project/statistics                             | Supporting      | projectService     |
| GET    | /corpus/statistics                              | Supporting      | projectService     |
| GET    | /publishers                                     | Supporting      | projectService     |
| GET    | /evaluation/experiments                         | Core benchmark  | evaluationService  |
| GET    | /evaluation/experiments/{experiment_id}         | Core benchmark  | evaluationService  |
| GET    | /evaluation/experiments/{experiment_id}/metrics | Core benchmark  | evaluationService  |
| GET    | /evaluation/experiments/{experiment_id}/queries | Core benchmark  | evaluationService  |
| GET    | /evaluation/experiments/{experiment_id}/qrels   | Core benchmark  | evaluationService  |
| GET    | /evaluation/experiments/{experiment_id}/export  | Core benchmark  | evaluationService  |
| GET    | /system/capabilities                            | Core supporting | systemService      |
| GET    | /health (root)                                  | Operational     | systemService      |
| GET    | /ready (root)                                   | Operational     | systemService      |

**V:** L proposes `/evaluation`, `/capabilities`, `/health` under the API prefix; G8/G10 favor experiment-specific endpoints, `/api/v1/system/capabilities`, root `/health` and `/ready`. This draft selects the latter without adding duplicate aliases. Confirm before code integration. `systemService` consolidates candidate `healthService` responsibilities. Featured/district/version endpoints are proposed additions supporting already approved UI, not independent feature commitments.

## 4. Destination catalogue

**C:** Explore is catalogue browsing, not ranked IR. Published records verified; real photos with permission only; coordinates never guessed. Featured six curated verified records. Missing fee is not free. Map must have list alternative.

`GET /destinations`: `q` (literal catalogue name/metadata search), `category`, `district` (stable taxonomy IDs), `has_coordinates` (boolean), `sort` (`curated`, `name_asc`, `name_desc`), `page`, `limit`. Default curated; only supported actual taxonomy. Omitted filters mean unrestricted; combined filters AND. Proposed map mode uses `has_coordinates=true` and paginated results; no assumption that first page covers all markers. Fetch bounded pages or agree a lightweight marker endpoint later. No separate ranking here.

`GET /destinations/featured?limit=6`: curated order, same summary shape; return fewer if insufficient verified records. `/categories` and `/districts`: `items` of `id`, `name`, `destination_count`; actual counts only.

### 4.1 Destination summary schema (illustrative fixture)

```json
{
    "destination_id": "DEST001",
    "slug": "fixture-destination",
    "name_en": "Fixture destination",
    "name_km": null,
    "category": {
        "id": "fixture-category",
        "name": "Fixture category"
    },
    "district": null,
    "summary": null,
    "coordinates": null,
    "cover_image": null,
    "verification_status": "pending",
    "verified_at": null
}
```

Fixture is not eligible for public listing. `district` nullable `{id,name}`; coordinates nullable `{latitude,longitude}` decimal degrees WGS84, latitude -90..90, longitude -180..180 and verified within scope. Names/slug strings; IDs permanent, slugs stable or explicit redirects. Summary nullable string. Verification enum proposed `pending|verified|rejected`; verified_at nullable timestamp. Only published verified destinations returned by public provider.

### 4.2 Detail endpoint

`GET /destinations/{slug}` returns summary fields plus `overview`, `history`, `highlights`, `address`, `visitor_information`, `images`, `sections`, `related_destinations`, `updated_at`. Overview/history/address nullable string; highlights array of strings; related destinations array of summaries (up to three). Sections array of `{section_id, heading, text, evidence_refs}`; text nullable, references exact versions; avoid contradictory duplication between sections and overview/history. Visitor information proposed object:

```json
{
    "opening_hours": null,
    "entrance_fee": null,
    "best_time_to_visit": null,
    "visitor_notes": null,
    "directions_url": null,
    "verified_at": null,
    "evidence_refs": []
}
```

Hours nullable string preserving known conditions; fee nullable object `{amount,currency,notes}` with amount nullable nonnegative number and ISO currency when known; zero only explicitly verified free. No live availability promises. Field-level verification and evidence associations require final data dictionary. Directions URL nullable validated HTTPS URL. 404 missing/unpublished slug.

Image schema: `image_id`, `url`, `alt_text`, `caption` nullable, `width`, `height`, `focal_x`, `focal_y` nullable normalized 0..1, `is_cover`, `sort_order`, `variants` array of `{url,width,height,format}`, `attribution` object `{creator,publisher,source_page_url,license_type,license_url}`. Publish only permission-approved variants; omit unlicensed assets. No binary data in JSON.

P04-04 frontend status: this endpoint remains a proposed contract and is not integrated. The current detail service returns development fixtures only for explicit Vite development mock mode; API mode reports unavailable and does not fall back to fixtures. Wire-field mapping, field-level verification/evidence, source-reference identity and publication permissions must be agreed before production integration. The development photo attribution metadata is not a destination evidence reference.

## 5. Retrieval search

`GET /search` executes one selected method only.

| Parameter | Type / accepted values                                  | Default / constraints                       |
| --------- | ------------------------------------------------------- | ------------------------------------------- |
| q         | string                                                  | Required, nonblank; max 1000 chars proposed |
| method    | boolean, tfidf, bm25                                    | bm25 provisional, subject to evaluation     |
| type      | destinations, documents                                 | destinations                                |
| category  | taxonomy ID                                             | optional                                    |
| district  | taxonomy ID                                             | optional                                    |
| publisher | publisher ID                                            | optional                                    |
| doc_type  | document type ID                                        | optional                                    |
| sort      | relevance, name_asc, name_desc, most_matching_documents | relevance; last option destinations only    |
| page      | integer                                                 | 1                                           |
| limit     | integer                                                 | 10; document view 10/20/50                  |

Frontend URL `docType` maps to API `doc_type`. Preserve original q. Proposed scalar filters only, AND across fields; multi-select encoding not approved. Document filter type differs from file format. Date/score filters deferred. Reject incompatible sort/type; for Boolean `relevance` resolves to explicitly labeled alphabetical ordering, not a relevance rank.

### 5.1 Processing and ranking (C)

1. Validate input and method, select immutable published index/corpus versions.
2. Parse Boolean syntax before stopword removal; preprocess using actual indexed pipeline. Never invent processed terms.
3. Retrieve original documents using custom backend method. Apply publisher/type and destination relationship filters before aggregation/pagination (without recomputing global IDF). Category/district must match the same eligible destination association. NOT complements the eligible searchable document universe; filter intersection equivalent when using fixed global index.
4. Count unique matching documents and eligible linked destinations. One shared document indexed once. Group by destination ID, maximum matching document score for ranked methods, deterministic ties; documents without eligible published destination links may appear in document view if permitted, not destination view. Group before pagination. Proposed tie-break normalized title then stable ID. No duplicates across pages for fixed snapshot.
5. Return evidence only from actual matched original text that may be displayed. Pure negative Boolean matches can have no positive matched terms or highlight spans. Preserve original wording, omit fabricated excerpts.

### 5.2 Search response schema

```json
{
    "query": "fixture query",
    "method": "bm25",
    "result_type": "destinations",
    "processed_terms": [],
    "boolean_expression": null,
    "ordering": "score_desc",
    "corpus_version": "CORPUS-V001",
    "index_version": "IDX-001",
    "preprocessing_version": "fixture-version",
    "total_documents": 0,
    "total_destinations": 0,
    "retrieval_time_ms": null,
    "pagination": {
        "page": 1,
        "limit": 10,
        "total_items": 0,
        "total_pages": 0,
        "has_next": false,
        "has_previous": false
    },
    "results": []
}
```

Synthetic empty fixture only; production timing required for completed retrieval, finite nonnegative milliseconds. Actual `processed_terms` array of strings in pipeline order. `ordering` enum proposed `score_desc|name_asc|name_desc|matching_documents_desc`; `boolean_expression` nullable string. Errors not represented as empty results. If preprocessing has no searchable terms, proposed 422 `NO_SEARCHABLE_TERMS` (except valid Boolean cases whose semantics remain defined). No silent fallback. All ranks refer to canonical retrieval order independent of presentation sorting; `position` is displayed global one-based position. Boolean rank and score null.

| Result variant | Required fields and types                                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Destination    | `destination` summary, `rank` integer/null, `position` integer, `score` number/null, `matching_document_count` integer, `best_document_id` string/null, `evidence` EvidenceReference[] |
| Document       | `document` DocumentSummary, `destination_ids` string[], `rank` integer/null, `position` integer, `score` number/null, `evidence` EvidenceReference[]                                   |

Document summaries defined in section 8. `page` response fields in pagination only; DTO mapping to frontend models explicit. Ranked scores raw finite numbers, UI four decimals; Boolean score null, never 0 as placeholder. Search results must not imply score is a probability or comparable across methods. Matching-document expansion: proposed `GET /search` with `type=documents` plus `destination_id` optional exact ID constrained to current filters, same query/method/snapshot; validate snapshot availability rather than silently using changed index when exact evidence requested. Snapshot replay parameter `index_version` proposed optional; 409 if unavailable.

## 6. Algorithm contracts

### 6.1 Boolean Retrieval

**C:** AND, OR, NOT, parentheses; NOT > AND > OR; no phrase or wildcard syntax v1. Exact backend parser, not frontend evaluation. Proposed grammar (explicit operators required; case-insensitive reserved operators, no implicit AND):

```text
expression  := or_expression
or_expression := and_expression (OR and_expression)*
and_expression := unary_expression (AND unary_expression)*
unary_expression := NOT unary_expression | primary
primary := TERM | '(' expression ')'
```

TERM tokenization and reserved literal word behavior require validation against preprocessing; reject quotes and wildcard syntax if unsupported. Parse first, normalize operands second. Proposed stopword-only operand produces explicit `NO_SEARCHABLE_TERMS`, not silent deletion. Unknown vocabulary terms resolve to empty posting sets. Boolean NOT uses document universe at selected index snapshot; no score or inherent rank. Alphabetical list order deterministic. Errors include operator/token position if available, without exposing internals.

### 6.2 TF-IDF with cosine similarity

**C:** Custom implementation, shared preprocessing, descending cosine similarity. Formula: cosine(q,d) = dot(q,d)/(norm(q)*norm(d)). **V:** TF scaling, IDF smoothing, vocabulary, vector normalization, zero norm and positive-match threshold must be approved in retrieval methodology. Proposed exclude zero-norm queries with clear validation and omit nonmatching zero similarity documents. Expose actual configuration and processed terms; do not invent weights.

### 6.3 BM25

**C:** Custom BM25, descending raw score. Candidate k1=1.5, b=0.75; default method subject to benchmark. Standard candidate formula sum over query terms of IDF(t) * tf(t,d)_(k1+1)/(tf(t,d)+k1_(1-b+b*dl/avgdl)). **V:** exact IDF variant, repeated query-term handling, matching threshold, empty corpus behavior and average length computation require backend agreement; report actual formula/configuration. Filters must not alter global corpus statistics. No user parameter tuning in core v1. Empty/unready index returns 503, not fake zero metrics.

## 7. Algorithm comparison

`POST /compare` (read-only computation; not automatically retried without bounded service policy). Same corpus/index/preprocessing and document-level results. K 5/10/20 default 10. Boolean auto conversion AND default, OR or explicit custom expression. Ranked methods use original natural query. Show actual transformed Boolean expression and disclose semantic differences. Proposed request:

```json
{
    "query": "fixture query",
    "top_k": 10,
    "boolean": {
        "mode": "and",
        "expression": null
    },
    "filters": {
        "category": null,
        "district": null,
        "publisher": null,
        "doc_type": null
    }
}
```

`mode` enum and/or/custom; custom requires valid expression, other modes expression null. Automatic conversion uses actual normalized valid operands with explicit operators; operator escaping/token transformation policy pending. Validate shared query and parameters before retrieval; method-specific syntax failure may be reported independently. All methods must be explicit, no fallback.

Response fields: `query`, `top_k`, `corpus_version`, `index_version`, `preprocessing_version`, `methods` object keyed boolean/tfidf/bm25, `overlap` nullable, `warnings` array of `{code,message}`. Each method uses discriminated result shape: `status=success` with `query`, `processed_terms`, `boolean_expression`, `ordering`, `total_documents`, `displayed_count`, `retrieval_time_ms`, version fields and `results` document result array; `status=error` with common error and no fake result array. HTTP 200 for completed partial comparison, 422 invalid shared request, 503 all methods unavailable. Display partial failure explicitly; suppress cross-method overlap if versions mismatch or methods fail.

```json
{
    "status": "error",
    "error": {
        "code": "INDEX_UNAVAILABLE",
        "message": "This retrieval method is temporarily unavailable.",
        "request_id": "fixture-request",
        "retryable": true,
        "details": []
    }
}
```

Overlap uses unique document IDs in displayed sets (not destination IDs), pairwise intersection counts and Jaccard = intersection/union; null when both sets empty. Proposed `overlap.pairs` array `{method_a,method_b,intersection_count,union_count,jaccard}` and `all_three_count` integer. Rank movement only TF-IDF/BM25 and common documents, not Boolean. Live results have no precision/recall/F1/MAP/NDCG without judged query evidence; benchmark distinct. CSV export of live results may be generated from actual returned data with query, method, ordering, rank, score, versions and K; no live quality metrics.

## 8. Documents, passages and citations

**C:** Separate corpus and destination master. Many-to-many links, shared document indexed once. Verification, access, indexing and permissions separate. Preserve original and preprocessed text separately. Exact version evidence; never silently substitute a newer version. No raw HTML rendering or unauthorized excerpts.

`GET /documents`: metadata browse `q`, `destination_id`, `publisher`, `doc_type`, `format`, `sort` (`recent_added`, `name_asc`, `recent_verified`), page/limit. `q` metadata only; hand off full-text queries to search. Public responses only allowed metadata. Document summary fields:

| Field                                   | Type                                         |
| --------------------------------------- | -------------------------------------------- |
| document_id, document_version_id, title | string                                       |
| publisher                               | `{id,name}` or null                          |
| author                                  | string/null                                  |
| source_url, canonical_url               | validated URL or null where restricted       |
| doc_type, format, language              | string (taxonomy/MIME convention pending)    |
| publication_date                        | date/null                                    |
| retrieved_at, verified_at               | timestamp/null                               |
| description                             | string/null                                  |
| word_count, passage_count               | integer/null                                 |
| verification_status                     | pending, verified, rejected                  |
| access_status                           | accessible, unavailable, restricted, unknown |
| indexing_status                         | pending, indexed, failed, excluded           |
| display_permission                      | full_text, excerpts, link_only, restricted   |
| indexing_permitted, rag_permitted       | boolean/null (unknown not permitted)         |
| destination_ids                         | string[]                                     |

Version IDs candidate DOC001-V001; passage DOC001-V001-P004. Canonical URL and internal IDs prevent duplicate indexing; exact dedup and hash policy pending. `GET /documents/{document_id}?version=1` returns summary plus `version_number`, `content_hash` (nullable if public disclosure allowed), `content` (nullable original text, full-text permission only), `headings` array, `related_destinations` summaries. Omitted version uses latest publicly permitted version; explicit unavailable version 404/403 as appropriate; no fallback. `/versions` list publicly visible version metadata, `/passages?version=1&page=1&limit=20` list permission-filtered passages, `/passages/{passage_id}` resolves exact passage. Proposed technical inspector `GET /documents/{document_id}?version=1&view=technical` returns authorized preprocessing metadata and tokens only if permission allows derived content disclosure. Never assume indexing permission grants display rights.

### 8.1 EvidenceReference and Passage schemas

```json
{
    "document_id": "DOC001",
    "document_version_id": "DOC001-V001",
    "version_number": 1,
    "passage_id": "DOC001-V001-P004",
    "document_title": "Fixture document",
    "publisher": null,
    "source_url": null,
    "excerpt": null,
    "matched_terms": [],
    "highlight_spans": [],
    "location": {
        "page_start": null,
        "page_end": null,
        "line_start": null,
        "line_end": null,
        "heading": null
    },
    "verified_at": null,
    "display_permission": "link_only"
}
```

Fixture IDs only. Exact reader link `/documents/DOC001?version=1#passage-P004`; frontend derives link from validated ID/version, not arbitrary HTML. Passage adds `passage_order` integer, `text` nullable original permitted text, `char_start`, `char_end` nullable offsets into exact extracted version. Proposed offsets Unicode code points, zero-based half-open ranges; highlight spans `{start,end,term}` relative to excerpt; frontend must map code points to JS indices correctly. Page and extracted line references are one-based inclusive and must not be conflated. Null excerpt when unauthorized; no highlight spans then. Cite only resolved eligible sources; no fictional page numbers, links or quotations.

## 9. Project statistics and benchmark evaluation

`GET /project/statistics`: `destination_target`, `document_target`, `verified_destination_count`, `unique_document_count`, `indexed_document_count`, `verified_cover_count`, `updated_at`; targets separate from actuals; unknown counts null. `/corpus/statistics`: corpus/index versions, counts by publisher/type/format, passage/word counts and last update, actual scope and limitations. `/publishers`: paginated public publisher records `{publisher_id,name,website_url,document_count}`. Counts must state denominators and snapshot; count unique docs, not associations.

### 9.1 Benchmark protocol (C)

50 IR queries, pooled deduplicated document judgments grades 0/1/2 (1 and 2 binary relevant); unjudged distinct from 0. Known-pool recall limitations disclosed. Candidate category split 15 discovery, 10 history/architecture, 10 nature/culture, 10 visitor information, 5 multi-condition. Two reviewers on subset; agreement/adjudication procedure pending. Same corpus/index/configuration across comparable runs; record query set and qrels versions, environment and Git commit. Separate optional 50-question RAG evaluation. No measured quality without actual judgments and experiment.

| Metric                  | Definition / required disclosure                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| P@K                     | relevant retrieved in first K / K, even fewer returned                                        |
| Recall@K                | relevant retrieved / known relevant pool                                                      |
| F1@K                    | harmonic mean of P and R                                                                      |
| AP@K / MAP@K            | sum P@i at relevant ranks, denominator pending; mean across eligible queries                  |
| NDCG@K                  | DCG/ideal DCG using graded gain; proposed gain 2^grade-1 and log2(i+1) discount               |
| MRR@K                   | mean reciprocal rank of first relevant, zero if none in top K                                 |
| Boolean full-set P/R/F1 | actual returned set, not arbitrary ranked order                                               |
| Performance             | retrieval latency, index build duration, index size; measurement boundaries and repeated runs |

**V:** AP denominator (recommend min(K, known relevant total)), macro F1 (recommend mean per-query F1), treatment of unjudged for metrics (recommend treat as nonrelevant for pooled metric computation but report judging coverage separately), no relevant queries (recommend null/omit undefined recall/AP/NDCG and report denominator), exact Boolean ranked metric policy (recommend omit unless explicit arbitrary order experiment), gain and MRR cutoff require approval before benchmark. Do not implement recommendations as already confirmed.

### 9.2 Experiment endpoints

`GET /evaluation/experiments?page=1&limit=20`: list experiment metadata. `/experiments/{id}` exact experiment, no silent latest substitution. Experiment fields: `experiment_id`, `corpus_version`, `index_version`, `query_set_version`, `qrels_version`, `preprocessing_version`, `status` (pending/running/completed/failed), `created_at`, `completed_at` nullable, `git_commit`, `environment`, `method_configurations`, `metric_definitions`, `limitations`, `query_count`, `cutoffs` integer[]. Environment includes actual CPU/RAM/OS/runtime and timing protocol, no secrets. Configuration includes actual TF-IDF variant, BM25 k1/b/IDF, Boolean parser version. No results for unfinished runs unless explicitly labeled partial.

`/metrics?method=bm25&k=10&category=` returns rows and aggregate definitions, filter optional; K 5/10/20. Proposed row schema:

```json
{
    "method": "bm25",
    "metric": "precision",
    "cutoff": 10,
    "value": null,
    "unit": "ratio",
    "aggregation": "macro",
    "evaluated_query_count": 0,
    "excluded_query_count": 0,
    "judgment_coverage": null,
    "unavailable_reason": "Experiment not measured"
}
```

Null unavailable distinct from measured zero. Full-set metrics cutoff null. Latency units ms, size bytes, build duration ms; no mixing units. Latency record sample size, median/p95 if actually computed, warm/cold and timing boundaries. `/queries` paginated per-query results `{query_id,query,category,method,cutoff,metrics,judged_count,unjudged_count,known_relevant_count}`; `/qrels` paginated `{query_id,document_id,document_version_id,grade}` with grade null for explicitly unjudged pooled docs, no row for outside pool. Filters `query_id`, method or category where applicable. `/export?kind=metrics|queries|qrels|config|results&format=csv|json` returns actual versioned export, `Content-Disposition` filename; config JSON, CSV tabular datasets, permission restrictions apply to excerpts and corpus. No corpus download implied. Protect CSV formula injection in free text.

## 10. System capabilities and health

`GET /api/v1/system/capabilities` returns feature booleans based on actual deployed/configured readiness; not hardcoded promises. Proposed keys are `discovery`, `search`, `compare`, `documents`, `evaluation`, `map` and `ask_angkor`; optional capabilities default false. Feedback and visitor account capabilities are withdrawn by SR-02. Health liveness `/health` returns status only; readiness `/ready` 200 ready or 503 not ready for core dependencies. Optional service failure must not mark all core routes unavailable. No internal hostnames, credentials or private diagnostics.

## 11. Error contract, cancellation and timeouts

```json
{
    "error": {
        "code": "INVALID_BOOLEAN_QUERY",
        "message": "Add a search term after AND.",
        "request_id": "fixture-request",
        "retryable": false,
        "details": [
            {
                "field": "q",
                "reason": "missing_operand",
                "position": 10
            }
        ]
    }
}
```

Details array optional field-level information; position proposed zero-based Unicode code points, nullable/omitted if unknown. Normalize FastAPI validation exceptions to contract; never expose raw stack/SQL/internal paths.

| HTTP | Example code                                                  | Meaning                                     |
| ---- | ------------------------------------------------------------- | ------------------------------------------- |
| 400  | MALFORMED_REQUEST                                             | Invalid JSON or request syntax              |
| 403  | ACCESS_RESTRICTED                                             | Permission denied                           |
| 404  | NOT_FOUND                                                     | Missing public record/version/passage       |
| 409  | SNAPSHOT_UNAVAILABLE                                          | Requested version no longer usable          |
| 422  | INVALID_BOOLEAN_QUERY, INVALID_PARAMETER, NO_SEARCHABLE_TERMS | Valid transport, invalid input              |
| 429  | RATE_LIMITED                                                  | Honor Retry-After if supplied               |
| 500  | INTERNAL_ERROR                                                | Safe generic failure                        |
| 503  | INDEX_UNAVAILABLE, FEATURE_UNAVAILABLE                        | Service temporarily unavailable or disabled |
| 504  | UPSTREAM_TIMEOUT                                              | Request exceeded service deadline           |

Network/client abort has no guaranteed HTTP response; frontend normalizes separately. Preserve query, filters, page and loaded content where possible; cancel stale requests with AbortSignal and request identity guard. No fake progress. Generic Axios timeout 15s per architecture. G10 candidates: metadata 10s, search 15s, compare 30s, evaluation 15s and future local RAG 60s; confirm against actual workload and distinguish streaming idle timeout. Proposed at most one bounded retry for safe temporary read failures with backoff, never automatic validation retries or unsafe writes. Server rate limiting and resource bounds must be established before exposure.

## 12. Optional public features — not core implementation authorization

SR-01 removes all visitor registration, authentication, profile, session, favorites, saved-search and account-synchronization requirements. These routes were only proposed, not approved or implemented; they are withdrawn from the active API contract. No visitor account endpoints or replacement local favorite endpoints are in scope. The capability proposal no longer includes `account_sync`. This is a proposed-contract revision only; confirm the revised keys with backend stakeholders before any external implementation.

### 12.1 Ask Angkor

**C:** Ask Angkor is a public tourism question-answering feature limited to one question and one answer during the current Search page visit. It belongs to `/search?mode=ask` and does not retain a conversation ID or history. Future service requirements include a locally hosted pretrained model, permission-aware retrieval and exact citation validation, with no external AI API. These are product constraints, not an approved endpoint or request/response contract. The frontend implementation remains production-unavailable. Agree the local RAG endpoint, structured answer representation, evidence identities, cancellation method, privacy limits, rate limits, prompt-injection controls and timeout before integration. Preserve processing, indexing, display and RAG permissions separately. Do not present an answer unless citation identities are validated against eligible evidence and sufficiency is assessed. Treat crawled text as untrusted data, with no model shell, database or unrestricted tool access. Evaluate RAG separately from IR.

## 13. Frontend service implementation contract

**C:** Vue view → store/composable → feature service → provider → Axios → FastAPI. `VITE_API_BASE_URL=/api/v1`; mock development only; no silent fallback, reject production mock mode by default. Same DTO contract for fixtures and real services; validate unknown data before mapping. UI URL parameters remain approved camelCase when specified. No `any` unless justified. Four spaces, LF, final newline, single quotes TS, double quotes template attributes, preferred 100 columns, readable multiline objects and calls. Preserve approved formatter settings; optional singleAttributePerLine not approved.

```typescript
export type RetrievalMethod = "boolean" | "tfidf" | "bm25";

export interface SearchRequest {
    q: string;
    method: RetrievalMethod;
    type: "destinations" | "documents";
    page: number;
    limit: number;
    docType?: string;
}

export interface SearchProvider {
    search(
        request: SearchRequest,
        signal?: AbortSignal,
    ): Promise<SearchResponse>;
}
```

`SearchResponse` is a placeholder reference to the mapped discriminated destination/document response type defined from section 5, not a complete compilable module. Actual DTOs and runtime validation must be agreed with FastAPI schemas. Base client must not duplicate `/api/v1`; root health requests use origin-relative paths via explicit service configuration. No shared secrets in browser. Use native fetch stream only for optional SSE where appropriate.

## 14. Acceptance tests and integration gate

| ID    | Required test                                                                                                                             |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| API01 | Valid catalogue filters, stable pagination, missing values remain null                                                                    |
| API02 | Verified published records only, licensed image metadata                                                                                  |
| API03 | Boolean truth tables, precedence, nested parentheses, NOT universe, unknown tokens and syntax errors                                      |
| API04 | TF-IDF/BM25 scores independently checked on a small known corpus using approved formulas                                                  |
| API05 | Global IDF unchanged by filters; many-to-many dedup and max score grouping before pagination                                              |
| API06 | Boolean null score/rank; ranked ordering and deterministic ties                                                                           |
| API07 | Comparison same snapshot/K, partial errors and overlap correctness                                                                        |
| API08 | Exact document versions/passages, Unicode offsets and permission restrictions                                                             |
| API09 | Benchmark arithmetic, unjudged distinction, null metrics, actual exports                                                                  |
| API10 | Safe error body and request tracing, timeout/cancel and stale-response protection                                                         |
| API11 | Mock/real schema parity; production refuses mock fallback                                                                                 |
| API12 | Capability gating; optional outage does not block core                                                                                    |
| API13 | Visitor-facing endpoints are public; protect research administration and operational infrastructure with appropriate server-side controls |
| API14 | Optional RAG grounded citation verification, insufficient evidence and cancel if enabled                                                  |
| API15 | Frontend typecheck, formatting, accessibility and response rendering; backend tests separately                                            |

Proposed contract verification: FastAPI OpenAPI schemas and Pydantic validation, deterministic JSON fixtures, frontend service tests and backend integration tests over the same fixtures; compare actual OpenAPI with agreed contract before integration. No new runtime validation library chosen. Use test database/index only, no destructive production operations. Run existing scripts only after inspection; report commands, real pass/fail, visual verification separately, changed files and outstanding issues. Do not claim implementation or test success from this document.

## 15. Decisions requiring approval before integration

- Canonical endpoints in section 3, HTTP envelope, fields, types, enum values, URL mapping, public permission policy and pagination caps; confirm against actual data dictionary and backend schema.
- Taxonomy, stable ID/version formats, field-level destination evidence, map coverage, source metadata/offset conventions, indexing/display permission and deduplication.
- Exact preprocessing, TF-IDF and BM25 formula variants, matching rules, Boolean operand handling, default method and performance validation.
- Benchmark AP/MAP/F1 denominators/aggregation, unjudged policy, NDCG gain, zero relevant cases, judging protocol and repeated timing protocol.
- Deployment origin/CORS, cache policy, rate limits, timeout budgets, storage and future local RAG API decisions. Visitor feedback is excluded by SR-02.

The approved documents leave some exact G2/G3/G10/H/I/J specifications unrecovered; this API draft does not invent those design details. Existing design and agent documents remain unchanged. No application repository, live endpoint, database or actual OpenAPI schema was available for verification. All wire schemas remain proposed; resolve explicitly with backend team, then version the agreed contract and update dependent documentation. No implementation tests have been performed.
