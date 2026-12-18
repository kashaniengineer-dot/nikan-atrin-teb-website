# Internal editorial source — MANUS-007

This folder keeps the supplied PROMPT-017 article revision pack outside all public output. It is an internal editorial source directory, not a publication approval record.

- `articles/` — original supplied Persian and English drafts, byte-for-byte. `A009` and `A065` are revised drafts; `A012` and `A029` are new full drafts. Original `SHA256SUMS.txt` values are verified in `tests/content-pilot.test.ts`.
- `evidence/MANUS-007-source-verification.csv` — source-verification register with scope, date and limitation notes. These are source-reported verification notes, not independent scientific review or approval.
- `evidence/MANUS-007-change-log.md` — supplied editorial/scientific change log for the A009 and A065 revisions. No reviewer approval is implied.
- `editorial-notes/` — verbatim extracted illustration/figure suggestion sections from each supplied draft (`A009`, `A012`, `A029`, `A065` in Persian and English). No figure was created, approved or added to the media manifest. These notes must stay internal.
- `SHA256SUMS.txt` — supplied checksums for all ten archive content files.

The imported `src/content/articles` records for A009, A012, A029 and A065 keep the supplied DRAFT warning and all scientific sections, tables, FAQs, citations, limitations and reference definitions. The supplied H1 and SEO metadata block are stored as structured frontmatter; suggested figures are kept only as internal editorial notes. A021 and A025 from `editorial/knowledge/MANUS-005-006/` were not modified. Every article record remains `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with no author, reviewer, verified reference list, approval record or publication date.

Findings from the supplied change log and source-verification register, together with unresolved review items, are recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md`.

This folder must never be copied to `public/`, `dist/`, `.editorial-preview/` or any production deploy.
