# CMS Evaluation (PROMPT-008, updated PROMPT-009)

Date: 2026-12-15. Scope: Decap CMS vs Sveltia CMS for Nikan Atrin Teb. Evaluation uses current official documentation and does not assume paid services or external accounts. No production OAuth was finalized in this branch. PROMPT-009 pinned and self-hosted the selected Sveltia 5.8.0 bundle and added schema/payload validation tests.

## Requirement context

- Static Astro site on ordinary shared hosting.
- Bilingual Persian (RTL, default) and English content in the existing content collections.
- Private GitHub repository owned by the company.
- One nontechnical owner should add products, edit scientific articles, upload media and request publication.
- Scientific content must never publish without review and explicit approval.
- No browser-visible repository credentials and no insecure auth bypass.

## Comparison

| Criterion | Decap CMS | Sveltia CMS |
| --- | --- | --- |
| Persian UI and RTL | `fa` locale exists in `decap-cms-locales`, but the non-English locale must be registered manually in code (extra JS bundle/build step). RTL layout is not documented as automatic and needs testing/customization. | 36 UI languages including Persian (`fa`), with automatic RTL layout (editing and preview panes reverse). Selected from browser language or application settings. |
| English editing | Full English UI. | Full English UI, and side-by-side locale editing with missing translations flagged. |
| GitHub private repository | GitHub backend requires write access to the repository. Default Netlify OAuth requires a Netlify account; other options include an external OAuth client or Decap Turbo (free tier/paid tiers). | GitHub backend supports OAuth, PKCE and access token sign-in. Default OAuth uses Netlify's endpoint; a self-hosted Sveltia CMS Authenticator (Cloudflare Worker + GitHub App, free hosting tier) limits access to one repository. |
| Secure authentication | OAuth/PKCE/token; credentials stay in browser session or Git OAuth flow, never in source. Requires external OAuth setup for production. | OAuth/PKCE/token; local Chromium workflow needs no authentication or proxy. Production OAuth still requires an auth endpoint / app registration. |
| Draft and editorial workflow | Editorial workflow with Draft / In Review / Ready via PR branches and labels. Supported on GitHub and several other backends. | Editorial workflow with the same Git-PR model, configurable stages (`draft`, `pending_review`, `pending_publish`), `direct_publish: false`, `allow_incomplete_drafts: false`, and per-collection `publish: false` to hide publishing controls. |
| Image and PDF uploads | Media library + image/file widgets; external media libraries supported. | Media library + image/file widgets, drag-and-drop, configurable size limit and filename slugification. |
| Product variants / repeatable fields | List, object, select, relation, number, string, text, file, image, etc. | Same widget set plus key-value widget, better object/list UX, `keyvalue` usable for dimensions. |
| Cross-collection relationships | Relation widget supported. i18n limitations are documented: file collections only `single_file`; list widgets only `i18n: true` and sub-field i18n is ignored. Recent path-resolution i18n issue is open for substring matching of slugs. | Relation widget supported, including multiple relations and editing related entries from the relation field. Sveltia states the Decap i18n limitations do not apply. |
| Static shared hosting | Static `/admin/index.html` + `config.yml`; works on any static host. | Static `/admin/index.html` + `config.yml`; works on any static host. Local workflow needs Chromium (File System Access API). |
| Maintenance complexity | Large legacy codebase with public docs; requires custom JS for `fa` UI registration and OAuth setup. | Smaller, modern codebase, single maintainer, frequent releases. CDN script is the official install path, so admin depends on UNPKG availability (self-hosting is possible). |
| Actual cost | Core is MIT/free. Hosted auth via Netlify free account or Decap Turbo (free tier/paid); self-hosted OAuth costs hosting effort. | Core is MIT/free. Local workflow free. Self-hosted auth worker has a free tier; no mandatory subscription. Most distribution/hosting services are free. |

### Official sources consulted

- Sveltia editorial workflow: https://sveltiacms.app/en/docs/workflows/editorial
- Sveltia local workflow: https://sveltiacms.app/en/docs/workflows/local
- Sveltia UI/localization and RTL: https://sveltiacms.app/docs/ui
- Sveltia i18n: http://sveltiacms.app/docs/i18n
- Sveltia GitHub backend: https://sveltiacms.app/en/docs/backends/github
- Sveltia Authenticator: https://github.com/sveltia/sveltia-cms-auth
- Sveltia FAQ / licensing: https://sveltiacms.app/en/docs/faq
- Decap i18n and limitations: https://decapcms.org/docs/i18n
- Decap configuration locale: https://decapcms.org/docs/configuration-options
- Decap GitHub backend: https://decapcms.org/docs/github-backend/
- Decap editorial workflows: https://decapcms.org/docs/editorial-workflows/
- Decap backend/auth overview: https://decapcms.org/docs/backends-overview

## Recommendation

**Sveltia CMS is recommended for this project, subject to company approval.**

Reasons: first-class Persian UI and automatic RTL, first-class i18n matching the `fa/` + `en/` folder structure, safer editor controls (`allow_incomplete_drafts: false`, `publish: false`), no custom JS bundle needed for Persian UI, and no mandatory paid service. The main trade-offs are a smaller maintainer base and the need to track/pin the self-hosted bundle (plus Sveltia's ancillary runtime font/version requests).

Decap remains a reasonable fallback if the company later needs its wider Git-host support, but it needs extra work for Persian UI registration, RTL testing and i18n list/relation caveats.

## Prototype implemented

- `public/admin/index.html` — Sveltia admin shell (sanitized, `noindex`) loading the self-hosted bundle.
- `public/admin/vendor/sveltia-cms-5.8.0.js` — pinned `@sveltia/cms@5.8.0` bundle with MIT license, SHA-256 provenance in `public/admin/vendor/README.md`, and hash/license assertions in `tests/cms-config.test.ts`.
- `tests/schemas/sveltia-cms.schema.json` — matching official schema copy used by CI to validate the config.
- `public/admin/config.yml` — validated against the official Sveltia JSON schema; prototype branch `dev/catalogue-experience`.
- Collections: products, categories, brands, articles, standards, references, authors, downloads, glossary, tools; singleton: general website settings.
- Persian labels and help text on fields; media uploaded to `media/` and served from `/media/`.
- Editorial workflow: `draft → pending_review → pending_publish`, `direct_publish: false`, `allow_incomplete_drafts: false`, `publish: false` on content collections.
- Realistic approved Persian/English and draft product payload fixtures under `tests/fixtures/cms/` are checked against the shared content schemas and publication gate; CMS fields are checked against every collection schema.
- No credentials, tokens or OAuth secrets in the browser or repository. `base_url` is intentionally commented out; production auth is a remaining blocker.

## Known limitations

- Sveltia Editorial Workflow only has three generic Git stages; the scientific/translation/approval sequence is enforced by required fields plus the build-time publication policy, not by custom CMS column names.
- Sveltia's CMS permissions follow GitHub repository write access. It cannot prove reviewer independence or enforce four-eyes approval by itself. Branch protection / required PR review is needed for production.
- Local workflow works only in Chromium-based browsers (Chrome, Edge, Brave) and saves changes to the working tree without pushing.
- The main admin script is self-hosted, so its availability no longer depends on UNPKG. Sveltia 5.8.0 still makes ancillary runtime requests to third-party endpoints (fonts via jsDelivr, version metadata via unpkg, GitHub status); a strictly offline/CSP deployment needs a review/allowlist at the host or reverse proxy.
- Browser UI language follows the browser locale (e.g. `fa-IR` gives Persian RTL; an `en-US` browser shows English shell controls with Persian labels). The product form itself was validated in a disposable `test-repo` browser context; no test config or record was committed.
- The local `Work with Local Repository` picker was not exercised in the cloud preview browser; it remains a manual Chromium check.
- No production domain/OAuth app exists yet; the configured `branch` is still the prototype development branch (see `public/admin/config.yml`) and must be changed to the production branch after approval.
- PROMPT-026 audit (20 December 2026): the prototype remains credential-free and local-only; no paid dependency or auth change was introduced. Every collection keeps `publish: false`, `direct_publish: false`, `allow_incomplete_drafts: false`; `/admin` is removed from production builds and must remain absent from public production output. A simple Persian owner guide for the affordable Git-based workflow is delivered privately in `NIKAN-Readiness-026.zip` (`owner-guide-fa.md`) and documented in `docs/CMS_USER_GUIDE_FA.md`. Online CMS launch remains a P0 owner decision in `editorial/readiness-026/publication-readiness-checklist.md`.
