# NIKAN ATRIN TEB — V1.0 Release Candidate Approval Checklist

Date: 2026-12-21
Branch: `dev/release-v1-027`
Status: **RELEASE CANDIDATE — NOT DEPLOYED — FINAL OWNER APPROVAL REQUIRED**

This private checklist identifies what is in the proposed launch catalogue and which records still require final owner approval. Nothing in this package authorizes deployment or public publishing by itself.

## 1. Final deployment gate

- [ ] Owner gives explicit final approval to publish V1.0 on `https://nikanatrinteb.ir`.
- [ ] Owner confirms the confirmed company details used on the website: Persian/English names, 1395 SH establishment, domain, telephone, email, WhatsApp, addresses and request-for-quotation sales model.
- [ ] Owner confirms the production hosting target and approach described in `netafraz-deployment-guide-fa.md`.
- [ ] After approval: upload only `NIKAN-Hosting-027.zip` contents to the domain document root; verify HTTPS, email and the post-deployment checklist.

## 2. Launch catalogue included in this release candidate

Published in the proposed source catalogue (13 bilingual product families, 26 records) and subject to final owner sign-off:

### 4A Medical — CSSD scope only (11 families)

1. `4a-sterilization-flat-reel` — code `4AFR`
2. `4a-sterilization-gusset-reel` — code `4AGR`
3. `4a-tyvek-reel` — code `4ATR`
4. `4a-autoclave-tapes` — nine recorded REFs `4ASAT1950`, `4ASAT2550`, `4AEOT1950`, `4AEOT2550`, `4AFOT1950`, `4AFOT2550`, `4APT`, `4AAT1950`, `4AAT2550`
5. `4a-steam-type4-indicator` — code `4AC4`
6. `4a-steam-type5-indicator` — code `4AC5`
7. `4a-steam-type5-integrator` — code `4AC5INT`
8. `4a-steam-type6-indicator` — no catalogue code printed in the supplied catalogue page
9. `4a-ethylene-oxide-indicator` — code `4AEOI`
10. `4a-formaldehyde-indicator` — code `4AFOI`
11. `4a-hydrogen-peroxide-indicator` — code `4API`

Recorded approvals in this candidate:

- Product, brand (`4a` non-exclusive), launch categories and 4A catalogue image use are approved in the candidate under owner authorization.
- English translations are marked approved by role label `Nikan Atrin Teb owner` on 2026-12-21; final owner review is still requested before deployment.
- `regulatoryVerification.status: owner_confirmed` records the owner's confirmation that the previously supplied IRC spreadsheet is valid for matching these 4A Medical products. This is **not independent regulatory verification**, includes no invented IRC/registration numbers, and is not extended to unmatched products or other brands.
- The actual IRC spreadsheet file was not present in the release workspace. No specific IRC/registration IDs could be extracted or recorded; only the owner-confirmed evidence status and scope were recorded. If the owner wants specific numbers shown, they must supply the file/values for a later update.
- The complete 4A catalogue PDF stays private and unapproved (`publicationApproved: false`, stored under `media/source/4A/`) and is not in `dist/` or the hosting ZIP.

### MARGAL — consolidated brush families (2 families)

1. `margal-single-use-endoscope-cleaning-brush` — **Single-use double-ended endoscope and colonoscope cleaning brush / برس شست‌وشوی دوطرفه آندوسکوپی و کولونوسکوپی یک‌بارمصرف**
   - Confirmed facts only: lengths 2300, 2500 and 2800 mm; shaft diameter 1.9–2 mm; brush head diameter 5 mm; double-ended; nylon bristles; single-use materials polypropylene and polyamide.
   - No length-to-model mapping, packaging quantity, reuse limit or performance claim is recorded.
2. `margal-reusable-endoscope-cleaning-brush` — **Reusable double-ended endoscope and colonoscope cleaning brush / برس شست‌وشوی دوطرفه آندوسکوپی و کولونوسکوپی قابل استفاده مجدد**
   - Confirmed facts only: lengths 2300, 2500 and 2800 mm; shaft diameter 1.9–2 mm; brush head diameter 5 mm; double-ended; nylon bristles; reusable shaft material recorded conservatively as **steel** because existing evidence did not separately confirm stainless steel for the shaft.
   - No length-to-model mapping, packaging quantity, reuse instructions, cycle limit or performance claim is recorded.

The duplicate colonoscope product files were removed. The four endoscope/colonoscope records were consolidated into these two families. English translations are marked approved by role label `Nikan Atrin Teb owner` on 2026-12-21; final owner review is requested. No MARGAL image or packaging concept is published; public product pages show no approved image, and the conceptual packaging artwork is not presented as product photography.

## 3. Records requiring final owner approval before future publication

These records remain `status: draft` and `publicationApproved: false`; they are excluded from `dist/` and the hosting ZIP:

1. `margal-surface-residual-protein-test` (category `cleaning-verification`, also draft) — missing confirmed specifications, counting unit, IFU, images and regulatory evidence.
2. `margal-cannula-cleaning-brush` (category `cleaning-brushes`) — Persian name updated to **برس شست‌وشوی کانولا**; technical specifications, identifiers, images and regulatory evidence are not yet recorded/approved.
3. `margal-surgical-instrument-rust-silicate-remover` (category `surgical-instrument-maintenance`, also draft) — specifications, identifiers, images and regulatory evidence are not yet recorded/approved.
4. All nine bilingual scientific article pairs (18 draft records) and the complete editorial roadmap remain unpublished and unchanged. Publishing any article requires independent scientific review, editorial approval, author/reviewer records, verified references and explicit publication approval.
5. MARGAL candidate photos under `editorial/products/MARGAL-022/` and the packaging concept study under `editorial/products/visuals-023/` remain private and unapproved.
6. Any additional 4A product outside the current CSSD scope, and any unmatched product or other brand, is not covered by the owner-confirmed IRC match.

## 4. Quality and release checks

- [x] `npm run check` passes (0 errors, 0 warnings, 0 hints across 153 files).
- [x] `npm test` passes (18 files, 165 tests).
- [x] Preview build and scan pass (67 pages, 11 approved media files).
- [x] Production build with `SITE_URL=https://nikanatrinteb.ir BUILD_MODE=production` and production scan pass (67 pages, sitemap 54 URLs).
- [x] Internal links, canonical/hreflang, sitemap, robots, structured data, 404 and private-output exclusions verified (2,291 internal references, 0 missing; no admin/PDF/spreadsheet/draft content in `dist/`).
- [x] `npm audit` and `npm audit --omit=dev` pass (0 vulnerabilities each).
- [x] Browser check of key Persian RTL and English LTR pages, product WhatsApp/phone/email links and 404 passed with local static preview; one issue found (catalogue code omitted from direct/basket WhatsApp links) was fixed and rechecked. Details and limitations are in `report-027-fa.md`.

## Owner sign-off

- Name / role: ______________________________
- Decision: [ ] Approve V1.0 deployment  [ ] Hold for changes
- Date: ______________________________
- Notes: ______________________________________________________________
