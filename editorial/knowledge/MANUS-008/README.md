# Internal editorial source — MANUS-008

This folder keeps the supplied PROMPT-018 article pack outside all public output. It is an internal editorial source directory, not a publication approval record.

- `articles/` — original supplied Persian and English A001 drafts, byte-for-byte. `SHA256SUMS.txt` values are verified in `tests/content-pilot.test.ts`.
- `evidence/` — supplied editorial notes, source-verification register and internal-link mapping CSV. These are source-reported notes, not independent scientific review or approval.
- `normalized/` — supplied normalized CSV files used for parsing. All 14 numbered references are present; the two R14 rows remain distinct for citations `[12]` (ISO 11607-1) and `[13]` (ISO 11607-2). The internal-link mapping retains A002 and A005 as future planning targets.
- `SHA256SUMS.txt` — supplied checksums for the eight archived content files (the checksum manifest itself is the ninth file in the pack).
- `README.txt` — supplied pack description, preserved verbatim.

The imported `src/content/articles` records for A001 keep the supplied DRAFT warning and all scientific sections, tables, FAQs, citations, limitations and 14 reference definitions at the existing content IDs and URL slugs. The supplied H1 and SEO metadata block are stored as structured frontmatter; the suggested illustration section is kept only in the original archive (`articles/A001-*.md`) and is not an approved figure. `relatedArticles` maps the existing six article IDs (`A009`, `A012`, `A021`, `A025`, `A029`, `A065`); `A002` and `A005` remain future planning targets without invented records. Every article record remains `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with no author, reviewer, verified reference list, approval record or publication date.

The other six bilingual pairs from MANUS-005-006 and MANUS-007 are unchanged. Findings and unresolved review items are recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md`.

This folder must never be copied to `public/`, `dist/`, `.editorial-preview/` or any production deploy.
