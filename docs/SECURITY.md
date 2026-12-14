# Security and Privacy

- Only approved public information enters the public build.
- No passwords, tokens or private credentials in source code.
- Draft content and private source documents must not be copied into `dist`, sitemap, search indexes, public JSON or downloadable assets.
- No real patient data.
- No unapproved products or business development information.
- Content approval is enforced at build time.
- Secrets belong in environment configuration or the hosting provider, never in the repository.

## Node.js version requirement (PROMPT-006)

Astro 7.5.1 requires Node.js >=22.23.4. CI and local development use Node.js 24 LTS.

## Dependency audit (PROMPT-005)

Commands run: `npm ci`, `npm audit`, `npm audit --omit=dev`.

Before remediation: 13 vulnerabilities (6 moderate, 4 high, 3 critical) in full audit; 8 (1 low, 3 moderate, 3 high, 1 critical) in production dependencies only (PROMPT-004 baseline).

Remediation applied:
- Upgraded `astro` from 5.18.2 to 7.5.1.
- Upgraded `vitest` from 2.1.9 to 5.1.2.
- Upgraded `@astrojs/check` from 0.9.0 to 0.9.12.
- Removed unused `zod` devDependency (Astro 7 provides `astro/zod`).
- Added `@astrojs/sitemap` 3.7.8.
- Added npm override `css-what` to ^8.1.0 to clear the transitive svgo advisory.
- Migrated `src/content.config.ts` to `astro/zod` and `z.url()`.

After remediation: 0 vulnerabilities (full audit and production-only audit).

Residual findings: none.

Exposure notes:
- Static site output means no server runtime.
- Do not use Astro image optimization endpoint or AVIF processing with untrusted input.
- Do not run the development server on untrusted networks.
