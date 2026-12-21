# NIKAN V1.0 — Proposed Launch Catalogue Decisions (Private)

Date: 2026-12-21
Branch: `dev/release-v1-027`
Base: `eb269adcd774e4d5f6a2bf9b86945148fdfbc485`

## Company data used

- Persian name: نیکان آترین طب
- English name: NIKAN ATRIN TEB
- Established: 1395 Iranian calendar (foundingDate recorded as 2016)
- Domain: `https://nikanatrinteb.ir`
- Telephone: `+982188888235`
- Email: `info@nikanatrinteb.ir`
- WhatsApp: `+989122864678`
- Persian address: تهران، شهرک غرب، بلوار مهستان، کوچه هوافضا، پژوهشگاه هوافضا
- English address: Aerospace Research Institute, Aerospace Alley, Mahestan Boulevard, Shahrak-e Gharb, Tehran, Iran
- Sales model: Request for quotation / فروش بر اساس استعلام قیمت
- Hosting provider: NetAfraz (documented in deployment guide; no credentials or DNS values recorded)

No additional contact details, registration numbers, credentials or business claims were invented.

## Launch products and fields added

- Additive product field `catalogueCode` records a confirmed catalogue-level product code where the supplied 4A catalogue provides one. Products without a confirmed code (autoclave tape family has REF variants instead; Type 6 steam indicators have no printed code; MARGAL brushes have no confirmed product code) are not assigned an invented code.
- Additive regulatory status `owner_confirmed` (schema + CMS + UI + search) records the owner's confirmation of the IRC spreadsheet matching for 4A CSSD products. UI copy explicitly says this is owner-confirmed evidence and not independent regulatory verification. `verified` is not used.
- All 11 4A CSSD product families are published in the candidate with approved 4A catalogue images (complete catalogue PDF remains private/unapproved).
- Two consolidated MARGAL brush families are published in the candidate. Duplicate colonoscope files (`margal-single-use-colonoscope-cleaning-brush`, `margal-reusable-colonoscope-cleaning-brush`) were removed.
- MARGAL reusable brush shaft material is recorded as steel, because the existing evidence did not separately confirm stainless steel for the shaft. This follows the owner's instruction to use stainless steel only when the existing evidence confirms it, otherwise steel.
- Packaging quantities were removed from published brush facts because quantity is not among the confirmed launch facts.
- Cannula brush Persian title changed to برس شست‌وشوی کانولا; record remains draft.
- Remaining draft records: surface residual protein test, cannula cleaning brush, surgical instrument rust/silicate remover, plus their draft categories `cleaning-verification` and `surgical-instrument-maintenance`.

## IRC spreadsheet note

The actual previously supplied IRC spreadsheet was not available in the release workspace. No specific IRC/registration IDs were extracted, displayed or invented. The owner-confirmed status and scope are recorded in the 11 4A records only. The complete 4A catalogue PDF and any regulatory source files remain outside public output.
