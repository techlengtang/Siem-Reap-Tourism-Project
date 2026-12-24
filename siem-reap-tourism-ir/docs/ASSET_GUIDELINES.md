# Beyond Angkor — Asset Guidelines and Inventory

Version 1.0 | 18 November 2026 | Planning inventory; no new artwork generated

## 1. Authority and scope

Read with DESIGN_GUIDELINES.md (A–K), AGENTS.md, FRONTEND_ARCHITECTURE.md and DATA_DICTIONARY.md. The consolidated guidelines govern palette, typography, geometry, movement, accessibility and factual integrity. This inventory assigns proposed production filenames and sequencing; it does not approve artwork, licenses or new visual rules. Where the consolidated document cannot recover an exact earlier specification, confirm the original discussion before production. All statuses refer to inspected project files, not the entire internet or an uninspected repository.

Status: Reference = existing flattened reference; Missing = no standalone production file found; Conditional = only if feature is implemented; Blocked = rights, facts or review required. P0 core, P1 supporting, P2 optional. Priorities attach to feature delivery, not permission to omit essential accessibility.

## 2. Existing reference register

| ID      | Existing filename                                     | Pixels    | Disposition                                                           |
| ------- | ----------------------------------------------------- | --------- | --------------------------------------------------------------------- |
| REF-001 | image(1).png                                          | 736×830   | Primary layout inspiration, centered landing and blended landscape    |
| REF-002 | a_clean_airy_landing_page_for_siem_reap_tourism.png   | 1536×1024 | Closest watercolor homepage concept; use as direction only            |
| REF-003 | a_high_resolution_website_homepage_ui_mockup_ligh.png | 1536×1024 | Superseded photographic homepage                                      |
| REF-004 | a_clean_modern_ui_ux_mockup_style_infographic_col.png | 1312×1199 | Earlier feature coverage reference, not final inner-page style        |
| REF-005 | a_clean_infographic_diagram_on_a_white_background.png | 1774×887  | Academic architecture reference; redraw from implemented architecture |
| REF-006 | image.png                                             | 570×812   | Academic proposal cover, not website asset                            |

The earlier six PNG reference audit is historical and does not establish current repository inventory. In P01-01, `logo-primary.png` and `background-landing-page.png` were found at repository root. The first is the owner-selected raster logo; the second is the supplied desktop hero master. No standalone logo SVG, font WOFF2, licensed destination photograph or isolated category artwork was found in this repository. Do not crop mockup thumbnails to create factual photographs. Preserve references separately; do not bundle them in production. REF-002 needs corrected branding, headline, restrained handwriting, six featured destinations in 3/2/1 grid, square-edged real photo cards with text below, approved controls and no embedded interface. REF-001 is inspiration, not licensed reusable artwork.

## 3. Visual rules

Cambodian Watercolor Storybook: joyful, adventurous, cultural, trustworthy; soft watercolor and subtle pencil texture, organic edges blending into white/ivory, culturally reviewed Khmer architecture and landscape, natural daylight. No generic foreign temple motifs, neon, heavy outlines, excessive glass, or photorealistic invented destination evidence. Palette Forest #234B35, Leaf #568649, Sage #DCE8D3, Ivory #F6F5EE, Sunshine #F5CC42, White #FFFFFF, Sky #C5E3F3, Lotus #E7B2B9, Sandstone #D8BC96. Use approved text tokens and contrast checks; decorative accents not sole information. The owner-selected logo is the local `logo-primary.png` character-and-BA mark, superseding Concept 3; it is a raster source, not a verified production SVG. Tagline: Every Place Has a Story. Homepage art contains no text, logos, UI or baked-in buttons. HTML headline: Discover the wonders / of Siem Reap. Plus Jakarta Sans and selective Caveat. Desktop text-safe center approximately 65% is a planning composition recommendation to verify against actual layout.

## 4. Branding and font inventory

The earlier `logo-primary.png` remains at repository root. The current owner-updated PNG source is `frontend/src/assets/branding/logo-primary.png`; its optimized delivery derivative is `frontend/src/assets/branding/logo-primary.webp` (384×192, 28,436 bytes, transparent WebP). The source PNG is preserved. P01-05 prepared the four licensed local fonts listed below; other branding entries remain proposed. SVG is vector; raster exports are not vector artwork. File presence does not establish publication rights for the owner-supplied artwork.

| ID     | Filename                                         | Master/delivery                                                                                  | Priority    |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ----------- |
| BR-001 | `frontend/src/assets/branding/logo-primary.webp` | 384×192 transparent WebP, resized from the current owner-updated PNG at quality 92; 28,436 bytes | P0 prepared |
| BR-002 | logo-horizontal.svg                              | Genuine vector only if later approved and produced                                               | Deferred    |
| BR-003 | logo-reversed.svg                                | Genuine vector only if later approved and produced                                               | Deferred    |
| BR-004 | logo-tagline.svg                                 | Genuine vector only if later approved and produced                                               | Deferred    |
| BR-005 | logo-symbol.svg                                  | Genuine vector symbol if later approved                                                          | Deferred    |
| BR-006 | favicon.svg                                      | Genuine vector symbol if later approved                                                          | Deferred    |
| BR-007 | favicon.ico                                      | 16/32/48 px proposed                                                                             | P1          |
| BR-008 | icon-192.png                                     | 192×192                                                                                          | P1          |
| BR-009 | icon-512.png                                     | 512×512                                                                                          | P1          |
| BR-010 | social-preview.jpg                               | 1200×630 proposed                                                                                | P1          |
| FT-001 | plus-jakarta-sans-latin.woff2                    | SIL OFL 1.1, variable 200–800; CSS uses 400–800                                                  | P0 prepared |
| FT-002 | caveat-latin-600.woff2                           | SIL OFL 1.1, static weight 600                                                                   | P0 prepared |
| FT-003 | jetbrains-mono-latin-500.woff2                   | SIL OFL 1.1, static weight 500                                                                   | P0 prepared |
| FT-004 | noto-sans-khmer.woff2                            | SIL OFL 1.1, variable 100–900; CSS uses 400–700                                                  | P0 prepared |

The P01-05 font binaries and individual license notices are in `frontend/src/assets/fonts/`; the notices are under `fonts/licenses/`. The Credits page copies these four existing OFL notices to `frontend/public/licenses/fonts/` so deployed font files have accompanying license texts. It also copies installed notices for bundled runtime packages to `frontend/public/licenses/third-party/`. The Methodology route adds Apache ECharts 6.1.0 (Apache-2.0), ZRender 6.1.0 (BSD-3-Clause) and tslib 2.3.0 (0BSD), whose notices are included and linked from Credits. The full dependency tree is not reproduced. Self-host, use font-display swap, and preload only when justified. Verify selected logo clarity at small sizes; accessible name remains Beyond Angkor. Artwork provenance and public delivery rights remain unresolved.

## 5. Illustration inventory

The supplied desktop hero master `background-landing-page.png` remains at repository root. P01-05 prepared two WebP delivery derivatives of that same composition. Stable IDs below retain the earlier planning inventory; superseded and deferred rows are historical references, not development prerequisites. Dimensions are width × height.

The currently emitted photograph is `frontend/src/assets/illustrations/hero/hero-siem-reap-desktop.jpg` (1774×887, 218,691 bytes). The local file is used as the same composition across viewports. Its original source, creator, license and publication permission are not recorded. Keep this rights and provenance review open before public production release. The former watercolor hero delivery files remain in the repository but are excluded from the current Homepage and production output.
The current Homepage instead uses the owner-updated photographic asset
`frontend/src/assets/illustrations/hero/hero-siem-reap-desktop.jpg` for every viewport, with
responsive `cover` cropping. The former mobile watercolor `hero-siem-reap-mobile.webp` is no longer
selected by the Homepage. The current photograph's provenance, license and publication rights
remain unresolved and must be reviewed before production publication. A subtle deep-forest overlay
supports the hero text without changing or filtering the image itself.

| ID        | Delivery filename               |     Master pixels | Priority / status                       | Purpose                                                                                  |
| --------- | ------------------------------- | ----------------: | --------------------------------------- | ---------------------------------------------------------------------------------------- |
| ILL-001   | hero-siem-reap-desktop.webp     |          1774×887 | P0 derivative prepared                  | `background-landing-page.png`; single composition, cover crop at all viewports           |
| ILL-001-T | hero-siem-reap-tablet.webp      |                 — | Superseded                              | Separate tablet composition no longer required                                           |
| ILL-002   | hero-siem-reap-mobile.webp      |          1400×700 | P0 same-composition derivative prepared | Earlier separate mobile composition is superseded; this is a smaller delivery of ILL-001 |
| ILL-003   | category-temples-heritage.webp  |           512×512 | Deferred                                | Khmer temple illustration                                                                |
| ILL-004   | category-nature.webp            |           512×512 | Deferred                                | Forest/water landscape                                                                   |
| ILL-005   | category-arts-culture.webp      |           512×512 | Deferred                                | Culturally reviewed arts motif                                                           |
| ILL-006   | category-local-communities.webp |           512×512 | Deferred                                | Local village landscape                                                                  |
| ILL-007   | category-markets-crafts.webp    |           512×512 | Deferred                                | Local craft motif                                                                        |
| ILL-008   | category-wildlife.webp          |           512×512 | Deferred                                | Locally appropriate wildlife                                                             |
| ILL-009   | explore-landscape.webp          | 1200×400 proposed | Deferred                                | Compact Explore banner                                                                   |
| ILL-010   | discovery-map.webp              | 1200×900 proposed | Deferred                                | Decorative map preview, not navigation geography                                         |
| ILL-011   | about-landscape.webp            | 1600×900 proposed | Deferred                                | Cultural storytelling                                                                    |
| ILL-012   | error-404-detour.webp           |  600×450 proposed | Deferred                                | Branded 404                                                                              |
| ILL-014   | search-empty.webp               |  600×450 proposed | Deferred                                | Compass/discovery                                                                        |
| ILL-015   | maintenance.webp                |  600×450 proposed | Deferred                                | Service unavailable                                                                      |
| ILL-017   | ask-angkor-welcome.webp         |  600×450 proposed | P2 Conditional                          | Optional assistant welcome, no robot                                                     |

The historical inventory retains ID gaps for traceability; ILL-013 (favorites) and ILL-016 (authentication) were retired by SR-01 and are not active asset requirements. Only one hero composition is approved for responsive use; separate tablet/mobile compositions are superseded. Additional generated category, story and utility art is deferred. Use existing permitted assets, approved Lucide icons when installed or explicit placeholders. The owner confirmed the nine canonical categories for P03-03; the prior six category illustration rows remain historical concepts, not category mappings. Category display 160/128/96 px applies if later approved. Desktop hero <500 KB and mobile transfer <250 KB remain optimization goals for derivatives of the same master; earlier tablet budget was a proposal, not a requirement. Other provisional budgets: utility 100 KB, gallery 350 KB, team 120 KB, logo 30 KB; confirm or test rather than treating as recovered approvals. Preserve master files separately.

### P03-03 temporary category tile imagery

For the P03-03 development mockup only, eight Commons photographs are isolated in `frontend/src/mocks/categoryArtworkMockProvider.ts`; metadata records the category, direct image URL, Commons source page, creator, attribution text, license, description, focal position and temporary status. This supports layout review only and does not change the production image policy. No custom watercolor category illustrations were created. Keep all remote image URLs out of production output. The licenses and attribution requirements are recorded in the fixture; public use still requires project review of attribution placement, source conditions and publication clearance. Replace these temporary photos with culturally reviewed, permitted local illustrations before production category art is claimed.

## 6. Destination photography and placeholders

Target 100 verified destinations, minimum 100 distinct covers, preferred 300 photographs (cover, detail, environment), not an achieved count. No individual production photographs verified in inspected files. Do not generate factual images. Coordinate with dataset team and verify each destination ID before assigning photographs. Shared photos only where accurate and permitted; do not inflate count. No need to fabricate gallery content if only one permitted photograph exists.

| Role                 | Naming example                    | Delivery pixels      | Format    | Priority                                                                                          |
| -------------------- | --------------------------------- | -------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| Cover card           | dest001-cover-01-800w.webp        | 800×600              | WebP/AVIF | P0                                                                                                |
| Search thumb         | dest001-cover-01-480w.webp        | 480×360              | WebP/AVIF | P0                                                                                                |
| Map preview          | dest001-cover-01-320w.webp        | 320×240              | WebP/AVIF | P0 with map                                                                                       |
| Gallery              | dest001-detail-02-1600w.webp      | 1600×900 target crop | WebP/AVIF | P1                                                                                                |
| Fullscreen           | dest001-detail-02-full.webp       | longest side ≤2400   | WebP/AVIF | P1                                                                                                |
| Environment          | dest001-environment-03-1600w.webp | 1600×900 target crop | WebP/AVIF | P1                                                                                                |
| Placeholder          | destination-photo-unavailable.svg | scalable 4:3         | SVG       | P0                                                                                                |
| Document placeholder | document-unavailable.svg          | scalable             | SVG       | P0                                                                                                |
| Team portraits       | team-member-01.webp               | 800×1000 proposed    | WebP      | Superseded by owner-approved conceptual group illustration; individual portraits are not required |

DEST001 is an illustrative ID, not an assigned destination. Use original aspect in fullscreen; no distortion or unnecessary upscaling. Keep focal points and approved derivative rights. Suggested budgets card150 KB/search80 KB/map50 KB (planning targets pending confirmation of original H/J). Card radius0, image-to-text16 px, no enclosing borders/shadows. Explicit visible Photo unavailable label. The owner-approved team section uses a symbolic group illustration; do not associate characters with members.

### P07-03 About page assets

The owner-provided AI-generated group illustration is stored at `frontend/src/assets/illustrations/about/team-journey.png` (1672×941, RGBA, 1,649,023 bytes) and optimized at `frontend/src/assets/illustrations/about/team-journey.webp` (1672×941, RGBA, 176,620 bytes). The WebP preserves the alpha channel and original composition; retain the PNG source. It symbolically represents four explorers and must not be described as depicting the actual team or mapped to individual members. Record this generated asset in future Credits and Acknowledgements. No individual team portraits are required for the current design. Proposed member quotes are development-only and require each member's approval before production display. No suitable approved local Cambodian editorial photograph was found for Our Story; its frame uses `BaseImage`'s explicit fallback at a 4:5 ratio. No temporary Commons fixture URL is used by this page.

The website catch-all currently uses a named Lucide compass icon and typography rather than the deferred `ILL-012` detour illustration. No remote imagery or new asset was added for P07-01.

## 7. Icons and diagrams

Use Lucide Vue (@lucide/vue), imported named icons, no generated icon pack. Inline16/control20/hit44×44 per H, stroke1.75 proposed pending exact H confirmation. Suggested keys: search, menu, map-pin, map, list, landmark, trees, palette, house, shopping-basket, bird, arrow-up-right, chevron-left/right, x, check-circle, alert-circle, file-text, external-link, download, info, loader-circle. Verify exports against installed version. Category marker icon plus readable label, not color only; proposed color mapping heritage forest, nature leaf, arts #896548, communities #4279A8, markets #92620C, wildlife #55766A. Boolean #64748B, TF-IDF #4279A8, BM25 #568649; never performance semantics. Use semantic HTML/SVG diagrams for offline indexing, online retrieval, evaluation and optional RAG, with adjacent text equivalents. No screenshot diagrams as sole information. Charts use actual backend results and accessible tables, not generated assets. Leaflet tiles are provider resources, not downloadable illustration assets; verify provider terms and attribution.

## 8. Visual reference deliverables

P04-03 uses Leaflet 1.9.4 with the centralized HTTPS OpenStreetMap Standard tile endpoint and visible contributor attribution. This is a development-review provider choice only. Follow the live [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) for attribution, browser referer, caching and no-bulk-download behavior. The OSM standard tile service is best-effort and is not approved as the production provider; do not prefetch tiles. Production map availability requires separate provider approval and verified catalogue coordinates.

P04-04 reuses the existing development catalogue cover image and its recorded Commons source-page, creator and license metadata in the details gallery. Only the one existing cover is shown per current fixture; no cover is duplicated to imply additional photographs. These temporary remote images are not publication-cleared and remain isolated from production through the details service's development-only dynamic provider boundary. Photo credit is kept with the image and is not presented as destination research evidence. An unavailable image uses `BaseImage`'s labeled fallback.

Proposed historical mockup filenames below are retained as references, not mandatory prerequisites or deliverables for development. Any later mockup must label sample data. Suggested artboard widths desktop1440, tablet768, mobile390; heights content-dependent, no fixed page height. Test actual UI at min320. PNG review exports and editable source are optional when available.

| Reference stem (append -desktop.png or -mobile.png) | Earlier priority | Historical layout subject                                                 |
| --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------- |
| home                                                | P0               | owner-selected photographic hero, six featured cards, categories, stories |
| explore-grid                                        | P0               | desktop4/mobile1, filters                                                 |
| explore-map                                         | P1               | desktop split, mobile map with bottom preview                             |
| destination-detail                                  | P0               | mosaic/70:30, mobile stack, evidence                                      |
| search-results                                      | P0               | horizontal results, algorithm selector, mobile filters                    |
| search-boolean                                      | P0               | syntax helper and accessible errors                                       |
| compare                                             | P0               | desktop3 columns, mobile tabs, same query                                 |
| document-library                                    | P0               | metadata filters and list                                                 |
| document-reader                                     | P0               | versioned evidence, reading area/sidebar                                  |
| about                                               | P1               | editorial project overview                                                |
| methodology                                         | P1               | offline/online diagrams                                                   |
| evaluation                                          | P1               | chart and data tables, actual metrics only in production                  |
| sources                                             | P1               | publisher and corpus transparency                                         |
| error-404                                           | P0               | branded recovery                                                          |
| utility-states                                      | P0               | empty/loading/error/permission and retry                                  |
| privacy-terms-credits                               | P1               | readable policy/attribution layout                                        |
| ask-angkor                                          | P2               | conditional evidence-grounded chat                                        |

Shared reference sheet for buttons, inputs, filter states, tabs, cards, dialogs, mobile sheets, focus states and typography; no extra visual system. Review actual UI against references and approved A–K; mockup cannot override specifications.

## 9. Storage and naming

Proposed folders align with current consolidated L and architecture naming (branding rather than earlier brand). Do not create empty scaffolding unnecessarily.

```text
frontend/
    public/
        favicon.svg
        icons/
    src/assets/
        branding/
        fonts/
        illustrations/
            hero/
            categories/
            stories/
            utility/
        images/
            placeholders/
            team/
data/images/
    manifests/
    originals/
    optimized/DEST001/
docs/
    ASSET_GUIDELINES.md
    THIRD_PARTY_NOTICES.md
    design-references/
        original/
        approved/
scripts/images/
    optimize_images.py
    validate_images.py
```

Lowercase kebab-case filenames, stable destination IDs in metadata, role/sequence/width suffix. Keep PNG/SVG masters and licensed originals separately; do not commit bulk photos or restricted assets to Git. PostgreSQL stores metadata, not image binaries. Local storage for development; production object storage provider pending. No unapproved hotlinking. Record checksum and provenance. Use picture/srcset/sizes with explicit dimensions, eager hero, lazy below fold, fallback without loops. No baked-in text; native HTML labels. Motion obeys reduced-motion; no parallax or background video.

## 10. Manifest and review gate

Use DATA_DICTIONARY.md authoritative database fields; the following is a proposed asset tracking register, not a database migration.

```json
{
    "asset_id": "ILL-001",
    "filename": "hero-siem-reap-desktop.webp",
    "role": "decorative_illustration",
    "destination_id": null,
    "status": "missing",
    "priority": "P0",
    "width": 2880,
    "height": 1440,
    "source_url": null,
    "creator": null,
    "license_type": null,
    "license_url": null,
    "permission_status": "pending",
    "alt_text": "",
    "reviewed_at": null
}
```

For photos additionally record original/source page URLs, creator/publisher, permitted derivatives, attribution text, verification date, actual dimensions, focal coordinates, cover flag/order, storage path, checksum and variant files. Distinguish unknown from free-use permission. Wikimedia Commons may be used for individually verified photo licenses; Wikipedia excluded as factual retrieval source. Own photos with confirmed rights, permission-granted heritage sources and appropriately licensed repositories are candidates only. Verify each license; do not infer from website name. Decorative generated art provenance recorded separately and culturally reviewed. Decorative alt empty; informative alt describes actual subject; attribution separate. Test contrast against artwork at all responsive sizes, keyboard controls, reduced motion, missing image fallback, meaningful chart/map alternatives, optimized asset sizes and no horizontal overflow. Mark approved only after review of actual file, rights, cultural accuracy, dimensions and integration. No implementation or rights inspection beyond the six reference files performed.

## 11. Production sequence and dependencies

1. Confirm selected `logo-primary.png` provenance, background, legibility and delivery rights during asset intake; retain Concept 3 as a historical reference only. Genuine vector lockups are deferred.
2. Obtain the approved desktop hero master and review text-safe composition and cultural accuracy. Use proportional cover cropping at all viewport sizes; test focal position during homepage implementation.
3. Use existing permitted category and utility assets, approved Lucide icons when installed or explicit placeholders. Additional generated illustrations and page mockups are deferred.
4. In parallel collect verified cover photos and metadata with dataset team; review placeholders and font licenses.
5. Integrate selected assets with core pages as their tasks are approved. Validate responsive performance/accessibility and attribution throughout.

## 12. Open decisions and limitations

No new assets generated during P01-01. The selected raster logo and desktop hero source are present, but no optimized production derivatives or genuine logo vector were verified. The hero is an RGB PNG, 1774×887, 2,997,534 bytes; the center appears text-safe, while the final crop and contrast still require homepage review. Existing references are not licensed for reuse merely because accessible. Exact missing H/J values in consolidated guidelines remain pending; proposed filenames, secondary artwork dimensions, additional budgets, icon details and artboards require approval before production. The canonical category labels are now owner-confirmed; stable production category IDs, actual verified destination records, photo permissions, team consent, font license verification, provider selection and source provenance/delivery review remain pending. Counts are inventory targets, not completed assets. No application code or original artwork was modified.

## 13. P01-05 font and artwork intake

This section records measured files prepared for internal development. The original P01-01 observations above remain historical. The owner supplied the logo and hero files, but creator identity, generation provenance, derivative permission and public publication clearance have not been independently verified. Visual selection is not a rights grant.

| ID        | Role and repository path                                                               | Source                    |   Pixels | Format / alpha |     Bytes | SHA-256                                                            | Approval and use                                                          |
| --------- | -------------------------------------------------------------------------------------- | ------------------------- | -------: | -------------- | --------: | ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| BR-001-M  | Selected logo master, `logo-primary.png`                                               | Owner-supplied local file | 1774×887 | PNG / alpha    |   961,250 | `cb5f8dfb810decde7b8ba8bd8b92872f35b04aac6ff6c76b7eca410b5216bc04` | Visually selected; preserve original; public rights pending               |
| BR-001    | Logo delivery, `frontend/src/assets/branding/logo-primary.webp`                        | BR-001-M                  |  384×192 | WebP / alpha   |    24,838 | `a7d8424af4e5f00930f42408b744d418ea662b1a1422bb3109f359839d63f4b4` | Candidate for later brand component; rights and small-size review pending |
| ILL-001-M | Hero master, `background-landing-page.png`                                             | Owner-supplied local file | 1774×887 | PNG / opaque   | 2,997,534 | `cf2bf4209a7749f24db5f4f01ebadff6d96bae1ed795c75ea754cbdd616fb475` | Approved composition; preserve original; public rights pending            |
| ILL-001   | Desktop delivery, `frontend/src/assets/illustrations/hero/hero-siem-reap-desktop.webp` | ILL-001-M                 | 1774×887 | WebP / opaque  |   344,934 | `722993651472e534be86676600b15b5e4f2f49dc91845c91ef1b712bc6cfa390` | Same composition; candidate for later hero; rights pending                |
| ILL-002   | Mobile transfer, `frontend/src/assets/illustrations/hero/hero-siem-reap-mobile.webp`   | ILL-001-M                 | 1400×700 | WebP / opaque  |   233,992 | `afb3d4bef0730dc2c00ccf0d7bc5657b5f31077f6ba6b8d98111d89c5b93b3c2` | Same composition, not separate art; rights pending                        |

All images decoded successfully. Both masters and derivatives have a 2:1 aspect ratio. Pillow 11.1.0 encoded WebP with method 6; logo quality 92, hero quality 90. The logo was proportionally resized with Lanczos; desktop hero kept source dimensions, and mobile delivery was proportionally resized. Measured savings against the corresponding PNG master are 97.42% (logo), 88.49% (desktop hero) and 92.19% (mobile hero). The 30 KB logo, 500 KB desktop hero and 250 KB mobile targets were met without cropping. The owner-selected logo is a character-and-BA mark; it contains no handwritten “Beyond Angkor” wordmark to preserve. Genuine vector variants and favicon remain deferred. Final small-size logo legibility and hero cover crop/text contrast require component-level review.

| ID     | Local font and official WOFF2 source                                                                                                                                                  | Actual metadata                                                         |  Bytes | License notice                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -----: | ------------------------------------------------------------ |
| FT-001 | `frontend/src/assets/fonts/plus-jakarta-sans-latin.woff2` — [Google Fonts v12](https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2)             | Plus Jakarta Sans, version 2.071, Latin subset, variable weight 200–800 | 27,348 | `frontend/src/assets/fonts/licenses/plusjakartasans-OFL.txt` |
| FT-002 | `frontend/src/assets/fonts/caveat-latin-600.woff2` — [Google Fonts v23](https://fonts.gstatic.com/s/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjSx6eIWpYQ.woff2)                          | Caveat SemiBold, version 2.000, Latin subset, static weight 600         | 51,220 | `frontend/src/assets/fonts/licenses/caveat-OFL.txt`          |
| FT-003 | `frontend/src/assets/fonts/jetbrains-mono-latin-500.woff2` — [Google Fonts v24](https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8-qxTOlOV.woff2) | JetBrains Mono Medium, version 2.211, Latin subset, static weight 500   | 21,832 | `frontend/src/assets/fonts/licenses/jetbrainsmono-OFL.txt`   |
| FT-004 | `frontend/src/assets/fonts/noto-sans-khmer.woff2` — [Google Fonts v29](https://fonts.gstatic.com/s/notosanskhmer/v29/ijwCs5roRME5LLRxjsRb-gssOenAyendxrgV2c-Zw-9vR1IFeh7j.woff2)      | Noto Sans Khmer, version 2.004, Khmer subset, variable weight 100–900   | 58,792 | `frontend/src/assets/fonts/licenses/notosanskhmer-OFL.txt`   |

The files came from the official Google Fonts CSS endpoint. Their respective [Google Fonts source directories](https://github.com/google/fonts/tree/main/ofl) provide the preserved SIL Open Font License 1.1 notices. OFL permits web embedding and redistribution with the copyright and license notice; modified/subset fonts must retain that license and observe reserved-name conditions. These WOFF2 files were not modified locally. Font metadata contains the required sample Latin or Khmer glyphs; Khmer shaping and actual browser font loading remain unverified. `font-display: swap` and fallbacks are configured; only the primary family is currently used by the initialization screen. No font is preloaded.

For future components, meaningful branding needs the accessible name “Beyond Angkor.” Decorative hero artwork should have empty alternative text and separate real HTML heading text. Destination photographs need accurate, location-specific alternative text. Reserve image dimensions, verify hero text contrast against the actual crop, and provide an explicit missing-asset fallback. None of those components is implemented in P01-05.

## Sources page boundary (P07-08)

The static Sources page does not embed source publications, external artwork, or temporary
destination photographs. Research citations and photographic attribution are separate concerns;
use Credits for creative-resource acknowledgements. Public access to a source does not establish
collection, indexing, quotation, or republication rights. Named publishers and source links must be
added only from verified project source records with suitable display permissions. No source
inventory or corpus coverage count is currently approved for display.
