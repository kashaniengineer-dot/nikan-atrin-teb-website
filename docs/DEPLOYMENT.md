# Deployment

## Target

Ordinary static shared hosting, such as Netafraz. Static files only; no serverless functions, no mandatory paid services.

## Requirements

- Node.js >=22.23.4 (Node.js 24 LTS recommended), npm >=9.6.5.

## Build commands

```bash
npm ci
npm run check
npm test

# Preview mode (noindex preview; safe for review)
npm run build:preview
npm run scan:dist:preview

# Production mode (requires an explicit domain/origin)
SITE_URL=https://example.com BUILD_MODE=production npm run build:production
SITE_URL=https://example.com BUILD_MODE=production npm run scan:dist:production
```

Production build fails without `SITE_URL` (or `PUBLIC_SITE_URL`). Test fixtures (`CONTENT_TEST_FIXTURES=1`) are rejected in production mode. Upload the contents of `dist/` to the hosting document root.

CI uses the designated test domain `https://ci-test.invalid` for production-mode verification only; it is not a real deployment target. Update `SITE_URL` to the approved final domain before a real production build.

## Output behaviour

- Preview: every public page is `noindex`, has no canonical, no sitemap, robots disallows crawling, and hreflang URLs are absolute.
- Production: indexable pages emit absolute self-referencing canonicals, reciprocal absolute hreflang, a page-local `x-default`, sitemap and allow-all robots. Noindex pages emit no hreflang and are excluded from the sitemap.
- Media: source files live in `media/` (not `public/`). A build-time manifest lists only approved referenced assets; the post-build hook copies them to `dist/media` and deletes the manifest. Unreferenced or unapproved files never enter `dist`.
- CMS: the source stays under `public/admin/` for local workflow use, but the unauthenticated `/admin/` shell, `config.yml` and vendor bundle are removed from production builds by a post-build hook and verified absent by the production scan. Production authentication is not finalized yet (see `docs/CMS_EVALUATION.md`); do not re-enable a public admin shell before OAuth and access controls are approved.
- Fonts: Vazirmatn and Inter woff2 files are self-hosted under `/fonts/` and declared once in the shared stylesheet. No external font CDN is used.
- URLs: pages use trailing-slash canonical URLs and internal links to avoid avoidable 301 redirects; configure the host to serve `/path/` directly.
- Knowledge Center: static pages with client-side search/filter/alphabet/citation-copy enhancement on public build-time data; no server search, external API or form submission. Approved article figures are copied via the media manifest.
- Unified search: static pages `/search/` and `/en/search/` fetch static JSON indexes `/search-index/fa.json` and `/search-index/en.json` generated at build time from approved public content only. No server process, external search API, paid service or analytics call is required; the index files are part of `dist/` and must be uploaded with the rest of the output. Queries run in the visitor's browser and are not sent to a server.
- Catalogue: static client-side search/filter/compare/basket only. Quotation basket data stays in the visitor's browser localStorage and is not submitted to any server; there is no pricing, order or payment endpoint.

## Hosting notes

- No server-side routing is required. If `/fa/` is requested, add a host redirect from `/fa/` to `/`.
- Configure redirects for stable URLs if needed.
- The CMS script is self-hosted from `/admin/vendor/`, so the admin shell no longer needs UNPKG for the main bundle. Sveltia 5.8.0 still makes ancillary runtime requests to third-party font/version/status endpoints (jsDelivr, unpkg, GitHub status); review them before a strict CSP or offline deployment. The selected auth endpoint will be required after production OAuth approval. Do not enable a live CMS on a public production domain before OAuth and branch protection are configured.
- The prototype `config.yml` branch is `dev/content-pilot`. After approval and merge, change it to the production branch and configure the auth `base_url` without committing any client secret.
- Do not deploy the local fixture preview directory (`tests/.tmp/search-preview` / `tests/.tmp/review-preview` / `tests/.tmp/catalogue-preview` / `tests/.tmp/knowledge-preview`), the private editorial preview (`.editorial-preview/`) or any `CONTENT_TEST_FIXTURES=1` build. Real draft records in `src/content` are excluded from public output by the publication gate, but the private editorial preview is for localhost review only and includes draft text.

## Security requirements

- Never put tokens, OAuth secrets or repository credentials in source files, `config.yml`, build args or the browser bundle.
- Do not deploy real scientific content before review records and approvals are complete.
- Never ask for or store personal information in the quotation basket; keep it product-only and local.
- Keep `npm audit` and `npm audit --omit=dev` clean.
