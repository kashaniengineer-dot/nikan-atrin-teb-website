# AGENTS.md

## Project
Nikan Atrin Teb international medical equipment and sterilization knowledge platform.

## Rules for automated agents
- Do not publish unreviewed scientific content.
- Do not invent specifications, certificates, approvals, regulatory status, citations, reviewer identities or medical claims.
- Do not enter real patient data, secrets, tokens or private credentials in source, CMS config, browser code or commits.
- Do not create external accounts, purchase services or finalize production OAuth without explicit approval.
- Do not change production data, deploy publicly or merge into `main` without explicit approval.
- Keep the site static. Avoid serverless functions and paid services.
- Preserve Persian RTL and English LTR behavior.
- Keep categories and brands data-driven through content collections.
- Keep the visual identity consistent with `docs/DESIGN_SYSTEM.md`; do not redesign without approval.
- Use only the centralized publication helpers in `src/lib/publication.ts` and `src/lib/public-content.ts` for every public surface (listings, details, hreflang/counterparts, related links, downloads, media).
- Do not weaken the fail-closed policy, translation rules or scientific governance checks to make content appear.
- Never put fixtures in `src/content`; test fixtures live only under `tests/fixtures` and load only with `CONTENT_TEST_FIXTURES=1`. They must never enter normal or production builds.
- Keep source media in `media/`, not `public/`; only approved referenced assets may be published.
- Do not add raw HTML rendering back into Markdown without sanitization.
- Preserve existing content IDs and fields; add fields compatibly.
- The Sveltia prototype must stay credential-free. Production auth is a documented blocker; do not insert `base_url`, tokens or OAuth secrets.
- Keep CMS Persian labels/help and required publication fields intact when editing `public/admin/config.yml`. Validate config against the Sveltia schema after edits.
- Run `npm run check`, `npm test`, preview build + scan and production-mode test build + scan with an explicit test domain before committing core changes. Run `npm audit` and `npm audit --omit=dev`.
- Update documentation (`docs/`, `AGENTS.md`, `TASKS.md`, `CHANGELOG.md`) for workflow or content-model changes.
- Keep content collections empty until real approved content exists; do not leave local CMS test edits behind.
