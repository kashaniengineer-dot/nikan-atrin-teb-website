# Security and Privacy

## Content and publication security

- Only approved public information enters the public build.
- The publication policy lives in one fail-closed module (`src/lib/publication.ts`) and is used by every public surface: listings, details, counterparts/hreflang, related links, downloads and the media manifest.
- Scientific items require identity-verified real authors, independent approved reviewers, verified/classified references, editorial approval records, COI disclosure and review dates. Translated items require approved translation review and matching approval records.
- Draft content, private sources, unapproved media and temporary test fixtures never enter the public build. Test fixtures (`CONTENT_TEST_FIXTURES=1`) are rejected in production mode.
- Source media is kept in `media/`, not `public/`; only assets listed by the build-time manifest are copied to `dist/media`, and the manifest is deleted.
- Raw HTML in Markdown is dropped by the Sätteri HAST plugin to reduce script-injection risk from CMS-authored content.
- Preview builds are `noindex`, have no canonical or sitemap, and robots disallow crawling. CI runs a mode-aware scan for preview and production outputs.
- No real patient data. No unapproved products or business development information. Real pilot records in `src/content` are drafts only and are proven absent from public output by `tests/content-pilot.test.ts` (production-mode build + scan).
- Private editorial preview (`npm run preview:editorial` / `scripts/editorial-preview.mjs`) writes a separate git-ignored `.editorial-preview/` folder and serves it on `127.0.0.1` only; it is not an Astro route, never enters `dist/`, public previews, search data or sitemaps, escapes all content, and is clearly banner-marked as private draft review. Do not deploy or share it publicly.
- Unified search uses build-time JSON indexes generated only from the centralized public loaders (`src/lib/search-content.ts`). Drafts, unapproved translations, unapproved/private assets, editorial-preview output and production fixtures never enter the index. Search runs client-side on public data only; the query is not sent to a server, the client renders results with DOM text APIs (no raw HTML injection), and empty production search pages are `noindex` and excluded from the sitemap. See `docs/SEARCH.md`.
- Search synonym groups and navigation keywords are repository configuration reviewed like code; they do not assert scientific equivalence or regulatory status.
- Catalogue search/filter/compare run only on already-public data. Expired regulatory verification is never rendered as current; unapproved documents/images are absent from public models and `dist/media`.
- Knowledge Center directories, topic counts, search data scripts and related links are built only from public entries; unapproved author/reviewer profiles and figures are excluded. Copy-citation and search/filter scripts run locally in the browser and send nothing to a server.
- Copyrighted standard text is not reproduced; pages link to official sources and state that presence is not a legal requirement in every country.
- The catalogue quotation basket and comparison store product-only data in browser localStorage (`nikan.catalogue.quotation.v1`, `nikan.catalogue.compare.v1`): no personal information, no server submission and no order/payment flow. Stored basket data is sanitized and capped (30 items, quantity 1–999).

## CMS and authentication security

- No passwords, OAuth secrets, tokens or private credentials are committed or placed in the browser bundle/config.
- The prototype config contains no `base_url` auth endpoint or client secret. Production OAuth is intentionally not finalized.
- The local Sveltia workflow uses Chromium's File System Access API to edit local files without a proxy server or credentials. It is not an authentication bypass; it requires local repository access and only edits local files.
- Sveltia requests a token/OAuth only on remote sign-in. Once production auth is approved: use a GitHub App / Sveltia Authenticator or OAuth flow, restrict write access, protect the production branch, require review, and never put secrets in `config.yml`.
- `/admin/index.html` is `noindex, nofollow`. The main CMS script is now pinned and self-hosted at `/admin/vendor/sveltia-cms-5.8.0.js` (MIT license and provenance/SHA-256 in `public/admin/vendor/`); `tests/cms-config.test.ts` verifies the hash, license, absence of CDN script tags in the shell, and absence of credentials/secrets.
- The self-hosted admin shell is not fully offline: Sveltia 5.8.0 still makes ancillary runtime requests to third-party endpoints (fonts via jsDelivr, package version metadata via unpkg, GitHub status). A strict CSP/offline deployment needs an allowlist or blocking review at the host/reverse proxy; the public site itself does not load these resources.
- The CMS cannot prove reviewer independence; Git branch protection and separated roles are required for production publication. Content collections use `publish: false`, editorial workflow `direct_publish: false`, and `allow_incomplete_drafts: false`; final publication is a reviewed Git merge.
- Secrets belong in environment configuration or the hosting provider, never in the repository.

## Scans and tests

`npm test` includes policy unit tests, catalogue model tests, unified search unit tests, CMS schema/bundle/payload tests and a full fixture integration build that asserts rejected cases are absent from output and only approved media is copied, including approved-only search indexes and accessible search pages. `npm run scan:dist:preview` and `scan:dist:production` check forbidden paths/tokens, internal links, JSON-LD, canonical URLs, reciprocal hreflang, x-default, sitemap child files and robots rules. Fixture preview builds (`tests/.tmp/catalogue-preview`, `tests/.tmp/search-preview`, `tests/.tmp/review-preview`, `tests/.tmp/knowledge-preview`) are local test output only and must not be deployed.

## Node.js version requirement

Astro 7.5.1 requires Node.js >=22.23.4. CI and local development use Node.js 24 LTS.

## Dependency audit

Prompt-012 verification commands: `npm audit`, `npm audit --omit=dev` (same commands as Prompt-009 used after `npm ci`).

Result at PROMPT-012 completion: 0 vulnerabilities in full audit and 0 vulnerabilities in production-only audit. Unified search added no new runtime or development dependency; it uses a dependency-free static index built from the existing public loaders. Prompt-009 result was also 0/0 (0/0 at Prompt-008 too).

Previous baseline (PROMPT-004): 13 vulnerabilities full / 8 production-only. PROMPT-005 remediation upgraded Astro to 7.5.1, Vitest to 5.1.2, `@astrojs/check` to 0.9.12, added sitemap, removed unused zod and added the `css-what` override, reaching 0/0.

Exposure notes:

- Static site output means no server runtime.
- Do not use Astro image optimization endpoint or AVIF processing with untrusted input.
- Do not run the development server on untrusted networks.
- Do not commit local CMS test edits or media without rights verification.
