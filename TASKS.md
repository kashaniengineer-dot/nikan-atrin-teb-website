# TASKS

- [x] PROMPT-008: centralize fail-closed publication policy across every public surface.
- [x] PROMPT-008: extend content models (translation origin, scientific governance, standards metadata, product variants/regulatory verification, rights, separate commercial approval).
- [x] PROMPT-008: replace `entry.render()` with Astro 7 `render(entry)` and sanitize raw HTML.
- [x] PROMPT-008: absolute hreflang in preview and page-local x-default in production.
- [x] PROMPT-008: media allowlist manifest with approved-only copy to `dist/media`.
- [x] PROMPT-008: realistic fixtures and unit/integration tests; fixtures excluded from normal/production builds.
- [x] PROMPT-008: mode-aware output scans and CI coverage for preview + production modes.
- [x] PROMPT-008: evaluate Decap vs Sveltia; implement validated Sveltia prototype (`public/admin`) and Persian guide; document limitations.
- [x] PROMPT-008: update docs, AGENTS.md, TASKS.md, CHANGELOG.md; pass audits/builds/tests.
- [x] PROMPT-009: build bilingual catalogue experience (search/filters, product gallery, variant selection, spec tables, comparison, local quotation basket, approved documents, related products/resources).
- [x] PROMPT-009: keep expired regulatory verification non-current and commercial availability separate; resolve brand/category names; add fixture-only catalogue cases.
- [x] PROMPT-009: harden Sveltia prototype with pinned self-hosted 5.8.0 bundle/license/schema copy; validate CMS payload compatibility, publication gate and draft asset exclusion; review role limits.
- [x] PROMPT-009: add catalogue and CMS tests, browser-check Persian/English desktop and mobile layouts, update docs, pass checks/builds/scans/audits.
- [ ] Owner: approve Sveltia CMS and editorial roles.
- [ ] Owner: provide final domain, production auth/App registration and branch protection settings.
- [ ] Owner/reviewers: provide real approved content, identities, references and media rights evidence.
- [ ] Maintainer: after approval/merge, update CMS branch from `dev/catalogue-experience` to the production branch, configure auth `base_url`, then connect production hosting.
- [ ] Maintainer: manually exercise Sveltia **Work with Local Repository** in local Chrome/Edge/Brave (not available in the cloud preview browser).
