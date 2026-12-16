# SEO Specification

- Crawlable static HTML.
- Semantic HTML and accessible navigation.
- Unique localized titles and meta descriptions.
- Canonical URLs.
- Reciprocal hreflang for approved translations.
- XML sitemap for approved public pages only.
- Robots configuration.
- Breadcrumb navigation.
- Valid Organization, Product, Article and BreadcrumbList structured data when applicable.
- No fictional prices, offers, reviews, ratings or availability.
- Internal linking architecture.
- Optimized responsive images.
- Stable URLs and redirect strategy.
- No indexable placeholder pages.
- Target LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1, subject to real-world verification.
- The `site` value in `astro.config.mjs` must be updated to the final domain before production.
- Search pages (`/search/`, `/en/search/`) are normal crawlable bilingual pages with self-canonical and reciprocal hreflang when approved public content exists. When the production search index is empty they are `noindex`, emit no hreflang and are filtered from the sitemap. Search index JSON endpoints are data files, not HTML pages, and are not added to the sitemap.
