# Security and Privacy

## Content and publication security

- Only approved public information enters the public build.
- The publication policy lives in one fail-closed module (`src/lib/publication.ts`) and is used by every public surface: listings, details, counterparts/hreflang, related links, downloads and the media manifest.
- Scientific items require identity-verified real authors, independent approved reviewers, verified/classified references, editorial approval records, COI disclosure and review dates. Translated items require approved translation review and matching approval records.
- Draft content, private sources, unapproved media and temporary test fixtures never enter the public build. Test fixtures (`CONTENT_TEST_FIXTURES=1`) are rejected in production mode.
- Source media is kept in `media/`, not `public/`; only assets listed by the build-time manifest are copied to `dist/media`, and the manifest is deleted.
- Raw HTML in Markdown is dropped by the Sätteri HAST plugin to reduce script-injection risk from CMS-authored content.
- Preview builds are `noindex`, have no canonical or sitemap, and robots disallow crawling. CI runs a mode-aware scan for preview and production outputs.
- No real patient data. No unapproved products or business development information.
- No public search index is generated. A future index must use the publication helpers.

## CMS and authentication security

- No passwords, OAuth secrets, tokens or private credentials are committed or placed in the browser bundle/config.
- The prototype config contains no `base_url` auth endpoint or client secret. Production OAuth is intentionally not finalized.
- The local Sveltia workflow uses Chromium's File System Access API to edit local files without a proxy server or credentials. It is not an authentication bypass; it requires local repository access and only edits local files.
- Sveltia requests a token/OAuth only on remote sign-in. Once production auth is approved: use a GitHub App / Sveltia Authenticator or OAuth flow, restrict write access, protect the production branch, require review, and never put secrets in `config.yml`.
- `/admin/index.html` is `noindex, nofollow`. The CMS script loads from UNPKG; if a strict CSP or offline requirement applies, self-host a pinned bundle in a future task.
- The CMS cannot prove reviewer independence; Git branch protection and separated roles are required for production publication.
- Secrets belong in environment configuration or the hosting provider, never in the repository.

## Scans and tests

`npm test` includes policy unit tests and a full fixture integration build that asserts rejected cases are absent from output and only approved media is copied. `npm run scan:dist:preview` and `scan:dist:production` check forbidden paths/tokens, internal links, JSON-LD, canonical URLs, reciprocal hreflang, x-default, sitemap child files and robots rules.

## Node.js version requirement

Astro 7.5.1 requires Node.js >=22.23.4. CI and local development use Node.js 24 LTS.

## Dependency audit

Prompt-008 verification commands: `npm ci`, `npm audit`, `npm audit --omit=dev`.

Result at PROMPT-008 completion: 0 vulnerabilities in full audit and 0 vulnerabilities in production-only audit. No new runtime dependency was added beyond the Sätteri markdown integration already installed for Astro 7 rendering; `@astrojs/markdown-satteri@0.5.0` is a direct dependency.

Previous baseline (PROMPT-004): 13 vulnerabilities full / 8 production-only. PROMPT-005 remediation upgraded Astro to 7.5.1, Vitest to 5.1.2, `@astrojs/check` to 0.9.12, added sitemap, removed unused zod and added the `css-what` override, reaching 0/0.

Exposure notes:

- Static site output means no server runtime.
- Do not use Astro image optimization endpoint or AVIF processing with untrusted input.
- Do not run the development server on untrusted networks.
- Do not commit local CMS test edits or media without rights verification.
