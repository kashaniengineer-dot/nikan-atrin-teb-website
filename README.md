# Nikan Atrin Teb Website

International scientific knowledge platform and professional B2B medical product catalogue for medical equipment, sterilization and infection prevention.

## Technology
- Astro 7 + TypeScript (strict), static HTML generation
- Minimal client-side JavaScript
- Astro Content Collections with Zod validation
- Bilingual product catalogue with pure model helpers and minimal client-side JavaScript
- Sveltia CMS prototype with pinned, self-hosted 5.8.0 bundle (local, no production auth yet)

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

## CMS (local prototype)
- Admin UI: `/admin/index.html`, config: `public/admin/config.yml` (Sveltia CMS, schema-validated).
- The pinned Sveltia CMS 5.8.0 bundle is self-hosted at `/admin/vendor/sveltia-cms-5.8.0.js` with its MIT license and SHA-256 provenance in `public/admin/vendor/README.md`; the matching official schema is copied to `tests/schemas/` for CI validation.
- Run `npm run dev` and open `http://localhost:4321/admin/index.html` in Chrome, Edge or Brave.
- Choose **Work with Local Repository** and select the project root; no credentials or auth proxy are used.
- Persian user guide: `docs/CMS_USER_GUIDE_FA.md`.
- Evaluation and limitations: `docs/CMS_EVALUATION.md`.
- Production OAuth and branch protection are not configured; do not publish real content through a live CMS yet.

## Deployment
Target: ordinary static shared hosting (for example Netafraz). No serverless functions or paid services are required. Production build requires `SITE_URL`; see `docs/DEPLOYMENT.md`.

## Status
PROMPT-009 complete on `dev/catalogue-experience` (not merged to `main`). No real product specifications, credentials or medical articles are published yet; collections remain empty until approved content exists. See `docs/CATALOGUE.md` and `docs/TEST_PLAN.md`.
