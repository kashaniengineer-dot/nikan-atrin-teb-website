# Nikan Atrin Teb Website

International scientific knowledge platform and professional B2B medical product catalogue for medical equipment, sterilization and infection prevention.

## Technology
- Astro 7 + TypeScript (strict), static HTML generation
- Minimal client-side JavaScript
- Astro Content Collections with Zod validation
- Sveltia CMS prototype (local, no production auth yet)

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

## CMS (local prototype)
- Admin UI: `/admin/index.html`, config: `public/admin/config.yml` (Sveltia CMS, schema-validated).
- Run `npm run dev` and open `http://localhost:4321/admin/index.html` in Chrome, Edge or Brave.
- Choose **Work with Local Repository** and select the project root; no credentials or auth proxy are used.
- Persian user guide: `docs/CMS_USER_GUIDE_FA.md`.
- Evaluation and limitations: `docs/CMS_EVALUATION.md`.
- Production OAuth and branch protection are not configured; do not publish real content through a live CMS yet.

## Deployment
Target: ordinary static shared hosting (for example Netafraz). No serverless functions or paid services are required. Production build requires `SITE_URL`; see `docs/DEPLOYMENT.md`.

## Status
PROMPT-008 complete on `dev/content-management` (not merged to `main`). No real product specifications, credentials or medical articles are published yet; collections remain empty until approved content exists.
