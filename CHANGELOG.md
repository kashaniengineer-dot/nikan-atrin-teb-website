# Changelog

## 0.14.0 - PROMPT-018 technical SEO, font and MANUS-008 repair
- Repaired all missing self-hosted fonts: added only the 12 required Vazirmatn (Arabic + Latin) and Inter (Latin) woff2 weights under `public/fonts/` with licenses, declared each face once in `src/styles/global.css`, and removed the duplicated per-locale `@fontsource` CSS imports from `BaseLayout.astro`. Extended `scripts/scan-dist.mjs` to detect missing local `src`, `srcset`, emitted CSS `url()`/`@import` and inline-style assets, plus trailing-slash and production admin-shell regressions, with new `tests/fonts-assets.test.ts` coverage.
- Fixed international SEO: centralized trailing-slash normalization and bilingual route helpers in `src/lib/routes.ts`; canonical URLs, hreflang (`fa`, `en`, page-local `x-default`), language switching, internal links, structured data and search-index URLs now use the trailing-slash form. All equivalent static Persian/English pages now emit reciprocal hreflang and correct language switches; detail and topic pages keep counterpart-based mapping. Added automated multilingual route tests in `tests/routes-seo.test.ts` and the fixture integration suite.
- Excluded empty and placeholder pages from indexing and production sitemaps: `/contact/`, `/en/contact/` and the empty Knowledge Center hubs are `noindex` with no hreflang links and are filtered from `sitemap-index.xml`; the unauthenticated `/admin/` shell is removed from production builds by a post-build hook while its source stays under `public/admin/` for local CMS use.
- Completed the existing A001 Persian and English draft records from `NIKAN-MANUS-008.zip` in both locales, with structured frontmatter, all 14 numbered references (including distinct `[12]`/`[13]` R14 entries), and `relatedArticles` mapped to the six existing article IDs. Archived the full MANUS-008 pack byte-for-byte under `editorial/knowledge/MANUS-008/` with verified `SHA256SUMS.txt` and normalized CSV records; A002 and A005 remain future planning targets. The inventory is now seven bilingual articles / 14 full drafts, all still unpublished and unapproved; A021/A025 and the other six pairs are unchanged.
- Added MANUS-008 checksum/CSV/reference/mapping regression tests and production checks for admin exclusion, noindex/sitemap exclusion and font emission. Updated `docs/KNOWLEDGE_DRAFT_REVIEW.md`, `docs/KNOWLEDGE.md`, `docs/CONTENT_PILOT.md`, `docs/SEO_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/TEST_PLAN.md`, `README.md`, `TASKS.md`, `docs/TASKS.md` and this changelog. No merge, deploy, publication or paid service was used.

## 0.13.0 - PROMPT-017 article revisions and completed A012/A029 drafts
- Revised the existing Persian/English A009 and A065 drafts from `NIKAN-MANUS-007.zip`: clarified Type 4/5/6 scope (including “Type 5 response to all relevant critical variables” and its reported relationship to BI performance criteria without CI/BI equivalence or replacement), separated standard criteria/product quality/intended use, and preserved the explicit requirement for licensed ISO 11140-1 review. Completed the existing A012 (chemical vs biological indicators) and A029 (Bowie–Dick testing) planning records as full bilingual drafts at their existing content IDs and URL slugs. A021 and A025 were not modified.
- Archived the supplied MANUS-007 pack byte-for-byte under `editorial/knowledge/MANUS-007/` with verified `SHA256SUMS.txt`, private `MANUS-007-source-verification.csv` and `MANUS-007-change-log.md` records, an internal README and eight verbatim illustration/figure suggestion notes. No figure asset was created or approved; every article remains `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with no invented authors, reviewers, approvals or verified reference records.
- Extended `tests/content-pilot.test.ts` to cover six completed bilingual pairs (A009, A012, A021, A025, A029, A065) plus the A001 plan, unique content IDs and routes, valid translation mappings, citation/reference integrity, A021/A025 hash preservation, MANUS-007 checksums and illustration notes, and exclusion of all drafts and private material from production routes, output text, search indexes, sitemaps, metadata and structured data.
- Updated `docs/KNOWLEDGE_DRAFT_REVIEW.md`, `docs/KNOWLEDGE.md`, `docs/CONTENT_PILOT.md`, `docs/CONTENT_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`, `README.md`, `TASKS.md`, `docs/TASKS.md` and this changelog. Licensed ISO review, standards lifecycle checks, A021 references [3]/[9] reconciliation, bilingual review, EO/VH₂O₂ specialist points and real identity-verified approvals remain open. No merge to `main`, public deploy, paid service or public publication of drafts.

## 0.12.0 - PROMPT-016 scientific article draft integration
- Integrated eight supplied Persian/English article drafts (A009, A021, A025, A065) into the Knowledge Center. Updated existing A009/A065 planning records at their existing content IDs and both URL slugs; added bilingual draft records for A021 (vaporized hydrogen peroxide sterilization) and A025 (ethylene oxide sterilization). Preserved A001/A012/A029 plans and all existing products/articles.
- Preserved supplied scientific text, tables, FAQs, citations, limitations and numbered references. Moved the supplied H1/SEO metadata block into structured frontmatter using additive optional fields (`primarySearchIntent`, `sourcesCheckedAt`, `seo.keywords`) and exposed the fields in the Sveltia article form. Kept the exact supplied DRAFT warning in every imported body.
- Kept all eight records `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with empty `figures` and no invented authors, reviewers, verified reference records, approval dates or publication/review dates.
- Preserved original texts, source-verification registers, specialist-review checklists and `README-HANDOFF.md` byte-for-byte under `editorial/knowledge/MANUS-005-006/` (outside public output), verified against the supplied `SHA256SUMS.txt`. Extracted suggested original illustrations verbatim to `editorial-notes/`; no figure asset was created or approved.
- Recorded README-HANDOFF findings and unresolved specialist-review items in `docs/KNOWLEDGE_DRAFT_REVIEW.md`, including Type 5/Type 6 definition completeness, A021 references [3]/[9] pointing to the same ISO/DIS record, time-sensitive standards lifecycle checks, EO/VH₂O₂ safety points and pending bilingual equivalence review. No technical claim was silently changed and specialist review is not claimed complete.
- Improved the private editorial preview (`scripts/editorial-preview.mjs`): Persian RTL and English LTR draft article pages with safe rendering of headings, blockquotes, lists, scrollable tables, inline citations and numbered reference lists, plus article metadata including SEO fields. The preview remains local-only and git-ignored; drafts stay absent from public previews, search indexes, sitemaps, canonical/hreflang and production output.
- Extended `tests/content-pilot.test.ts` for all seven bilingual article IDs, preserved draft warning/tables/FAQs/citations/SEO metadata, empty approved figures, internal source checksums and illustration notes, and exclusion of all imported/planning drafts from production routes, output text, search indexes and sitemaps. Updated docs/KNOWLEDGE_DRAFT_REVIEW.md, docs/KNOWLEDGE.md, docs/CONTENT_PILOT.md, docs/CONTENT_MODEL.md, docs/ARCHITECTURE.md, docs/TEST_PLAN.md, README, AGENTS, TASKS and CHANGELOG. No merge to `main`, public deploy, paid service or public publication of drafts.

## 0.11.0 - PROMPT-015 4A chemical indicator catalogue expansion
- Added a bilingual draft `chemical-indicators` category and seven bilingual draft 4A chemical-indicator product families from the official catalogue: Type 4 steam indicators (printed p. 20; 3 standard/self-adhesive/perforated variants), Type 5 steam indicators (p. 21; 2 standard/self-adhesive variants), Type 5 steam integrator (p. 21; 1 variant), Type 6 steam indicators (p. 22; 6 standard/self-adhesive/perforated variants in 3.5-minute and 7-minute versions), ethylene oxide indicators (p. 30; Type 5 per catalogue), formaldehyde indicators (p. 30; Type 4 per catalogue) and hydrogen peroxide/plasma indicators (p. 31; Type 4 per catalogue). Recorded 15 catalogued variants in total with exact source-page evidence; family catalogue codes (`4AC4`, `4AC5`, `4AC5INT`, `4AEOI`, `4AFOI`, `4API`) are kept separate from orderable REFs, and no code is invented for p. 22.
- Kept sterilization methods, indicator types and cycle-parameter statements separate and labelled catalogue statements as not independently verified. Excluded biological indicators from NIKAN's commercial catalogue. Did not treat the owner-supplied older IRC export (24 DORT-A + five Interlock records, all recorded validity dates passed) as current approval or import permission; added no IRC, GTIN, IMD or other regulatory identifier.
- Prepared seven genuine product photos from printed pp. 20, 21, 22, 30 and 31 as WebP under `media/products/4a/`; kept raw images and the official PDF under `media/source/4A/` with provenance and `publicationApproved: false` on every record, image and document.
- Extended `tests/content-pilot.test.ts` for all new families/variants, method grouping, absence of biological-indicator records, prepared media, output-route/media/search/sitemap exclusion and unverified regulatory fields. Updated `docs/4A_PILOT_REVIEW.md`, `docs/CONTENT_MODEL.md`, `docs/CONTENT_PILOT.md`, `docs/PRODUCT_TAXONOMY.md`, `docs/TEST_PLAN.md`, `docs/ARCHITECTURE.md`, `media/source/4A/README.md`, README, AGENTS, TASKS and CHANGELOG.

## 0.10.0 - PROMPT-014 evidence-based 4A catalogue pilot
- Added bilingual draft records for the **4A Medical** brand (`current_nonexclusive`) and two draft categories (`sterilization-packaging`, `sterilization-indicator-tapes`). NIKAN is not described as the exclusive distributor of 4A.
- Added four bilingual draft 4A product families from the supplied official catalogue: Sterilization Flat Reels (printed p. 8), Sterilization Gusset Reels (p. 9), Tyvek Reels (p. 13) and Autoclave Tapes (p. 28). Added nine explicit autoclave-tape REF variants (`4ASAT1950`, `4ASAT2550`, `4AEOT1950`, `4AEOT2550`, `4AFOT1950`, `4AFOT2550`, `4APT`, `4AAT1950`, `4AAT2550`) with stated dimensions and method-specific grouping; tape without indicator has no assigned method. Reel families use one non-REF custom-production specification each because the catalogue gives family codes (`4AFR`, `4AGR`, `4ATR`) and custom ranges, not fixed orderable models.
- Added additive optional `sourceDocument` and `evidence` fields to the product schema and `evidence` to variants so every recorded catalogue field has a source page number. No existing content IDs or fields were renamed.
- Prepared three real reel photos and a 2×2 composite of the four catalogue tape photos as WebP assets under `media/products/4a/`. Kept raw extracted images and the official PDF under `media/source/4A/` (outside `public/`, not copied to `dist/`), with recorded provenance and `publicationApproved: false` on every image/document. No vector conversion, invented images or public PDF publication.
- Kept all 4A records as drafts with `publicationApproved: false`, empty commercial availability, `not_verified` regulatory status and no invented REF/GTIN/IRC/IMD, prices, certifications or legal manufacturer details. Added owner review table `docs/4A_PILOT_REVIEW.md` with Persian/English names, REFs, dimensions, source page, missing information and discrepancies.
- Extended `tests/content-pilot.test.ts` to validate 4A drafts/evidence/images and to prove 4A product, category, brand, media, catalogue PDF, names and REFs stay out of production routes, output text, search indexes and search pages. Updated CONTENT_PILOT, CONTENT_MODEL, PRODUCT_TAXONOMY, TEST_PLAN, ARCHITECTURE, README, AGENTS, TASKS and CHANGELOG.

## 0.9.0 - PROMPT-013 approved brand identity integration and premium visual refinement
- Integrated the owner-approved **NIKAN Logo Design 06**. Kept the original 2172×724 PNG master unchanged at `media/brand/NIKAN-Logo.png` with a recorded SHA-256 and added cropped, proportionally resized WebP/PNG web assets, a faithful monogram-only crop, multi-size favicon/app icons and a 1200×630 social-sharing image. No redraw, recolour, vector claim or substitute logo; MARGAL's identity is unchanged.
- Added `BrandLogo.astro` and placed the approved logo in the desktop/mobile header, homepage brand panel and footer (on a white plate in the dark footer). Added favicon, apple-touch-icon, theme-color, Open Graph/Twitter image and site-name metadata in `BaseLayout.astro`.
- Updated design tokens and `docs/DESIGN_SYSTEM.md` to the approved deep navy `#03284d`, turquoise `#00a8a2`/`#00c2b8`, accessible teal `#006d73`, off-white `#f5f7f6` and restrained neutrals, with documented contrast ratios, logo clear space, minimum sizes and responsive behaviour.
- Refined both bilingual homepages into an editorial Swiss-industrial composition: off-white hero with approved brand panel, two-column product category index, deep-navy Knowledge Center entrance with numbered links, hairline brand rows, rule-topped standards features, editorial tools list, factual about/contact blocks and consistent search entry points. Removed the homepage placeholder visual, card-heavy layout, gradient hero and hover lifts.
- Kept search, catalogue, Knowledge Center, CMS, scientific publication and SEO behaviour intact; aligned the search synonym panel and chips with the approved palette; removed the provisional wordmark from the header and footer.
- Added brand asset integrity tests and documented the approved identity across README, AGENTS, architecture, SEO, content-pilot, test-plan, TASKS and CHANGELOG. No public deploy, merge to `main`, paid service or unapproved content publication.

## 0.8.0 - PROMPT-012 unified search and scientific navigation
- Added a fast bilingual site-wide search over approved public products, categories, brands, scientific articles, standards, glossary terms, documents/downloads and tools. The static JSON index (`/search-index/fa.json`, `/search-index/en.json`) is generated at build time only from the centralized public loaders; drafts, unapproved translations, private assets, editorial-preview output and real draft pilot records never enter it.
- Added Persian/Arabic spelling and digit normalization, exact technical abbreviations, compact REF identifier and standard number matching, deterministic ranking and grouped results by content type.
- Added configurable scientific synonym groups (`src/lib/search-synonyms.ts`) covering Steam/بخار, chemical and biological indicators (Persian/English), hydrogen peroxide, VH2O2/VHP, hydrogen peroxide gas plasma/پلاسما, ethylene oxide/EO/EtO, formaldehyde/LTSF, Bowie-Dick, PCD and Helix. Expansion never chains across groups; distinct technologies and related concepts are separate searches with a non-equivalence notice.
- Added an extensible scientific navigation taxonomy (`src/lib/search-navigation.ts`) for sterilization methods, monitoring methods, cleaning, sterile packaging, device reprocessing and standards, with localized child quick searches and keyword-based domain assignment.
- Added accessible bilingual search pages (`/search/`, `/en/search/`) with labeled controls, content-type chips (`aria-pressed`), live result status, keyboard navigation (`/`, Arrow keys, Home/End, Escape), URL state, empty/loading states, no-JS browse links and responsive Persian RTL / English LTR layouts. Linked search from header, mobile navigation and footer.
- Documented the Pagefind evaluation and chosen lightweight static-index approach in `docs/SEARCH.md`; extended `tests/search.test.ts` and fixture/production integration tests for bilingual search, synonyms, non-equivalence, taxonomy, keyboard helpers, draft exclusion, index integrity and accessible search markup.
- Preserved catalogue, Knowledge Center, CMS and private editorial preview behavior, the centralized publication policy and the provisional NIKAN wordmark. No paid service, backend, new dependency, public deploy, merge to `main` or real content publication.

## 0.7.0 - PROMPT-011 real content pilot and visual review readiness
- Added bilingual draft product records in `src/content` for the seven owner-confirmed MARGAL families (surface residual protein test, single-use/reusable endoscope brushes, single-use/reusable colonoscope brushes, cannula cleaning brush, surgical instrument rust and silicate remover) plus a draft `margal` brand (`current_exclusive`) and draft category records; no specifications, identifiers, media, claims or regulatory data were invented.
- Added bilingual draft editorial planning records preserving A001, A009, A012, A029 and A065 with no fictional authors, reviewers, references or approvals.
- Added a private local editorial preview (`scripts/editorial-preview.mjs`, `npm run preview:editorial`, git-ignored `.editorial-preview/`) that serves real draft products/articles on `127.0.0.1` only and never enters public builds, previews, search data or sitemaps; the centralized publication policy was not changed.
- Added the article `figures` field to the Sveltia CMS configuration with caption, localized alt text, scientific illustration provenance, rights and publication approval; validated against the content schemas and official Sveltia schema.
- Added `tests/content-pilot.test.ts` proving real draft records validate as drafts, fail the public gate and are absent from a production-mode build and output scan; extended CMS config tests for article figures.
- Prepared the fixture visual preview for Persian/English homepages, catalogue, product detail, Knowledge Center, scientific article, standards library and CMS product editor; reviewed layouts in the preview browser at 1440px with no horizontal overflow. No fictional commercial claims, real logo change, paid service, public deploy or merge to `main`.
- Updated `docs/CONTENT_PILOT.md`, README, AGENTS.md, TASKS.md and supporting architecture/content-model/knowledge/test/security/deployment/CMS docs.

## 0.6.0 - PROMPT-010 scientific Knowledge Center
- Transformed the Knowledge Center into a bilingual editorial scientific portal: Knowledge Center home, topic cluster pages, article directory, article detail pages, standards library, standard detail pages, glossary, glossary detail pages and tools directory for Persian RTL and English LTR.
- Added a reusable article reading experience: automatic table of contents with accessible heading navigation and scroll highlighting, reading-time estimate, approved author/reviewer profiles, publication/revision/review dates, references with verification dates, related standards/articles/glossary/products, COI disclosure, educational limitations, safety notice, approved figures, copyable citation and print-friendly layout.
- Added pure knowledge helpers (`src/lib/knowledge.ts`) and public loaders (`src/lib/knowledge-content.ts`): standards search by number/title/organization, organization/topic/status filters, derived publication status, amendment/status history, verification dates; glossary Persian normalization, alphabetical navigation, related-term resolution; topic cluster aggregation; article/tool summaries.
- Added client-side progressive enhancement for standards filters, glossary search/alphabet navigation, article search/topic filter, citation copy and TOC highlight using public build-time data only.
- Added additive optional article `figures` schema using existing rights/publication approval; approved article figures are included in the media manifest.
- Added fixture-only article, standard, glossary and tool records to demonstrate scientific layouts, topic clusters, filters and alphabetical navigation; fixtures remain excluded from normal and production builds.
- Added `tests/knowledge.test.ts` and extended `tests/publication-integration.test.ts` for knowledge navigation, search, standards filters, glossary search, article rendering/TOC/figures/citation and draft/publication integrity.
- Updated `docs/KNOWLEDGE.md`, README, AGENTS.md, TASKS.md, architecture/content model/design/test/security/deployment docs. No real scientific content, credentials, public deploy or merge to `main` was added.

## 0.5.0 - PROMPT-009 catalogue experience and CMS hardening
- Added a bilingual, RTL/LTR product catalogue experience with reusable components for listing, product details, galleries, technical specification tables, comparison, approved documents, related products/resources and category pages.
- Added pure catalogue helpers for Persian/Arabic spelling normalization, name/REF/identifier search, brand/category/sterilization filters, facets, localized availability and regulatory states, comparison selection and quotation basket sanitization.
- Added variant selection that updates identifiers, specs, availability, regulatory state and quotation actions without inheriting another variant's data; approved galleries and documents only.
- Added local product-only quotation basket (browser storage, max 30 items, quantity 1–999, copyable summary, no personal information or server submission) and comparison of up to 3 products.
- Ensured expired regulatory verification is never displayed as current and kept commercial availability separate from publication/regulatory status.
- Split shared Zod schemas into `src/content-schemas.ts`; added CMS payload fixtures and catalogue/CMS tests covering schema compatibility, official Sveltia schema validation, bundle integrity, publication gates and draft asset exclusion.
- Pinned and self-hosted Sveltia CMS 5.8.0 bundle with MIT license, provenance SHA-256 and matching schema copy; added fixture-only catalogue cases and updated docs.
- Verified checks, 60 tests across 8 files, preview/production builds and scans, both audits (0 vulnerabilities), and browser checks at desktop/mobile sizes for Persian RTL and English LTR. No production OAuth, credentials, public deploy, merge to `main` or real scientific/product content was added.

## 0.4.0 - PROMPT-008 content management and publication integrity
- Centralized fail-closed, collection-aware publication policy used by every listing, detail page, counterpart/hreflang, related link, download and media manifest.
- Added scientific governance for articles, standards, glossary and tools: identity-verified authors, independent approved reviewers, approval records, classified/verified references, COI, review dates and standards edition/organization/official URL requirements.
- Extended content schemas for original locale/translation review, topic clusters, standards amendments/status history, related links, product variants/dimensions/sterilization/regulatory verification, asset publication rights and separate commercial availability/publication approval.
- Migrated article rendering to Astro 7 Sätteri `render(entry)` and added a HAST plugin that drops raw HTML.
- Moved source media to `media/`; build copies only approved referenced assets to `dist/media` via a temporary manifest and removes the manifest.
- Fixed page-local x-default for deep pages and made preview hreflang absolute; enforced canonical/hreflang/sitemap/robots rules in the mode-aware output scan.
- Added realistic test fixtures (test-only content root) and unit + integration tests for accepted/rejected publication cases; fixtures are rejected in production mode.
- Evaluated Decap CMS vs Sveltia CMS; recommended Sveltia and added a schema-validated local CMS prototype for products, categories, brands, articles, standards, references, authors/reviewers, glossary, tools, downloads and settings with Persian labels/hints, RTL/i18n and editorial workflow.
- Added Persian CMS user guide and documented workflow limitations, auth blockers and owner actions.
- Extended GitHub Actions to run check, tests, preview build/scan, production-mode test build/scan on `https://ci-test.invalid`, and both audits.
- Replaced the ad-hoc scan script with full preview/production validation; passed `npm ci`, check, tests, builds, scans and audits (0 vulnerabilities).

## 0.3.2 - Phase 5 editorial and SEO hardening
- Hardened scientific publication safeguards and reviewer validation.
- Rendered Markdown article bodies in Persian and English.
- Added preview and production build modes.
- Added absolute canonical, hreflang and localized language switching.
- Generated sitemap and robots.txt from configured production domain.
- Extended output scan and accessibility support.
- Added publication and SEO tests.

## 0.3.1 - Phase 4 CI stabilization
- Updated GitHub Actions workflow to Node.js 24 (Astro requires Node.js >=22.23.4).
- Added `engines` field to `package.json` and `.nvmrc` pinning Node.js 24.
- Updated README and deployment docs with Node.js requirements.
- Verified CI pipeline and dependency audits (0 vulnerabilities).

## 0.3.0 - Phase 3 platform core
- Upgraded Astro to 7.5.1 and Vitest to 5.1.2; resolved all audit vulnerabilities.
- Added bilingual core website pages and reusable templates.
- Added breadcrumbs, SEO metadata, structured data, sitemap and robots.

## 0.2.0 - Phase 2 visual identity and security review
- Added premium design system and bilingual homepage.
- Added reusable header, footer and configurable wordmark.
- Added locally hosted Persian and English fonts.
- Documented security audit findings.

## 0.1.0 - Phase 1 foundation
- Created Astro + TypeScript static project.
- Added Persian and English localization.
- Added validated content collections.
- Added minimal bilingual preview.
- Added build-time publication safeguards and tests.
- Added GitHub Actions verification workflow.
- Added project documentation.
