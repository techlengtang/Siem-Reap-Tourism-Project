# Beyond Angkor — Unified Mock Architecture

**Status:** UM-01 audit and proposal. No unified dataset or runtime migration has been implemented.
**Date:** 24 November 2026
**Scope:** Development-only connected demonstration data for the existing frontend.

## 1. Purpose and boundaries

UM-01 inventories current runtime and test fixtures and proposes the next integration step. The
unified mock environment is intended to let an owner review current public journeys before verified
tourism data and the Information Retrieval backend exist. It is not a production data source, a
research corpus, a search engine, a RAG service, or evidence that any tourism claim is verified.

P09-01 and P09-05 frontend boundaries are owner-accepted. Production RAG integration, actual
retrieval, scientific evaluation, and browser verification remain outstanding. The implementation
baseline remains 56 counted tasks, with 42 accepted and 14 unimplemented. UM-01 is an uncounted
supporting milestone. UM-02 is proposed next and has not begun.

No runtime fixture, provider, component, API contract, database schema, or asset was changed for
this audit. The new architecture is a proposal, not an implementation claim.

## 2. Audit method and terminology

Runtime fixture counts below count records or generated record identities represented by the
provider source. Generated passages are described separately from their generator, because a
provider can generate many records without storing them as a literal array. Test-only factories and
public teaching examples are not included in runtime fixture totals. Repeated projections of one
identity are not counted as distinct canonical entities.

“Preliminary destination candidate” means one of the existing 24 source-derived development
catalogue records, all marked as demonstration data and not independently verified. “Synthetic
fixture” means wholly invented UI/test content or identity. Neither term implies a verified source,
tourism fact, measured result, or permission grant.

## 3. Runtime fixture inventory

| Source file                                                     | Purpose and current size                                                                                                                                                          | Consumers and isolation                                                                                                          | Audit finding                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `frontend/src/mocks/destinationCatalogueDevelopmentFixtures.ts` | 24 preliminary destinations; 20 have temporary Commons photo metadata; 22 have preliminary coordinate pairs; 2 coordinates are null                                               | Catalogue provider and details provider, dynamically imported by development mock services                                       | Current shared source for Explore and Details. Candidate identity, category, district, summary, photo and coordinates live together. Descriptions and locations are explicitly unverified.                                                                                     |
| `frontend/src/mocks/destinationCatalogueMockProvider.ts`        | No separate entity set; curated ordering of the same 24 destination IDs                                                                                                           | Catalogue service in explicit development mock mode                                                                              | Implements filter, sort, page and district options over the catalogue fixture. It is an adapter, not a second catalogue.                                                                                                                                                       |
| `frontend/src/mocks/destinationDetailsMockProvider.ts`          | Projects all 24 catalogue records into the detail type                                                                                                                            | Details service in development mock mode                                                                                         | Same DEST IDs/slugs and image attribution; optional history, full descriptions, activities, visitor facts and source references are null/empty. Related records are deterministically selected by shared category/district.                                                    |
| `frontend/src/mocks/featuredDestinationsMockProvider.ts`        | 6 homepage cards with separately embedded title, summary, image URL and attribution                                                                                               | Featured destinations service; explicit development mock mode                                                                    | Only 3 slugs resolve to the catalogue. Three card identities are unsupported, and the resolved card metadata/images are not projections of the catalogue records.                                                                                                              |
| `frontend/src/mocks/categoryArtworkMockProvider.ts`             | 8 category artwork entries for the 8 illustrated canonical categories; “Other” has no artwork                                                                                     | Category artwork service, dynamically loaded in development mock mode                                                            | Temporary external Commons URLs and independently maintained attribution. This is artwork metadata, not destination record data.                                                                                                                                               |
| `frontend/src/mocks/culturalStoryArtworkMockProvider.ts`        | 1 local illustration/artwork record                                                                                                                                               | Cultural story artwork service, development mock mode                                                                            | Uses local `assets/illustrations/home/image.webp`; attribution fields are null and `temporary` is true. Not a destination or evidence record.                                                                                                                                  |
| `frontend/src/mocks/searchMockProvider.ts`                      | 12 synthetic destination summaries and 13 synthetic document summaries; scripted scores and evidence                                                                              | Search service loads it dynamically in explicit development mock mode; Document Library also imports its document-summary getter | Independent `FIXTURE-DEST-*` destinations are not catalogue records. Document summaries reuse IDs accepted by the Reader's ID pattern but not its metadata/version model. Ordinary unrecognized queries return an empty success.                                               |
| `frontend/src/mocks/comparisonMockProvider.ts`                  | No separate entity set; invokes Search once per method (Boolean, TF-IDF, BM25)                                                                                                    | Comparison service in development mock mode                                                                                      | Same Search fixture IDs; no corpus/index versions. Result membership is query-triggered, not method-specific retrieval. Overlap measures the returned synthetic ID sets, not effectiveness. One shared Search trigger means independently failing methods are not represented. |
| `frontend/src/mocks/documentLibraryMockProvider.ts`             | No own entity set; default input is the 13 Search document summaries                                                                                                              | Document Library service in development mock mode                                                                                | Provides filtering, sorting, pagination and derived filter options over Search-owned records. Its optional injected source is useful for isolated tests.                                                                                                                       |
| `frontend/src/mocks/documentReaderMockProvider.ts`              | 13 generated `FIXTURE-DOC-01`–`13` document identities; 16 generated version identities; two accessible version records each expose 25 generated passages (50 passage identities) | Reader service in development mock mode                                                                                          | First 3 documents have versions 1 and 2; remaining 10 have version 1 only. Permission is generated by document/version number. Titles and metadata differ from Search summaries. Passage order is generated, not independently curated identity evidence.                      |
| `frontend/src/mocks/askMockProvider.ts`                         | 1 answered case, 1 slow answer trigger, 1 unavailable trigger, 2 exact out-of-scope questions, default insufficient-evidence case; 3 suggested prompts                            | Ask service dynamically imports only in development mock mode; current answer is in-memory                                       | The answered citation resolves to `FIXTURE-DOC-01-V002-P002`; its excerpt matches the generated Reader passage. It declares full-text display and RAG permission. No related destination IDs are returned.                                                                     |
| `frontend/src/mocks/evaluationMockProvider.ts`                  | 3 experiments (completed, pending, failed), 3 query records, 5 qrels, 37 metric rows generated by loops                                                                           | Evaluation service dynamically imports in development mock mode                                                                  | Completed experiment values are explicitly synthetic. Its `SYNTH-DOC-*`/`SYNTH-DOCVER-*` identities do not resolve to Search/Library/Reader documents. Export serializes the same fixture rows.                                                                                |
| `frontend/src/mocks/aboutTeamQuotesMock.ts`                     | 4 proposed, unapproved team quotes                                                                                                                                                | Dynamically imported for the About page's development presentation                                                               | Static editorial content, not tourism or corpus data. `quoteApproved` is false for every member.                                                                                                                                                                               |
| `frontend/src/mocks/systemMockProvider.ts`                      | 7 capability flags, all explicitly false                                                                                                                                          | System service; development status only, no startup consumer                                                                     | Capability state only, not content fixture data. It is statically imported by `systemService.ts`, unlike most record providers.                                                                                                                                                |

`frontend/src/mocks/` currently contains 14 files. Its runtime entity providers are separate from
`frontend/tests/fixtures/destinationCatalogueFixtures.ts`, which creates 15 synthetic catalogue
records for isolated tests. `frontend/src/dev/ComponentPreview.vue` embeds preview choices such as
`fixture:all`, `fixture:evidence`, empty, invalid Boolean, unavailable and retryable failure states.
It is development component-preview material, not a shared content source. Test factories elsewhere
in `frontend/tests/` are isolated test data and must not be promoted to runtime records.

`frontend/src/utils/methodologyExamples.ts` and the Methodology demonstration components contain
educational preprocessing, index, Boolean, cosine and BM25 examples. They are explanatory examples,
not records in the Search corpus, Ask evidence, or Evaluation experiment dataset. Preserve their
mathematical behavior and separation.

## 4. Destination identity findings

The development catalogue contains exactly 24 unique destination IDs and 24 unique slugs. Their
IDs are `DEST001`, `DEST002`, `DEST003`, `DEST025`, `DEST026`, `DEST038`, `DEST039`, `DEST043`,
`DEST050`, `DEST051`, `DEST052`, `DEST054`, `DEST059`, `DEST064`, `DEST065`, `DEST067`, `DEST070`,
`DEST072`, `DEST079`, `DEST080`, `DEST084`, `DEST085`, `DEST088`, and `DEST098`. Each is
`isDemonstrationFixture: true`; location coordinates, where present, have preliminary verification
state only.

| Category                       |  Count |
| ------------------------------ | -----: |
| Temple and Archaeological Site |      5 |
| Natural Attraction             |      5 |
| Historical Landmark            |      3 |
| Village and Community Tourism  |      3 |
| Museum and Cultural Heritage   |      2 |
| Religious Site                 |      2 |
| Arts and Cultural Experience   |      2 |
| Market and Shopping            |      1 |
| Other                          |      1 |
| **Total**                      | **24** |

District values are Banteay Srei (3), Svay Leu (1), Prasat Bakong (1), Soutr Nikum (1), Puok (1),
and unavailable/null (17). All records say Siem Reap province. Twenty have a temporary Commons
photo object; four do not. Twenty-two coordinate pairs are present and preliminary; `DEST064` and
`DEST079` have no pair. Detail records are projections of these same records, not a parallel
destination catalogue. The Search provider's 12 `FIXTURE-DEST-*` items have names such as “Fixture
Place One”, no Khmer names or images, and unrelated category/district identities. There is no safe
position-based mapping from those synthetic IDs to DEST IDs.

Homepage featured records and exact slug lookup:

| Homepage slug/name                                | Catalogue match                                                                        | Safe current behavior                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `angkor-wat` / Angkor Wat                         | `DEST001`, exact slug                                                                  | Details link is available, but the homepage card's text/photo metadata is separately authored.                      |
| `phnom-kulen` / Phnom Kulen                       | None. Catalogue has `DEST050` Phnom Kulen National Park and `DEST051` Kulen Waterfall. | `detailsAvailable` is false, so the title is not linked. Do not choose either record without owner identity review. |
| `kampong-phluk` / Kampong Phluk                   | `DEST065`, exact slug                                                                  | Details link is available; its independent featured image/summary may differ from the catalogue projection.         |
| `banteay-srei` / Banteay Srei                     | None. Catalogue has `DEST025` Banteay Srei Temple at `banteay-srei-temple`.            | `detailsAvailable` is false. Do not silently rewrite the slug or assert exact identity.                             |
| `angkor-national-museum` / Angkor National Museum | `DEST070`, exact slug                                                                  | Details link is available; metadata remains duplicated.                                                             |
| `tonle-sap` / Tonle Sap                           | None. Catalogue has distinct Kampong Phluk and Kampong Khleang destinations.           | `detailsAvailable` is false. Do not redirect to a community destination.                                            |

Cultural Story and category tiles navigate to Explore rather than inventing details relationships.
Explore cards, map markers/previews, related cards and the Details provider use catalogue IDs and
slugs. The map is derived from loaded catalogue results and excludes missing coordinates. Search
destination cards link with the synthetic `fixture-place-*` slugs, which do not resolve in the
Details provider.

## 5. Document, version and passage findings

Search owns 13 synthetic document summaries (`FIXTURE-DOC-01` through `FIXTURE-DOC-13`). Their
metadata uses one `Fixture Publisher`, `fixture-report`, null source URLs, pending verification and
indexing, unknown access, `link_only` display, and null indexing/RAG permission. The first three
have explicitly constructed destination associations; remaining records are generated for the
other synthetic Search destinations. Document Library consumes those same 13 summary objects.

Reader accepts the same 13 document ID strings but generates separate records. Titles are
`Synthetic reader demonstration 1` through `13`, not the Search titles. Reader version IDs are
zero-padded (`FIXTURE-DOC-01-V001`, etc.); Search summary `versionId` is always V001. Reader defaults
to V002 for docs 1–3 and V001 for docs 4–13. Thus summary metadata, the default Reader selection and
the selected version do not describe one consistent canonical current record. The first three
Reader documents expose V001 and V002. The other ten expose V001 only. In total, Reader can identify
16 versions. Its generated passage IDs follow
`{documentId}-V{three-digit version}-P{three-digit order}`. V002 of document 1 is full-text
permitted, V002 of document 2 is excerpt-permitted, V002 of document 3 is restricted, and V001
versions are link-only. Only the full-text and excerpt versions return passage pages, 25 each.
Page/line/original source locations are null. Passage 1 of document 1 V002 has synthetic character
offsets; other offsets are null. No publisher/source identity is established.

Ask's only answer citation is internally resolvable: `FIXTURE-DOC-01`, opaque version
`FIXTURE-DOC-01-V002`, version number 2, passage `FIXTURE-DOC-01-V002-P002`. The excerpt exactly
matches Reader's second passage. It explicitly carries `displayPermission: full_text` and
`ragPermitted: true`. This is a synthetic demo permission, not a real rights grant. Ask currently
returns no related destination references.

Search's `fixture:evidence` overlay has an integrity conflict. It cites
`FIXTURE-DOC-01-V001-P001` as excerpt display while Reader V001 is link-only, and its excerpt is not
the Reader V001 passage. Its restricted evidence points to `FIXTURE-DOC-02`, while Reader document
2 V001 is link-only and V002 is excerpt-only. The evidence overlays therefore do not currently
resolve to matching Reader permission/content. Search's normal evidence has `passageId: null` and
uses V001, so it can link to the version but does not identify a passage.

Evaluation has 3 experiment identities, 37 generated metric rows, 3 query identities and 5
judgment rows. Its qrels reference `SYNTH-DOC-001` through `SYNTH-DOC-005` and opaque identities
`SYNTH-DOCVER-001` through `005`; none is accepted by Reader's ID/version parser or present in
Search/Library. The qrels preserve grade 0 as judged irrelevant, 1/2 as judged relevant, and null
as unjudged, but their `displayPermission: unknown` is independent of the separate Reader permission
records. Completed, pending and failed experiments have no shared corpus/index records. The
completed experiment's three query records align with `queryCount: 3`; its displayed metric values
are explicit presentation fixtures, not measured results. Failed/pending experiments correctly
have no served metric/query/qrel rows. The mock exports the same synthetic metrics, queries, qrels
or configuration and does not create independent export data.

No publisher or source entity fixture is shared among Search, Library, Reader, Ask and Evaluation.
Search's `fixture-publisher-sample`/“Fixture Publisher” is absent from Reader's “Synthetic fixture
publisher” string and Evaluation has no publisher. Source URLs are null. These cannot be merged by
publisher label or document title.

## 6. Search and Compare scenarios

Search's scenario matching is deterministic prefix/equality dispatch, not text retrieval. It does
not tokenize or match query meaning, and it calculates no scores. `fixture:all` returns all
available results. Any other query beginning `fixture:` also selects the full scripted result set
except `fixture:empty`. Non-fixture queries return a successful empty response.

| Trigger                                | Current result                                                                                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fixture:all`                          | Up to 12 synthetic destination or 13 synthetic document results, paginated and filtered.                                                                  |
| Any `fixture:*` except special cases   | Same broad result collection; suffix is not matched to content.                                                                                           |
| `fixture:empty`                        | Successful empty response.                                                                                                                                |
| `fixture:evidence`                     | Replaces first result evidence with excerpt and restricted examples; those records currently conflict with Reader permissions/content as described above. |
| `fixture:invalid-boolean` with Boolean | HTTP 422-style normalized error with `INVALID_BOOLEAN_QUERY`; other methods do not take this error branch.                                                |
| `fixture:failure`                      | Retryable network error.                                                                                                                                  |
| `fixture:unavailable`                  | Configuration/unavailable error.                                                                                                                          |

The two synthetic categories and single synthetic district are used by filter options. Publisher and
document-type options are likewise fixture-only. Filters, sorting and pagination operate on the
synthetic arrays. Boolean relevance sorting becomes alphabetical and returns null rank/score.
TF-IDF and BM25 score arrays are fixed by array position; scores do not derive from text or change
because of an index. Search's destination aggregation includes a scripted two-document count for
`FIXTURE-DEST-01`; all other destinations count one. No natural-language query currently returns
results.

Compare creates three independent calls to the same Search mock for Boolean, TF-IDF and BM25 and
then calculates set overlap from their returned document IDs. With a shared `fixture:*` trigger,
membership is the same base set across methods (subject to top-K), while score/rank values are
scripted by method. A custom Boolean expression changes only the Boolean request query. Corpus and
index versions remain null. `Promise.allSettled` can represent rejected method outcomes structurally,
but the shared provider scenarios fail all methods alike; there are no method-specific partial-failure
fixtures. The overlap is a returned-set comparison only and must not be described as effectiveness.

## 7. Ask Angkor scenarios

Exact behavior in `askMockProvider.ts`:

| Question/trigger                                           | Outcome                                                                                  | Evidence/identity                                                                                                                  |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `What does the demonstration passage test?`                | Answered                                                                                 | One scripted answer; cites `FIXTURE-DOC-01-V002-P002`; excerpt matches Reader; synthetic full-text/RAG permission fields set true. |
| `fixture:ask-slow`                                         | Waits 1.2 seconds, then returns the same scripted answer; AbortSignal cancels the delay. | Same exact passage citation.                                                                                                       |
| `fixture:ask-failure`                                      | Retryable network error.                                                                 | None.                                                                                                                              |
| `fixture:ask-unavailable`                                  | `unavailable` response.                                                                  | None.                                                                                                                              |
| `Can you recommend a restaurant in Siem Reap?`             | Out of scope.                                                                            | None.                                                                                                                              |
| `Can you recommend a hotel in Siem Reap?`                  | Out of scope.                                                                            | None.                                                                                                                              |
| Any other question, including the opening-hours suggestion | Insufficient evidence.                                                                   | None.                                                                                                                              |

Suggested prompts are the supported-passage question, an Angkor Wat current-opening-hours question,
and a restaurant recommendation question. There is one supported answer only; no test case returns
a related destination. The service mapper validates response structure and citation relationships.
The screen is a single Q&A interaction with no persisted conversation.

## 8. Feature-to-data dependency matrix

“Current provider” means the provider used in configured development mock mode, not an operational
production API. Query/filter/empty/error states are UI-state requirements and can be tested with
separate isolated fixtures; they need not become canonical content entities.

| Feature             | Required entities and fields                                                                                | Current source/provider                                                                                                                 | Main gap for a connected demo                                                                                      | Future production dependency                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Homepage            | Destination ID/slug/name/category/summary/image; featured ordering; category taxonomy; story artwork        | Catalogue-derived IDs in featured provider but independently embedded featured content; category artwork mock; local story artwork mock | 3/6 featured slugs have no exact Details destination; images/summary duplicated; story image provenance unresolved | Approved featured selection and destination/image metadata services or static approved projection |
| Explore grid        | Destination, category, district, image, summary, stable ID/slug; query/filter/sort/page                     | Shared 24-record destination fixtures via catalogue mock                                                                                | Preliminary candidates only; images temporary; no query-specific research evidence                                 | Catalogue API, validated category/district identifiers and real data                              |
| Explore map         | Same loaded destinations plus valid coordinate pair and location status                                     | Catalogue mock + Leaflet component; same 24 records                                                                                     | 22 preliminary pairs and 2 missing; no verified points; only currently loaded page appears                         | Approved verified coordinates and tile-provider approval                                          |
| Destination Details | Same destination identity, location, image, descriptions, visitor facts, source refs, related IDs           | Details adapter projects catalogue fixture                                                                                              | Optional facts/sources absent; related choices computed from category/district rather than source relationships    | Approved details contract, evidence and permission-enforced sources                               |
| Search              | Query/method/result view, destination/document associations, score/rank/evidence/filter metadata/page       | Independent Search mock                                                                                                                 | Placeholder results/IDs, no natural query support, no canonical relationship to DEST candidates, scripted metrics  | Search API/custom IR and shared versioned corpus/index                                            |
| Compare             | Query/method outcomes, same document identities, corpus/index versions, top-K, errors                       | Adapts Search mock                                                                                                                      | Same IDs for methods, null corpus/index, no isolated partial method failures; synthetic overlap only               | Comparison API running compatible retrieval methods over same index                               |
| Document Library    | Document/publisher/type/destination IDs/version/access/index/display/RAG permission and pagination          | Search document summaries through Library adapter                                                                                       | 13 records do not exceed 20/page; metadata conflicts with Reader; filter taxonomy synthetic                        | Document metadata API, permissions and pagination contract                                        |
| Document Reader     | Document, exact opaque version, version number, passages, offsets, display permission, technical disclosure | Reader generator                                                                                                                        | Document metadata not shared; only two versions with readable passages; generated pages/offsets are demo values    | Versioned original/source text, passage IDs and enforced permission contract                      |
| Ask Angkor          | Submitted question, answer segments, exact permitted passage citations, optional related destination IDs    | Ask scripted provider + Reader-like literal IDs                                                                                         | One answered case, no destination relationship example; fixture permission is not real authorization               | Local retrieval/generation, evidence sufficiency and server-side permission enforcement           |
| Evaluation          | Experiment, corpus/index/config, query set, qrels, per-query/aggregate metrics, export                      | Evaluation mock                                                                                                                         | Synthetic qrel document IDs not in Reader/Search; synthetic metrics independent of content                         | Frozen real corpus/index/query/qrels and reproducible backend runs                                |
| Methodology         | Teaching example inputs/outputs/formulas and optional demo controls                                         | `utils/methodologyExamples.ts`, Methodology components                                                                                  | Intentionally not linked to mock corpus; preserve separation                                                       | Actual pipeline documentation for production claims, if/when accepted                             |
| Sources             | Actual publishers, source documents, source URLs, verification/access/license data                          | Static Sources page; no populated canonical source mock provider                                                                        | No approved/populated inventory; current source list is explanatory principles, not source records                 | Reviewed source corpus and evidence API/data                                                      |

## 9. Cross-feature navigation and relationship audit

| Journey                             | Existing source path and identity requirement                                                       | Current support and limitation                                                                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home → Explore                      | Home CTA/category/story/map links use named Explore route and canonical category/view query values. | Code-level links exist. Featured cards route only when `detailsAvailable`; three unsupported cards are intentionally non-links. Browser navigation not verified.                           |
| Explore grid → Details              | DestinationCard uses canonical slug and route `destination-details`.                                | Supported for all 24 fixture slugs; record identity comes from shared catalogue.                                                                                                           |
| Explore map → preview → Details     | Marker/preview identity derives from loaded catalogue record and slug.                              | Supported only when a loaded item has valid coordinates; missing-coordinate candidates stay in catalogue. Map support is development-only.                                                 |
| Details → related Details           | Details adapter selects other catalogue records by category/district.                               | Identity resolves, but “related” is heuristic, not a curated or factual relationship.                                                                                                      |
| Details → source/document           | Requires exact source reference and document-version identity.                                      | No detail source references or document associations exist.                                                                                                                                |
| Search → destination Details        | Search result slug must equal catalogue slug.                                                       | Synthetic `fixture-place-*` slugs do not resolve; journey currently fails identity continuity.                                                                                             |
| Search → Reader                     | Search document ID/version and optional passage must resolve in Reader.                             | ID strings overlap; summary metadata/title differs; V001 is set in summaries while Reader defaults docs 1–3 to V002. Evidence overlay passage/permission mismatch exists.                  |
| Compare → Reader                    | Same exact document/version evidence needed from each method result.                                | Same synthetic docs as Search can resolve by ID, but results have no meaningful corpus/index and no method-specific identities; exact selected-version continuity needs adapter alignment. |
| Library → Reader → version/passage  | Library document ID/version and Reader exact opaque identity.                                       | IDs accepted; titles conflict; library lists V001, Reader defaults first three to V002. Reader can show version selection for first three, passages only where display allows.             |
| Ask → citation → Reader passage     | Citation document/version/passage must match and be permitted.                                      | One answer's V002 P002 resolves and text matches. Permission is scripted.                                                                                                                  |
| Ask → related destination → Details | Related destination ID/slug must resolve.                                                           | No scenario emits related destinations; path is unexercised.                                                                                                                               |
| Evaluation → query/qrels/export     | Experiment/query/qrel IDs must join; qrel document/version must be corpus/Reader IDs.               | Three query rows and five qrels join on the completed experiment/query IDs, but qrel documents/versions are separate `SYNTH-*` identities. Export contains those fixtures.                 |

These are source-level inspections. They do not establish rendered UI behavior or browser navigation.

## 10. Existing provider architecture and isolation

The project uses typed feature services/providers and `VITE_DATA_MODE=api|mock`. Production mock
mode is rejected by `resolvePublicEnv`; development mock selection also checks `import.meta.env.DEV`
and, in most services, `!config.isProduction`. Most content providers are dynamically imported
inside their service boundary. The catalogue, featured and Details APIs are honest unavailable
boundaries because no approved operational contract exists. Search, Compare, Library, Reader,
Evaluation and Ask retain API provider boundaries and do not silently fall back after API failure.
Cancellation signals are passed through relevant providers; view/store layers handle stale request
state.

Exceptions and risks to retain for UM-02 review:

- `systemService.ts` statically imports the small all-disabled capability mock. This is not a content
  fixture, but its production dependency path should be checked rather than treated as proof that
  every mock module is tree-shaken.
- `destinationDetailsService.ts` selects a development mock using `dataMode` plus explicit
  `DEV`/production guards. Catalogue and featured services use their own current guards. Do not
  normalize these boundaries without focused review.
- About quote content, category artwork, cultural artwork, and `ComponentPreview.vue` have different
  presentation/testing purposes. They should not be swept into a tourism entity dataset.
- The production build is not an UM-01 acceptance requirement and was not run. No artifact isolation
  claim is made for a future unified architecture.

For UM-02, keep each current typed provider interface. Development services may dynamically load
one shared fixture root and pass canonical entities to feature adapters. API provider selection,
error mapping, cancellation, result DTOs, and production unavailable behavior remain as they are.
No startup request, backend, database, or dependency is needed.

## 11. Proposed canonical architecture and file organization

Use one development-only canonical definition per shared identity. Keep scenario scripting separate
from entities and translate canonical records into existing feature response types at provider
boundaries. Do not create a monolithic provider or mock server.

Recommended incremental tree (create only the files each UM-02 step needs):

```text
frontend/src/mocks/
    shared/
        destinations.ts          # Re-export/adapt the existing 24 catalogue records first
        taxonomy.ts              # Canonical category and district IDs/labels
        documents.ts             # Synthetic document metadata and independent permissions
        documentVersions.ts      # Opaque ID + numeric version mapping
        passages.ts              # Explicit synthetic passage IDs/text/offsets
        relationships.ts         # Destination-document and version-passage joins
        corpus.ts                # Synthetic demo corpus identity and memberships
        indexes.ts               # Synthetic index identity/config references only
    scenarios/
        searchScenarios.ts       # Natural query aliases -> scripted named outcome
        comparisonScenarios.ts   # Method outputs, top-K and per-method error cases
        askScenarios.ts          # Existing questions and fixed answer/citation blocks
        evaluationScenarios.ts   # Existing synthetic experiment/query/qrels/metrics
    adapters/
        searchMockAdapter.ts
        comparisonMockAdapter.ts
        documentLibraryMockAdapter.ts
        documentReaderMockAdapter.ts
        askMockAdapter.ts
        evaluationMockAdapter.ts
```

Initial destination/catalogue/details providers can continue importing the existing catalogue
fixture module until a separate migration is justified. The existing providers are adapters already;
UM-02 should refactor their data dependencies, not replace their service boundaries. Feature response
objects remain projections and must not become another authoritative record collection.

## 12. Identity reconciliation mapping for UM-02

Do not apply these mappings in UM-01. The “proposed action” column is a migration decision for a
future owner-reviewed implementation, not evidence that records are equivalent.

| Existing identity                                                                      | Consumers                                                    | UM-02 proposal                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEST001`–`DEST098` listed in §4                                                       | Catalogue, Map, Details, Related, 3 resolving featured cards | Preserve every existing ID and slug as canonical. Keep preliminary/verified state separate.                                                                                                                                                                                                                                              |
| `FIXTURE-DEST-01`–`FIXTURE-DEST-12`                                                    | Search destination results and Search tests                  | No positional or name-based mapping. Replace each scenario result with an explicit reviewed DEST ID, or remove that result. Update tests and result-link expectations. Until mapped, do not link these slugs to Details.                                                                                                                 |
| Homepage `phnom-kulen`                                                                 | Homepage feature card                                        | No automatic mapping. Owner must select DEST050 (national park), DEST051 (waterfall), a corrected card identity, or keep it unlinked.                                                                                                                                                                                                    |
| Homepage `banteay-srei`                                                                | Homepage feature card                                        | No automatic slug rewrite to DEST025. Owner confirms exact identity before mapping.                                                                                                                                                                                                                                                      |
| Homepage `tonle-sap`                                                                   | Homepage feature card                                        | No mapping to Kampong Phluk/Khleang; these are named communities, not the generic Tonle Sap identity. Keep unlinked pending exact record.                                                                                                                                                                                                |
| `FIXTURE-DOC-01`–`FIXTURE-DOC-13`                                                      | Search, Library, Reader, Ask                                 | Preserve IDs as the existing synthetic document identity family. Consolidate title/publisher/access/version fields once. Do not equate document IDs with real publications.                                                                                                                                                              |
| `FIXTURE-DOC-01-V001`–`V002` etc.                                                      | Search summary/evidence, Library, Reader, Ask                | Keep Reader's opaque IDs and explicit numeric mappings. Align Search/Library chosen version with the actual requested Reader version; do not infer numeric version from arbitrary opaque strings.                                                                                                                                        |
| `FIXTURE-DOC-01-V001-P001` Search evidence overlay                                     | Search → Reader                                              | Do not carry this excerpt permission/content mapping forward. Replace it with an explicit permitted Reader passage identity and exact same text, or keep it link-only without a passage.                                                                                                                                                 |
| `FIXTURE-DOC-02` restricted Search overlay                                             | Search → Reader                                              | Remap to a canonical restricted version only if metadata and permission projection agree, otherwise remove the conflicting overlay.                                                                                                                                                                                                      |
| Ask `FIXTURE-DOC-01-V002-P002`                                                         | Ask → Reader                                                 | Preserve exact identity and text; source permission remains an explicitly synthetic fixture state.                                                                                                                                                                                                                                       |
| `SYNTH-DOC-001`…`005` / `SYNTH-DOCVER-001`…`005`                                       | Evaluation qrels/exports only                                | Proposed explicit mapping to `FIXTURE-DOC-01`…`05`. Proposed versions: documents 1–3 V002, 4–5 V001 to match Reader's existing version set. Confirm and record each mapping explicitly; preserve qrel grades 0,1,2,null. Update qrel navigation/tests. Do not treat current `SYNTH-DOCVER` identifiers as versions that encode a number. |
| `SYNTH-EXP-*`, `SYNTH-CORPUS-*`, `SYNTH-INDEX-*`, `SYNTH-Q-*`, `SYNTH-QRELS-*`         | Evaluation only                                              | Preserve as clearly synthetic scenario identities or migrate as a complete, internally joined evaluation scenario. They are not real corpus/index versions or results.                                                                                                                                                                   |
| `fixture-publisher-sample` / `Fixture Publisher`; Reader “Synthetic fixture publisher” | Search/Library vs Reader                                     | Create one synthetic publisher entity only if useful, with one explicit publisher ID/name and no official URL. Align projections by ID. Do not merge by current labels.                                                                                                                                                                  |
| `fixture-category-*`, `fixture-district-sample`                                        | Search filter/result only                                    | Project canonical category/district identities and names. Search filtering should use the same taxonomy identifiers as Explore where contract-compatible; district values remain null if unavailable.                                                                                                                                    |

Migration should be test-led for exact Reader links, Search filters, comparison overlap, qrel identity,
pagination and source permissions. Any destination identity that cannot be resolved by source evidence
remains unlinked rather than being guessed.

## 13. Dataset size and scenario recommendation

| Entity/scenario                |                                                                                                                               Recommended initial UM-02 quantity | Reason                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preliminary destinations       |                                                                                                                          Reuse all 24 existing candidates; add 0 | Covers all 9 categories, map missing-coordinate behavior, page 1 (12) plus load-more to 24, and the existing details slugs without adding records. Do not present them as verified.                                                                                                                                                                 |
| Homepage featured set          |                                                      Keep 6 records, resolve 3 existing exact matches, keep 3 unresolved/unlinked until owner identity decisions | Preserves current home composition and surfaces identity limitations honestly; do not invent equivalents.                                                                                                                                                                                                                                           |
| Synthetic supporting documents |                        Target 21 canonical document IDs, beginning by reconciling the existing 13 and adding only 8 clearly synthetic metadata records if needed | Gives Search's 10-item pages at least 3 pages and Document Library's 20-item page a second page, while avoiding the earlier 30–50 suggestion. Keep added documents short, explicitly fictional, and non-tourism-factual. If content/permission audit shows 13 is enough for the first integration slice, ship that slice first and defer expansion. |
| Reader versions/passages       | Retain 16 current versions; retain the 2 existing readable version cases with 25 generated passages each; add only permission cases needed for the agreed matrix | Existing data covers exact version selection, passage navigation and pagination. Reconcile metadata and passage identity before adding more prose.                                                                                                                                                                                                  |
| Search scenarios               |                          10 named ordinary-query scenarios mapped deterministically to scripted outcomes, plus the existing 5 error/empty/evidence edge triggers | Covers name/category/topic/no-result behavior, the 3 methods, destination/document views, filters and pagination without real text matching or score calculation.                                                                                                                                                                                   |
| Compare scenarios              |                                                              3 method outputs for each of 3 representative queries, plus one explicit per-method partial failure | Covers shared IDs, overlap, custom Boolean expression, top-K and honest partial failure. Outcomes remain scripted.                                                                                                                                                                                                                                  |
| Ask scenarios                  |                                                       6: supported citation, insufficient evidence, out-of-scope, retryable failure, unavailable, slow/cancelled | Existing behavior already covers these states. A related-destination answer should be added only after an explicitly supported destination relationship is represented, not guessed.                                                                                                                                                                |
| Evaluation                     |                                                    Keep 3 experiments, 3 query records, 5 qrels and 37 metric rows as synthetic UI scenarios; reconcile qrel IDs | Already demonstrates completed/pending/failed and export states. Do not add benchmark queries or change metrics to imply research.                                                                                                                                                                                                                  |

Quantities are planning recommendations, not implemented data targets. The 21-document recommendation
depends on safely adding 8 synthetic metadata identities and compatible Reader records. It does not
authorize writing tourism text or source attributions. Keep numeric/null/unjudged distinctions.

## 14. Demonstration query and scenario design

UM-02 should use deterministic normalized exact aliases or named scenario IDs, not token search,
substring ranking, Boolean parsing, stemming, TF-IDF, BM25, or newly calculated scores. Suggested
ordinary owner-review inputs should include:

1. Exact existing destination names: “Angkor Wat”, “Kulen Waterfall”, “Kampong Phluk”.
2. Topic/category-style inputs: “temples”, “waterfalls”, “Khmer arts”, “village life”, “museum”.
3. Boolean interface examples: `temple AND carvings`, `waterfall OR forest`, `temple NOT museum`.
4. A no-result phrase such as `moon base in Siem Reap`.
5. Two ordinary queries with deliberately different scripted results, one per known scenario name.

Aliases must map to an explicit outcome containing DEST IDs and canonical document IDs; unknown
ordinary text remains a clearly labeled demo fallback/empty outcome. Boolean examples may show
pre-scripted syntax success/error but must not imply an actual parser or retrieval result. Keep
controlled fixture triggers for repeatable failures if the user interface still needs direct edge
testing, but make them inaccessible to ordinary visitors where appropriate.

## 15. Permission and synthetic-data safeguards

Treat permission dimensions independently: content access, indexing, display mode, and RAG use. A
minimum scenario matrix should include full-text, excerpt-only, link-only, restricted, and unknown
display states, with independent true/false/null indexing and RAG flags. A generation-eligible
passage must also have exact source/version/passage identity and a separately explicit permission
for RAG. Do not infer generation permission from indexing permission or public access.

Before adapter output, validate the requested display projection. Full text may expose only
full-text-permitted content; excerpt-only may expose only an allowed excerpt; link-only exposes no
passage text; restricted exposes no content; unknown remains unavailable pending resolution. Remove
restricted source text from response payloads rather than hiding it in the view. For mock data,
label invented content as synthetic and never attach an invented official publisher, source URL,
verification date, license or tourism fact. Keep temporary image delivery out of production
fixtures. Synthetic scores/metrics are interface demonstrations, not algorithm or science outcomes.

## 16. Production isolation strategy

The future graph should be:

```text
feature service
    ├── explicit development + mock mode → lazy mock provider → shared mock records/scenarios
    └── API mode / production            → existing API provider → approved service contract
```

Only mock providers and development components may import `mocks/shared`, `mocks/scenarios`, or
`mocks/adapters`. Production entry points, API providers and views must not statically import the
canonical mock root. Keep dynamic imports behind current `DEV`, `dataMode === 'mock'`, and
non-production guards. No automatic fallback after API failure and no new startup requests.

UM-02 should build once in production mode and scan emitted text assets for representative canonical
mock IDs, synthetic descriptions/passages, Ask question/answer text, synthetic experiment/query/qrel
IDs, temporary Commons URLs, `fixture:`/`SYNTH-` data strings and retired routes. Classify known
generic labels and chunk filenames separately from actual fixture payload. Also inspect the module
dependency graph for mock imports; a text scan alone cannot prove absence. No such future isolation
has yet been verified by UM-01.

## 17. UM-02 integrity validation plan

Add focused validators/tests before migrating adapters. The full suite is deferred to the approved
UM-02 validation scope.

- Unique, nonblank destination IDs and slugs; category values belong to the canonical nine-value
  taxonomy; districts are recognized or null; coordinates are either a finite, allowed pair or
  absent with preliminary/verified state kept separate.
- Unique document, publisher, opaque version, numeric document-version pair, and passage IDs.
- Every destination-document relation references both known entities; every document version points
  to one document; every passage points to one exact version and its parent document.
- Every evidence and Ask citation resolves to one exact document/version/passage; excerpt/text,
  display permission and explicit RAG permission agree.
- Related destination references resolve to canonical destination ID and slug pairs.
- Every benchmark query belongs to an experiment; qrel document/version references resolve; 0, 1,
  2 and null grades remain distinct; experiment/query/corpus/index/config identities agree.
- Feature projections preserve canonical ID/title/version/category/district and do not fabricate
  absent optional values.
- Permission adapters return only permitted content for each display/RAG mode.
- Pagination counts/pages/items agree, sorting is deterministic, and later pages have no duplicate
  IDs.
- Scenario matching is deterministic for every named query/method/view, including failures and
  cancellation; ordinary unknown input cannot accidentally select a broad success scenario.
- Production-mode tests and build artifact/dependency scans find no canonical fixture payload and no
  mock fallback.

Reuse existing coordinate validation, query parsers, response mappers, Reader route helpers, Ask
response mapper, Evaluation export serializers and service-level cancellation behavior where their
contracts fit. Do not duplicate validators or combine UM-01 with a broad rewrite.

## 18. UM-02 and UM-03 sequence

Recommended UM-02 implementation as one milestone with reviewable internal steps (or split into
small authorized subtasks if concurrent owner review is preferable):

1. Freeze identity inventory/mapping decisions, especially the three unsupported featured cards.
2. Define canonical typed categories/districts, destinations, publisher, documents, versions,
   passages, permissions, relationships, and demo corpus/index identities. Reuse existing DEST and
   `FIXTURE-DOC` IDs where explicitly compatible.
3. Encode existing synthetic document versions/passages explicitly and add cross-record integrity
   checks. Validate Ask's exact cited passage before exposing its scenario.
4. Adapt catalogue/details/featured data projection first while retaining existing service
   interfaces; keep unsupported featured cards unlinked until approved.
5. Adapt Search scenario outcomes and filter options to canonical IDs; preserve scripted (not
   calculated) scores, errors and pagination disclosures.
6. Adapt Compare to canonical document sets and add controlled method-specific partial failure.
7. Adapt Library and Reader to the same document/version/passages/permission entities; preserve
   exact route and passage identities.
8. Align Evaluation qrels to explicit canonical demo documents while retaining synthetic labels,
   null/unjudged distinctions and export contracts.
9. Adapt Ask answers to the shared passage/permission projection; add related-destination case only
   with an actual canonical relationship.
10. Run provider-focused integrity and navigation tests, then production isolation build/scan. Keep
    Methodology education examples separate.

UM-03 should validate these owner journeys at source/browser acceptance: Home → Explore → exact
Details; category filter → matching grid; map marker → preview → same Details; Search query →
destination Details; Search/Compare document result → exact Reader version/passage; Library → Reader
→ version switch → passage; Ask answer → citation → exact passage and only supported destination;
Evaluation experiment → query → qrel → export. Also verify no-result, missing-coordinate, permission,
unavailable/API failure, cancellation and later-page error states. Assert IDs and URLs, not merely
visible text. Browser inspection remains owner-only; UM-01 did not run it.

## 19. Readiness and unresolved decisions

The current data can support the destination portion of owner review for all 24 candidate slugs,
Explore filters/pagination, preliminary map behavior and basic Details navigation. Search and
Compare exercise their interfaces but use separate synthetic IDs; Search natural queries currently
return empty. Library and Reader share nominal IDs but not aligned metadata/current versions.
Ask's one citation journey resolves, while related destination navigation is unexercised.
Evaluation's identities are isolated and its results remain synthetic. These are data/identity
limitations, separate from visual/component limitations. The existing deferred website-wide UI/UX
register is unchanged and is not part of UM-01.

Before or during UM-02, confirm the three featured destination identities, whether 8 additional
synthetic document records are worthwhile, canonical synthetic publisher identity, desired
permission-case matrix, and whether current Search fixture query triggers should remain available to
manual reviewers. Real-data work still needs source selection, exact source/document/version
identity, passage provenance and location/visitor field verification; permissions for access,
indexing, display, and RAG; image creator/license/derivative/alt/focal metadata; canonical category
and district mapping; and benchmark corpus/query/qrels/config reproducibility. The current
API_CONTRACT.md and DATA_DICTIONARY.md remain proposed and do not approve endpoints or schema.

No real tourism data collection, spreadsheet editing, database migration, backend work, actual IR,
actual RAG, fixture migration, visual redesign, or browser verification was performed in UM-01.
