# Architecture

## Approach

- Astro 7 with TypeScript strict mode, static HTML generation (`output: static`).
- Minimal client-side JavaScript.
- Git-based content management; CMS is an editor UI over the same content files.
- Deployable to ordinary static shared hosting with no serverless functions.

## Internationalization and URLs

- Default locale: `fa` (Persian, RTL). Second locale: `en` (English, LTR).
- Root `/` is Persian canonical; `/en/` is English; `/fa/` is not generated.
- Content IDs are `<locale>/<slug>` (from the content loader); public URLs use `entrySlug(entry)`.
- `contentId` links equivalent translations. Every localized entry declares `originalLocale` and `isTranslation`.
- Canonical and hreflang are absolute in both preview and production.
- Preview: `noindex`, no canonical, no sitemap, robots disallow, absolute hreflang kept.
- Production: indexable pages have self-canonical, reciprocal hreflang and a page-local `x-default`; noindex pages emit no hreflang and are absent from sitemap/robots crawling.

## Content pipeline

1. Markdown/YAML content in `src/content/<collection>/<locale>/<slug>.md` (localized) or `src/content/<collection>/<slug>.md` (flat: authors, references), plus `src/content/settings/site.yml`.
2. `src/content.config.ts` validates schemas with `astro/zod` and custom glob IDs. Test fixtures can replace the content root only when `CONTENT_TEST_FIXTURES=1`.
3. `src/lib/publication.ts` is the single collection-aware, fail-closed policy for public visibility, review/approval records, authors/reviewers, references, translation origin/review, assets, standards metadata, products and related links.
4. `src/lib/public-content.ts` loads only public items and resolves contexts, counterparts, related entries, settings and approved media URLs.
5. Public pages consume only these helpers. `scripts/scan-dist.mjs` validates the resulting HTML/JSON/sitemap/robots in preview and production modes.

## Publication integrity

- Unknown collection names, missing context or missing locale/origin fields fail closed.
- Scientific collections (`articles`, `standards`, `glossary`, `tools`) require approved editorial status + approval record, identity-verified author, independent approved reviewers, verified/classified references, COI disclosure, and review dates; standards also require edition, organization, code and official URL.
- Translations require approved translation review and a matching approval record; there is no fallback to a weaker filter or to the other locale.
- Related links, counterparts and downloads use the same strict policy.
- No public search index exists in this repository. Any future index must consume only the strict helpers.

## Rendering and media

- Markdown renders through Astro 7's Sätteri processor (`render(entry)` from `astro:content`), not the removed `entry.render()`.
- A Sätteri HAST plugin drops raw HTML nodes from Markdown so editor-inserted scripts are not emitted.
- Source media lives in `media/` (outside `public/`). A build-time route `/public-media.json` lists only approved assets referenced by public pages; the `astro:build:done` hook copies exactly those files into `dist/media` and deletes the manifest. Preview build mode is default; production mode requires `SITE_URL` and rejects fixtures.

## CMS

- Sveltia CMS prototype at `public/admin/index.html` + `public/admin/config.yml` (validated against the official schema).
- Collections: products, categories, brands, articles, standards, references, authors, glossary, tools, downloads; singleton: settings. Persian labels/hints, i18n `multiple_folders`, media in `media/`, editorial workflow PR stages.
- No credentials or OAuth secrets are in the browser bundle or config. Local workflow uses Chromium File System Access API without a proxy; production authentication is not finalized.

## Build and CI

- `npm run check`, `npm test` (unit + fixture integration build), preview build/scan, production-mode test build/scan (`https://ci-test.invalid`), and both audits run in GitHub Actions.
- Output scanning is mode-aware and fails on forbidden paths/tokens, broken links, missing canonicals, bad hreflang/x-default, sitemap mismatch/leaks, or preview indexability.

## Hosting

Static files only; no serverless functions, paid service or proprietary hosting dependency. The `/admin` static page is present but requires production auth configuration before live use.
