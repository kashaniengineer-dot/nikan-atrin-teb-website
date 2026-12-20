NIKAN ATRIN TEB — Readiness 026 private package
================================================

PRIVATE — DRAFT / UNAPPROVED / NOT FOR PUBLICATION

This archive is for the company owner and the project team only. It is not part of
the public website, public build (`dist/`), search indexes or sitemaps. No product
or article is published by this package.

Contents
--------
- product-readiness-matrix.md   Bilingual product readiness matrix (FA/EN) with
                                provenance, missing data, image rights, evidence,
                                regulatory, commercial, translation and approval status.
- product-readiness-matrix.csv  Same matrix in spreadsheet-friendly CSV (UTF-8).
- owner-guide-fa.md             Simple Persian owner guide for adding/editing products,
                                replacing images, adding articles and requesting approval.
- publication-readiness-checklist.md  Prioritized P0 launch blockers and P1 post-launch
                                improvements, safeguards and owner questions.
- report-026.md                 Concise audit and readiness report.

How to read
-----------
Open the Markdown files in any text editor or Markdown viewer. The CSV can be opened
in Excel/LibreOffice. Nothing in this archive is executable or needs a server/account.

Regenerate and verify (from the project root)
---------------------------------------------
  npm run build:readiness-026
  npm run verify:readiness-026

Both commands write only to the git-ignored .editorial-preview/readiness-026/ folder
and the git-ignored NIKAN-Readiness-026.zip at the repo root. They never change
src/content, public/ or dist/.

Safety
------
- All 18 product families (36 FA/EN records) and 18 article draft records remain
  draft and publicationApproved: false.
- Never copy this archive or private source material into public/ or dist/.
- Never publish unapproved values, photos, documents, regulatory identifiers or
  scientific claims. See publication-readiness-checklist.md.
