# Architecture

## Approach
- Astro with TypeScript strict mode.
- Static HTML generation (`output: static`).
- Minimal client-side JavaScript.
- Git-based content management.
- Deployable to ordinary static shared hosting.

## Internationalization
- Default locale: `fa` (Persian, RTL).
- Second locale: `en` (English, LTR).
- Independent localized URLs.
- Stable content IDs connect equivalent translations.
- No placeholder translations as public indexable pages.

## Final URL strategy (PROMPT-004)
- Root `/`: Persian (default locale), canonical.
- `/en/`: English.
- `/fa/`: not generated as a separate page. Persian content is canonical at `/`. Hosting-level redirect from `/fa/` to `/` is recommended to avoid duplicate indexable pages.
- `prefixDefaultLocale: false` is retained.
- `hreflang` reciprocal links connect `/` and `/en/`.

## Content management
- Astro Content Collections with Zod validation.
- Collections: products, categories, brands, standards, authors, articles, glossary, tools.
- Draft, published and archived states.
- Separate commercial availability and publication approval.

## Build-time safeguards
- Only published and approved content enters the public build.
- Unreviewed drafts are filtered before rendering.
- A scan script checks the generated output for forbidden tokens.

## Hosting
- Static files only.
- No mandatory paid services, serverless functions or proprietary hosting dependencies.
