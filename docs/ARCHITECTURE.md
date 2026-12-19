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
2. `src/content-schemas.ts` holds the shared Zod schemas and `src/content.config.ts` imports them with custom glob IDs. Test fixtures can replace the content root only when `CONTENT_TEST_FIXTURES=1`.
3. `src/lib/publication.ts` is the single collection-aware, fail-closed policy for public visibility, review/approval records, authors/reviewers, references, translation origin/review, assets, standards metadata, products and related links.
4. `src/lib/public-content.ts` loads only public items and resolves contexts, counterparts, related entries, settings and approved media URLs.
5. Public pages consume only these helpers. `scripts/scan-dist.mjs` validates the resulting HTML/JSON/sitemap/robots in preview and production modes.

## Publication integrity

- Unknown collection names, missing context or missing locale/origin fields fail closed.
- Scientific collections (`articles`, `standards`, `glossary`, `tools`) require approved editorial status + approval record, identity-verified author, independent approved reviewers, verified/classified references, COI disclosure, and review dates; standards also require edition, organization, code and official URL.
- Translations require approved translation review and a matching approval record; there is no fallback to a weaker filter or to the other locale.
- Related links, counterparts and downloads use the same strict policy.
- Unified search (`docs/SEARCH.md`) builds static JSON indexes at build time from the same strict public loaders (`getPublicCollection`, `getCatalogue`, Knowledge Center loaders). It never indexes drafts, unapproved/private assets, editorial-preview output or production fixtures. Search runs entirely in the browser with no server or paid service.

## Rendering and media

- Markdown renders through Astro 7's Sätteri processor (`render(entry)` from `astro:content`), not the removed `entry.render()`.
- A Sätteri HAST plugin drops raw HTML nodes from Markdown so editor-inserted scripts are not emitted.
- Source media lives in `media/` (outside `public/`). A build-time route `/public-media.json` lists only approved assets referenced by public pages; the `astro:build:done` hook copies exactly those files into `dist/media` and deletes the manifest. Preview build mode is default; production mode requires `SITE_URL` and rejects fixtures.
- Approved brand identity assets are handled separately: the unmodified logo master stays in `media/brand/NIKAN-Logo.png` and is not copied to `dist`; cropped/resized derivatives, monogram icons, favicons and the social image are static approved assets under `public/brand/` and `/favicon.ico`. `src/components/BrandLogo.astro` renders the logo in the header, homepage brand panel and footer; `src/layouts/BaseLayout.astro` emits favicon, theme-colour and Open Graph/Twitter metadata. See `docs/DESIGN_SYSTEM.md`.

## Catalogue experience

- `src/lib/catalogue.ts` is the pure catalogue model: search normalization, filters, facets, localized labels/regulatory states, comparison selection and quotation basket helpers.
- `src/lib/catalogue-content.ts` maps public product/category/brand entries (through the centralized publication helpers) to localized catalogue products and lookups.
- Reusable components render the listing browser, product cards, product detail view, gallery, technical spec table and quotation basket; `src/scripts/catalogue-client.ts` provides minimal progressive enhancement for search/filter/compare/variant/gallery/basket behavior.
- Browser storage is product-only: comparison IDs under `nikan.catalogue.compare.v1` and quotation lines under `nikan.catalogue.quotation.v1`. No catalogue data is sent to a server and no personal information is stored.
- See `docs/CATALOGUE.md` for behavior, limits and fixture preview steps.

## Scientific Knowledge Center
- `src/lib/knowledge.ts` holds pure helpers: TOC from rendered headings, reading-time estimate, citation builder, topic clusters, standards status/search/facets, glossary normalization/alphabet/related-term resolution and article/tool summaries.
- `src/lib/knowledge-content.ts` maps public articles, standards, glossary and tools through the centralized policy; author/reviewer profiles require approved, published, identity-verified records.
- Reusable components render the editorial hub, topic clusters, article directory/reader (TOC, citation copy, references, figures, related resources), standards library/detail and glossary directory/detail; `src/scripts/knowledge-client.ts` adds minimal search/filter/copy/TOC enhancement on public data only.
- Optional article `figures` use the existing image rights/approval schema and are included in the build-time media manifest when approved.
- See `docs/KNOWLEDGE.md` for routes, behavior and fixture preview steps.

## Unified search

- `src/lib/search-text.ts`: normalization, tokenization, compact forms and keyword matching.
- `src/lib/search.ts`: pure record/index builder, synonym expansion, matching, ranking, grouping and keyboard helpers.
- `src/lib/search-synonyms.ts`: configurable scientific synonym groups and related concepts; distinct technologies are never merged as equivalents.
- `src/lib/search-navigation.ts`: extensible scientific navigation taxonomy (sterilization methods, monitoring methods, cleaning, sterile packaging, device reprocessing, standards) and domain classification.
- `src/lib/search-content.ts`: build-time locale index from approved public content only; consumed by `/search/`, `/en/search/` and `/search-index/{fa,en}.json`.
- `src/components/SearchExperience.astro` + `src/scripts/search-client.ts`: accessible search controls, grouped results, synonym notes, related separate searches, keyboard navigation and URL state.
- Empty production search pages are `noindex` and filtered from the sitemap. See `docs/SEARCH.md`.

## CMS

- Sveltia CMS prototype at `public/admin/index.html` + `public/admin/config.yml` (validated against the official schema).
- The pinned `@sveltia/cms@5.8.0` bundle is self-hosted at `public/admin/vendor/sveltia-cms-5.8.0.js` with MIT license, provenance README/SHA-256 and a matching official schema copy in `tests/schemas/` for CI validation.
- Collections: products, categories, brands, articles, standards, references, authors, glossary, tools, downloads; singleton: settings. Persian labels/hints, i18n `multiple_folders`, media in `media/`, editorial workflow PR stages.
- No credentials or OAuth secrets are in the browser bundle or config. Local workflow uses Chromium File System Access API without a proxy; production authentication is not finalized. The configured prototype branch is `dev/content-pilot`. Sveltia itself still makes ancillary runtime requests for fonts/version metadata/status; see `docs/SECURITY.md` and `docs/CMS_EVALUATION.md`.

## Real content pilot

- Real draft records live in `src/content` (MARGAL product families, draft brand/categories, scientific articles A001/A002/A038/A009/A012/A021/A025/A029/A065, plus the PROMPT-014/015 4A catalogue expansion: eleven families, the `4a` non-exclusive brand and three categories with field-level page evidence). The centralized publication gate excludes them from every public surface. Nine article pairs (A001, A002, A038, A009, A012, A021, A025, A029, A065) are complete drafts (18 drafts, all unapproved). Supplied article originals, source registers, change logs, specialist-review checklists, normalized CSVs and illustration notes live outside public output under `editorial/knowledge/MANUS-005-006/`, `editorial/knowledge/MANUS-007/`, `editorial/knowledge/MANUS-008/` and `editorial/knowledge/MANUS-009/`; review findings are in `docs/KNOWLEDGE_DRAFT_REVIEW.md`. Both homepages render through shared `HomePage.astro`/`HomeArtwork.astro` components using public-only loaders; `site-navigation.ts` hides empty destinations from header/footer links.
- Raw 4A catalogue source material lives outside `public/` under `media/source/4A/`; only referenced approved product media can be copied to `dist/media`. All 4A image/document assets remain `publicationApproved: false` in this pilot, so even if a product were later published, its assets would stay unapproved until explicitly reviewed.
- `scripts/editorial-preview.mjs` builds a private local-only HTML preview in git-ignored `.editorial-preview/` from real drafts; it is deliberately separate from Astro routes and the public build. Article previews use RTL for Persian and LTR for English and render safe Markdown tables, headings, citations and reference lists. See `docs/CONTENT_PILOT.md`.
- The article `figures` field is exposed in the Sveltia CMS form with localized caption/alt, illustration provenance, rights and approval.

## Build and CI

- `npm run check`, `npm test` (unit + catalogue/CMS schema tests + search tests + real-draft content-pilot tests + fixture integration build), preview build/scan, production-mode test build/scan (`https://ci-test.invalid`), and both audits run in GitHub Actions. Test files run sequentially to protect the shared `.astro` content store during build-based tests.
- Output scanning is mode-aware and fails on forbidden paths/tokens, broken internal links, page links without trailing slashes, missing local assets in HTML `src`/`srcset`/inline CSS and emitted CSS `url()`/`@import`, missing canonicals, bad hreflang/x-default, sitemap mismatch/leaks, production admin-shell presence, or preview indexability.

## Hosting

Static files only; no serverless functions, paid service or proprietary hosting dependency. The unauthenticated `/admin` shell is excluded from production builds (source remains under `public/admin/` for local CMS workflow) and requires production auth configuration before any live use. Self-hosted woff2 fonts live under `/fonts/`; public pages use trailing-slash canonical URLs and links.
