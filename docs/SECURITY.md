# Security and Privacy

- Only approved public information enters the public build.
- No passwords, tokens or private credentials in source code.
- Draft content and private source documents must not be copied into `dist`, sitemap, search indexes, public JSON or downloadable assets.
- No real patient data.
- No unapproved products or business development information.
- Content approval is enforced at build time.
- Secrets belong in environment configuration or the hosting provider, never in the repository.

## Dependency audit (PROMPT-004)

Commands run: `npm audit`, `npm audit --omit=dev`, `npm audit fix`.

Before remediation: 13 vulnerabilities (6 moderate, 4 high, 3 critical) in full audit; 8 (1 low, 3 moderate, 3 high, 1 critical) in production dependencies only.

Affected (production path): astro (critical, multiple XSS/SSRF/RCE advisories, depends on esbuild, sharp, svgo, zod, zod-to-ts), css-what (moderate, via svgo), esbuild (moderate, dev server issues), sharp (high, libvips/libheif/librsvg), zod (high, memory exhaustion).

Build/dev only: vitest, @vitest/mocker, tinypool, vite, vite-node (moderate/critical).

Runtime/build-time exposure: static site output means no server runtime. Most advisories affect the build toolchain or development server. Astro rendering advisories relate to template rendering; this project uses static templates without untrusted spread attribute names or dynamic tag names, limiting exposure, but the dependency remains vulnerable.

Remediation applied: `npm audit fix` (compatible only) applied no changes. No force upgrade performed. All fixes require breaking major upgrades (astro 5 to 7, vitest 2 to 5, zod 3 to 4) which are out of scope for this phase.

Remaining vulnerabilities and follow-up:
- Keep astro, zod, vitest on current majors until a planned, tested upgrade.
- Re-run audit after each dependency change.
- Do not use Astro image optimization endpoint or AVIF processing with untrusted input.
- Do not run the development server on untrusted networks.
