# Editorial Policy

## Core rules

- Scientific content is brand-neutral and evidence-based.
- Sources include official ISO, WHO, CDC, relevant EN and AAMI documents, peer-reviewed research and manufacturer IFUs where appropriate.
- Never reproduce copyrighted standards without permission.
- Never invent citations, credentials, research results, approvals, regulatory status or medical claims.
- Every scientific item needs a real identity-verified author and at least one independent, approved, identity-verified reviewer.
- Unreviewed drafts never appear on the public site.
- Translation review is required before a translated item is public.
- Educational limitations and safety notices are required for scientific articles where applicable.
- Unknown information stays unknown; commercial availability is separate from publication approval.

## Required workflow

`Draft → Scientific review → Translation review where applicable → Explicit publication approval → Production build`

### 1. Draft

- CMS stage: **Draft** (`sveltia-cms/draft`); `status: draft`, `editorialStatus: draft`, `publicationApproved: false`.
- `allow_incomplete_drafts: false` in the prototype means required fields must be filled before a draft is saved.
- The public build excludes drafts.

### 2. Scientific review

- CMS stage: **In Review**; editor moves the item to review.
- Author must be a real identity-verified author (`authors` entry with `identityVerified: true`, `status: published`, `publicationApproved: true`).
- Reviewers must be approved, identity-verified, and independent: a reviewer cannot be the author or an unapproved/self reviewer.
- Required scientific fields: `editorialStatus: approved`, `editorialApproval` record (`approvedBy`, `approvedAt`), verified/classified references (IDs resolved to approved references or complete inline evidence), `conflictsOfInterest`, `lastReviewedAt`, `nextReviewAt`, and for articles `educationalLimitations`.
- Standards also require `code`, `organization`, `edition`, `officialUrl`; amendments and status history are supported.
- Commercial products require explicit regulatory verification before verified regulatory details are displayed.

### 3. Translation review (where applicable)

- Every localized entry declares `originalLocale` and `isTranslation`.
- Translators/editors must not fall back to the Persian fields for an English page.
- A translation requires `translationReviewStatus: approved` and a `translationApproval` record whose `sourceLocale`/`targetLocale` match the original and translated locales.
- Unapproved or missing translation review hides the translated page and excludes it from hreflang, related links and sitemap.

### 4. Explicit publication approval

- CMS stage: **Ready** plus explicit approval fields.
- The item must have `status: published` and `publicationApproved: true` **in the same locale**.
- CMS collections have `publish: false`, so the CMS hides publishing controls; the editor can move an item through stages but cannot merge the PR from the collection. A designated maintainer merges after review.
- `direct_publish: false` prevents save-and-publish in one step.
- Commercial availability, asset publication rights and regulatory verification are separate fields; approving one never approves another.

### 5. Production build

- `src/lib/publication.ts` is the single collection-aware, fail-closed policy used by every public listing, detail page, counterpart/hreflang lookup, related link, download listing and media manifest.
- Unknown collections, missing context, missing locale/origin fields or invalid translation approvals fail closed.
- Media is copied from `media/` to `dist/media` only when an approved public page references an approved asset. The temporary manifest is removed after copy.
- Production-mode build rejects fixtures and requires an explicit `SITE_URL`. Preview builds are `noindex`, have no canonical/sitemap and disallow crawling.
- CI runs preview and production-mode test builds plus output scans; the publication policy tests and fixture integration build prove accepted and rejected cases.

## CMS limitations and compensating controls

- Sveltia Editorial Workflow has only three Git stages (`draft`, `pending_review`, `pending_publish`); it cannot enforce named scientific/translation review columns by itself.
- Scientific independence and four-eyes approval are enforced by required fields plus build-time policy, but a user with repository write access could edit approval fields. **Production must use GitHub branch protection requiring pull-request review and restricted write access.** Until then, do not publish real scientific material through a live CMS.
- `publish: false` removes in-CMS publishing for content collections; final publication is a reviewed Git merge (or explicit maintainer action). Editorial workflow is not available with the local workflow and is only usable with a supported remote Git backend.
- Required fields and build gates prevent unreviewed scientific content from rendering, but the CMS cannot verify the truth of identities, credentials, references or regulatory assertions. Those remain human review responsibilities.
- Approval records are data, not cryptographic signatures. Git history and PR review are the audit trail.

## Roles (proposed for production, not yet provisioned)

- **Owner/editor:** adds products, drafts content, uploads approved media, requests publication.
- **Scientific reviewer:** confirms evidence, independence, COI and edits scientific approval fields.
- **Translation reviewer:** confirms English content and translation approval.
- **Maintainer:** merges PRs after CI passes and branch protection is satisfied, runs production build/deploy.

No accounts were created and no production authentication was finalized in PROMPT-008.
