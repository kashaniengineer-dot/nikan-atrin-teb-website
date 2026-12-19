# Imported Scientific Article Drafts — Review Findings (PROMPT-016 / PROMPT-017 / PROMPT-018 / PROMPT-020)

## Current draft inventory

Source package (PROMPT-016): `NIKAN-Knowledge-Draft-Pack-005-006.zip` (MANUS-005 and MANUS-006), preserved under `editorial/knowledge/MANUS-005-006/`.
Source package (PROMPT-017): `NIKAN-MANUS-007.zip` (MANUS-007), preserved under `editorial/knowledge/MANUS-007/`.
Source package (PROMPT-018): `NIKAN-MANUS-008.zip` (MANUS-008), preserved under `editorial/knowledge/MANUS-008/` (original files plus supplied `normalized/` CSVs).
Source package (PROMPT-020): `NIKAN-020.zip` (MANUS-009), with only `articles/`, `evidence/` and `SHA256SUMS.txt` preserved under `editorial/knowledge/MANUS-009/` (`PROMPT-020.md` was not archived).
All four internal source directories are outside `public/`, `dist/`, search indexes, sitemaps, feeds and structured data. Original supplied texts, source registers, change logs, handoff note, specialist-review checklists, normalized CSVs and illustration notes are preserved byte-for-byte there; `tests/content-pilot.test.ts` verifies all four supplied `SHA256SUMS.txt` files.

| Article ID | Persian draft | English draft | Source manuscript(s) | Status |
|---|---|---|---|---|
| A009 | `src/content/articles/fa/A009-chemical-indicators-types-1-6-fa.md` | `src/content/articles/en/A009-chemical-indicators-types-1-6-en.md` | MANUS-006, revised in MANUS-007 | draft, unapproved |
| A012 | `src/content/articles/fa/A012-chemical-vs-biological-indicators-fa.md` | `src/content/articles/en/A012-chemical-vs-biological-indicators-en.md` | MANUS-007 | draft, unapproved |
| A021 | `src/content/articles/fa/A021-vaporized-hydrogen-peroxide-sterilization-fa.md` | `src/content/articles/en/A021-vaporized-hydrogen-peroxide-sterilization-en.md` | MANUS-005 (unchanged in PROMPT-017) | draft, unapproved |
| A025 | `src/content/articles/fa/A025-ethylene-oxide-sterilization-fa.md` | `src/content/articles/en/A025-ethylene-oxide-sterilization-en.md` | MANUS-005 (unchanged in PROMPT-017) | draft, unapproved |
| A029 | `src/content/articles/fa/A029-bowie-dick-testing-fa.md` | `src/content/articles/en/A029-bowie-dick-testing-en.md` | MANUS-007 | draft, unapproved |
| A065 | `src/content/articles/fa/A065-type-4-vs-type-5-vs-type-6-indicators-fa.md` | `src/content/articles/en/A065-type-4-vs-type-5-vs-type-6-indicators-en.md` | MANUS-006, revised in MANUS-007 | draft, unapproved |
| A001 | `src/content/articles/fa/A001-sterilization-science-fa.md` | `src/content/articles/en/A001-sterilization-science-en.md` | MANUS-008 (completed in PROMPT-018) | draft, unapproved |
| A002 | `src/content/articles/fa/A002-cleaning-disinfection-sterilization-fa.md` | `src/content/articles/en/A002-cleaning-disinfection-sterilization-en.md` | MANUS-009 (added in PROMPT-020) | draft, unapproved |
| A038 | `src/content/articles/fa/A038-protein-residue-testing-fa.md` | `src/content/articles/en/A038-protein-residue-testing-en.md` | MANUS-009 (added in PROMPT-020) | draft, unapproved |

Every record has `status: draft`, `publicationApproved: false`, `editorialStatus: draft`, `originalLocale: fa`, `translationReviewStatus: not_started`, empty `figures`, no author, no reviewers, empty verified reference collection, no editorial/translation approval and no publication/review dates. Nine article pairs (A001, A002, A038, A009, A012, A021, A025, A029, A065) now have full supplied drafts (18 drafts, all unpublished). A001, A009, A012, A029 and A065 keep their existing content IDs and URL slugs; A002 and A038 are new draft records. A021 and A025 are byte-for-byte unchanged.

## PROMPT-017 findings from MANUS-007

The supplied `MANUS-007-change-log.md` and `MANUS-007-source-verification.csv` are private editorial records preserved in `editorial/knowledge/MANUS-007/evidence/`. They are source-reported revision records and do not imply independent scientific approval.

1. **A009 and A065 revised scope language.** Type 4 responds to two or more specified parameters without necessarily covering every critical variable; Type 5 is described as integrating response to all relevant critical variables within a defined cycle range, with a reported relationship to BI performance criteria; Type 6 is tied to all critical variables of a specified process/cycle. The drafts state that a CI is not a BI and does not replace BI testing. The required English phrase “Type 5 response to all relevant critical variables” appears in both revised English drafts.
2. **Concepts separated in A009/A065.** Standard-defined category/performance criteria, actual product quality/response consistency and intended use (method, cycle, labeling, placement) are distinguished. The Kirk and Hong (2025) abstract is bounded to selected products/conditions; its moving-front variation is not a universal failure rate, ranking, CI/BI equivalence or Type 6 comparison. Type 6 was not evaluated in that study.
3. **Licensed-standard review is still required.** Exact ISO 11140-1:2014 clauses/criteria for Type 4/5/6, relevant-variable scope, the Type 5-to-BI performance relationship, acceptance/response windows and cycle-specific Type 6 criteria were not available in public sources. The drafts explicitly say no clause number, threshold or normative text was guessed or reproduced. A qualified CSSD/microbiology specialist must still verify the licensed standard and any current amendment before publication.
4. **A012 completed as a full draft (CI vs BI).** It explains the different measurement principles, complementary roles, Bowie–Dick placement, four interpretation limits and common misunderstandings. It preserves CDC/FDA context, ISO 11140-1:2014, ISO 11138-1:2017 and ISO 11138-3:2017, ISO 17665:2024 and ISO 11140-3/-4/-5 scope limits.
5. **A029 completed as a full draft (Bowie–Dick testing).** It distinguishes air removal, steam penetration, process challenge devices (PCDs), Bowie–Dick and Helix-style examples, and compares the public scopes of ISO 11140-3/-4/-5/-6. It keeps the WFHSS module as an educational example only and does not prescribe procedures, schedules or sterilizer/load release criteria.
6. **A021 and A025 were not changed.** Their prior findings and unresolved review items below remain open.
7. **Illustration suggestions remain private.** All eight MANUS-007 drafts contain suggested figure sections (Persian heading “پیشنهاد شکل‌های علمی اصیل”; English headings “Suggested original scientific illustrations” for A009/A065 and “Suggested original scientific figures” for A012/A029). They were extracted verbatim to `editorial/knowledge/MANUS-007/editorial-notes/` and removed from article bodies. No figure asset was created, approved or added to the media manifest.
8. **Unresolved internal-link IDs.** A012/A029 suggested internal links mention future article IDs (for example A008, A010, A011, A013, A017, A028, A030, A033) that do not yet exist in the content collection. They remain plain editorial link suggestions, not verified URLs; resolve them from the article registry before publication and do not invent slugs.

## PROMPT-018 findings from MANUS-008

The supplied `editorial-notes.md`, `MANUS-008-source-verification.csv` and `MANUS-008-internal-links.csv` (and their normalized CSV counterparts) are preserved in `editorial/knowledge/MANUS-008/`. They are source-reported verification notes, not independent scientific review or approval.

1. **A001 completed in both languages.** The existing A001 Persian and English planning records were replaced at their existing content IDs, paths and URL slugs with the supplied drafts. The supplied H1 and SEO metadata are stored in structured frontmatter; the draft warning, tables, FAQs, misconceptions, limitations and 14 numbered reference definitions are preserved. Suggested illustration text remains only in the archived original, not in the imported draft body.
2. **All 14 references preserved.** The source-verification register has 14 citation rows; the two R14 rows stay distinct by citation number: `[12]` ISO 11607-1 and `[13]` ISO 11607-2. `[14]` ISO 15883-1 is also preserved. No reference was merged, invented or silently altered.
3. **Related article mapping.** `relatedArticles` maps the six existing article IDs A009, A012, A021, A025, A029 and A065. A002 (cleaning/disinfection/sterilization boundaries) and A005 (CSSD workflow architecture) remain future planning targets in the supplied internal-link CSV; no records or slugs were invented for them.
4. **Standards status is time-sensitive and not independently reviewed.** The supplied register records ISO catalogue status checked on 18 December 2026, including ISO 11135's published edition/revision successor record and ISO 17665 amendment work item. Public catalogue metadata is not a substitute for licensed-standard review, national adoption checks or local regulatory advice. Recheck every lifecycle page immediately before publication.
5. **Specialist and bilingual review remain pending.** Licensed ISO 11140-1 Type 4/5/6 criteria, A021 references [3]/[9] reconciliation, EO/VH₂O₂ safety points, WFHSS source limits, A001 terminology and standards statements, real identity-verified authors/reviewers, verified reference records, COI/review dates and editorial/translation approvals are still outstanding. No claim of specialist review is made.

## PROMPT-020 findings from MANUS-009

The supplied `MANUS-009-editorial-notes.md`, `MANUS-009-source-register.csv` and `MANUS-009-internal-links.csv` are preserved privately under `editorial/knowledge/MANUS-009/evidence/`; the four supplied article originals are preserved under `editorial/knowledge/MANUS-009/articles/`. They are source-reported verification notes, not independent scientific review or approval.

1. **A002 and A038 added as full drafts in both languages.** Structured frontmatter stores the supplied H1, meta description, primary search intent, SEO title/keywords and `sourcesCheckedAt: "2026-12-19"`. The DRAFT warning and all scientific body sections, tables, FAQs, misconceptions, terminology and limitations are preserved. Editorial metadata lines and suggested-figure/internal-link sections were removed from derived bodies and remain only in the archived originals. No existing record was overwritten.
2. **All 9 and 15 numbered references preserved.** A002 keeps references `[1]`–`[9]`; A038 keeps `[1]`–`[15]`. Trailing descriptions on supplied reference definitions were converted to supported quoted-title citation syntax in the derived drafts only. The roadmap-only source-register row (`Roadmap mapping only`, AAMI FAQ pointer) is excluded from derived references and remains private in the archive.
3. **A002 reference [9] is uncited in the supplied body.** The peer-reviewed Rutala/Weber review is preserved verbatim as reference `[9]` because the pack requires all nine references, but the supplied A002 body contains no `[9]` citation. This is recorded as an editorial issue; no citation was invented and the numbering was not changed.
4. **Related article mapping uses existing IDs only.** `relatedArticles` is A002 → `["A001", "A038"]` and A038 → `["A002"]`. Future targets from the supplied internal-link CSV (A003, A005, A036, A037, A039, A041) remain private roadmap notes; no records, slugs or public links were invented.
5. **Standards and evidence limits remain time-sensitive.** The source register records public checks on 19 December 2026: ISO 15883-1:2024 published (stage 60.60), ISO 15883-5:2021 under review (stage 90.60), ISO 17664-1:2021 with review closed 2026-12-03 and under review with no published successor shown, and ANSI/AAMI ST98:2022 as a public catalogue listing. A038 preserves the source-flagged Fushimi online-first 2012 versus 2013 issue-year discrepancy and the Kremer et al. industry affiliation; neither is silently resolved. FDA guidance is U.S.-specific, WHO/CDC material is guidance rather than universal law, and no sampling protocol, acceptance threshold, assay steps or load-release rule is introduced.
6. **A021/A025 and all prior safeguards remain unchanged.** A021 and A025 are byte-for-byte unchanged. A021 references `[3]`/`[9]` remain unresolved and no approval, author, reviewer, verified reference record, figure asset or publication date was invented. All 18 drafts remain unpublished and hidden from routes, listings, search, sitemaps and production output.

## Remaining editorial issues before publication

- **MANUS-009 A002/A038 specialist review is pending:** verify A002 reference `[9]` citation status and all nine reference definitions; verify the cleaning/disinfection/sterilization distinctions and FDA/CDC/WHO guidance wording; verify A038 residual-protein assay chemistry, sampling/recovery factors, ATP non-equivalence, the Fushimi year discrepancy (2012 online / 2013 issue), the Kremer industry affiliation, ANSI/AAMI ST98 and ISO 15883-1/-5/17664-1 lifecycle statements, and that no sampling protocol, threshold or release criterion is implied. Keep standards lifecycle checks current before publication.
- **Licensed ISO 11140-1 review for A009/A065:** verify exact Type 4/5/6 definitions, “all relevant critical variables” scope, the Type 5 relationship to BI performance criteria, response windows and Type 6 cycle-specific criteria against licensed ISO 11140-1:2014 and any current amendment. No thresholds or clauses are recorded in the drafts.
- **Standards lifecycle is time-sensitive:** the MANUS-007 source register records ISO 11140-1:2014 Edition 3 as current in the 2026 catalogue (stage 90.93) with an amendment work item under development; ISO 11140-3:2007, ISO 11140-4:2007 and ISO 11140-5:2007 at stage 90.92 (“to be revised”) with ISO/DIS successors under development (not published replacements); ISO 11140-6:2022 published (stage 60.60) and distinct from Type 6; ISO 17665:2024 published with an amendment work item under development; ISO 14937:2009 confirmed in 2026; ISO 11138-1:2017 and ISO 11138-3:2017 confirmed/current. Recheck all statuses against official ISO records immediately before publication.
- **A012/A029 source limits:** confirm WFHSS training module date/edition (not verified) and keep the Helix example educational, not normative; keep CDC/2008 guideline context and FDA guidance U.S.-specific and nonbinding; do not convert public catalogue scope into universal pack performance, test procedures, monitoring frequency or load-release instructions.
- **A021 references [3] and [9] remain duplicated:** both point to `https://www.iso.org/standard/88921.html` (ISO/DIS 11138-6). The unchanged draft preserves both citations and numbering without alteration; reconcile internally without losing a citation and record the decision before publication.
- **A021/A025 specialist points remain open:** verify VH₂O₂ terminology/cycle stages, Type 1 examples and BI/PCD wording, the ISO/DIS 11138-6 stage 40.60 wording and time-sensitive references; verify EO overview, exposure/occupational-safety and aeration/residual review, ISO 11135 lifecycle wording, Type 1/Type 5 examples, BI species context and ISO 11607-1 packaging scope. Specialist review is not complete.
- **Bilingual equivalence review is pending for all nine pairs:** confirm terminology such as Type/نوع, multi-variable/چندپارامتری (or چندمتغیره), integrating/یکپارچه‌ساز, cycle-emulating/شبیه‌ساز چرخه, moving-front, PCD/وسیله چالش فرایندی and Bowie–Dick transliteration. No translation review or approval is recorded.
- **Authors, reviewers, references and approvals are absent:** no author or reviewer identities, credentials, approval dates, verified reference records or COI/review dates were supplied or invented. Source verification registers are source-reported notes, not independent specialist review. Publication requires explicit specialist and bilingual review, real identity-verified records and `publicationApproved: true` in the same locale.
- **Figure suggestions are not assets:** suggested figures remain internal notes only; `figures` is empty on every draft and no image will enter public output until separately created, rights-reviewed and publication-approved.

## Earlier PROMPT-016 findings and checklist (retained)

### Findings recorded from README-HANDOFF.md

1. **Type 5 and Type 6 definitions needed specialist review in A009 and A065.** The MANUS-007 revision addresses the requested scope wording, but the licensed ISO 11140-1 check, exact criteria and bilingual equivalence remain open as noted above. No normative text is reproduced.
2. **A021 references [3] and [9] point to the same ISO/DIS record.** Both references use `https://www.iso.org/standard/88921.html` (ISO/DIS 11138-6). The imported text preserves both citations and numbering without alteration. Reconcile them internally without losing any citation and record the decision before publication.
3. **Scientific review is not complete.** The source registers contain source-reported verification information, not a newly completed independent scientific review. No reviewer identities, credentials, approval dates or verified reference records were supplied, and none were invented.
4. **Standards lifecycle is time-sensitive.** The drafts state source-check dates in late 2026 (A021/A025: 18 December 2026; MANUS-007 register: 18 December 2026). ISO/DIS 11138-6 is described as a draft at stage 40.60, not a published standard. ISO 11140-3/-4/-5 and ISO 11135 base-edition lifecycle wording also need rechecking against official ISO records immediately before publication.
5. **Suggested illustrations are internal notes.** Sections were extracted verbatim to `editorial/knowledge/MANUS-005-006/editorial-notes/` and `editorial/knowledge/MANUS-007/editorial-notes/`. No figure asset was created or approved; `figures` is empty on every imported draft and no suggestion appears in public output.

### Unresolved specialist-review checklist items (MANUS-005/006)

The complete checklists are preserved verbatim in `editorial/knowledge/MANUS-005-006/evidence/MANUS-005-specialist-review.md` and `MANUS-006-specialist-review.md`. None of the review-record rows or outcomes are completed.

**A009 / A065 (MANUS-006, revised by MANUS-007)**

- Confirm the Type 1–6 and Types 4–6 paraphrases against the licensed ISO 11140-1:2014 text, especially Type 3/4/5/6 boundaries, the Type 5 versus Type 6 distinction and the Type 5 relationship to BI performance criteria.
- Check that Kirk and Hong (2025) is used only for the steam Type 4/Type 5 comparison it reports, without a universal ranking, failure rate or Type 6 claim.
- Confirm that result interpretation never implies a CI, BI or physical record alone proves sterility of every item in a load, and that no universal load-release criteria are set.
- Confirm the scope choice for the Rodrigues et al. study (limited-scope note in A009; not used as a current A065 claim) or decide whether A065 should include a narrowly cited version.
- Recheck ISO 11140-1 lifecycle and amendment work; ISO 11140-3/-4/-5 “to be revised” status and successor drafts; ISO 11140-6 scope and the Type 6 versus “Part 6” distinction; and any jurisdiction-specific national adoption.
- Confirm non-steam examples from FDA records K210866 (EO) and K192020 (hydrogen peroxide) remain product-specific; confirm “internal indicator” is a placement description, not a Type synonym; confirm PCD/load-representation and IFU wording.
- Confirm bilingual terminology and equivalence for Type/نوع, multi-variable/چندپارامتری or چندمتغیره, integrating/یکپارچه‌ساز, emulating or cycle-specific/شبیه‌ساز چرخه یا چرخه‌ویژه, endpoint/نقطه پایانی and PCD/وسیله چالش فرایند.
- Confirm no author/reviewer identities, credentials, approval dates or endorsement claims are added without NIKAN’s verified information; resolve reference numbering and links to future article IDs; recheck linked catalogue records before any publication decision.

**A021 — vaporized hydrogen peroxide (MANUS-005)**

- Confirm terminology distinguishes VH₂O₂, cycles with a plasma phase, other vapor systems and room/environmental decontamination; limit ISO 22441 to low-temperature medical-device VH₂O₂ sterilization.
- Confirm all cycle-stage descriptions are general, tied to the sterilizer model/validated cycle/IFU, with no implicit universal settings.
- Confirm CI response wording matches target parameters/placement and does not treat colour change as proof of microbial lethality or sterility; limit the Type 1 example to the named FDA record/system/cycles; do not assign unsupported Types 2–6 or steam claims.
- Confirm the BI/PCD discussion reflects current general BI requirements, identifies ISO/DIS 11138-6 as a draft at stage 40.60 on the stated date, and keeps *Geobacillus stearothermophilus* and BI-PCD statements contextual to CDC/study systems.
- Confirm lumen geometry, materials, moisture, soil, packaging and load factors are validation-dependent variables, not a universal checklist.
- Confirm Noh and Wang study descriptions preserve system, design and geographic limits and stay separate from cycle validation/load release.
- Confirm McEvoy and Rowan is cited as 2019;127(5):1403–1420, DOI 10.1111/jam.14412, PMID 31410952, with no prior erroneous 2020 metadata.
- Reconcile A021 references [3] and [9] (same ISO/DIS record) without losing a citation.

**A025 — ethylene oxide (MANUS-005)**

- Confirm EO cycle stages are an overview only, with no universal time, concentration, temperature, relative-humidity or aeration prescription; keep CDC’s historical 2008 guideline context explicit wherever numerical ranges are discussed.
- Confirm external Type 1 examples remain tied to their FDA records and named cycle/packaging conditions, and state that an external indicator does not establish internal penetration or device sterility.
- Confirm the FDA “integrating indicator” example uses the record’s terminology and avoids an unsupported Type 5 classification.
- Confirm ISO 11138-1:2017 and ISO 11138-2:2017 are distinguished correctly, including pure EO or mixtures at 29–65 °C sterilizing temperatures; keep *Bacillus atrophaeus* attributed with the CDC historical/contextual caveat; leave BI/PCD choice to validation, product instructions and applicable requirements.
- Confirm ISO 11135 status wording: 2014 Edition 2 with Amd 1:2018 remains published, base edition marked “to be revised,” and the FDIS is not a published replacement.
- Confirm EO absorption, aeration and residual considerations create no exposure limit, residual criterion or universal aeration schedule; obtain occupational-safety/regulatory review of this section.
- Confirm ISO 11607-1 is presented as a packaging standard, not a product-by-product EO compatibility list; separate product sterility testing from routine BI monitoring; preserve Sadowski et al.’s discussion of sampling, frequency, detection sensitivity and false results without overstating recommendations.
- Confirm Mendes et al. and FDA product records are described as older or product-specific evidence where appropriate.

## Open publication gate

Every imported article remains unavailable on all public surfaces (routes, listings, topic pages, related links, canonical/hreflang, sitemap, search indexes, metadata, structured data and production output). Publication requires resolved specialist and bilingual reviews, real identity-verified authors and independent reviewers, verified reference records, COI and review dates, editorial and translation approvals, and explicit `publicationApproved: true` in the same locale. No reviewer, credential, approval date, approval record or reference record was invented in PROMPT-016, PROMPT-017, PROMPT-018 or PROMPT-020.
