# Readiness 026 — Concise Report

Date: 20 December 2026
Branch: `dev/catalogue-readiness-026`
Base branch: `dev/content-product-025`
Base commit: `c1c8f1f9835a43ee20b0913d39b9fd8c3649129f`
Status: **PRIVATE — no publication, merge or deploy.**

## Deliverables

- `NIKAN-Readiness-026.zip` (repo root, git-ignored, outside `dist/`) containing: `README.txt`, `product-readiness-matrix.md`, `product-readiness-matrix.csv`, `owner-guide-fa.md`, `publication-readiness-checklist.md`, `report-026.md`.
- Source files live under `editorial/readiness-026/` (private, outside `public/`, `src/` routes and `dist/`).
- Regenerate with `npm run build:readiness-026`; verify with `npm run verify:readiness-026`.

## Audit summary

- **Products:** 18 bilingual product families = 36 draft records. 11 families are 4A Medical catalogue drafts (flat/gusset/Tyvek reels, autoclave tapes, steam Types 4/5/6, Type 5 steam integrator, EO/formaldehyde/H2O2 indicators). 7 families are MARGAL drafts (four endoscope/colonoscope brushes, surface residual protein test, cannula cleaning brush, surgical instrument rust/silicate remover). All are `status: draft`, `publicationApproved: false`, `translationReviewStatus: not_started`.
- **Specifications:** 4A facts are recorded only as manufacturer catalogue statements with printed page evidence and are not independently verified. MARGAL brush/protein facts are owner-provided (20 December 2026) and are not regulatory/IFU verification. The cannula brush and rust/silicate remover have no specifications. No specification was invented in this audit.
- **Comparator:** ProCheck-C is named only as a similar product (owner-confirmed similarity, not identity). Comparator/threshold numeric values are excluded from rendered matrix output and remain only in private MARGAL-025 notes. Superseded old unitless brush sizes are not rendered.
- **Images and documents:** no image or document is publication-approved. 11 4A catalogue images and 11 internal catalogue PDF references are `publicationApproved: false`; 3 MARGAL candidate photos are archived privately and unapproved; MARGAL concept art is a packaging design study only. No colonoscope/cannula/rust-remover candidate photos exist. Public homepage hero remains unchanged.
- **Brands/categories:** 2 draft brands (`4a`, `margal`) and 6 draft categories, all unapproved. No public brand/category pages exist yet because the gate hides drafts.
- **Regulatory/commercial:** all 4A records are `regulatoryVerification.status: not_verified`; MARGAL records have no regulatory block. No commercial availability is recorded. The expired historical IRC export is not used.
- **Articles:** 18 article drafts (9 bilingual pairs) are preserved unchanged; all draft/unapproved, no approved figures, authors, reviewers or references. They do not enter public output.

## Catalogue structure

- Existing bilingual catalogue already provides category navigation (`/categories/`, `/en/categories/`), brand filtering and facets, normalized product search, comparison (up to 3), quotation basket (local only) and reusable detail layouts (`ProductDetailView`, `ProductGallery`, `TechnicalSpecTable`, `ProductCard`).
- Added additive brand relationship type `own_manufactured` (schema, CMS select option, brand listing/detail labels in FA/EN and search labels) so future NIKAN own-manufactured product brands fit the existing data-driven model. Imported/manufacturer lines already use brand records plus optional `manufacturer` and variant `countryOfManufacture`. Existing brand records and all draft flags are unchanged.

## CMS audit and owner guide

- Existing Sveltia 5.8.0 CMS prototype remains credential-free and local-only; `publish: false` on all collections, editorial workflow with `direct_publish: false`, `allow_incomplete_drafts: false`. Production OAuth is not finalised; `/admin` is removed from production builds and must remain absent from public production output.
- `owner-guide-fa.md` gives a simple Persian Git-based workflow for adding/editing products, replacing images, adding/editing articles and requesting approval, plus a do-not list. No paid service or auth change was introduced.

## Remaining blockers and owner questions

See `publication-readiness-checklist.md` for the prioritized P0/P1 list and owner questions. Key blockers: owner release scope and final domain; verified product/regulatory data; image/document rights clearance; translation/publication approvals; scientific governance for any article release; production OAuth/branch protection decision; final production build/scan and quality gates.

## Verification run (local, 20 December 2026)

- `npm run check`: 0 errors, 0 warnings (150 files).
- `npm test`: 17 test files, 152 tests passed (includes new `tests/readiness-026.test.ts` and unchanged publication/preview/review suites).
- `npm run build:preview && npm run scan:dist:preview`: passed (28 pages, 0 approved media files published).
- `SITE_URL=https://ci-test.invalid BUILD_MODE=production npm run build:production` + `scan:dist:production`: passed (28 pages, admin shell excluded, 0 approved media files).
- `npm run build:editorial-preview`: passed (36 products, 18 articles).
- `npm run build:product-preview && verify:product-preview`: passed (12 pages, 10 detail, 12 fonts, 10 assets).
- `npm run build:knowledge-preview && verify:knowledge-preview`: passed (37 pages, 18 articles, 4 topics, 12 product pages, 12 fonts, 10 assets).
- `npm run build:review-025 && verify:review-025`: passed (50 pages, 103 files, 114 zip entries).
- `npm run build:readiness-026 && verify:readiness-026`: passed (18 product families, 6 deliverables). ZIP extracted to `/tmp/nikan-readiness-026-extract` and verified with `node scripts/verify-readiness-026.mjs`; `unzip -t` passed.
- `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities each.
- Checked `dist/` after production build: no readiness/owner-guide material found. Browser visual check was not run.

## Git safety

- Remote `main` was verified at `d990353a6bcba0ff73df9083f6cb0404b7c26247` before starting and is not modified by this branch.
- This branch is `dev/catalogue-readiness-026` created locally from `c1c8f1f9835a43ee20b0913d39b9fd8c3649129f`. The available push tool cannot guarantee branch-specific push (it targets `main`) and plain `git push` has no credentials, so per instructions **nothing was pushed**; the local commit is reported in the final handoff and `main` remains unchanged.
- No merge, deploy or publication was done.
