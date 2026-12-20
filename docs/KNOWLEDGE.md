# Scientific Knowledge Center

## Overview

The bilingual Knowledge Center is an editorial scientific portal built on the existing content collections and the centralized fail-closed publication policy. It uses a refined publication layout (hairline rules, editorial lists, readable measure, restrained colour) rather than generic blog cards. All Persian pages are RTL and all English pages are LTR.

Public routes:

- Knowledge Center home: `/knowledge/`, `/en/knowledge/`
- Topic clusters: `/knowledge/topics/[slug]/`, `/en/knowledge/topics/[slug]/`
- Article directory: `/articles/`, `/en/articles/`
- Article detail: `/articles/[slug]/`, `/en/articles/[slug]/`
- Standards library: `/standards/`, `/en/standards/`
- Standard detail: `/standards/[slug]/`, `/en/standards/[slug]/`
- Technical glossary: `/glossary/`, `/en/glossary/`
- Glossary detail: `/glossary/[slug]/`, `/en/glossary/[slug]/`
- Scientific tools directory: `/tools/`, `/en/tools/`

Encouraged flow: Knowledge Center → topic cluster → article → related standards/glossary → topic cluster. Every page links back to the Knowledge Center sections.

## Architecture

- `src/lib/knowledge.ts`: pure helpers with no Astro runtime dependency:
  - table-of-contents building from rendered headings (`buildToc`), reading-time estimate (`estimateReadingMinutes`, `readingTimeLabel`) and copyable citation (`buildArticleCitation`). No fabricated authors, dates or identifiers are added.
  - topic slug/extraction and topic cluster aggregation (`topicSlug`, `extractTopics`, `buildTopicClusters`).
  - standards model (`buildKnowledgeStandard`): latest-history publication status, localized status labels, amendment/status history, reference verification dates, organization/topic/status filtering (`filterStandards`, `standardFacets`) and reference type/classification labels.
  - glossary model (`buildGlossaryTerm`, `glossaryBucket`, `glossaryAlphabet`, `sortGlossaryEntries`, `filterGlossaryTerms`, `findGlossaryTerm`): Persian/Arabic spelling normalization, Persian and Latin alphabetical buckets, related-term resolution to public entries only.
  - article directory summaries and tools (`buildArticleSummary`, `filterArticleSummaries`, `buildKnowledgeTool`).
- `src/lib/knowledge-content.ts`: public loaders built only on `getPublicCollection` and the approved-author gate. Author/reviewer profiles are shown only when the author record is published, publication-approved and identity-verified; missing fields stay hidden.
- `src/components/`:
  - `ArticleReader.astro`: article reading experience (byline, author/reviewer profiles, dates, reading time, sticky TOC, citation copy, safety notice, educational limitations, COI disclosure, figures, references, related resources, print note).
  - `TableOfContents.astro`: accessible heading navigation with `aria-current="location"` scroll highlighting.
  - `ReferenceList.astro`: reusable reference list with localized type/classification labels and source verification dates.
  - `ArticleDirectory.astro`, `StandardsBrowser.astro`, `GlossaryBrowser.astro`: progressive-enhancement directories using build-time public data only.
- `src/scripts/knowledge-client.ts`: minimal client JavaScript for citation copying, TOC highlighting, article search/topic filtering, standards search/filters and glossary normalized search/alphabet navigation.
- `src/content-schemas.ts`: article `figures` is an additive optional array using the existing image rights/approval schema. Approved article figures are included in the build-time media manifest (`src/lib/public-content.ts`).
- `src/styles/global.css`: knowledge styles and `@media print` rules for a print-friendly article layout.

## Article reading experience

- TOC is generated from the rendered Markdown headings (h2–h4) using Astro's built-in heading IDs, so anchors always match.
- Reading time is an estimate based on Markdown words (180 wpm Persian, 200 wpm English); it is presented as an estimate, not a scientific claim.
- Author/reviewer names, credentials, affiliation and ORCID appear only when recorded on approved author entries. No credentials are invented.
- Publication/revision dates, last/next scientific review, editorial approval record and COI disclosure come from the content entry.
- References show source title, organization, type/classification labels, source ID and source verification date.
- Related standards, articles, glossary terms and products are resolved only from public collections.
- Copy citation button copies a plain-text citation built from the article metadata and canonical URL; a status message confirms success or fallback instructions.
- Print layout hides site chrome, aside tools, related links and buttons, expands the article to one column and avoids page breaks inside figures.
- Markdown tables scroll inside the article without page overflow; figures are rendered only when the figure asset is publication-approved with valid rights.

## Standards library

- Search covers standard number/code, title, organization, edition, summary, localized status and topic labels.
- Filters: organization, topic category (`topicClusters`) and publication status (derived from the latest recorded `statusHistory` entry; not recorded when absent).
- Standard pages show edition, amendment history, status history, official source link, reference verification dates, last/next review dates and related scientific resources.
- Library and detail pages state that presence in the library does not mean a standard is a legal requirement in every country, and that copyrighted standard text is not reproduced.

## Glossary

- Search uses the shared Persian/Arabic normalization (`normalizeSearchText`): Arabic/Persian yeh/kaf variants, diacritics, tatweel, ZWNJ and Persian/Arabic digits, plus compact matching without spaces.
- Alphabetical navigation shows only letters present in public terms: Persian alphabet then Latin letters (for Persian pages), A–Z then digits (for English pages), then `#`.
- Related terms resolve to public glossary entries when a matching normalized term exists; otherwise they stay plain text. No page is invented.
- Detail pages include technical definition, author/reviewer, review dates, COI, references and related articles/standards/products.

## Imported article drafts (PROMPT-016 / PROMPT-017 / PROMPT-018 / PROMPT-020)

- Nine article pairs now have full Persian/English drafts in `src/content/articles/{fa,en}/`: A009 and A065 (revised from MANUS-007 at their existing IDs and paths), A012 and A029 (completed from MANUS-007 at their existing planning IDs and paths), A021 and A025 (from MANUS-005; A021 later revised from MANUS-010 in PROMPT-025, A025 unchanged in PROMPT-017), A001 (completed from MANUS-008 at its existing planning IDs and paths with all 14 references and related IDs A009/A012/A021/A025/A029/A065), and A002/A038 (added from MANUS-009 in PROMPT-020 with 9 and 15 references and related IDs A001/A038 and A002; future MANUS-009 link targets remain private).
- Every article keeps `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `originalLocale: fa`, `translationReviewStatus: not_started`, empty `figures`, no author, reviewers, verified reference records, editorial/translation approval or publication/review dates.
- Supplied scientific text, tables, FAQs, citations, limitations and numbered reference definitions are preserved. The supplied H1/SEO metadata block is stored in frontmatter (`title`, `description`, additive `primarySearchIntent` and `seo.title`/`description`/`keywords`, plus `sourcesCheckedAt` where supplied). Suggested original illustrations and figures are extracted to internal notes under `editorial/knowledge/MANUS-005-006/editorial-notes/` and `editorial/knowledge/MANUS-007/editorial-notes/`; MANUS-008 and MANUS-009 illustration/link suggestions stay only in the archived originals (`editorial/knowledge/MANUS-008/articles/`, `editorial/knowledge/MANUS-009/articles/`); MANUS-009 reference descriptions use supported quoted-title syntax and its roadmap-only source-register row is excluded from derived references. No figure asset is approved or created.
- Supplied originals, source-verification registers, change logs, specialist-review checklists, handoff note and illustration notes are preserved byte-for-byte under `editorial/knowledge/MANUS-005-006/`, `editorial/knowledge/MANUS-007/`, `editorial/knowledge/MANUS-008/` and `editorial/knowledge/MANUS-009/` (with normalized CSVs for parsing) outside public output. `docs/KNOWLEDGE_DRAFT_REVIEW.md` records MANUS-007/MANUS-008/MANUS-009 findings and retained unresolved review items; specialist review is not complete. A021 references [3] and [9] (same ISO/DIS record) are preserved unaltered for later reconciliation; A002 reference [9] is preserved though uncited in the supplied body. MANUS-008 R14 rows stay distinct for citations [12] (ISO 11607-1) and [13] (ISO 11607-2).
- The private editorial preview renders Persian RTL and English LTR draft article pages with scrollable tables, headings, blockquotes, lists, inline citations and numbered reference lists. It remains a separate local-only `.editorial-preview/` folder.

## Publication safety

- Every listing, directory, topic cluster, related link and media entry uses only `getPublicCollection`/`filterRelated`/`publicAssets` from the centralized policy.
- Drafts, unapproved translations, missing-reviewer or invalid-reference entries, unapproved standards/tools/glossary terms and unapproved figures are excluded from output, search data scripts and topic counts.
- Fixtures live only under `tests/fixtures/content` and load only with `CONTENT_TEST_FIXTURES=1`. They are clearly labelled as fixtures and are rejected in production mode.
- The Knowledge Center never renders unapproved scientific content in production builds.

## Fixture preview

Test-only fixture preview:

```bash
CONTENT_TEST_FIXTURES=1 BUILD_MODE=preview BUILD_OUT_DIR=tests/.tmp/knowledge-preview node node_modules/astro/bin/astro.mjs build
python3 -m http.server 3000 --directory tests/.tmp/knowledge-preview
```

Open:

- `http://localhost:3000/knowledge/` and `/en/knowledge/`
- `http://localhost:3000/articles/` and `/en/articles/`
- `http://localhost:3000/articles/fixture-approved-original-fa/` and `/en/articles/fixture-approved-translation-en/`
- `http://localhost:3000/articles/fixture-sterilization-workflow-fa/`
- `http://localhost:3000/standards/` and `/standards/fixture-standard-amended-fa/`
- `http://localhost:3000/glossary/` and `/glossary/fixture-glossary-autoclave-fa/`
- `http://localhost:3000/tools/` and `/en/tools/`

These preview pages are for layout and behavior review only and must not be deployed.

## Private bilingual offline preview (PROMPT-024)

- `npm run build:knowledge-preview` builds 37 offline HTML pages into git-ignored `.editorial-preview/knowledge-024/` and packages `NIKAN-Knowledge-024.zip` at the repo root. It uses a separate Astro config under `editorial/knowledge-preview/` (own empty `publicDir`, outside `src/`, `public/` and `dist/`) and pure Node helpers under `editorial/knowledge/` (`preview-data.mjs`, `markdown.mjs`), reading the nine existing bilingual article draft pairs directly from `src/content/articles/{fa,en}` without editing them.
- Pages: `index.html` (language chooser), `fa.html`/`en.html` (masthead, stats, private-draft notice, topic categories, local search, nine article cards, five product links, terminology note and safeguards), 18 localized article pages, 4 topic pages, 2 product index pages and 10 product detail pages. Every page carries Logo 06, a visible private/unapproved-draft banner and a `noindex` robots meta.
- Editorial features: topic navigation reuses the two existing `topicClusters` (`sterilization`, `cleaning`) as preview-only localized labels (not new scientific classifications); local classic-script search filters the nine article cards by normalized Persian/English text and topic with a live status region; responsive table wrappers (`role="region"`, `aria-label`, `tabindex="0"`); per-article table of contents and heading anchor links; clickable inline citation links and numbered reference lists with external URLs; related articles from explicit `relatedArticles` plus same-topic fallback; relevant product links only from the five existing private `PREVIEW_IMAGES` products, with explicit no-equivalent notes for A021/A025/A029 (no implied steam-indicator equivalence).
- Persian terminology in the PROMPT-024 preview was unified to «برس شست‌وشوی آندوسکوپی» and «برس شست‌وشوی کانولا» (plus «برس شست‌وشوی کولونوسکوپی» in the terminology note); PROMPT-025 now uses combined endoscope/colonoscope family titles and updated source product draft titles (see the PROMPT-025 section below). Mobile navigation uses native `<details>/<summary>`; internal links are relativized for `file://`; fonts (12 woff2 + licenses), Logo 06 PNG/WebP and favicon are copied locally; no remote requests, analytics, forms or server are used. Preview-only CSS also improves desktop and mobile footer spacing; global public CSS is untouched.
- The verifier re-checks every local `href`/`src`/`srcset`/CSS URL, anchor targets, language pairs, canonical image/logo/font hashes, draft/approval metadata absence, unified terminology, icon-free search markup, responsive tables, TOC/heading anchors, clickable references, related links, and an exact word-token comparison between each source article body (excluding reference definitions) and the rendered article HTML (excluding the reference list) to prove scientific text preservation. It also confirms hero/concept images and the MARGAL concept caption are never rendered in HTML.
- Limitations: no browser visual/keyboard pass, print preview, screen-reader audit or real PDF check was run here; checks are static HTML/CSS/link/hash/token checks. All nine article pairs remain unapproved drafts with pending specialist/bilingual review, unverified references/authors and unresolved A002 [9] / A021 [3]&[9] notes; nothing is published, approved, merged or deployed. Product preview references are limited to existing private product drafts and visuals.

## Limitations

- No real scientific content, author identities, references or media are published; collections remain empty until approved content exists.
- In production, empty article/standards/glossary/tools directory pages are `noindex` and excluded from the sitemap as before; the Knowledge Center home is also `noindex` and excluded from the sitemap when all four Knowledge collections are empty, and becomes indexable when approved content exists.
- Client-side Knowledge Center search/filtering runs only on public records embedded at build time; the site-wide unified search index (`/search-index/*.json`, `docs/SEARCH.md`) is built only from the same approved public loaders and includes approved articles, standards, glossary terms and tools.
- Topic cluster labels are displayed as recorded in content metadata; the site does not invent localized labels for arbitrary topic identifiers.
- Print layout was verified by stylesheet rules and markup; a real print-to-PDF visual pass is recommended before production.
- Sveltia CMS now exposes the optional article `figures` field (added in PROMPT-011) with localized alt text/caption, scientific illustration provenance, rights and publication approval; the CMS configuration is validated against the content schemas in `tests/cms-config.test.ts`.

## PROMPT-025 A021 revision and combined private review

- MANUS-010 originals are archived privately under `editorial/knowledge/MANUS-010/` (verified against the supplied `SHA256SUMS.txt`); suggested-illustration notes are internal files under `editorial/knowledge/MANUS-010/editorial-notes/`.
- Existing A021 FA/EN drafts were revised from the MANUS-010 articles with IDs, slugs, schema and gates unchanged. The reference list now has 13 entries labelled 1–8 and 10–14: duplicate [9] was removed, [3] is retained as the single ISO/DIS 11138-6 record and [14] (ISO 14937) was added. A002 reference [9] remains an open editorial item. Both A021 drafts remain `draft` with `publicationApproved: false` and `translationReviewStatus: not_started`.
- `npm run build:review-025` builds the combined private offline review (`.editorial-preview/review-025/`, 50 pages: `index.html` entry, 12 product pages, 37 knowledge pages) and `NIKAN-Review-025.zip`. In combined mode (`REVIEW_COMBINED=1`) each section links to the other, returns to `index.html`, and adds educational context links (A002 ↔ brush families, A038 ↔ surface residual protein test). Standalone product and Knowledge Center preview builds remain self-contained.
- The Knowledge product pages now show owner-provided facts (20 December 2026) with sensible column headers in a family-level table for the single-use/reusable endoscope-colonoscope brushes (including confirmed brush lengths 2300, 2500 and 2800 mm and double-ended design) and the surface residual protein test (Similar to ProCheck-C, not identical; neutral cleaning-quality monitoring copy). Private notes under `editorial/products/MARGAL-025/` hold proposed canonical grouping, the superseded old-size crosswalk, comparator-only values and pending details, which never appear in previews or public output.
