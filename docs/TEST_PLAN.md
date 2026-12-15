# Test Plan

## Automated checks

Run in CI and before committing:

- `npm ci`: clean lockfile install.
- `npm run check`: Astro/TypeScript type checking.
- `npm test`: Vitest unit tests + fixture integration build test.
  - `tests/publication.test.ts`: fail-closed policy unit cases (drafts, unapproved/archived, unknown collections, translation origin/review, reviewers, references, approvals, COI/review dates, standards fields, assets, counterpart fallback).
  - `tests/publication-integration.test.ts`: builds a fixture content tree with `CONTENT_TEST_FIXTURES=1` into an isolated `BUILD_OUT_DIR` and asserts:
    - approved original and approved translation are generated with reciprocal absolute hreflang and page-local x-default;
    - raw HTML/script in Markdown is dropped and Astro 7 `render(entry)` renders Markdown;
    - unapproved translation is absent and the Persian original does not link to it as counterpart;
    - missing reviewer, invalid reference, private draft, unapproved standard/tool/product are absent everywhere in the output;
    - downloads listing and product pages include only approved assets;
    - `dist/media` contains only approved media, no unpublished files, and `public-media.json` is removed;
    - related links contain only public entries.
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
- Broken internal links.
- Absolute canonicals and expected origin in production; mandatory canonical for indexable pages; no canonical in preview.
- Reciprocal hreflang targets exist and are indexable; self hreflang points to the page; noindex pages emit no hreflang; x-default points to a language alternate of the same page, never the homepage for deep pages.
- Sitemap index child files exist, every sitemap URL has a generated indexable page, consistent host/origin, indexable pages are present, noindex pages are absent.
- Preview has no sitemaps, disallows crawling and marks all public pages `noindex`.
- Production robots allows crawling and declares the expected sitemap URL.
- Admin page is noindex and exempt from public-page preview hreflang checks.

## CMS prototype checks

Automated/observed during PROMPT-008:

- `/admin/config.yml` parsed as YAML and validated against the official Sveltia CMS JSON schema (`valid: true`).
- The admin page loaded Sveltia CMS from the local dev server on port 3000 behind the chat preview host.
- In a browser context with `fa-IR` locale, the CMS rendered `lang="fa" dir="rtl"`, Persian navigation and Persian collection labels, with all 10 collections and the settings singleton listed.
- Opening the new product form showed Persian labels/help, author/relation fields, the locale switcher (`Persian`) and only Save/menu controls (no publish control).
- The test was run with a temporary `test-repo` backend copy to inspect the UI without authentication; the tracked `config.yml` was restored to the GitHub backend afterwards.
- The local `Work with Local Repository` file-picker flow was not exercised in the cloud browser (the remote preview is not a localhost Chromium secure context). Manual local steps are documented below.

Manual local CMS checks:

1. Run `npm run dev` and open `http://localhost:4321/admin/index.html` in Chromium (Chrome, Edge or Brave).
2. Confirm Persian/RTL UI is selected from browser language or application settings.
3. Choose **Work with Local Repository**, select the project root, and confirm existing content loads without authentication, credentials or an auth proxy.
4. Open a product form and fields, then inspect a test edit with `git diff`; use a disposable branch or discard local edits so test content is not committed.
5. Confirm production OAuth is not configured yet; do not enter real credentials into any test page.

## Future

- End-to-end tests against a stable preview URL.
- Schema validation script for CMS config in CI.
- Lighthouse/Web Vitals after a real domain exists.
