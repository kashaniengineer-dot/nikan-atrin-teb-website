# Nikan Atrin Teb Website

International scientific knowledge platform and professional B2B medical product catalogue for medical equipment, sterilization and infection prevention.

## Technology
- Astro 7 + TypeScript (strict), static HTML generation
- Minimal client-side JavaScript
- Astro Content Collections with Zod validation
- Bilingual product catalogue with pure model helpers and minimal client-side JavaScript
- Sveltia CMS prototype with pinned, self-hosted 5.8.0 bundle (local, no production auth yet)
- Dependency-free bilingual static site-wide search with build-time JSON index (no backend or paid service)

## Development

Requirements:
- Node.js >=22.23.4 (Node.js 24 LTS recommended)
- npm >=9.6.5

```bash
npm ci
npm run dev
npm run check
npm test
npm run build:preview
npm run scan:dist:preview
```

Production-mode test build with an explicit test origin:

```bash
SITE_URL=https://ci-test.invalid BUILD_MODE=production npm run build:production
SITE_URL=https://ci-test.invalid BUILD_MODE=production npm run scan:dist:production
```

Do not use `ci-test.invalid` for real deployment. `npm audit` and `npm audit --omit=dev` must stay clean.

## Localization
- Default locale: Persian (`fa`), RTL.
- Second locale: English (`en`), LTR.
- Localized URLs are independent; translations require approved translation review before appearing.

## Content and publication policy
Content lives in `src/content/*` and is validated by `src/content.config.ts`. Every public listing, detail page, counterpart/hreflang, related link and download uses the single fail-closed policy in `src/lib/publication.ts`. Scientific content requires real identity-verified authors/reviewers, approval records, verified references, COI disclosure and review dates. Unapproved drafts, translations, assets and test fixtures never enter the public build. Source media lives in `media/` and is copied only when approved and referenced.

See `docs/CONTENT_MODEL.md`, `docs/EDITORIAL_POLICY.md`, `docs/TEST_PLAN.md`, `docs/ARCHITECTURE.md` and `docs/SECURITY.md`.

## Product catalogue
- Bilingual catalogue pages: `/products/`, `/products/[slug]/`, `/categories/[slug]/` and `/en/` equivalents.
- Search by name/REF/approved identifiers with Persian spelling normalization; brand, category and sterilization filters; technical specification tables; variant selection; comparison of up to 3 products; approved document links; related products/resources.
- Local quotation basket stores product-only request lines in browser storage. It requests no personal information, sends nothing to a server and is not an order.
- Expired regulatory verification is never shown as current; commercial availability is separate. No pricing, stock, certifications or compatibility claims are invented.
- Architecture, storage keys and fixture preview steps: `docs/CATALOGUE.md`.

## Catalogue fixture preview

Fixtures are test-only and excluded from production builds. To preview the fixture catalogue locally:

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/catalogue-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/catalogue-preview
```

Open `http://localhost:3000/products/` (Persian RTL) or `http://localhost:3000/en/products/` (English LTR). Fixture products and images are clearly labelled as not real.

## Scientific Knowledge Center
- Bilingual editorial pages: `/knowledge/`, `/knowledge/topics/[slug]/`, `/articles/`, `/articles/[slug]/`, `/standards/`, `/standards/[slug]/`, `/glossary/`, `/glossary/[slug]/`, `/tools/` and `/en/` equivalents.
- Article reading experience: automatic TOC, reading-time estimate, approved author/reviewer profiles, publication/revision/review dates, references, related resources, COI/educational limitation notices, approved figures, copyable citation and print-friendly layout.
- Standards library: search by standard number, title and organization; organization/topic/status filters; edition, amendment and status history; official source links; verification dates; legal/copyright disclaimers.
- Glossary: normalized Persian/English search, alphabetical navigation, related terms, references and related articles.
- Use only public entries through the centralized policy; fixtures demonstrate the layouts only in isolated test builds. See `docs/KNOWLEDGE.md`.
- Knowledge fixture preview:

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/knowledge-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/knowledge-preview
```

Open `http://localhost:3000/knowledge/` (Persian RTL), `http://localhost:3000/en/knowledge/` (English LTR) or an isolated test article such as `http://localhost:3000/articles/fixture-sterilization-workflow-fa/`.

## Unified search and scientific navigation
- Bilingual search pages `/search/` (Persian RTL) and `/en/search/` (English LTR), backed by static indexes `/search-index/fa.json` and `/search-index/en.json` generated at build time only from approved public content (products, categories, brands, articles, standards, glossary terms, downloads/documents and tools).
- Supports Persian/Arabic spelling normalization, Persian and Latin digits, technical abbreviations, REF identifiers and standard numbers.
- Configurable scientific synonyms live in `src/lib/search-synonyms.ts`; distinct technologies (for example VH2O2/VHP vs gas plasma, Bowie-Dick vs PCD vs helix) are never merged and appear as separate related searches with a non-equivalence notice.
- Extensible scientific navigation taxonomy lives in `src/lib/search-navigation.ts` (sterilization methods, monitoring methods, cleaning, sterile packaging, device reprocessing, standards).
- Accessible controls: labels, content-type chips, live result count, `/` shortcut, Arrow/Home/End/Escape keyboard navigation and URL state. No backend, paid service or new dependency.
- Architecture, evaluation, safety rules, tests and fixture preview: `docs/SEARCH.md`.

## Approved brand identity
- Approved identity: **NIKAN Logo Design 06**. The unmodified 2172×724 PNG master lives at `media/brand/NIKAN-Logo.png` (SHA-256 recorded in `src/lib/brand.ts` and locked by `tests/brand.test.ts`).
- Optimized web assets live in `public/brand/`: cropped full-lockup PNG/WebP (1200×244), monogram-only crop, app icons (192/512), apple-touch icon, favicon PNGs plus root `/favicon.ico`, and a 1200×630 Open Graph image. Assets are derived only by cropping and proportional resizing; no raster-as-vector claim is made.
- `src/components/BrandLogo.astro` renders the approved logo in the header and footer (the legacy hero context is no longer used on homepages). `src/layouts/BaseLayout.astro` adds favicon, theme-colour, Open Graph/Twitter and site-name metadata. MARGAL's independent identity is unchanged.
- Palette, logo clear space, minimum sizes, responsive behaviour and contrast rules: `docs/DESIGN_SYSTEM.md`.

## CMS (local prototype)
- Admin UI: `/admin/index.html`, config: `public/admin/config.yml` (Sveltia CMS, schema-validated).
- The pinned Sveltia CMS 5.8.0 bundle is self-hosted at `/admin/vendor/sveltia-cms-5.8.0.js` with its MIT license and SHA-256 provenance in `public/admin/vendor/README.md`; the matching official schema is copied to `tests/schemas/` for CI validation.
- Run `npm run dev` and open `http://localhost:4321/admin/index.html` in Chrome, Edge or Brave.
- Choose **Work with Local Repository** and select the project root; no credentials or auth proxy are used.
- Persian user guide: `docs/CMS_USER_GUIDE_FA.md`.
- Evaluation and limitations: `docs/CMS_EVALUATION.md`.
- Production OAuth and branch protection are not configured; do not publish real content through a live CMS yet.

## Deployment

- V1.0 production domain: `https://nikanatrinteb.ir` (static Astro build for NetAfraz shared hosting; no Node.js/database/app server required).
- Persian deployment guide: `editorial/release-027/netafraz-deployment-guide-fa.md`. Upload only the contents of `dist/` (or `NIKAN-Hosting-027.zip`); never upload private editorial files, source PDFs, regulatory spreadsheets or `admin/`.
- Confirmed company contact data and product-specific WhatsApp quotation links are defined in `src/lib/company.ts`; no contact form, payment or backend is used.
Target: ordinary static shared hosting (for example Netafraz). No serverless functions or paid services are required. Production build requires `SITE_URL`; see `docs/DEPLOYMENT.md`.

## Real content pilot (drafts only)
- Bilingual draft product records for seven owner-confirmed MARGAL families, a draft `margal` brand (`current_exclusive`) and draft categories live in `src/content`. PROMPT-025 adds owner-provided facts (20 December 2026) to the four endoscope/colonoscope brush drafts and the surface residual protein test draft through existing family-level variant containers; a follow-up owner clarification adds brush lengths 2300, 2500 and 2800 mm and double-ended design to both single-use and reusable brush families. The other MARGAL drafts keep no specifications. No identifiers, regulatory approvals, media or unconfirmed values were added, and all drafts stay unapproved. Proposed canonical grouping, unclassified size values and comparator-only notes stay private under `editorial/products/MARGAL-025/`.
- PROMPT-014/015 add bilingual draft 4A catalogue records: the `4a` brand (`current_nonexclusive`), `sterilization-packaging`, `sterilization-indicator-tapes` and `chemical-indicators` categories, and eleven families. These include flat/gusset/Tyvek reels, autoclave tapes (nine explicit REF variants), and chemical indicators: steam Types 4, 5 and 6, Type 5 steam integrator, ethylene oxide, formaldehyde and hydrogen peroxide (plasma) indicators with fifteen catalogued variants. Biological indicators are excluded. Each field cites its catalogue page; all records are drafts with unapproved images and no invented identifiers, stock, regulatory approval or prices. Historical IRC records are not treated as current approval and no regulatory identifier was added. Owner review: `docs/4A_PILOT_REVIEW.md`. Raw 4A source files stay under `media/source/4A/` (not public).
- Draft scientific article records now cover nine full bilingual pairs (18 drafts): A001/A002/A038 (A001 from MANUS-008; A002 and A038 from MANUS-009), A009, A012, A021, A025, A029 and A065 (MANUS-005/006 and MANUS-007). PROMPT-025 applies MANUS-010 corrections to existing A021 FA/EN drafts (13 references labelled 1–8 and 10–14: duplicate [9] removed, [3] preserved, [14] added; IDs/slugs/schema/gates unchanged). Every article remains `status: draft`, `publicationApproved: false`, `editorialStatus: draft` with no invented authors, reviewers, verified reference lists or approvals; suggested illustrations/figures and internal-link suggestions are internal notes only. Source originals, registers, normalized CSVs, change logs and review notes stay under `editorial/knowledge/MANUS-005-006/`, `editorial/knowledge/MANUS-007/`, `editorial/knowledge/MANUS-008/`, `editorial/knowledge/MANUS-009/` and `editorial/knowledge/MANUS-010/` (not public). Review findings: `docs/KNOWLEDGE_DRAFT_REVIEW.md`.
- Private local review of real drafts: `npm run preview:editorial` then open `http://127.0.0.1:4174/` on the local computer. Output is git-ignored `.editorial-preview/`, localhost only and never part of public builds, previews, search data or sitemaps.
- Private bilingual product preview (PROMPT-022 / PROMPT-023): `npm run build:product-preview` builds `.editorial-preview/products-023/` and the offline `NIKAN-Products-023.zip` at the repo root (both git-ignored, outside `dist/` and never public). Open `fa.html` or `en.html` from the extracted ZIP via `file://`; `npm run verify:product-preview` re-checks local links, assets, image hashes and absence of remote/private data. The supplied MARGAL candidate photos are archived under `editorial/products/MARGAL-022/` and the supplied 4A reel photograph and MARGAL concept artwork under `editorial/products/visuals-023/`; all preview images render only through the single private `PREVIEW_IMAGES` mapping in `editorial/products/preview-data.mjs` with default `approvalStatus: "unapproved"`. Both private heroes use the authentic 4A flat-reel photo; the MARGAL concept is shown once below the collection with its visible caption as a design study only. Replacement directions (Persian) are in `editorial/products/visuals-023/README.md`; replacing the public homepage hero SVG is pending owner approval.
- Private bilingual offline Knowledge Center preview (PROMPT-024): `npm run build:knowledge-preview` builds `.editorial-preview/knowledge-024/` (37 offline HTML pages from all nine bilingual article draft pairs) and the private `NIKAN-Knowledge-024.zip` at the repo root (both git-ignored, outside `dist/` and never public). Open `index.html` from the extracted ZIP, then choose Persian (`fa.html`) or English (`en.html`); every page is marked as a private, unapproved draft. `npm run verify:knowledge-preview` re-checks local links, fonts, images, scientific word-token preservation, draft flags, search markup, responsive tables, TOC anchors, references, related articles/products and absence of remote/private data. The preview reuses Logo 06 and the five private `PREVIEW_IMAGES` product photos; it does not change any article or product draft record, flag, public page, search index or sitemap.
- Combined private offline review (PROMPT-025): `npm run build:review-025` builds `.editorial-preview/review-025/` (50 pages: 12 product + 37 knowledge + `index.html` entry and `README.txt`) and packages the private `NIKAN-Review-025.zip` at the repo root (git-ignored, outside `dist/`). Extract the ZIP and open `index.html`; both sections link to each other, return to the entry page, and include educational context links (A002 ↔ brush families, A038 ↔ surface residual protein test) when built in combined mode. `npm run verify:review-025` checks both sections with external links limited to the combined root plus root entry, cross-links, confirmed facts/table headers, A021/A002 references, local-only assets and leak rules. Standalone product and Knowledge Center previews remain available separately.
- Private catalogue-readiness package (PROMPT-026): `npm run build:readiness-026` audits the real draft records and writes `.editorial-preview/readiness-026/` plus the private `NIKAN-Readiness-026.zip` at the repo root (git-ignored, outside `dist/`). It contains the bilingual product readiness matrix (Markdown + CSV), a simple Persian owner guide (`editorial/readiness-026/owner-guide-fa.md`), the prioritized publication readiness checklist and the concise report. `npm run verify:readiness-026` checks all 18 product families, both locales, honest draft/regulatory/translation statuses, provenance labels, forbidden comparison/superseded values and private-file boundaries. Source material stays under `editorial/readiness-026/`; no readiness file enters public routes, public output or search.
- Fixture visual review (synthetic test data): see `docs/CONTENT_PILOT.md` for the fixture preview commands and routes for homepages, catalogue, product detail, Knowledge Center, article, standards and the CMS product editor.
- Owner instructions, safety notes and limitations: `docs/CONTENT_PILOT.md`.

## Status
PROMPT-026 local work on `dev/catalogue-readiness-026` from `dev/content-product-025` at `c1c8f1f9835a43ee20b0913d39b9fd8c3649129f` (not pushed, not merged to `main`): private catalogue-readiness audit and package `NIKAN-Readiness-026.zip` (bilingual product readiness matrix, Persian owner guide, P0/P1 publication checklist, concise report), additive `own_manufactured` brand relationship support and regression tests. No product or article published; all 18 product families and 18 article drafts remain draft/unapproved; no paid service, deploy, merge or modification of `main`.
PROMPT-025 complete on `dev/content-product-025` from `dev/knowledge-design-024` at `1ef2a49e422d493f72d1e07d9666e5b667978527` (not merged to `main`): integrates MANUS-010 A021 corrections and owner-provided MARGAL facts, keeps private archives under `editorial/knowledge/MANUS-010/` and `editorial/products/MARGAL-025/`, adds table column headers only in private previews and packages the combined offline `NIKAN-Review-025.zip` with `index.html` entry and cross-section links. Public pages, SEO and all approval flags remain unchanged; every draft stays unpublished, and pending owner/specialist clarifications remain open.
Owner follow-up complete on `dev/content-product-025`: confirmed brush lengths 2300, 2500 and 2800 mm and double-ended design are added to all four endoscope/colonoscope brush draft IDs and both bilingual private previews; no unitless old size values, model mapping or approvals were added.
PROMPT-024 complete on `dev/knowledge-design-024` (not merged to `main`): private bilingual offline Knowledge Center preview built from `dev/product-visuals-023` at `92912a8e6e6ccad4a254895385354823e05e33e6` with all nine bilingual draft article pairs (37 pages: 18 articles, 4 topic pages, 12 product preview pages, 3 entry pages). It preserves Logo 06, the authentic 4A flat-reel hero photo and MARGAL concept artwork through the existing private product mapping, and every scientific text token, reference, safeguard and draft flag in the source articles. Added local article search, topic categories, responsive comparison tables, article TOC with heading anchors, clickable numbered references, related articles/products, accessible `<details>` mobile navigation, unified Persian brush terminology («برس شست‌وشوی آندوسکوپی» / «برس شست‌وشوی کانولا») and improved desktop/mobile footer spacing in preview-only CSS. Offline `NIKAN-Knowledge-024.zip` is built outside Git and `dist/`. Owner approval, specialist/bilingual review, verified references and publication remain pending.
PROMPT-023 complete on `dev/product-visuals-023` (not merged to `main`): private product preview updated with the supplied authentic 4A flat-reel photograph in both private heroes and once-only MARGAL packaging concept artwork below the collection with its exact bilingual visible caption. All preview images use the single `PREVIEW_IMAGES` mapping (asset, localized alt, kind, source, default `approvalStatus: "unapproved"`); supplied originals are preserved under `editorial/products/visuals-023/`; existing individual product images, all five product pairs, draft records, approval flags, public pages, SEO and publication safeguards remain unchanged. Offline `NIKAN-Products-023.zip` is built outside Git and `dist/`. Owner approval is still pending for public hero replacement, asset publication and product content.
PROMPT-022 complete on `dev/product-preview-022` (not merged to `main`): private bilingual offline product preview (`editorial/product-preview/` + `editorial/products/preview-data.mjs`) with draft banner, Logo Design 06, three featured cards, five-item collection, ten accessible FA/EN detail views with language pairs/back links and local responsive images; supplied MARGAL WEBPs archived byte-for-byte under `editorial/products/MARGAL-022/` with candidate-association status; existing 4A images/catalogue facts reused; no draft records or flags changed. Added Chromium 83 physical padding fallbacks for footer/hero/sections, offline verification scripts, regression tests and `NIKAN-Products-022.zip` outside Git and `dist/`. Owner input still needed for MARGAL photo/model/rights confirmation and 4A fact/rights/regulatory approval.
PROMPT-021 complete on `dev/homepage-021` (not merged to `main`): mobile navigation keyboard/focus lifecycle and clipped skip link, conventional media queries preserved in the optimized CSS bundle via `cssTarget` with targeted RTL-aware physical fallbacks, refined three-roll packaging artwork, buyer-focused scope examples, removal of the redundant numbered strip and a balanced two-column footer. Regression assertions cover the generated CSS bundle and both empty/fixture homepage states. No product/scientific records were edited; offline `NIKAN-Home-021.zip` stays outside Git.
PROMPT-020 complete on `dev/homepage-020` in two commits (not merged to `main`). Both homepages now use shared concise editorial components with exact localized H1/lead copy, custom translucent packaging-roll SVG artwork, three anchor-linked scope areas with original line icons, no repeated hero logo and no empty CTAs; product, brand and knowledge sections appear only from approved public loaders, and header/footer navigation hides empty destinations. `NIKAN-020.zip` was verified (7/7 checksums) and only `articles/`, `evidence/` and checksums were archived under `editorial/knowledge/MANUS-009/`; A002 and A038 are now full Persian/English drafts with 9 and 15 preserved references (roadmap-only register row excluded), supported citation syntax and existing-ID-only `relatedArticles`. Inventory is nine bilingual pairs / 18 drafts, all unapproved; original texts, registers and notes stay under `editorial/knowledge/MANUS-005-006/` through `MANUS-009/`; review findings are recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md` and specialist review remains pending. No authors, reviewers, approval dates or verified reference records were invented. The approved NIKAN Logo Design 06 identity, 4A catalogue drafts, unified bilingual search, Knowledge Center, CMS and publication safeguards remain intact; the current production search index is empty because all real product/scientific records remain drafts. See `docs/KNOWLEDGE_DRAFT_REVIEW.md`, `docs/DESIGN_SYSTEM.md`, `docs/CONTENT_PILOT.md`, `docs/KNOWLEDGE.md` and `docs/TEST_PLAN.md`.
