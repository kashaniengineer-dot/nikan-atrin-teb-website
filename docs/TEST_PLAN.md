# Test Plan

## Automated checks

Run in CI and before committing:

- `npm ci`: clean lockfile install.
- `npm run check`: Astro/TypeScript type checking.
- `npm test`: Vitest unit tests + fixture integration build test.
  - `tests/publication.test.ts`: fail-closed policy unit cases (drafts, unapproved/archived, unknown collections, translation origin/review, reviewers, references, approvals, COI/review dates, standards fields, assets, counterpart fallback).
  - `tests/catalogue.test.ts`: Persian/Arabic search normalization, name/REF/identifier search, brand/category/sterilization filters, facets, localized availability and regulatory states (including past expiry), comparison selection, basket sanitization/caps/summary.
  - `tests/search.test.ts`: Persian/Arabic and Persian/Latin digit normalization, technical abbreviations, REF/standard-number compact matching, all required scientific synonym pairs, cross-language expansion, non-equivalence safeguards (VHP vs plasma, Bowie-Dick vs PCD vs helix, chemical vs biological indicators, EO vs steam), separate related concepts, bilingual grouping/filters/ranking, scientific taxonomy/domain classification, keyboard helpers and deterministic index metadata.
  - `tests/cms-config.test.ts`: official Sveltia 5.8.0 schema validation, self-hosted bundle hash/license/no CDN script/no credentials, editorial workflow settings, CMS-field-to-content-schema compatibility, realistic approved/draft payloads, publication gate and draft-asset exclusion, invalid payload rejection.
  - `tests/publication-integration.test.ts`: builds a fixture content tree with `CONTENT_TEST_FIXTURES=1` into an isolated `BUILD_OUT_DIR` and asserts:
    - approved original and approved translation are generated with reciprocal absolute hreflang and page-local x-default;
    - raw HTML/script in Markdown is dropped and Astro 7 `render(entry)` renders Markdown;
    - unapproved translation is absent and the Persian original does not link to it as counterpart;
    - missing reviewer, invalid reference, private draft, unapproved standard/tool/product are absent everywhere in the output;
    - downloads listing and product pages include only approved assets;
    - `dist/media` contains only approved media, no unpublished files, and `public-media.json` is removed;
    - related links contain only public entries;
    - bilingual catalogue listing/category/product pages include search/filter/compare/basket controls, galleries, variants, technical specs, approved documents, related links, localized expired/verified states and no draft product or unapproved media.
  - `tests/knowledge.test.ts`: TOC generation, reading-time estimate, citation builder, standards status derivation/search/facets/verification dates, glossary Persian normalization/alphabet buckets/related-term resolution, article summaries/search/topic filtering, topic cluster aggregation and tool summaries.
  - `tests/content-pilot.test.ts`: validates real draft MARGAL product/brand/category records, nine bilingual scientific article records (nine full draft pairs A001/A002/A038/A009/A012/A021/A025/A029/A065) against schemas and the fail-closed gate, verifies no invented identifiers/media/approvals, preserved draft warnings/tables/FAQs/references/SEO metadata, empty approved figures, internal editorial source checksums (MANUS-005-006, MANUS-007, MANUS-008 including normalized CSVs and MANUS-009 articles/evidence) and illustration/link notes, A001/A002/A038 related-ID mapping with future targets kept private, unique article IDs/routes with expanded citation ranges/lists and reference integrity (A002 reference [9] explicitly allowed as supplied-but-uncited for review), and byte preservation of A021/A025. It runs a production-mode build with real drafts and the output scan, and asserts draft routes/content IDs/titles/body markers/private material are absent from product catalogue data, article directories, production search index JSON, search pages, sitemaps, metadata/structured data and all output text; it also checks the production admin shell is absent, empty/placeholder contact and knowledge pages are noindex and excluded from the sitemap, fonts are emitted, the concise empty-state bilingual homepage hides empty CTAs/sections, and the private editorial preview stays git-ignored and localhost-only.
  - `tests/readiness-026.test.ts`: builds the private readiness package/ZIP to a temp folder, verifies all 18 product families' FA/EN names and rows, honest draft/regulatory/translation statuses, provenance labels, Persian owner guide, P0/P1 checklist, concise report, private-file boundaries, forbidden comparator/superseded values, additive `own_manufactured` brand schema/CMS/catalogue behavior, and unchanged article/draft safeguards.
  - `tests/routes-seo.test.ts`: trailing-slash normalization (pages vs assets), canonical URL normalization, bilingual pair mapping, language switch targets and page-local x-default alternates for every static route.
  - `tests/fonts-assets.test.ts`: verifies only the 12 required self-hosted Vazirmatn/Inter woff2 files exist, each `@font-face` is declared once with an existing URL, licenses are present, no fontsource CSS import remains, and scan-dist regression fixtures fail for missing HTML `src`, `srcset` and CSS `url()` assets.
  - Fixture integration also asserts Knowledge Center hubs and topic pages (with reciprocal hreflang), article directory/reader (TOC, citation, figures, references, notices, print note, no raw HTML), standards library/detail (search, filters, amendments, status history, verification dates, legal/copyright notes), glossary directory/detail (alphabet navigation, normalized search data, related-term links) and tools directories, with no draft/unapproved entries or figures.
  - Fixture integration also asserts search index integrity for both locales (version, counts, all eight content types, every result URL resolves to a built page or approved media file, article body tokens present without copying body prose, forbidden draft/private markers and IDs absent, unapproved English translation absent) and accessible search pages (RTL/LTR, labeled role=search form, live status, aria-pressed type chips, data-index URL, all six navigation categories, header/footer search links).
  - Fixture build output is cleaned after the suite.
- Preview build + scan: `npm run build:preview && npm run scan:dist:preview`.
- Production-mode test build + scan with explicit test domain:
  ```bash
  SITE_URL=https://ci-test.invalid BUILD_MODE=production npm run build:production
  SITE_URL=https://ci-test.invalid BUILD_MODE=production npm run scan:dist:production
  ```
- `npm audit` and `npm audit --omit=dev`.

## What the output scan checks

`scripts/scan-dist.mjs` is mode-aware:

- Forbidden paths/tokens (fixtures, private/secret/draft markers, placeholder links, leaked media manifest).
- Required outputs (`index.html`, `en/index.html`, `robots.txt`) and valid JSON-LD.
- Broken internal links; internal page links and sitemap URLs must use the trailing-slash form.
- Missing local assets referenced by HTML `src`/`srcset`, inline styles and emitted CSS `url()`/`@import`.
- Absolute canonicals and expected origin in production; mandatory canonical for indexable pages; no canonical in preview.
- Reciprocal hreflang targets exist and are indexable; self hreflang points to the page; noindex pages emit no hreflang; x-default points to a language alternate of the same page, never the homepage for deep pages.
- Sitemap index child files exist, every sitemap URL has a generated indexable page, consistent host/origin, indexable pages are present, noindex pages are absent.
- Preview has no sitemaps, disallows crawling and marks all public pages `noindex`.
- Production robots allows crawling and declares the expected sitemap URL.
- Preview builds keep the noindex admin shell; production builds must not contain `/admin/` (the unauthenticated shell is removed while `public/admin/` source is preserved), and production scan fails if it is present. Noindex pages emit no hreflang and are excluded from sitemaps.

## Catalogue fixture preview and browser checks

Fixture preview build (test-only; never production):

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/catalogue-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/catalogue-preview
```

Observed in the chat preview browser during PROMPT-009:

- Persian `/products/` at 1440px and 390px: RTL, 3 public fixture products, normalized search (including Persian/Arabic yeh/kaf and ZWNJ variants), REF/IRC/IMD search, brand/category/sterilization filters, reset and combined filters.
- Comparison: select 2 products, compare dialog shows brand/category/variant/technical/commercial/regulatory/documents rows with localized statuses; desktop fits without overflow, mobile dialog stays within the viewport and scrolls its table inside the wrapper.
- Quotation basket: add two products, item count, quantity stepper, copyable request text, clear, persistence via `nikan.catalogue.quotation.v1`; stored items contain only allowed product fields.
- Product detail: gallery thumbnail switch; variant switch updates availability, regulatory state, identifiers, spec rows, quote reference; adding the second variant stores `FIX-REF-202`; expired fixture shows “منقضی‌شده” and explicit not-current text; related product/resources and approved document link present.
- English `/en/products/` and `/en/products/fixture-product-expired-en/`: LTR, localized labels, verified/pending/expired states, compare dialog links use teal accent, no document overflow at 1440px; mobile document width equals viewport.
- No document-level horizontal overflow was measured at 1440px or 390px for listing/product pages (except the intended inner table scroll).

Manual catalogue visual checks still recommended before production: real approved media/content, native mobile process, keyboard traversal of dialogs/filters, and a final visual pass with a production domain.

Vitest runs test files sequentially (`fileParallelism: false`) because `tests/publication-integration.test.ts` and `tests/content-pilot.test.ts` spawn Astro builds that share the `.astro` content store; parallel builds would race and could leak fixture routes.

## Real content pilot checks (PROMPT-011)

- `npm run build:editorial-preview` builds the private `.editorial-preview/` folder (git-ignored); `npm run preview:editorial` serves it on `127.0.0.1:4174`. Generated draft article pages use RTL for Persian and LTR for English with table scroll wrappers, headings and numbered reference lists. Never deploy or copy this folder into `dist/`.
- Fixture visual preview for owner review uses the `tests/.tmp/review-preview` command in `docs/CONTENT_PILOT.md`; inspected routes include `/`, `/en/`, `/products/`, `/products/fixture-product-fa/`, `/knowledge/`, `/articles/fixture-approved-original-fa/`, `/standards/` and the CMS product editor (via a disposable `test-repo` route, not a tracked config edit).
- `tests/content-pilot.test.ts` runs a normal production-mode build (`https://ci-test.invalid`) from real `src/content` and `scan-dist`, proving all real draft records are absent from public output.

## Knowledge Center fixture preview and checks

Fixture preview command and routes are in `docs/KNOWLEDGE.md`. Checks cover Persian RTL and English LTR editorial layouts, article TOC/citation/print rules, standards filtering and status display, glossary search/alphabet navigation, topic clusters and draft publication integrity.

## Unified search fixture preview and browser checks (PROMPT-012)

Fixture preview build (test-only; never production):

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/search-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/search-preview
```

Observed in the cloud preview browser on `/search/` (fa, RTL) and `/en/search/` (en, LTR) with fixture data:

- Page loads 19 approved Persian records / 15 approved English records from `/search-index/{fa,en}.json`; header, mobile navigation and footer include search links; no draft/private record appears.
- English `steam` and Persian `بخار` queries show the synonym panel and non-equivalence notice and find the fixture products via cross-language sterilization labels; Arabic/Persian letter variants (for example `استريل كننده`) match normalized Persian text.
- `VHP` shows VH2O2/VHP terms and notes, with gas plasma and hydrogen peroxide only as separate related-concept buttons; `Bowie-Dick` shows PCD and helix only as separate related-concept buttons and no merged results.
- Content-type chips filter and toggle off (`aria-pressed`), scientific-navigation domains filter and toggle off (`aria-current`), topic quick-search buttons fill the query and return focus to the input, and `?q=&type=&domain=` URL state restores after reload.
- Keyboard checks: `/` focuses the input from the page; ArrowDown from the input focuses the first result; ArrowDown/ArrowUp wrap; Home/End jump to first/last; Escape clears the query and restores the initial state.
- No horizontal overflow at 1440px or 390px on either locale with results shown; screenshots reviewed for Persian RTL, English LTR and mobile layouts. Taxonomy false positives found in visual review (generic `en` slug token and `verification` label) were removed and covered by regression tests.

## Approved brand integration and homepage checks (PROMPT-013)

Automated and observed on `dev/brand-integration`:

- `npm run check`: 0 errors, 0 warnings, 0 hints (104 files).
- `npm test`: 11 test files, 109 tests passed, including `tests/brand.test.ts` assertions that the master logo SHA-256 and 2172×724 dimensions are unchanged, optimized full-lockup/OG dimensions match `src/lib/brand.ts`, all favicon/app/social assets exist, and no mislabelled logo SVG is shipped.
- `npm run build:preview && npm run scan:dist:preview` passed; production-mode test build with `SITE_URL=https://ci-test.invalid` produced 28 pages and `npm run scan:dist:production` passed; `npm audit` and `npm audit --omit=dev` reported 0 vulnerabilities.
- Isolated fixture preview built 61 pages into `tests/.tmp/review-preview` (test-only, never production).
- Cloud browser checks on Persian `/`, English `/en/`, Persian `/search/` and English `/en/search/` at 1440px and 390px:
  - correct `lang`/`dir` (`fa`/`rtl`, `en`/`ltr`) and zero horizontal overflow on all four pages at both widths;
  - header logo loaded as WebP at 177×36px (desktop) and 148×30px (mobile); hero logo loaded on homepages; lazy footer logo loaded after scrolling (natural width 1200px);
  - mobile menu opens with `aria-expanded="true"` and visible navigation on both languages;
  - favicon `/favicon.ico`, absolute `og:image` `/brand/nikan-og-image.png`, `og:image:width=1200`, `og:image:height=630` and `theme-color=#03284d` are emitted;
  - homepage hero has no gradient (`background-image: none`) and uses the off-white surface; Persian desktop heading now wraps onto two balanced lines;
  - search query checks `بخار` (fa) and `steam` (en) return 2 fixture results each with the synonym panel visible and zero overflow at 1440px and 390px;
  - extra 320px header check: no overflow, logo 128×26px, language switch and menu button remain inside the viewport.
- Screenshots for visual review are generated under `tests/.tmp/review-shots/` (git-ignored temporary output, not committed): `fa-home`, `en-home`, `fa-search`, `en-search` at desktop and mobile widths.

## 4A catalogue pilot and chemical-indicator checks (PROMPT-014 / PROMPT-015)

- `tests/content-pilot.test.ts` validates all eleven bilingual 4A draft product families, the `4a` non-exclusive brand, the three draft categories (`sterilization-packaging`, `sterilization-indicator-tapes`, `chemical-indicators`), source-page evidence, nine explicit tape REF variants, three non-REF custom reel specifications, fifteen non-REF chemical-indicator variants (Type 4 steam ×3, Type 5 steam ×2, Type 5 integrator ×1, Type 6 steam ×6, EO ×1, formaldehyde ×1, hydrogen peroxide ×1), method-specific grouping, empty/`not_verified` unverified fields, unapproved image/document assets and prepared WebP files. It also checks that no biological-indicator product file was added and proves 4A routes, category/brand pages, media, the raw catalogue PDF, names, REFs and Persian/English titles are absent from production output, all output text, search indexes and search pages.
- Normal validation: `npm ci`, `npm run check`, `npm test`, `npm run build:preview`, `npm run scan:dist:preview`, production-mode build/scan with `SITE_URL=https://ci-test.invalid`, `npm audit` and `npm audit --omit=dev`.
- Raw source material stays under `media/source/4A/` (outside `public/`); the output scan and draft-exclusion test confirm it never enters `dist/` and the complete PDF is not published.
- Owner visual review of draft 4A records: run `npm run preview:editorial` locally (private, localhost only) or inspect `docs/4A_PILOT_REVIEW.md`; public preview builds use fixtures only and must not include 4A drafts.

## CMS prototype checks

Automated/observed during PROMPT-008 and PROMPT-009:

- `/admin/config.yml` parsed as YAML and validated against the official Sveltia CMS 5.8.0 JSON schema via `tests/schemas/sveltia-cms.schema.json` (`valid: true`).
- `public/admin/vendor/sveltia-cms-5.8.0.js` is pinned/self-hosted with MIT license and verified SHA-256; `public/admin/index.html` has no CDN script. No `base_url`, tokens or secrets are present.
- Realistic CMS payload fixtures for approved Persian/English products and a draft are validated against the shared content schemas; the publication gate hides drafts/unapproved records and removes unapproved assets.
- The admin shell loaded from the preview host, fetched the self-hosted bundle and `/admin/config.yml`, and rendered the sign-in screen without authentication attempts or credentials.
- In a disposable browser context with a temporary `test-repo` route (tracked config was not edited or committed), the CMS showed all 10 collections and settings with Persian labels; the new-product form showed Persian labels/help, `Persian`/`English` locale switcher, variant/image/document list widgets and only Save/menu controls (no publish control). No records were saved.
- Browser UI language follows the browser locale: PROMPT-008 observed Persian RTL with `fa-IR`; PROMPT-009 preview browser defaulted to English shell text with Persian labels because its locale was `en-US`.
- Sveltia makes ancillary runtime requests to third-party endpoints (fonts via jsDelivr, package version metadata via unpkg, GitHub status) even though the main bundle is self-hosted. The admin shell is not fully offline; see `docs/SECURITY.md`.
- The local `Work with Local Repository` file-picker flow was not exercised in the cloud browser (the remote preview blocks localhost navigation and is not a localhost Chromium secure context). Manual local steps are documented below.

Manual local CMS checks:

1. Run `npm run dev` and open `http://localhost:4321/admin/index.html` in Chromium (Chrome, Edge or Brave).
2. Confirm Persian/RTL UI is selected from browser language or application settings.
3. Choose **Work with Local Repository**, select the project root, and confirm existing content loads without authentication, credentials or an auth proxy.
4. Open a product form and fields, then inspect a test edit with `git diff`; use a disposable branch or discard local edits so test content is not committed.
5. Confirm production OAuth is not configured yet; do not enter real credentials into any test page.

## PROMPT-018 static and HTTP checks

- `npm run check`: passed.
- `npm test`: all test files passed, including the new multilingual route, font/asset scan, MANUS-008 integrity and production admin/sitemap tests.
- `npm run build:preview` and `npm run scan:dist:preview`: passed; all 28 pages reference the 12 emitted `/fonts/*.woff2` files and the preview scan verifies they exist.
- Production-mode build with `SITE_URL=https://ci-test.invalid` and `npm run scan:dist:production`: passed; the sitemap contains only indexable pages (no contact, knowledge, empty collection pages or admin), and the admin directory is absent.
- Local static HTTP checks (not a browser): font URLs under `/fonts/` return HTTP 200; language switches and hreflang pairs were checked in generated HTML for all equivalent static routes; no browser viewport, keyboard or Lighthouse test was performed in this environment.

## PROMPT-020 homepage and MANUS-009 checks

- Empty-state real build: production-mode tests assert exact FA/EN H1 and lead, custom SVG artwork, three expertise anchors, primary `#expertise` CTA, localized About CTA, no hero logo, no search/standards/tools/products/contact links, no dummy standards/tools and no draft/private markers.
- Published fixture state: `tests/publication-integration.test.ts` asserts approved fixture products, brands, articles, standards, glossary and tools appear with verified links, while unapproved/draft fixtures remain absent.
- MANUS-009: archive checksum verification (7/7), A002/A038 schema/content/reference checks (9 and 15 quoted-title references), roadmap-row exclusion, citation-range expansion and related-ID assertions.
- Local/static checks run in this environment are recorded in the final handoff. Browser visual/viewport/keyboard/font checks at 320, 390, 768, 1024 and 1440px are only claimed if a free local browser was actually available; otherwise they are listed as untested. Offline `NIKAN-Home-020.zip` is checked for only `fa.html`/`en.html`, inlined CSS/fonts/graphics, no remote loading requests, working language switch, preserved anchors and disabled unavailable offline links.

## PROMPT-021 homepage polish and compatibility checks

- Generated-output regression checks in `tests/content-pilot.test.ts` verify conventional `@media (min-width: …)` and `@media (max-width: …)` queries survive optimization (including 640/700/768/900/960/1024px and 359/639px), no range-syntax media queries remain, physical `.container` centering/padding fallbacks exist, the skip link is clipped until focus (including RTL focus placement), `@supports not (margin-inline-start: 1px)` RTL-aware button/header spacing fallbacks exist, and the two-column footer grid is present.
- Homepage assertions cover mobile-nav script hooks (`Escape`, `keydown`, focus restoration, `matchMedia("(min-width: 1024px)")`, link click close), `<main id="main" tabindex="-1">`, removed numbered strip with preserved anchor IDs, buyer-focused FA/EN examples, three film/paper roll groups with no SVG `<text>`, and `data-columns` in empty (`2`) and approved-fixture (`4`) states.
- Browser visual, viewport, keyboard and real font checks at 320/390/768/1024/1440px are only claimed if a free local browser is available; otherwise they are listed as untested. Offline `NIKAN-Home-021.zip` is checked for only `fa.html`/`en.html`, inlined CSS/fonts/graphics, no remote requests, local language switch, preserved anchors/IDs and disabled unavailable offline links.

## PROMPT-022 private bilingual product preview checks

- `tests/product-preview.test.ts` verifies supplied `SHA256SUMS.txt` entries and byte-preserved MARGAL originals under `editorial/products/MARGAL-022/`, checks the private mapping contains only the five requested IDs (three featured, reusable brush and protein test included), asserts unrelated cannula/colonoscope records and all draft/approval flags are unchanged, builds the isolated preview into git-ignored temporary output, runs the offline verifier, checks linked FA/EN language pairs, back links, local fonts/images, Logo 06 and absence of scripts/remote URLs, and confirms 4A facts are limited to catalogue pages 8/21 while MARGAL pages keep unknowns and unverified identifiers out.
- `scripts/verify-product-preview.mjs` checks all 12 HTML pages and assets as file:// relative paths: every `href`/`src`/`srcset`/CSS `url()` resolves locally, anchors exist, image bytes match the five supplied/private originals (no upscaling/cropping/mark changes), logo/favicon hashes match approved assets, no root-absolute or remote URLs, no script/admin/unrelated drafts and no private metadata markers (`publicationApproved`, `sourceDocument`, `media/source`, PDFs, IRC, etc.).
- `tests/content-pilot.test.ts` adds generated-CSS assertions for the Chromium 83 physical padding fallbacks (`.site-footer`, `.home-hero`, `.section`, `.home-expertise`, `.site-header .container`, mastheads, `.knowledge-section`, `.section--home`) inside `@supports not (margin-inline-start: 1px)`, and verifies production-mode output excludes preview routes, MARGAL candidate photos by SHA-256 and preview markup.
- Offline `NIKAN-Products-022.zip` is built outside Git and `dist/`, checked with `unzip -t`/entry listing for root `fa.html`/`en.html`, local fonts/assets and no remote requests. Browser visual/keyboard checks were only claimed if a free local browser was available; otherwise they are listed as untested. No paid service, merge, deploy, publication or public preview server.

## PROMPT-023 real 4A reel photography and concept art checks

- `tests/product-preview.test.ts` verifies both supplied `SHA256SUMS.txt` files (MARGAL-022 and NIKAN-023), confirms byte-preserved originals under `editorial/products/MARGAL-022/` and `editorial/products/visuals-023/`, checks the single `PREVIEW_IMAGES` mapping (asset, localized alt, kind, source and default `approvalStatus: "unapproved"`), and checks Persian replacement directions in `editorial/products/visuals-023/README.md`.
- Preview build + `verifyProductPreview`: 12 HTML pages, 10 image/logo assets, 12 self-hosted fonts, linked FA/EN pairs and back links. Both homepages must contain the hero image with class `home-artwork preview-hero-photo` whose bytes match `4A-Flat-Reels.png` (`956a592d…`), with no decorative SVG or remote/script references; the MARGAL concept image must match `MARGAL-Concept.png` (`b903fdc6…`), appear exactly once with its exact localized caption once below the collection, and never appear in any detail page. The existing flat-reel card/detail image remains the original WebP (`79217492…`).
- Generated preview CSS is checked for `object-fit: contain` on the hero photo and visible concept caption styles; Chromium 83 spacing/physical fallbacks and all public homepage checks remain unchanged.
- `tests/content-pilot.test.ts` re-runs the production-mode build with real drafts and the scan, asserting public output excludes preview routes (`products-023`), preview markup/captions and both new visual hashes (`4A-Flat-Reels.png`, `MARGAL-Concept.png`) in addition to all earlier draft images/assets. Public pages, SEO and approval flags are not modified.
- Offline `NIKAN-Products-023.zip` is built outside Git and `dist/`, checked with `unzip -t` and entry listing for root `fa.html`/`en.html`, local fonts/assets, 12 HTML pages and no remote requests/private source notes. Browser visual/keyboard checks were only claimed if a free local browser was available; otherwise they are listed as untested. No paid service, merge, deploy, publication or public preview server.

## PROMPT-024 private bilingual offline Knowledge Center preview checks

- `tests/knowledge-preview.test.ts` records SHA-256 hashes for all 18 article source files (nine Persian/English pairs) and asserts they are byte-for-byte unchanged, plus draft/approval/translation flags, absent authors/reviewers/figures and preserved A002 [9] / A021 [3]&[9] reference entries. It builds to a git-ignored temporary output with `KNOWLEDGE_PREVIEW_SKIP_ZIP=1`, runs `verifyKnowledgePreview`, and checks 37 pages, 18 articles, 4 topic pages, 12 product pages, 12 fonts and 10 image/logo assets.
- Verifier assertions: file://-relative links/assets and existing anchors; linked FA/EN counterparts on every topic, article and product page; exact image/logo/font hashes; `noindex`/draft banner on every HTML page; desktop and accessible mobile navigation; local search markup and script safety; 9 article cards and 5 product cards per home; unified Persian brush terminology and absence of old wording; responsive table regions; TOC entries matching heading ids and anchors; clickable citation links/reference URLs for every written citation number; related articles and allowed product mapping only (A021/A025/A029 have explicit no-equivalent notes; integrator page has no biological claim; flat-reel page has no invented ISO/REF markers); no remote resources or printed private metadata; exact source-vs-rendered word-token parity for all 18 articles; footer spacing rules and Chromium 83 fallbacks.
- `tests/content-pilot.test.ts` adds production-mode leak checks: private knowledge pages/script/routes must not exist in `dist/`, and generated public HTML must not contain preview banners, mobile-nav hooks, search hooks, preview title markers, `knowledge-preview.js` or the unified preview-only Persian brush terms.
- Offline `NIKAN-Knowledge-024.zip` is built outside Git and `dist/`, checked with `unzip -t`/entry listing and by extracting to `/tmp` and running `node scripts/verify-knowledge-preview.mjs /tmp/...`. Browser visual/keyboard checks, print preview and screen-reader audit were not run; no paid service, merge, deploy, publication or public preview server.

## Future

- End-to-end browser tests against a stable preview URL at desktop and mobile widths.
- Lighthouse/Web Vitals after a real domain exists.
- Optional CSP/reverse-proxy allowlist for Sveltia's ancillary runtime font/version/status requests.

## PROMPT-025 MANUS-010 correction, MARGAL facts and combined review checks
- `npm run check`, `npm test` (16 files, 148 tests), preview/production builds with `SITE_URL=https://ci-test.invalid` and dist scans, editorial preview build, standalone product preview build/verify, standalone knowledge preview build/verify, and combined review build/verify are run locally without paid services.
- `tests/review-025.test.ts` verifies MANUS-010 `SHA256SUMS.txt` (7 files), archive privacy, A021 13-reference set and draft flags, A002 [9] preservation, private canonical grouping and comparator/size notes absence from source product records and public output, combined build (`index.html` + 12 product + 37 knowledge pages), cross-section links/return links/educational context, table headers, confirmed owner facts, ZIP entries/integrity and leak rules.
- `scripts/verify-product-preview.mjs` and `scripts/verify-knowledge-preview.mjs` accept an optional `externalBase` used only by `verify-review-025.mjs` so cross-section links resolve inside the combined root; standalone builds still require all links local to their own folder. Product preview forbids unconfirmed sizes, comparator thresholds/URLs, approvals and private markers; Knowledge preview allows owner-approved colonoscope synonyms while keeping cannula and unapproved-claim exclusions.
- `NIKAN-Review-025.zip` is extracted to a temporary directory and checked with `node scripts/verify-review-025.mjs <tmp>/...`; no browser visual/keyboard pass, screen-reader audit or print preview was run, so those remain untested.

## Owner clarification checks (brush lengths and double-ended design)
- `tests/content-pilot.test.ts`, `tests/product-preview.test.ts`, `tests/knowledge-preview.test.ts` and `tests/review-025.test.ts` require 2300, 2500 and 2800 mm lengths and double-ended design in all four brush draft IDs and both previews; verifiers reject old unitless 2.3/2.5/2.8 forms, comparator values and unapproved claims. All draft flags and public-output leak assertions stay active.

## V1.0 release candidate checks (PROMPT-027)
- `tests/content-pilot.test.ts` runs a normal production-mode build (`https://ci-test.invalid`) from real `src/content` and `scan-dist`, proving the approved launch catalogue is public while draft products/categories, the complete 4A catalogue PDF, private previews, private editorial files and all 18 article drafts stay absent from public output. Contact pages are indexable; empty Knowledge Center pages and the custom 404 remain noindex and outside the sitemap.
- `tests/release-027.test.ts` covers confirmed company data, WhatsApp/telephone/email quotation links, Organization structured data, launch/draft catalogue statuses, additive `catalogueCode` and `owner_confirmed` fields, consolidated MARGAL brush facts, preserved article drafts and the NetAfraz deployment guide.
- Release verification runs `npm run check`, `npm test`, preview build + scan, production build with `SITE_URL=https://nikanatrinteb.ir BUILD_MODE=production` + scan, `npm audit` and `npm audit --omit=dev`, output/internal-link scans, and browser checks of key Persian RTL and English LTR pages when available. Actual results are in `editorial/release-027/report-027-fa.md`.

