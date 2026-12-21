# Content Model

Content lives in `src/content/<collection>` with Zod schemas in `src/content-schemas.ts`, imported by `src/content.config.ts`. Test-only fixtures live in `tests/fixtures/content` and are loaded only when `CONTENT_TEST_FIXTURES=1`; they are rejected in production mode.

Real draft pilot records live in `src/content` (see `docs/CONTENT_PILOT.md`): seven bilingual MARGAL product families, the `margal` brand (`current_exclusive`) and three categories; eleven bilingual 4A catalogue-pilot product families, the `4a` brand (`current_nonexclusive`) and three categories (`sterilization-packaging`, `sterilization-indicator-tapes`, `chemical-indicators`); plus seven bilingual scientific article records (six full draft pairs A009, A012, A021, A025, A029, A065 and the A001 editorial plan). All are `status: draft` with `publicationApproved: false` and stay out of public output until owner-supplied data and approvals exist. Article originals, source registers, change logs, specialist-review checklists and illustration notes are preserved byte-for-byte under `editorial/knowledge/MANUS-005-006/` and `editorial/knowledge/MANUS-007/` (outside public output); review findings are in `docs/KNOWLEDGE_DRAFT_REVIEW.md`. MARGAL records contain only confirmed names/categories; 4A records add only catalogue-documented facts with source-page evidence and unapproved media. Biological indicators are excluded from NIKAN's commercial catalogue. Historical IRC records are not treated as current approval, and no regulatory identifier is added without an owner-supplied verified mapping.

## Common publication fields

- `contentId`: stable ID connecting translations (preserved; not renamed).
- `locale`: `fa` or `en` (localized collections).
- `status`: `draft`, `published` or `archived`.
- `publicationApproved`: boolean; explicit publication approval, separate from review and commercial fields.
- `originalLocale`: required on all localized entries.
- `isTranslation`: required boolean; translations need approved translation review.
- `translationReviewStatus`: `not_started`, `in_review` or `approved`.
- `translationApproval`: optional `{ sourceLocale, targetLocale, approvedBy, approvedAt, notes? }`; required and validated for translations.
- `seo`: optional localized title, description and canonical path.

Entry IDs include the locale (`fa/<slug>`, `en/<slug>`); public URLs use the filename slug via `entrySlug(entry)`. Files are stored under `<collection>/<locale>/<slug>.md`, matching Sveltia `multiple_folders`.

## Scientific governance fields

Used by `articles`, `standards`, `glossary` and `tools`:

- `author`: string reference to an approved identity-verified author.
- `reviewers`: array of at least one independent approved reviewer.
- `references`: array of verified source records with source ID, classification and URL (or references resolved from the approved `references` collection).
- `editorialStatus`: `draft`, `in_review` or `approved`.
- `editorialApproval`: `{ approvedBy, approvedAt, notes? }`.
- `conflictsOfInterest`: required disclosure text.
- `lastReviewedAt`, `nextReviewAt`: ISO dates.
- `topicClusters`: string array.
- `relatedArticles`, `relatedProducts`, `relatedGlossary`, `relatedStandards`: stable reference arrays.

Fields needed only for publication are optional in the schema so incomplete CMS drafts can exist, but the fail-closed publication gate rejects any public item that lacks complete values.

## Collections

### Products

Stable product ID, localized name/description, brand, manufacturer, category/subcategory, variants, images, documents, related products/articles/standards/glossary, commercial availability, regulatory verification and publication approval.

Variant fields: REF, GTIN, IRC, IMD, dimensions (key/value), technical attributes, country of manufacture, applicable sterilization methods, `evidence` (field/page pairs citing the catalogue page), commercial availability and per-variant regulatory verification. Product-level optional `sourceDocument` and `evidence` fields record the source title and exact page for each documented field; both are additive and default safely for existing records. IRC numbers and historical status are not proof of a currently valid license. Regulatory details are displayed only when verification is present and not expired/not verified; past `expiresAt` overrides a stored `verified` status and is shown as expired/not current. Commercial availability is localized and displayed separately from regulatory verification.

The public catalogue model maps only public entries, resolves brand/category IDs to localized names, and never adds pricing, stock, certification or compatibility claims. Quotation basket/compare state is client-local browser storage only (not content); see `docs/CATALOGUE.md`.

Image/document asset fields: URL, alt/title, provenance, rights (`holder`, `license`, `classification`, `verifiedAt`) and `publicationApproved`. Unapproved assets are never copied to `dist`.

### Categories

Localized name, description, optional parent, SEO and publication fields.

### Brands

Localized name, precise relationship type (`current_nonexclusive`, `current_exclusive`, `former`, `historical`, `own_manufactured`), optional official website, notes and publication fields. `own_manufactured` is an additive option for future NIKAN own-manufactured product brands; existing brand records are unchanged. Imported products continue to use the existing brand relationship types plus optional `manufacturer` and variant `countryOfManufacture`.

### Articles

Localized title, description, Markdown body (compact `body` field), publication/update dates, standards cited, optional `figures` (approved image array with optional localized caption, alt text, scientific illustration provenance and rights), safety notice, educational limitations, additive `primarySearchIntent` and `sourcesCheckedAt` metadata, `seo` (optional `title`, `description`, `canonicalPath` and additive `keywords` array), scientific governance fields and publication fields. Markdown renders through Astro 7's Sätteri `render(entry)` and raw HTML nodes are dropped by a HAST plugin. Only publication-approved figures with valid rights are shown and copied into `dist/media`. Reading time and TOC are derived from the Markdown body/headings at build time and are not stored fields. The Sveltia CMS article form exposes `figures` with localized `caption`/`alt`, `provenance`, rights (`holder`, `license`, `classification`, `verifiedAt`, `notes`) and `publicationApproved`, and the additive article search/SEO metadata fields. Imported drafts keep suggested illustrations only as internal editorial notes, never as approved figures.

### Standards

Code, title, organization, edition, preferred `officialUrl` (legacy `url` retained), summary, amendments (`id`, `title`, `date`, `url`), status history (`status`, `date`, `note`), SEO, scientific governance and publication fields.

### Glossary

Term, definition, related terms, SEO, scientific governance and publication fields.

### Tools

Title, description, tool type, SEO, scientific governance and publication fields.

### Authors and reviewers

Real identity fields: stable ID, name, credentials, affiliation, bio, `identityVerified`, optional ORCID (format validated), roles (`author`, `reviewer`), status and publication approval.

### References

Reusable source library: stable ID, source ID, title, official URL, type, classification, organization, publication date, verification date, status and publication approval. References not approved/verified cannot authorize scientific publication.

### Downloads

Localized document metadata: title, description, file URL, file type, document type, version, rights, related products/articles, SEO and publication fields. Files are served from `/media/` only when approved and referenced.

### Settings

Singleton `src/content/settings/site.yml` (top-level `site:` map) for site names, taglines, verified contact email, default OG image and social links. The settings schema is available for future layout consumption; pages still use existing brand constants where unchanged.

## Rules

- Unknown information stays unknown; never fill gaps with plausible guesses.
- Commercial availability and publication approval are separate.
- The unified search index (`/search-index/fa.json`, `/search-index/en.json`) is generated at build time only through the centralized public helpers (`src/lib/search-content.ts`); it indexes approved public records and never drafts, unapproved translations, private assets, editorial-preview output or production fixtures. See `docs/SEARCH.md`.
- Preserve existing IDs and fields; new fields are additive with defaults where safe.

## V1.0 launch additions (PROMPT-027)
- Product records add optional `catalogueCode` (confirmed catalogue-level code only when supplied by the manufacturer/owner; no invented code) and regulatory verification status `owner_confirmed` for owner-confirmed IRC spreadsheet matching of 4A CSSD products. This status is documented as owner-confirmed evidence, not independent regulatory verification, and does not extend to unmatched products or other brands. The complete 4A catalogue PDF and all regulatory spreadsheets remain private.
- Company contact data used across contact/about pages, header/footer, metadata, Organization structured data and product quotation links is centralized in `src/lib/company.ts`. Product WhatsApp links are prefilled with product names and confirmed codes; no contact form, payment or backend is used.
- Launch records (13 bilingual product families) are published with approved translations/assets; records listed in `editorial/release-027/release-approval-checklist.md` remain draft/unapproved. All nine bilingual article pairs remain drafts and unchanged; the Knowledge Center is not required for the initial launch and no unapproved article is public.

