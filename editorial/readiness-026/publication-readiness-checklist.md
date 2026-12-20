# NIKAN ATRIN TEB — Publication Readiness Checklist (PROMPT-026)

Date: 20 December 2026
Status: **PRIVATE — draft planning checklist. Not for publication.**
Scope: minimum requirements for the first controlled public release. All existing editorial and regulatory publication safeguards remain in force. No article or product is published by this checklist.

## Current baseline (audited 20 December 2026)

- 18 bilingual product families (36 draft records): 11 from the official 4A Medical catalogue and 7 MARGAL family drafts. Every product is `status: draft` with `publicationApproved: false`, `translationReviewStatus: not_started`.
- 2 draft brands (`4a` current_nonexclusive, `margal` current_exclusive) and 6 draft categories. All are unapproved.
- 18 scientific article draft records (9 bilingual pairs: A001, A002, A009, A012, A021, A025, A029, A038, A065). All are draft, unapproved, with no approved authors, reviewers, references or figures.
- No approved product image or document exists. All 11 4A product images and catalogue PDF references are `publicationApproved: false`; MARGAL candidate photos and the MARGAL packaging concept are private/unapproved.
- Public preview and production builds currently contain **no products, no published articles and no approved brand/category pages**. The shared publication gate hides all drafts correctly.

## P0 — Launch blockers

These items block the first public release. Do not launch while any P0 item is open.

- [ ] **P0-1 Owner release approval and scope.** Owner confirms in writing which products, brands and categories may be published in the first release, and confirms the release branch/commit and final domain. Until then, everything stays draft.
- [ ] **P0-2 Complete product records for at least one release set.** Fill only verified data for every product intended for launch: legal manufacturer, REF/variant identifiers, dimensions, pack quantity, IFU, country of manufacture, sterilization methods and other technical facts from official manufacturer evidence. For MARGAL: component material allocation, length-to-model/SKU mapping, reuse instructions, cycle limit, compatibility, protein counting unit and remaining missing specifications. No invented values.
- [ ] **P0-3 Regulatory verification.** Obtain and record current, product/model-specific regulatory evidence (registration/licence/import status as applicable) with verified dates and source. The older owner-supplied IRC export (24 DORT-A + five Interlock records) has expired validity dates; it is not current approval and no IRC/GTIN/IMD mapping may be added from it. Update `regulatoryVerification` only with checked evidence; keep expired/unverified items honestly labelled.
- [ ] **P0-4 Image and document rights clearance.** Owner/legal confirms image rights for each launch product. For 4A images: confirm owner-authorized use and final publication review (currently `publicationApproved: false`), and confirm the complete catalogue PDF is never published. For MARGAL: confirm candidate photo associations, exact model, rights holder/licence and approval; do not present `MARGAL-Concept.png` as a real product photo. Mark `publicationApproved: true` only after written approval. Documents need rights and approval before any download link appears.
- [ ] **P0-5 Commercial availability and pricing policy.** Decide what may be shown for commercial availability (available / on request / unavailable) for each launch product. Do not state stock or price without owner confirmation. Keep commercial availability separate from regulatory verification and publication approval.
- [ ] **P0-6 Bilingual publication approval.** For each published Persian original and English translation: complete translation review, set `translationReviewStatus` and matching `translationApproval` with real approver and date, then set `status: published` and `publicationApproved: true` only on explicit approval. Persian and English records must share the same `contentId`.
- [ ] **P0-7 Article release decision and scientific governance.** All 18 article drafts are unapproved. Either (a) launch without public articles (current Knowledge Center navigation stays hidden/empty and noindex), or (b) complete the full governance gate for each release pair: identity-verified real author, at least one independent identity-verified reviewer (not the author), verified and classified references, COI disclosure, last/next review dates, editorial approval record, bilingual translation approval and explicit publication approval. Resolve documented review items first, including A002 reference [9] status and the remaining MANUS-010 A021 specialist/lifecycle questions in `docs/KNOWLEDGE_DRAFT_REVIEW.md`. Do not claim specialist review is complete until it is.
- [ ] **P0-8 Article figures.** No article figure is approved. Any figure needs real provenance, rights holder/licence/verified date and explicit publication approval. Keep suggested illustrations as private editorial notes only.
- [ ] **P0-9 Production site configuration.** Set the approved final `SITE_URL` (not `ci-test.invalid`), build in production mode, run `npm run scan:dist:production`, and verify canonical URLs, reciprocal hreflang/x-default, sitemap, robots and trailing-slash hosting rules on the final host. Upload only `dist/` after launch approval.
- [ ] **P0-10 Admin/authentication safety.** Keep `/admin` removed from production output as it is today. Do not expose an unsecured admin panel. If the CMS is needed at launch, production OAuth (GitHub App / Sveltia Authenticator), branch protection, separated reviewer roles and access controls must be approved and configured by the owner without committing secrets/tokens. Otherwise launch with the reviewed Git workflow only.
- [ ] **P0-11 Git release controls.** Protect the production branch, require reviewed pull requests for content changes, restrict who can approve translations/regulatory data, and confirm `main` is unchanged by any content branch until explicit release approval. Do not publish unapproved content.
- [ ] **P0-12 Final quality gates.** `npm run check`, `npm test`, preview build + `scan:dist:preview`, production-mode test build + `scan:dist:production`, editorial/product/knowledge/review preview builds and verifiers, `npm audit` and `npm audit --omit=dev` all pass. Confirm no draft or private material appears in `dist/`, search indexes, sitemaps, structured data or media manifest.

## P1 — Post-launch improvements

These items do not block the first controlled release. They can be completed after launch with owner approval.

- [ ] P1-1 Complete the remaining draft product families (e.g. MARGAL cannula cleaning brush, rust/silicate remover, additional 4A chemical indicators/tapes) as verified data arrives.
- [ ] P1-2 Add more manufacturers, imported product lines and NIKAN own-manufactured product lines using the additive `own_manufactured` brand relationship type, existing brand/category records and optional manufacturer/country fields. No code rewrite is needed.
- [ ] P1-3 Review public homepage hero: replacing the decorative three-roll SVG with the real 4A flat-reel photograph is still pending owner approval.
- [ ] P1-4 Publish the remaining scientific articles pair by pair after specialist and bilingual review; add approved figures and glossary/standards/tools entries.
- [ ] P1-5 Review search synonyms, navigation taxonomy and Persian/English terminology with scientific reviewers before broad launch promotion.
- [ ] P1-6 Decide whether to enable the online Sveltia CMS after production authentication and role separation are approved; keep the Persian guide and review workflow updated.
- [ ] P1-7 Expand owner/editor training, media library naming rules and periodic review reminders (e.g. next review dates).
- [ ] P1-8 Browser/device visual QA on the final production domain, including RTL/LTR catalogue, comparison table, quotation basket and mobile navigation. Cloud browser checks do not replace owner review on real devices.
- [ ] P1-9 Review quotation basket wording and any future contact/quote routing with the owner; keep it product-only, browser-local and free of personal data unless a separately approved secure channel is added.
- [ ] P1-10 Plan periodic re-verification of regulatory dates, image rights, standards lifecycle and article review dates.

## Publication safeguards (must stay intact)

- The fail-closed publication gate in `src/lib/publication.ts` and `src/lib/public-content.ts` is the only path to public surfaces; never weaken it to make content appear.
- Drafts, unapproved assets, unapproved translations, expired/unverified regulatory data and private editorial material never enter `dist/`, public search indexes, sitemaps, media output or structured data.
- All 18 article drafts and their scientific content are preserved. No product or article may be published by this branch.
- Private review/readiness archives and raw source media stay under `editorial/`, `media/source/` and git-ignored `.editorial-preview/`; never copy them into `public/` or `dist/`.
- Approved NIKAN Logo 06, the existing colour system, bilingual RTL/LTR identity, self-hosted local fonts and the real 4A product photograph remain unchanged; MARGAL packaging concept art stays clearly distinguished from actual product photos.
- No paid dependencies, no authentication bypass, no unsecured admin panel, no secrets in source or commits, and no merge/deploy/publication without explicit owner approval.

## Owner questions required before launch

1. Which exact products, brands and categories are approved for the first public release, and in which languages?
2. Who is the authorised publication approver and who signs translation approval?
3. What current regulatory evidence exists for each launch product (and can the expired historical IRC export be disregarded or remapped only after a verified mapping)?
4. What image rights/licences and model associations apply to the 4A catalogue photos and the three MARGAL candidate photos? Is the MARGAL concept art allowed only as a clearly labelled design study?
5. What commercial availability and packaging details may be stated for MARGAL and 4A products (including the 50/100 protein-test counting unit, MARGAL component materials, reuse/cycle instructions, and the `4APT` code/size discrepancy)?
6. Should the first release include any scientific articles, or launch with the catalogue only until scientific and bilingual reviews are complete? If articles are included, who are the real authors/reviewers and what is the translation approval process?
7. What is the final production domain, hosting configuration and release date?
8. Will the first release use the reviewed Git workflow only, or should online CMS authentication and branch protection be finalised before launch?
