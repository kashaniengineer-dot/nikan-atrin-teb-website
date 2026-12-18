# Internal editorial source — MANUS-005 / MANUS-006

This folder keeps the supplied PROMPT-016 article draft pack outside all public output. It is an internal editorial source directory, not a publication approval record.

- `articles/` — original supplied Persian and English drafts, byte-for-byte (filenames normalized by the pack). Original `SHA256SUMS.txt` values are verified in `tests/content-pilot.test.ts`.
- `evidence/` — source-verification registers (`MANUS-005-source-verification.csv`, `MANUS-006-source-verification.csv`) and specialist-review checklists (`MANUS-005-specialist-review.md`, `MANUS-006-specialist-review.md`). These are source-reported verification notes and open review questions; they are not independent scientific review or approval.
- `editorial-notes/` — verbatim extracted “Suggested original scientific illustrations” / “پیشنهاد شکل‌های علمی اصیل” sections from each draft pair. No figure was created, approved or added to the media manifest. These notes must stay internal.
- `README-HANDOFF.md` and `SHA256SUMS.txt` — supplied handoff note and checksums.

The imported `src/content/articles` drafts keep the supplied DRAFT warning and all scientific sections, tables, FAQs, citations, limitations and reference definitions. The supplied H1 and SEO metadata block are stored as structured frontmatter; the illustration-suggestion section is kept here as internal editorial notes. Every imported record remains `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `translationReviewStatus: not_started` with no author, reviewer, verified reference list, approval record or publication date.

Findings from `README-HANDOFF.md` and the unresolved review checklist are recorded in `docs/KNOWLEDGE_DRAFT_REVIEW.md`.

This folder must never be copied to `public/`, `dist/`, `.editorial-preview/` or any production deploy.
