# Real Content Pilot and Visual Review Readiness

## What is in this pilot

Real draft records now live in `src/content` (not in test fixtures). All of them are drafts with `publicationApproved: false` and are excluded from every public surface by the centralized publication policy.

### MARGAL product drafts (Persian + English)

- `margal-surface-residual-protein-test` — Surface residual protein test
- `margal-single-use-endoscope-cleaning-brush` — Single-use endoscope cleaning brush
- `margal-reusable-endoscope-cleaning-brush` — Reusable endoscope cleaning brush
- `margal-single-use-colonoscope-cleaning-brush` — Single-use colonoscope cleaning brush
- `margal-reusable-colonoscope-cleaning-brush` — Reusable colonoscope cleaning brush
- `margal-cannula-cleaning-brush` — Cannula cleaning brush
- `margal-surgical-instrument-rust-silicate-remover` — Surgical instrument rust and silicate remover

The brand record `margal` is recorded as a `current_exclusive` representation in draft state. Draft category records use the existing site categories: `cleaning-brushes`, `cleaning-verification` and `surgical-instrument-maintenance`.

The records contain only the confirmed family names, brand and category. No REF, dimensions, IRC, GTIN, IMD, country of manufacture, material, sterilization method, commercial availability, regulatory verification, pricing, documents, images or performance claims are recorded.

### 4A catalogue pilot drafts (Persian + English)

The PROMPT-014 pilot and PROMPT-015 expansion add the `4a` brand (`current_nonexclusive`), draft categories `sterilization-packaging`, `sterilization-indicator-tapes` and `chemical-indicators`, and eleven bilingual product families derived only from the supplied official 4A Medical Product Catalogue:

- `4a-sterilization-flat-reel` — 4A Sterilization Flat Reels (printed p. 8; code 4AFR; one non-REF custom-production specification; width 5–60 cm, 100 m on request)
- `4a-sterilization-gusset-reel` — 4A Sterilization Gusset Reels (printed p. 9; code 4AGR; one non-REF custom-production specification; width 7.5–50 cm; sterilization methods not stated and left empty)
- `4a-tyvek-reel` — 4A Tyvek Reels (printed p. 13; code 4ATR; one non-REF custom-production specification; width 5–50 cm, 100 m on request; catalogue states plasma, and EO/gamma if needed)
- `4a-autoclave-tapes` — 4A Autoclave Tapes (printed p. 28; nine explicit REF variants: `4ASAT1950`, `4ASAT2550`, `4AEOT1950`, `4AEOT2550`, `4AFOT1950`, `4AFOT2550`, `4APT`, `4AAT1950`, `4AAT2550`)
- `4a-steam-type4-indicator` — 4A Type 4 Steam Chemical Indicators (printed p. 20; code 4AC4; 3 non-REF variants: standard, self-adhesive, perforated)
- `4a-steam-type5-indicator` — 4A Type 5 Steam Chemical Indicators (printed p. 21; code 4AC5; 2 non-REF variants: standard, self-adhesive)
- `4a-steam-type5-integrator` — 4A Type 5 Steam Chemical Integrator (printed p. 21; code 4AC5INT; 1 non-REF variant)
- `4a-steam-type6-indicator` — 4A Type 6 Steam Chemical Indicators (printed p. 22; no product code printed; 6 non-REF variants: standard/self-adhesive/perforated in 3.5-minute and 7-minute versions)
- `4a-ethylene-oxide-indicator` — 4A Ethylene Oxide Chemical Indicators (printed p. 30; code 4AEOI; 1 non-REF variant; Type 5 per catalogue)
- `4a-formaldehyde-indicator` — 4A Formaldehyde Chemical Indicators (printed p. 30; code 4AFOI; 1 non-REF variant; Type 4 per catalogue)
- `4a-hydrogen-peroxide-indicator` — 4A Hydrogen Peroxide (Plasma) Chemical Indicators (printed p. 31; code 4API; 1 non-REF variant; Type 4 per catalogue)

Biological indicators are excluded from NIKAN's commercial catalogue. The older owner-supplied IRC export (24 DORT-A records and five Interlock records) has only expired validity dates; it is not treated as current approval or import permission, and no regulatory identifier is added without an approved, verified mapping.

Each recorded field has source-page evidence in the additive `sourceDocument` / `evidence` fields (and `evidence` on variants). Every 4A record is `status: draft` with `publicationApproved: false`, `regulatoryVerification.status: not_verified` and empty commercial availability. No GTIN, IRC, IMD, country of manufacture, price, certification, legal manufacturer details or performance guarantee was invented. See `docs/4A_PILOT_REVIEW.md` for the owner review table.

Images: the three reel photos, the 2×2 composite of the four tape photos and seven chemical-indicator photos come from the official catalogue and are prepared as WebP files under `media/products/4a/`. Raw extracted photos and the official 58-page PDF are stored under `media/source/4A/` (outside `public/`, not copied to `dist/`). Every image and document asset has `publicationApproved: false`; final rights/publication review is pending. The supplied PDF's printed pages 8, 9, 13, 20, 21, 22, 28, 30 and 31 match the facts; source images were extracted from the official current edition whose printed numbering matches. The biological-indicator page 29 was not used.

### Scientific article drafts (Persian + English)

PROMPT-016 integrated the MANUS-005/006 drafts, PROMPT-017 revised A009/A065 and completed A012/A029 from `NIKAN-MANUS-007.zip`, PROMPT-018 completed A001 from `NIKAN-MANUS-008.zip`, and PROMPT-020 added A002/A038 from `NIKAN-020.zip`. Nine bilingual pairs now have full supplied drafts (18 drafts, all unpublished):

- `A009` — Chemical Sterilization Indicators: Types 1–6, Purpose and Interpretation / اندیکاتورهای شیمیایی استریلیزاسیون: انواع ۱ تا ۶، هدف و تفسیر (revised from MANUS-007 at the same content ID and paths)
- `A012` — Chemical Indicators vs Biological Indicators: What Each Can Show / اندیکاتور شیمیایی در برابر اندیکاتور زیستی: هرکدام چه چیزی را نشان می‌دهد؟ (completed from MANUS-007 at the same content ID and paths)
- `A021` — Vaporized Hydrogen Peroxide Sterilization: Process Overview and Indicator Monitoring / استریلیزاسیون با پراکسید هیدروژن تبخیرشده: مرور فرایند و پایش اندیکاتورها (revised from MANUS-010 in PROMPT-025; originally from MANUS-005)
- `A025` — Ethylene Oxide Sterilization: Process Overview and Indicator Monitoring / استریلیزاسیون اتیلن اکساید: مرور فرایند و پایش اندیکاتورها (unchanged from MANUS-005)
- `A029` — Bowie–Dick Testing: Purpose, Scope, Limitations and Standards / آزمون Bowie–Dick: هدف، دامنه، محدودیت‌ها و تفاوت منابع (completed from MANUS-007 at the same content ID and paths)
- `A001` — Sterilization Science: Definitions, Mechanisms and Limits / علم استریلیزاسیون: تعریف‌ها، سازوکارها و محدودیت‌ها (completed from MANUS-008 at its existing content ID and paths; 14 references, `relatedArticles` A009/A012/A021/A025/A029/A065; A002/A005 remain future planning targets)
- `A065` — Type 4 vs Type 5 vs Type 6 Chemical Indicators / Type 4 در برابر Type 5 و Type 6: تفاوت اندیکاتورهای شیمیایی (revised from MANUS-007 at the same content ID and paths)
- `A002` — Cleaning, Disinfection and Sterilization: Where Each Process Fits / پاک‌سازی، ضدعفونی و استریلیزاسیون: جایگاه، هدف و محدودیت هر فرایند (added from MANUS-009; 9 references, `relatedArticles` A001/A038)
- `A038` — Protein Residue Testing on Reprocessed Medical Instruments: Principles, Interpretation, and Limitations / آزمون باقی‌مانده پروتئین روی ابزار پزشکی بازفرآوری‌شده: اصول، تفسیر و محدودیت‌ها (added from MANUS-009; 15 references, `relatedArticles` A002)

No existing content ID, URL slug or translation relationship was changed for the previously integrated pairs; A002/A038 are new draft records.

Every article record has `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `originalLocale: fa`, `translationReviewStatus: not_started`, empty `figures`, no author, no reviewers, no verified reference records, no editorial/translation approval and no publication/review dates. Drafts preserve the supplied DRAFT warning and all scientific text, tables, FAQs, citations, limitations and numbered reference definitions. The supplied H1 and SEO metadata block are stored as structured frontmatter (`title`, `description`, `primarySearchIntent`, `seo.title`, `seo.description`, `seo.keywords`). All suggested illustrations/figures are kept only as internal notes under `editorial/knowledge/MANUS-005-006/editorial-notes/` and `editorial/knowledge/MANUS-007/editorial-notes/`; no figure asset was created or approved.

Originals, source registers (`MANUS-005-source-verification.csv`, `MANUS-006-source-verification.csv`, `MANUS-007-source-verification.csv`), specialist-review checklists, handoff note and MANUS-007 change log are preserved byte-for-byte under `editorial/knowledge/MANUS-005-006/` and `editorial/knowledge/MANUS-007/` (outside `public/`, `dist/`, search indexes and sitemaps). MANUS-007 findings and retained unresolved checklist items are recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md`; specialist review is not complete. In particular, A021 references [3] and [9] both point to the same ISO/DIS record and are preserved for reconciliation without silent alteration.

## Private editorial preview (for the company owner)

Authenticated remote preview is not available yet. The safe local review mechanism is a separate private HTML output that only reads `src/content`:

```bash
npm run preview:editorial
```

Then open `http://127.0.0.1:4174/` on the local computer.

- The command writes `.editorial-preview/` and serves it on `127.0.0.1` only.
- `.editorial-preview/` is in `.gitignore` and is not part of the Astro build, `dist/`, any preview build, the search data or the sitemap.
- The generated pages show a red warning banner, `noindex` meta tag and `X-Robots-Tag: noindex, nofollow`.
- Markdown is rendered through a small local escape-first renderer; raw HTML is not passed through. It renders headings, tables in scrollable wrappers, blockquotes, lists, inline links/citations and numbered reference lists.
- Persian draft article pages use RTL (`lang="fa" dir="rtl"`) and English draft article pages use LTR (`lang="en" dir="ltr"`) with readable tables, headings and references.
- `npm run build:editorial-preview` builds the folder without starting the server.

This workflow does not weaken the publication policy: public pages still call only `isPubliclyVisible` through the centralized helpers. The private preview is a local file generator, not a public route.

## Private bilingual product preview (PROMPT-022 / PROMPT-023, for the company owner)

A separate offline preview lets the owner review five real draft product cards and detail pages in Persian and English before approving anything:

```bash
npm run build:product-preview
npm run verify:product-preview
```

- Output is written to git-ignored `.editorial-preview/products-023/` and to `NIKAN-Products-023.zip` at the repo root (git-ignored, outside `dist/`). Open `fa.html` or `en.html` from the extracted ZIP via `file://`; do not upload or publish it.
- The preview uses its own Astro config (`editorial/product-preview/astro.config.mjs`) and private mapping (`editorial/products/preview-data.mjs`) outside `src/`, `public/` and production builds. It reuses Logo Design 06, `Breadcrumbs.astro`, `TechnicalSpecTable.astro` and the site design tokens/classes. The public homepage still uses the decorative `HomeArtwork.astro` SVG; replacing that public hero with the 4A photograph is **pending owner approval** and has not been changed.
- Homepage: a small draft banner, the existing bilingual hero copy, three featured cards under expertise (`margal-single-use-endoscope-cleaning-brush`, `4a-sterilization-flat-reel`, `4a-steam-type5-integrator`), a five-item collection section including `margal-reusable-endoscope-cleaning-brush` and `margal-surface-residual-protein-test`, and once below the collection the MARGAL packaging concept study. Both private heroes use the supplied authentic page 8 `4A-Flat-Reels.png` (4A flat reels, family 4AFR) on a white frame with `object-fit: contain`, natural colour and no cropping/tint/text. Detail views exist for all five in FA/EN with linked language pairs, back links and local responsive images on neutral backgrounds; the existing flat-reel card/detail WebP was compared with the supplied photo and is the same genuine photo at lower resolution, so it remains unchanged.
- The MARGAL concept artwork is shown **once only, as a design study, never as a real product image**, with the exact visible caption «طرح پیشنهادی بسته‌بندی مارگال — بسته‌بندی نهایی ممکن است متفاوت باشد.» / “MARGAL packaging concept — final packaging may differ.” on desktop and mobile. It supplies no product claims, certification, dimensions or availability and does not enter public routes, metadata, search, sitemaps, feeds or admin uploads.
- All preview images use the single private `PREVIEW_IMAGES` mapping in `editorial/products/preview-data.mjs` with asset, localized alt, kind, source and `approvalStatus` defaulting to `unapproved`. Supplied originals are archived byte-for-byte under `editorial/products/MARGAL-022/` and `editorial/products/visuals-023/` with `SHA256SUMS.txt`; the three MARGAL WEBP filenames remain owner-described candidate associations pending exact model, rights and final approval. Simple Persian replacement directions are in `editorial/products/visuals-023/README.md`; replacing a file or mapping entry never approves publication. No cannula/colonoscope substitution, upscaling, cropping, mark removal or generated photo. Existing 4A images/evidence and catalogue facts are limited to pages 8 and 21; unknown/private/approval fields, source PDFs, internal paths, IRC and unrelated drafts are excluded.
- No draft record was edited and no publication flag changed. The preview output is noindex, script-free and has no remote requests, analytics, admin or private source notes; it is not part of `dist/`, public previews, search indexes or sitemaps.

## Fixture visual preview (synthetic layout review)

For a visually complete review that can be shared as a local preview, use the isolated fixture preview build. Fixture records are synthetic test data, not real commercial claims.

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/review-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/review-preview
```

Open on the local computer:

- Persian homepage: `http://localhost:3000/`
- English homepage: `http://localhost:3000/en/`
- Product catalogue: `http://localhost:3000/products/` and `/en/products/`
- Product detail: `http://localhost:3000/products/fixture-product-fa/` and `/en/products/fixture-product-en/`
- Knowledge Center: `http://localhost:3000/knowledge/` and `/en/knowledge/`
- Scientific article: `http://localhost:3000/articles/fixture-approved-original-fa/` and `/en/articles/fixture-approved-translation-en/`
- Standards library: `http://localhost:3000/standards/` and `/en/standards/`
- Admin CMS shell: `http://localhost:3000/admin/index.html` (the product editor is opened through the local CMS workflow below)

All fixture pages are `noindex`; fixture build output must not be deployed. The owner-approved NIKAN Logo Design 06 is integrated in the header, hero brand panel and footer, along with favicon and social-sharing assets.

## CMS product editor review

1. On the local computer run `npm ci` and `npm run dev`.
2. Open `http://localhost:4321/admin/index.html` in Chrome, Edge or Brave.
3. Choose **Work with Local Repository** and select the project root.
4. Open **محصولات** and review a draft product or the new-product form.
5. The article collection now includes the **شکل‌های علمی** (`figures`) list with localized alt text, caption, scientific illustration provenance, rights and publication approval.

Production authentication is still not configured. Do not enter credentials or publish real content through a live CMS. The CMS config branch is set to `dev/content-pilot` for this pilot branch; after owner approval and merge it must be changed to the production branch.

## Publication safety

- Real draft records are validated by schema tests and proven absent from a production-mode build and its output scan (`tests/content-pilot.test.ts`).
- Draft categories, brand and products do not appear in catalogue data, product routes, lists, related links, search scripts or sitemaps.
- Draft articles do not appear in the article directory, Knowledge Center topics, search scripts, hreflang or sitemaps.
- The internal editorial source directories `editorial/knowledge/MANUS-005-006/`, `editorial/knowledge/MANUS-007/`, `editorial/knowledge/MANUS-008/` and `editorial/knowledge/MANUS-009/` (including normalized CSVs/evidence) and extracted illustration notes never enter `dist/`, public routes, search indexes, sitemaps, metadata or structured data.
- Test fixtures remain isolated under `tests/fixtures` and load only with `CONTENT_TEST_FIXTURES=1`.
- `vitest.config.ts` runs test files sequentially because the fixture integration build and the real-draft production-mode build share the Astro `.astro` content store.

## Remaining limitations and owner actions

- MARGAL product records now include owner-provided facts (20 December 2026 and follow-up clarification) for the four single-use/reusable endoscope-colonoscope brush IDs (shaft 1.9–2 mm as reported, head 5 mm, brush lengths 2300, 2500 and 2800 mm, double-ended design, nylon bristles, stainless-steel component TBC / polypropylene+polyamide allocation TBC, one brush per box) and the surface residual protein test (similar to ProCheck-C, not identical; neutral cleaning-quality monitoring; 50/100 packaging counts with counting unit pending). REF, GTIN, IRC, country of manufacture, exact component allocation, length-to-model/SKU mapping, compatibility, reuse instructions, IFU, cycle limits, regulatory verification and media remain unconfirmed; proposed canonical grouping, the superseded old-size crosswalk, comparator-only notes and pending details stay private under `editorial/products/MARGAL-025/`. The 4A pilot records only catalogue-documented families/variants and source pages; full family/variant REFs, packaging, legal manufacturer details, identifiers and approvals still need owner confirmation. No biological indicator was added.
- Nine full article draft pairs (A001, A002, A038, A009, A012, A021, A025, A029, A065) are integrated. MANUS-010 A021 corrections are applied (13 references labelled 1–8 and 10–14: duplicate [9] removed, [3] preserved, [14] added); visible specialist review questions remain under `editorial/knowledge/MANUS-010/MANUS-010/evidence/A021-review-questions.md`. Specialist scientific review (including licensed ISO 11140-1 Type 4/5/6 criteria, A001/A002/A038 standards lifecycle checks, A002 reference [9] citation status, remaining MANUS-010 questions and remaining roadmap targets), bilingual equivalence review, WFHSS source limits, cleaning-validation limitations, verified reference records, real identity-verified authors/reviewers, editorial approvals and translation approvals are not recorded yet.
- Authenticated remote review is not available; the owner reviews drafts locally with the private preview or the CMS local repository workflow.
- No public deploy, merge to `main`, external account, paid service or production auth setup was done.
- Owner actions: review the seven MARGAL product family names/categories and the brand relationship; review `docs/4A_PILOT_REVIEW.md` for the 4A pilot and chemical-indicator expansion (including the `4APT` size/code discrepancy, reel and indicator REFs/packaging, Type 6 missing code, legal manufacturer details, image rights, and the expired historical IRC export); complete specialist and bilingual review recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md` for A009/A021/A025/A065 and supply real identity-verified author/reviewer/reference records; approve remaining product/article media assets (the NIKAN logo is already approved and integrated); approve CMS roles, final domain and production auth/branch protection.
