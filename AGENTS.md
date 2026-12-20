# AGENTS.md

## Project
Nikan Atrin Teb international medical equipment and sterilization knowledge platform.

## Rules for automated agents
- Do not publish unreviewed scientific content.
- Do not invent specifications, certificates, approvals, regulatory status, citations, reviewer identities or medical claims.
- Do not enter real patient data, secrets, tokens or private credentials in source, CMS config, browser code or commits.
- Do not create external accounts, purchase services or finalize production OAuth without explicit approval.
- Do not change production data, deploy publicly or merge into `main` without explicit approval.
- Keep the site static. Avoid serverless functions and paid services.
- Preserve Persian RTL and English LTR behavior.
- Keep categories and brands data-driven through content collections.
- Keep the visual identity consistent with `docs/DESIGN_SYSTEM.md`; do not redesign without approval.
- Preserve the owner-approved NIKAN Logo Design 06 exactly. The unmodified master is `media/brand/NIKAN-Logo.png`; derived web/favicon/social assets in `public/brand/` and `public/favicon.ico` may only be cropped or proportionally resized. Never redraw, recolour, regenerate, mirror or substitute the logo, do not claim raster assets are vector, keep the logo on white/off-white backing, and never modify MARGAL's independent identity.
- Keep 4A as a `current_nonexclusive` representation within the confirmed CSSD scope; never describe NIKAN as the exclusive distributor of 4A. Use only the supplied official 4A catalogue for product facts and cite the printed catalogue page in `sourceDocument`/`evidence`; keep raw catalogue files under `media/source/` (never `public/`) and never publish the complete PDF. Do not assign sterilization methods to tape without indicator or copy gusset-reel methods from flat reels. Do not add biological indicators to NIKAN's commercial catalogue. Keep chemical-indicator types and sterilization methods separate; do not invent cycle parameters, approvals or compatibility. Do not add regulatory identifiers from the expired historical IRC export until the owner supplies an approved, verified mapping.
- Use only the centralized publication helpers in `src/lib/publication.ts` and `src/lib/public-content.ts` for every public surface (listings, details, hreflang/counterparts, related links, downloads, media).
- Do not weaken the fail-closed policy, translation rules or scientific governance checks to make content appear.
- Never put fixtures in `src/content`; test fixtures live only under `tests/fixtures` and load only with `CONTENT_TEST_FIXTURES=1`. They must never enter normal or production builds.
- Use the pure catalogue model in `src/lib/catalogue.ts` and public loaders in `src/lib/catalogue-content.ts`; do not bypass publication helpers or invent product specs, pricing, stock, certifications or compatibility claims.
- Keep commercial availability separate from regulatory verification. Treat past `expiresAt` as expired and never present it as current verification.
- Keep the quotation basket free of personal information and limited to the documented product-only browser storage fields; comparison is limited to 3 unique products.
- Keep Persian RTL and English LTR catalogue behavior in parity, with reusable components and minimal client JavaScript.
- Keep source media in `media/`, not `public/`; only approved referenced assets may be published. Approved static brand identity assets (the NIKAN logo derivatives, favicons and social image) are the documented exception and live under `public/brand/` and `/favicon.ico`.
- Use the pure Knowledge Center helpers in `src/lib/knowledge.ts` and public loaders in `src/lib/knowledge-content.ts`; never show unapproved articles, standards, glossary terms, tools, author/reviewer profiles or figures.
- Do not invent author credentials, reading claims, references, standard statuses, localized topic labels or legal-requirement claims. Do not reproduce copyrighted standard text; always keep the not-a-legal-requirement-in-every-country and educational-limitations notes where applicable.
- Keep Persian RTL and English LTR Knowledge Center pages in parity with reusable components and minimal client JavaScript; approved article figures must pass the media manifest.
- Do not add raw HTML rendering back into Markdown without sanitization.
- Preserve existing content IDs and fields; add fields compatibly.
- The Sveltia prototype must stay credential-free. Production auth is a documented blocker; do not insert `base_url`, tokens or OAuth secrets.
- Keep CMS Persian labels/help and required publication fields intact when editing `public/admin/config.yml`. Validate config against the Sveltia schema after edits.
- Keep the Sveltia CMS bundle pinned and self-hosted under `public/admin/vendor/` with its license/provenance README and hash assertion in `tests/cms-config.test.ts`; keep the matching official schema copy under `tests/schemas/`. Update all three together when upgrading.
- Do not commit temporary CMS backend configs or test-repo edits; they are for disposable browser validation only.
- Run `npm run check`, `npm test`, preview build + scan and production-mode test build + scan with an explicit test domain before committing core changes. Run `npm audit` and `npm audit --omit=dev`.
- Update documentation (`docs/`, `AGENTS.md`, `TASKS.md`, `CHANGELOG.md`) for workflow or content-model changes.
- Real draft product/editorial records may live in `src/content` only as `status: draft` with `publicationApproved: false`; never invent product specifications, identifiers, media, claims, article authors/reviewers or references for them. Keep supplied article originals, source registers and specialist-review checklists in `editorial/knowledge/` (outside public output), preserved byte-for-byte; record review findings honestly in `docs/KNOWLEDGE_DRAFT_REVIEW.md`, do not claim specialist review is complete, do not silently alter technical claims, and keep suggested illustrations as internal editorial notes only — never as approved figures.
- Keep the private editorial preview (`scripts/editorial-preview.mjs` -> git-ignored `.editorial-preview/`, localhost only) separate from Astro builds, `dist/`, public previews, search indexes and sitemaps; never weaken the publication policy to render drafts publicly.
- Keep the private product preview (`editorial/product-preview/`, `editorial/products/preview-data.mjs`, `scripts/product-preview.mjs` -> git-ignored `.editorial-preview/products-023/` and private `NIKAN-Products-023.zip`) outside `src/pages`, `public/`, `dist/`, search indexes and sitemaps. Never add preview routes, supplied MARGAL candidate photos, supplied 4A/MARGAL visuals or preview mappings to public output. Use the single private image mapping `PREVIEW_IMAGES` (asset, localized alt, kind, source and approval status defaulting to `unapproved`); replacing an asset file never grants approval. Keep supplied visual originals under `editorial/products/visuals-023/`. Treat supplied MARGAL photo filenames as owner-described candidate associations pending confirmation of exact model, rights and approval; never upscale, crop tips, remove marks, generate product photos, embed source PDFs/confidential paths/IRC/internal notes, or substitute cannula/colonoscope images. The MARGAL concept artwork is a packaging design study only, shown once below the private collection with its visible localized caption and never presented as a real product photo. Replacing the public decorative homepage hero SVG with the 4A reel photograph is pending owner approval and must not be changed in public pages.
- Keep the unified search index built at build time only through the centralized public helpers (`src/lib/search-content.ts` -> `getPublicCollection`/`getCatalogue`/Knowledge Center loaders); never index drafts, unapproved or private assets, internal documents, editorial-preview output or test fixtures into production search indexes.
- Keep scientific synonym groups in `src/lib/search-synonyms.ts` as language/spelling/abbreviation aliases only. Never merge distinct technologies as equivalents (for example VH2O2/VHP vs gas plasma, Bowie-Dick vs PCD vs helix, chemical vs biological indicators); show related concepts as separate searches with a non-equivalence notice.
- Keep the scientific navigation taxonomy extensible in `src/lib/search-navigation.ts`; do not hardcode subject areas in components or client code. Navigation keywords are aids, not scientific classifications.
- Keep search controls accessible (labels, live status, keyboard navigation) and Persian RTL/English LTR in parity; build client UI with DOM text APIs, never raw HTML injection.
- Do not add paid search services, backend servers or mandatory search dependencies; keep the static JSON index approach unless an evaluation justifies a change.
- Do not leave local CMS test edits behind.
