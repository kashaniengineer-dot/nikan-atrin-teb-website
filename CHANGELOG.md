# Changelog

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
