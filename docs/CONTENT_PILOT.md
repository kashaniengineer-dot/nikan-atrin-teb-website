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

The PROMPT-014 pilot adds the `4a` brand (`current_nonexclusive`), draft categories `sterilization-packaging` and `sterilization-indicator-tapes`, and four bilingual product families derived only from the supplied official 4A Medical Product Catalogue:

- `4a-sterilization-flat-reel` — 4A Sterilization Flat Reels (printed p. 8; code 4AFR; one non-REF custom-production specification; width 5–60 cm, 100 m on request)
- `4a-sterilization-gusset-reel` — 4A Sterilization Gusset Reels (printed p. 9; code 4AGR; one non-REF custom-production specification; width 7.5–50 cm; sterilization methods not stated and left empty)
- `4a-tyvek-reel` — 4A Tyvek Reels (printed p. 13; code 4ATR; one non-REF custom-production specification; width 5–50 cm, 100 m on request; catalogue states plasma, and EO/gamma if needed)
- `4a-autoclave-tapes` — 4A Autoclave Tapes (printed p. 28; nine explicit REF variants: `4ASAT1950`, `4ASAT2550`, `4AEOT1950`, `4AEOT2550`, `4AFOT1950`, `4AFOT2550`, `4APT`, `4AAT1950`, `4AAT2550`)

Each recorded field has source-page evidence in the new additive `sourceDocument` / `evidence` fields (and `evidence` on variants). Every 4A record is `status: draft` with `publicationApproved: false`, `regulatoryVerification.status: not_verified` and empty commercial availability. No GTIN, IRC, IMD, country of manufacture, price, certification, legal manufacturer details or performance guarantee was invented. See `docs/4A_PILOT_REVIEW.md` for the owner review table.

Images: the three reel photos and the 2×2 composite of the four tape photos come from the official catalogue and are prepared as WebP files under `media/products/4a/`. Raw extracted photos and the official 58-page PDF are stored under `media/source/4A/` (outside `public/`, not copied to `dist/`). Every image and document asset has `publicationApproved: false`; final rights/publication review is pending. The supplied PDF's printed pages 8, 9, 13 and 28 match the facts; source images were extracted from the official current edition whose printed numbering matches.

### Scientific editorial planning drafts (Persian + English)

- `A009` — Chemical indicators Types 1–6
- `A065` — Type 4 vs Type 5 vs Type 6 indicators
- `A012` — Chemical vs biological indicators
- `A029` — Bowie-Dick testing
- `A001` — Sterilization science

These are planning records only. They have no author, reviewer, reference, editorial approval, translation approval or publication date. Reviewed article content will be supplied in later tasks.

## Private editorial preview (for the company owner)

Authenticated remote preview is not available yet. The safe local review mechanism is a separate private HTML output that only reads `src/content`:

```bash
npm run preview:editorial
```

Then open `http://127.0.0.1:4174/` on the local computer.

- The command writes `.editorial-preview/` and serves it on `127.0.0.1` only.
- `.editorial-preview/` is in `.gitignore` and is not part of the Astro build, `dist/`, any preview build, the search data or the sitemap.
- The generated pages show a red warning banner, `noindex` meta tag and `X-Robots-Tag: noindex, nofollow`.
- Markdown is rendered through a small local escape-first renderer; raw HTML is not passed through.
- `npm run build:editorial-preview` builds the folder without starting the server.

This workflow does not weaken the publication policy: public pages still call only `isPubliclyVisible` through the centralized helpers. The private preview is a local file generator, not a public route.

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
- Test fixtures remain isolated under `tests/fixtures` and load only with `CONTENT_TEST_FIXTURES=1`.
- `vitest.config.ts` runs test files sequentially because the fixture integration build and the real-draft production-mode build share the Astro `.astro` content store.

## Remaining limitations and owner actions

- MARGAL product specifications (REF, dimensions, GTIN, IRC, country of manufacture, materials, sterilization methods, documents, images and regulatory verification) are not recorded yet. The 4A pilot records only catalogue-documented families/variants and source pages; full reel REFs, packaging, legal manufacturer details, identifiers and approvals still need owner confirmation.
- Real scientific article content, real identity-verified authors/reviewers, references, editorial approvals and translation approvals are not recorded yet.
- Authenticated remote review is not available; the owner reviews drafts locally with the private preview or the CMS local repository workflow.
- No public deploy, merge to `main`, external account, paid service or production auth setup was done.
- Owner actions: review the seven MARGAL product family names/categories and the brand relationship; review `docs/4A_PILOT_REVIEW.md` for the 4A pilot (including the `4APT` size/code discrepancy, reel REFs/packaging, legal manufacturer details and image rights); supply reviewed article content from ChatGPT and real reviewer/author records; approve remaining product/article media assets (the NIKAN logo is already approved and integrated); approve CMS roles, final domain and production auth/branch protection.
