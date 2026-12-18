# Imported Scientific Article Drafts — Review Findings (PROMPT-016)

Source package: `NIKAN-Knowledge-Draft-Pack-005-006.zip` (MANUS-005 and MANUS-006). Internal source directory: `editorial/knowledge/MANUS-005-006/` (outside `public/`, `dist/`, search indexes and sitemaps). Original supplied texts, source registers, specialist-review checklists, handoff note and checksums are preserved byte-for-byte there; `tests/content-pilot.test.ts` verifies the supplied `SHA256SUMS.txt`.

All eight imported drafts remain unapproved:

| Article ID | Persian draft | English draft | Source manuscript | Status |
|---|---|---|---|---|
| A009 | `src/content/articles/fa/A009-chemical-indicators-types-1-6-fa.md` | `src/content/articles/en/A009-chemical-indicators-types-1-6-en.md` | MANUS-006 | `status: draft`; `publicationApproved: false`; `editorialStatus: draft`; translation review `not_started` |
| A021 | `src/content/articles/fa/A021-vaporized-hydrogen-peroxide-sterilization-fa.md` | `src/content/articles/en/A021-vaporized-hydrogen-peroxide-sterilization-en.md` | MANUS-005 | same |
| A025 | `src/content/articles/fa/A025-ethylene-oxide-sterilization-fa.md` | `src/content/articles/en/A025-ethylene-oxide-sterilization-en.md` | MANUS-005 | same |
| A065 | `src/content/articles/fa/A065-type-4-vs-type-5-vs-type-6-indicators-fa.md` | `src/content/articles/en/A065-type-4-vs-type-5-vs-type-6-indicators-en.md` | MANUS-006 | same |

A009 and A065 replace the earlier planning records at the same paths/content IDs; A021 and A025 are new bilingual draft records. A001, A012 and A029 planning records are unchanged.

## Findings recorded from README-HANDOFF.md

1. **Type 5 and Type 6 definitions need specialist review in both A009 and A065.** The handoff asks reviewers to check completeness against the intended scope (all critical process variables applicable to the relevant process), distinguish Type 5 performance criteria referenced to biological-indicator requirements from Type 6’s specified cycle context, and avoid suggesting that a chemical indicator substitutes for a biological indicator. Verify the definitions and exact criteria against an authorized current ISO 11140-1 edition. No normative text is reproduced. Confirm bilingual equivalence.
2. **A021 references [3] and [9] point to the same ISO/DIS record.** Both references use `https://www.iso.org/standard/88921.html` (ISO/DIS 11138-6). The imported text preserves both citations and numbering without alteration. Reconcile them internally without losing any citation and record the decision before publication.
3. **Scientific review is not complete.** The source registers contain source-reported verification information, not a newly completed independent scientific review. No reviewer identities, credentials, approval dates or verified reference records were supplied, and none were invented.
4. **Standards lifecycle is time-sensitive.** The drafts state a source-check date of 18 December 2026 (A021 and A025). ISO/DIS 11138-6 is described as a draft at stage 40.60, not a published International Standard; ISO 11140-3/-4/-5 and ISO 11135 base-edition lifecycle wording also needs rechecking against official ISO records immediately before publication. Do not present a developing FDIS as a published replacement.
5. **Suggested illustrations are internal notes.** The “Suggested original scientific illustrations” / “پیشنهاد شکل‌های علمی اصیل” sections were extracted verbatim to `editorial/knowledge/MANUS-005-006/editorial-notes/`. No figure asset was created or approved; `figures` is empty on every imported draft and no suggestion appears in public output.

## Unresolved specialist-review checklist items

The complete checklists are preserved verbatim in `editorial/knowledge/MANUS-005-006/evidence/MANUS-005-specialist-review.md` and `MANUS-006-specialist-review.md`. None of the review-record rows or outcomes are completed.

**A009 / A065 (MANUS-006)**

- Confirm the Type 1–6 and Types 4–6 paraphrases against the licensed ISO 11140-1:2014 text, especially Type 3/4/5/6 boundaries and the Type 5 versus Type 6 distinction.
- Check that Kirk and Hong (2025) is used only for the steam Type 4/Type 5 comparison it reports, without a universal ranking, failure rate or Type 6 claim.
- Confirm that result interpretation never implies a CI, BI or physical record alone proves sterility of every item in a load, and that no universal load-release criteria are set.
- Confirm the scope choice for the Rodrigues et al. study (limited-scope note in A009; not used as a current A065 claim) or decide whether A065 should include a narrowly cited version.
- Recheck ISO 11140-1 lifecycle; ISO 11140-3/-4/-5 “to be revised” status and successor drafts; ISO 11140-6 scope and the Type 6 versus “Part 6” distinction; and any jurisdiction-specific national adoption.
- Confirm non-steam examples from FDA records K210866 (EO) and K192020 (hydrogen peroxide) remain product-specific; confirm “internal indicator” is a placement description, not a Type synonym; confirm PCD/load-representation and IFU wording.
- Confirm bilingual terminology and equivalence for Type/نوع, multi-variable/چندپارامتری, integrating/یکپارچه‌ساز, emulating or cycle-specific/شبیه‌ساز چرخه یا چرخه‌ویژه, endpoint/نقطه پایانی and PCD/وسیله چالش فرایند.
- Confirm no author/reviewer identities, credentials, approval dates or endorsement claims are added without NIKAN’s verified information; resolve reference numbering; recheck linked catalogue records before any publication decision.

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

Every imported article remains unavailable on all public surfaces (routes, listings, topic pages, related links, canonical/hreflang, sitemap, search indexes and production output). Publication requires resolved specialist and bilingual reviews, real identity-verified authors and independent reviewers, verified reference records, COI and review dates, editorial and translation approvals, and explicit `publicationApproved: true` in the same locale. No reviewer, credential, approval date or reference record was invented in PROMPT-016.
