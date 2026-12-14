# Tasks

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
- Implemented premium bilingual homepage with all required sections.
- Added reusable header, footer and brand configuration.
- Added locally hosted Vazirmatn (Persian) and Inter (English) fonts.
- Ran security audit and documented findings.
- Updated AGENTS.md, TASKS.md and CHANGELOG.md.

## Phase 4 completed (CI stabilization)
- Created `dev/ci-stabilization` branch from `dev/platform-core`.
- Updated CI workflow to Node.js 24 (Astro requires Node.js >=22.23.4).
- Added `engines` field to `package.json` (Node.js >=22.23.4, npm >=9.6.5).
- Added `.nvmrc` pinning Node.js 24.
- Updated README and deployment docs with Node.js requirements.
- Verified `npm ci`, `npm run check`, `npm test`, `npm run build`, `npm run scan:dist`, `npm audit` and `npm audit --omit=dev`.

## Phase 3 completed (platform core)
- Created `dev/platform-core` branch from `dev/visual-design`.
- Upgraded Astro to 7.5.1 and Vitest to 5.1.2; zero audit vulnerabilities.
- Implemented bilingual page templates: products, categories, product detail, brands, brand detail, knowledge center, articles, standards, tools, glossary, downloads, about, international cooperation, contact.
- Added breadcrumbs, SEO metadata, structured data (Organization, Product, Article, BreadcrumbList), sitemap integration, robots.txt.
- Added content filtering helpers and tests.

## Next proposed tasks
- Finalize domain and update `site` configuration.
- Evaluate and configure a CMS.
- Add real approved content.
- Add end-to-end tests.
