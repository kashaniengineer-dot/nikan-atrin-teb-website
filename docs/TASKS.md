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

## Next proposed tasks / owner actions
- Company approval of Sveltia CMS and the proposed editorial roles.
- Set final production domain and update `SITE_URL`/`site`.
- Configure production GitHub auth (GitHub App/OAuth) and branch protection; change CMS branch from `dev/content-management` to production branch after merge.
- Add real approved product/scientific content and media only after review; keep fixtures out of normal content.
- Add end-to-end tests after a stable preview URL exists.
- Optional CMS hardening: self-host pinned Sveltia bundle, schema validation in CI, CSP.
