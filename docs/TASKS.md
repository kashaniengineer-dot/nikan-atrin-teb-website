# Tasks

## PROMPT-026 completed (catalogue readiness, private)
- Created local branch `dev/catalogue-readiness-026` from `dev/content-product-025` at `c1c8f1f9835a43ee20b0913d39b9fd8c3649129f`; remote `main` verified at `d990353a6bcba0ff73df9083f6cb0404b7c26247` before starting and left unchanged.
- Audited 18 bilingual product families (36 drafts), 2 brands, 6 categories, private images and 18 article drafts; produced private bilingual product readiness matrix (MD + CSV), Persian owner guide, P0/P1 publication checklist and concise report in `editorial/readiness-026/` and private `NIKAN-Readiness-026.zip`.
- Added additive `own_manufactured` brand relationship type (schema/CMS/brand pages/search labels) for future NIKAN own-manufactured lines and regression tests; no public route, draft flag or existing record changed.
- Added `build:readiness-026` / `verify:readiness-026` scripts and tests; no publication, merge, deploy, paid dependency or push to `main`.

## Phase 1 completed
- Repository inspection.
- Development branch creation.
- Project documentation.
- Minimal Astro + TypeScript setup with lockfile.
- Localization configuration.
- Validated content schemas.
- Minimal bilingual preview.
- Build-time publication safeguards and tests.
- GitHub Actions workflow.
- Build verification and output scan.

## Phase 2 completed (visual identity)
- Created `dev/visual-design` branch from `dev/foundation`.
- Added `docs/DESIGN_SYSTEM.md`.
- Implemented premium bilingual homepage with required sections.
- Added reusable header, footer and brand configuration.
- Added locally hosted Vazirmatn and Inter fonts.
- Ran security audit and documented findings.
- Updated AGENTS.md, TASKS.md and CHANGELOG.md.

## Phase 4 completed (CI stabilization)
- Created `dev/ci-stabilization` branch from `dev/platform-core`.
- Updated CI workflow to Node.js 24.
- Added `engines` to `package.json` and `.nvmrc`.
- Verified `npm ci`, check, test, build, scan and audits.

## Phase 3 completed (platform core)
- Created `dev/platform-core` branch from `dev/visual-design`.
- Upgraded Astro to 7.5.1 and Vitest to 5.1.2; zero audit vulnerabilities.
- Implemented bilingual page templates, breadcrumbs, SEO metadata, structured data, sitemap, robots.
- Added content filtering helpers and tests.

## Phase 5 completed (editorial and SEO hardening)
- Created `dev/editorial-seo-hardening` branch from `dev/ci-stabilization`.
- Hardened scientific publication safeguards and rendered Markdown bodies.
- Added preview and production build modes, absolute canonical/hreflang, localization switching, sitemap/robots.
- Extended scan-dist checks for fixtures, links, JSON-LD, sitemap and canonical URLs.
- Improved accessibility contrast and reduced-motion support.
- Added tests for publication and SEO requirements.

## Phase 6 completed (PROMPT-008: content management and publication integrity)
- Created `dev/content-management` branch from `dev/editorial-seo-hardening` at `d768dd6`.
- Centralized collection-aware fail-closed policy in `src/lib/publication.ts`; all public listings, details, counterparts, related links and media use it.
- Extended content models: original locale/translation relationships, topic clusters, source IDs/classifications, real authors/reviewers, scientific/translation approval records, COI, review dates, standards editions/amendments/status history/official URLs, related links, product variants/dimensions/sterilization/regulatory verification, asset rights, separate commercial availability and publication approval.
- Replaced `entry.render()` with Astro 7 `render(entry)` and dropped raw HTML via Sätteri HAST plugin.
- Fixed absolute x-default (page-local language alternate) and absolute preview hreflang.
- Moved source media to `media/` with build-time allowlist manifest and post-build copy.
- Added realistic fixtures and unit + integration tests for accepted/rejected publication cases.
- Rewrote mode-aware `scan-dist` for preview and production modes.
- Evaluated Decap vs Sveltia CMS; recommended Sveltia and built a validated local prototype (`public/admin`) with Persian labels/hints and all requested collections/settings.
- Documented editorial workflow, limitations, and a Persian user guide.
- Extended CI to test preview + production modes with `https://ci-test.invalid`, scans, tests and audits.
- Updated docs, AGENTS.md, TASKS.md and CHANGELOG.md.
- Verified `npm ci`, check, tests (unit + fixture integration), preview/production builds and scans, both audits (0 vulnerabilities).

## Phase 7 completed (PROMPT-009: catalogue experience and CMS hardening)
- Created `dev/catalogue-experience` from `dev/content-management` at `c13093d`.
- Added pure catalogue model/helpers (`src/lib/catalogue.ts`) and public loaders (`src/lib/catalogue-content.ts`): Persian/Arabic search normalization, brand/category/sterilization filters, facets, localized availability/regulatory states, comparison selection and quotation basket sanitization.
- Built reusable bilingual catalogue components and rewrote product listing, product detail and category pages for Persian RTL and English LTR: galleries, variant selector, technical spec tables, approved documents, related products/resources, comparison (max 3), local product-only quotation basket.
- Expired regulatory verification is shown as expired and not current even when stored as verified; commercial availability is separate; no specs/pricing/stock/certifications/compatibility were invented.
- Moved shared Zod schemas to `src/content-schemas.ts`; added CMS payload fixtures and tests for official Sveltia schema validation, bundle hash/license, CMS-to-content-schema compatibility, publication gate and draft asset exclusion.
- Pinned and self-hosted Sveltia CMS 5.8.0 bundle with MIT license, provenance README and matching schema copy; removed CDN script from the admin shell.
- Added `tests/catalogue.test.ts` and `tests/cms-config.test.ts`; extended `tests/publication-integration.test.ts` for catalogue UI, variants, docs, related links, expired/verified display, category pages and draft/media exclusion. Total: 8 test files, 60 tests passing.
- Verified `npm run check` (0 errors/warnings/hints), `npm test`, preview and production-mode builds/scans, and both audits (0 vulnerabilities).
- Browser-checked fixture preview: Persian listing search/filters/reset, comparison, basket add/quantity/copy/clear/persist, product gallery/variant switching, expired-regulatory page, English LTR pages, 1440px desktop and 390px mobile layouts without document overflow. Admin shell loaded the self-hosted bundle and config; a disposable `test-repo` route check showed Persian collection labels and the product form (Save only, no publish) without saving or committing config changes.
- Documented architecture, components, storage keys, CMS provenance, checks and limitations in `docs/CATALOGUE.md`, README and supporting docs.
- Not done: no production OAuth/accounts/credentials, no public deploy, no merge to `main`, no real product/scientific content. Local `Work with Local Repository` picker remains a manual Chromium check.

## Phase 8 completed (PROMPT-010: scientific Knowledge Center)
- Created `dev/knowledge-experience` from `dev/catalogue-experience` at `9945a89`.
- Built bilingual editorial Knowledge Center home, topic cluster pages, article directory/detail, standards library/detail, glossary index/detail and tools directory; preserved navigation, SEO, catalogue and CMS behavior.
- Added `src/lib/knowledge.ts`, `src/lib/knowledge-content.ts`, reusable components (`ArticleReader`, `TableOfContents`, `ReferenceList`, `ArticleDirectory`, `StandardsBrowser`, `GlossaryBrowser`) and minimal `src/scripts/knowledge-client.ts`.
- Added article reading experience: automatic TOC, reading estimate, approved author/reviewer profiles, dates, references with verification dates, related resources, COI/limitations/safety notice, approved figures, copyable citation and print styles.
- Added standards search/filters (number/title/organization, organization, topic category, publication status), amendment/status history, official source and verification dates with explicit legal/copyright disclaimers; never implies a standard is a legal requirement in every country and does not reproduce copyrighted text.
- Added glossary Persian normalization, alphabetical navigation, related-term linking to public entries only and related references/articles.
- Added additive article `figures` schema and included approved article figures in the media manifest; added fixture-only scientific records for layout/search/filter tests.
- Added `tests/knowledge.test.ts` and extended `tests/publication-integration.test.ts`; updated `docs/KNOWLEDGE.md` and project docs/CHANGELOG.
- No real scientific content, credentials, public deploy or merge to `main`; CMS `figures` form field remains a documented follow-up.

## Phase 9 completed (PROMPT-011: real content pilot and visual review readiness)
- Created `dev/content-pilot` from `dev/knowledge-experience` at `4de5026`.
- Added bilingual draft product records in `src/content` for seven owner-confirmed MARGAL families, a draft `margal` brand (`current_exclusive`) and draft category records; no REF/dimensions/GTIN/IRC/country/material/claims/media/regulatory data were invented.
- Added bilingual draft editorial planning records for A001, A009, A012, A029 and A065 with no authors, reviewers, references or approvals.
- Added local private editorial preview (`scripts/editorial-preview.mjs`, `npm run preview:editorial`, localhost `127.0.0.1:4174`, git-ignored `.editorial-preview/`) that is separate from Astro builds, `dist/`, public previews, search data and sitemaps; publication policy unchanged.
- Added article `figures` field to Sveltia CMS config (localized caption/alt, scientific illustration provenance, rights, approval); validated against shared content schemas and the official Sveltia schema.
- Added `tests/content-pilot.test.ts` (real draft validation, gate false, absence from production build + scan) and extended CMS tests; set Vitest `fileParallelism: false` to protect the shared `.astro` content store during build-based tests.
- Built/reviewed the fixture visual preview in the browser at 1440px for Persian/English homepages, catalogue, product detail, Knowledge Center, article and standards with no horizontal overflow; verified the CMS product editor shell with a disposable test-repo route. No saved CMS edits, config changes, credentials or fictional claims.
- Updated `docs/CONTENT_PILOT.md` (Persian owner instructions), CHANGELOG and supporting docs. Checks passed: check, 84 tests across 10 files, preview/production builds + scans, both audits (0 vulnerabilities).
- Not done: no public deploy, no merge to `main`, no paid services, no production auth, no approved real content.

## Next proposed tasks / owner actions
- Company approval of Sveltia CMS and the proposed editorial roles.
- Set final production domain and update `SITE_URL`/`site`.
- Configure production GitHub auth (GitHub App/OAuth) and branch protection; change CMS branch from `dev/content-pilot` to the production branch after merge.
- Owner review of draft MARGAL product names/categories and supply of confirmed product source data (REF, dimensions, identifiers, manufacturer, media rights, regulatory verification).
- Owner/scientific reviewers: supply reviewed article content for A001/A009/A012/A029/A065 plus real identity-verified authors, reviewers and verified references.
- Owner: approve final logo asset (keep provisional NIKAN wordmark until then).
- Add real approved product/scientific content and media only after review; keep fixtures out of normal content.
- Add end-to-end tests after a stable preview URL exists.
- Future hardening if required: CSP/reverse-proxy allowlist for Sveltia's ancillary runtime font/version/status requests, and a local Chromium check of the CMS repository picker.

## Phase 10 completed (PROMPT-012: unified search and scientific navigation)
- Created `dev/unified-search` from `dev/content-pilot` at `f72424d`.
- Added pure search modules: `src/lib/search-text.ts` (normalization/tokenization/compact forms), `src/lib/search.ts` (records, index, synonym expansion, ranking, grouping, keyboard helpers), `src/lib/search-synonyms.ts` (configurable scientific terms and related concepts), `src/lib/search-navigation.ts` (extensible six-area scientific taxonomy) and `src/lib/search-content.ts` (build-time index from centralized public loaders only).
- Added bilingual pages `/search/` and `/en/search/`, static JSON endpoints `/search-index/fa.json` and `/search-index/en.json`, reusable `SearchExperience.astro`, `src/scripts/search-client.ts`, header/footer/mobile links and responsive RTL/LTR styles.
- Evaluated Pagefind vs a lightweight custom static index; chose the dependency-free static index built from the centralized publication helpers, documented in `docs/SEARCH.md`.
- Implemented Persian/Arabic/digit normalization, Persian/Latin digits, technical abbreviations, REF identifiers and standard numbers; synonym groups cover Steam/بخار, chemical/biological indicators (fa/en), hydrogen peroxide (fa/en), VH2O2/VHP, gas plasma/پلاسما, ethylene oxide/EO/EtO/fa, formaldehyde/LTSF, Bowie-Dick, PCD and Helix. Distinct technologies are never merged: VHP vs plasma, Bowie-Dick vs PCD vs helix and chemical vs biological indicators are shown as separate related searches with a non-equivalence notice.
- Added accessible controls: labeled search form, type chips with `aria-pressed`, subject areas with `aria-current`, live status region, `/` focus shortcut, Arrow/Home/End result navigation, Escape clear, URL state sync and no-JS browse links.
- Preserved centralized publication policy: index records come only from `getPublicCollection`/`getCatalogue`/Knowledge Center loaders; drafts, unapproved translations, private assets and real content-pilot drafts are excluded. Empty production search pages are noindex and filtered from the sitemap.
- Added `tests/search.test.ts` and extended `tests/publication-integration.test.ts` and `tests/content-pilot.test.ts` for bilingual search, synonyms/non-equivalence, taxonomy, keyboard helpers, index integrity, draft exclusion and accessible markup.
- Browser-checked fixture search at Persian RTL and English LTR, desktop 1440px and mobile 390px: synonym panel/disclaimer, separate related concepts, content-type and domain filters, topic quick searches, keyboard movement/wrap/Escape/`/`, URL restore and no horizontal overflow.
- No paid service, backend, new dependency, public deploy, merge to `main`, CMS/OAuth change, logo change or real content publication. Provisional NIKAN wordmark preserved.


## Phase 11 completed (PROMPT-016: scientific article draft integration)
- Created `dev/knowledge-content-integration` from `dev/indicator-catalogue` at `a91ab59`.
- Integrated eight Persian/English scientific article drafts (A009, A021, A025, A065) from `NIKAN-Knowledge-Draft-Pack-005-006.zip`: updated existing A009/A065 planning records at the same content IDs and paths and added new bilingual draft records for A021 and A025. Preserved A001/A012/A029 plans, all product records, IDs, slugs and translation relationships.
- Preserved supplied DRAFT warnings, scientific text, tables, FAQs, citations, limitations and numbered references. Stored supplied H1/SEO metadata in frontmatter using additive schema fields (`primarySearchIntent`, `sourcesCheckedAt`, `seo.keywords`) and exposed them in the Sveltia article form. Kept every record `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with no author/reviewer/reference/approval invention.
- Preserved supplied originals, source registers, specialist-review checklists and `README-HANDOFF.md` byte-for-byte in `editorial/knowledge/MANUS-005-006/` outside public output; verified supplied SHA-256 checksums in tests. Extracted suggested illustrations verbatim to internal `editorial-notes/`; no figure asset was created or approved.
- Recorded README-HANDOFF findings and unresolved specialist-review items in `docs/KNOWLEDGE_DRAFT_REVIEW.md`, including Type 5/Type 6 definition completeness, A021 references [3]/[9] duplicate ISO/DIS record, pending specialist/bilingual review and time-sensitive standard lifecycle checks. No technical claim was silently altered and specialist review is not claimed complete.
- Improved `scripts/editorial-preview.mjs`: Persian RTL and English LTR draft article pages, safe rendering of headings, blockquotes, lists, scrollable tables, inline citations and numbered reference lists, plus metadata display. The preview remains local-only and git-ignored.
- Extended `tests/content-pilot.test.ts` for all seven article IDs, imported draft content/metadata, checksum preservation, editorial notes and exclusion from production routes, media, output text, search indexes and sitemaps. Updated `docs/KNOWLEDGE_DRAFT_REVIEW.md`, `docs/KNOWLEDGE.md`, `docs/CONTENT_PILOT.md`, `docs/CONTENT_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`, README, AGENTS, TASKS and CHANGELOG.
- Verified `npm ci`, `npm run check`, `npm test`, preview and production-mode builds/scans, and both dependency audits. No merge to `main`, public deploy, paid service or public publication of drafts.

## Phase 12 completed (PROMPT-017: article revisions and completed A012/A029 drafts)
- Created `dev/knowledge-revision-007` from `dev/knowledge-content-integration` at `b49d267`.
- Verified `NIKAN-MANUS-007.zip` against `SHA256SUMS.txt` and archived all supplied originals, source-verification CSV, change log and extracted illustration/figure notes byte-for-byte under `editorial/knowledge/MANUS-007/` outside public output.
- Revised Persian/English A009 and A065 drafts from MANUS-007 with clarified Type 4/5/6 scope, reported Type 5-to-BI performance relationship without CI/BI equivalence, separated standard/product-quality/intended-use concepts and explicit licensed-standard review requirements. Completed A012 and A029 as full bilingual drafts at their existing IDs and slugs; left A021 and A025 unchanged.
- Kept all six completed pairs and the A001 plan unpublished with draft/publication/translation safeguards intact. Added tests for unique content IDs/routes, citation integrity, valid translation mappings, A021/A025 byte preservation, MANUS-007 checksums/notes and public-output/search-index/sitemap/metadata/structured-data exclusion.
- Recorded MANUS-007 findings and remaining editorial issues in `docs/KNOWLEDGE_DRAFT_REVIEW.md`; updated `docs/KNOWLEDGE.md`, `docs/CONTENT_PILOT.md`, `docs/CONTENT_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`, `README.md`, `TASKS.md` and `CHANGELOG.md`. No merge to `main`, public deploy, paid service or public publication of drafts.

## Phase 13 completed (PROMPT-018: technical SEO repair and MANUS-008 integration)
- Created `dev/technical-seo-repair` from `dev/knowledge-revision-007` at `f7f88026360e2247234c11513b101417b6ba9591`.
- Repaired missing fonts with 12 self-hosted woff2 files under `public/fonts/`, one declaration per face in `src/styles/global.css`, no duplicated fontsource CSS imports; extended `scan-dist` to check `src`/`srcset`/CSS `url()` and added `tests/fonts-assets.test.ts`.
- Normalized canonical URLs, hreflang, language switching, internal links and sitemap URLs to trailing-slash forms; excluded placeholder/empty contact and knowledge pages plus the unauthenticated admin shell from production output/indexing; added `tests/routes-seo.test.ts` and expanded multilingual integration tests.
- Verified `NIKAN-MANUS-008.zip` against `SHA256SUMS.txt`, archived all supplied files (including normalized CSVs) byte-for-byte under `editorial/knowledge/MANUS-008/`, completed the existing A001 Persian/English planning records with all 14 references (distinct R14 rows for [12]/[13]) and `relatedArticles` A009/A012/A021/A025/A029/A065; A002/A005 remain future targets. Inventory is seven bilingual pairs / 14 drafts, all unpublished and unapproved. Updated docs, README, TASKS and CHANGELOG. No merge, deploy, publication or paid service.

## Phase 14 completed (PROMPT-020: homepage redesign and MANUS-009 integration)
- Created `dev/homepage-020` from `dev/technical-seo-repair` at `65972c1ca34ca60fbc6b85934db9831f96d4bf22`.
- Commit 1 (`29fc84cd2e3b984443a23ba84bcf9beba7bd4b5a`): reworked both homepages through shared `HomePage.astro`, `HomeArtwork.astro`, `homepage-copy.ts`, `site-navigation.ts` and updated header/footer/CSS; added exact H1/lead copy, custom packaging-roll SVG, three anchor-linked scope areas with original line icons, public-only listings, conditional navigation with no empty links, and homepage regression tests for empty and approved-fixture states.
- Commit 2: verified `NIKAN-020.zip` against `SHA256SUMS.txt` (7/7), archived only `articles/`, `evidence/` and checksums under `editorial/knowledge/MANUS-009/`, created A002/A038 bilingual drafts with 9 and 15 preserved references in supported quoted-title syntax, excluded the roadmap-only register row, mapped related IDs only to A001/A002/A038, flagged A002 reference [9] as supplied-but-uncited, updated tests/docs/CHANGELOG and built offline `NIKAN-Home-020.zip` outside Git. Inventory is nine bilingual pairs / 18 drafts, all unpublished and unapproved; A021/A025 remain unchanged and A021 [3]/[9] remain unresolved. No merge, deploy, publication or paid service.

## Phase 15 completed (PROMPT-021: focused homepage polish and product readiness)
- Created `dev/homepage-021` from `dev/homepage-020` at `31ea94689ce20143cc73487200622e07a5458a5f`.
- Mobile nav closes on Escape (restoring focus to the toggle, `aria-expanded="false"`), closes on link activation and resets when crossing the 1024px breakpoint; the skip link now uses a clipped hidden-until-focus pattern compatible with RTL/LTR and targets `<main id="main" tabindex="-1">`.
- Added Vite `build.cssTarget: ["chrome83", "safari13"]` so built CSS keeps `min-width`/`max-width` media queries, plus targeted physical fallbacks for container centering/side padding, header actions and hero buttons in older engines without global rewrites. Extended regression checks for generated CSS and homepage HTML.
- Refined `HomeArtwork.astro` to three separated staggered translucent film/opaque paper rolls with cut edges and subtle shadows; removed the redundant numbered strip (kept anchor IDs), replaced the scope paragraph with concise buyer examples and balanced the two-column footer. Preserved Logo Design 06, exact bilingual H1/lead copy, public-only loaders, drafts and SEO safeguards. No product/scientific records edited; no merge, deploy, publication or paid service. Private product readiness findings were reported in the reply only.

## Phase 16 completed (PROMPT-022: private bilingual product preview)
- Created `dev/product-preview-022` from `dev/homepage-021` at `1695b2b14f8567349655bdd0f215a00b4795435f`; verified `SHA256SUMS.txt` (4/4) and archived the prompt, checksums and three supplied MARGAL WEBPs byte-for-byte under `editorial/products/MARGAL-022/` outside public output. Filenames remain owner-described candidate associations pending exact model, rights and approval confirmation; no cannula/colonoscope substitutions, upscaling, cropping, mark removal or generated photos.
- Added isolated private Astro config/pages/layout/styles under `editorial/product-preview/` plus private mapping `editorial/products/preview-data.mjs`: bilingual homepage with small draft banner, Logo Design 06, existing hero copy/artwork, three featured cards under expertise, link to and listing of the five-item collection, and ten accessible FA/EN detail pages with linked language pairs, back links, supported 4A catalogue facts (pages 8 and 21), existing private 4A images, responsive neutral-background MARGAL images and a private missing-image state. Unknowns, source PDFs, internal paths, approval metadata, IRC and unrelated drafts excluded.
- Added `scripts/product-preview.mjs` and `scripts/verify-product-preview.mjs` (local fonts/brand assets, file://-safe relative URLs, image byte-hash verification, no remote URLs/scripts, ZIP build/integrity), `tests/product-preview.test.ts` and public-output exclusion/CSS fallback regressions. Built offline `NIKAN-Products-022.zip` outside Git and `dist/`; preserved all draft records and approval flags. No merge, deploy, publication, public preview server or paid service.

## Phase 17 completed (PROMPT-023: real 4A reel photography and replaceable concept art)
- Created `dev/product-visuals-023` from `dev/product-preview-022` at `9e4b46842b1ccc7b1fbf619d4816e4a6ec4af0b4` (verified base includes `1695b2b`); verified supplied `NIKAN-023.zip` `SHA256SUMS.txt` (3/3) and archived `PROMPT-023.md`, checksums, `4A-Flat-Reels.png` and `MARGAL-Concept.png` byte-for-byte under `editorial/products/visuals-023/` outside public output.
- Replaced the decorative three-roll SVG only in both private preview heroes with the authentic page 8 4A flat-reel photograph (family 4AFR) on a white frame with `object-fit: contain`, natural colour and no cropping/tint/text/generative editing; compared the existing flat-reel card/detail WebP and confirmed it is the same genuine photo at lower resolution, so kept it unchanged there. Documented public homepage hero replacement as pending owner approval.
- Added `MARGAL-Concept.png` once below the private collection as a packaging design study (never a real product image) with exact visible FA/EN captions on desktop and mobile; preserved all individual product images and all five FA/EN product pairs. Consolidated every preview image in one `PREVIEW_IMAGES` mapping with asset, localized alt, kind, source and default `approvalStatus: "unapproved"`; wrote simple Persian replacement directions in `editorial/products/visuals-023/README.md`. Replacing an asset file does not approve it.
- Extended `scripts/product-preview.mjs` / `scripts/verify-product-preview.mjs` (`.editorial-preview/products-023/`, `NIKAN-Products-023.zip`, 12 HTML pages, 10 image/logo assets, 12 fonts, hero/concept byte hashes, exact caption count/placement, no remote requests/source notes) and `tests/product-preview.test.ts` / `tests/content-pilot.test.ts` for the new assets, mapping, checksums and public-output exclusion. All public pages, SEO files, draft records, approval flags and publication safeguards remain unchanged. No merge, deploy, publication, public server or paid service.

## Phase 18 completed (PROMPT-024: private bilingual offline Knowledge Center preview)
- Created `dev/knowledge-design-024` from `dev/product-visuals-023` at `92912a8e6e6ccad4a254895385354823e05e33e6`.
- Added private Astro app under `editorial/knowledge-preview/` (own empty `publicDir`, output `.editorial-preview/knowledge-024/`) and pure Node modules under `editorial/knowledge/` (`markdown.mjs`, `preview-data.mjs`) reading the nine existing bilingual draft pairs read-only; no article or product draft record, flag or scientific claim changed.
- Built 37 offline pages with Logo 06, private/unapproved-draft banners, topic categories, local article search, responsive table regions, per-article TOC and heading anchors, clickable citations and numbered references, related articles, mapped product links (with no-equivalent notes for A021/A025/A029), accessible native `<details>` mobile navigation, unified Persian brush terminology, relative `file://` links, local fonts/favicon and improved desktop/mobile footer spacing in preview-only CSS.
- Added `scripts/knowledge-preview.mjs`, `scripts/verify-knowledge-preview.mjs`, `tests/knowledge-preview.test.ts` and public leak assertions in `tests/content-pilot.test.ts`; exact source-vs-rendered word-token parity verified for all 18 articles (204 references). Built private `NIKAN-Knowledge-024.zip` outside Git and `dist/`. No merge, deploy, publication, public server or paid service.

## Phase 19 completed (PROMPT-025: MANUS-010 A021 corrections, MARGAL owner facts and combined offline review)
- Created `dev/content-product-025` from `dev/knowledge-design-024` at `1ef2a49e422d493f72d1e07d9666e5b667978527`; no merge, deploy, publication, public server or paid service.
- Archived all seven `NIKAN-025.zip` files byte-for-byte under `editorial/knowledge/MANUS-010/` (checksums verified) and extracted A021 suggested-illustration notes to private `editorial-notes/`.
- Revised existing A021 FA/EN draft bodies from MANUS-010 with IDs, slugs, schema and approval gates preserved: 13 references (1–8, 10–14), one [3] record, duplicate [9] removed, [14] added, `sourcesCheckedAt` updated. A002 [9] preserved; derived drafts remain `draft` / `publicationApproved: false` / `translationReviewStatus: not_started`.
- Added owner-provided MARGAL facts (20 December 2026) to ten draft product records (single-use/reusable endoscope/colonoscope brush IDs plus protein test, FA/EN) in one existing family-level variant container each, preserving old IDs/slugs and all flags. Unified family titles carry both endoscope and colonoscope synonyms; protein copy stays neutral with similarity-not-identity to ProCheck-C and pending unit clarification. Private notes under `editorial/products/MARGAL-025/` record the proposed canonical grouping, unclassified sizes 2.3/2.5/2.8, comparator-only values and pending data; none are rendered.
- Added optional column headers to `TechnicalSpecTable.astro` (used only by private previews) and combined preview mode `REVIEW_COMBINED=1` with cross-section navigation, root entry return links and A002 ↔ brush / A038 ↔ protein educational context links. Added `editorial/review-preview/`, `scripts/review-025.mjs`, `scripts/verify-review-025.mjs`, `tests/review-025.test.ts`, and updated preview verifiers and tests. Built private `.editorial-preview/review-025/` (50 pages) and `NIKAN-Review-025.zip` outside Git and `dist/`; standalone product/knowledge previews remain unchanged in scope.

## Phase 19 follow-up (owner clarification: brush lengths and double-ended design)
- Updated all four single-use/reusable endoscope/colonoscope brush draft IDs in FA/EN (`variants[0].technicalAttributes`, descriptions) with confirmed brush lengths 2300, 2500 and 2800 mm and double-ended design; updated `editorial/products/preview-data.mjs` and `editorial/knowledge/preview-data.mjs` so both bilingual private previews show the new facts with pending length-to-model mapping instead of unclear brush length.
- Replaced the private "unclassified size values" note with the resolved 2300/2500/2800 mm lengths and double-ended clarification while keeping the old unitless values only as a superseded private crosswalk; comparison-only values remain private. All records stay `draft` with `publicationApproved: false`; public output, SEO and routes are unchanged.
- Extended product/knowledge/review verifiers and tests to require the new facts and keep old unitless values and comparator values out of rendered output. Rebuilt private product, knowledge and combined review previews and `NIKAN-Review-025.zip`; no merge, deploy or publication.
