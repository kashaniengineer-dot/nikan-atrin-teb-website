# Sveltia CMS vendored bundle

This directory contains a pinned, self-hosted copy of Sveltia CMS for the
credential-free admin prototype. The public site does not load the CMS from a
third-party CDN.

- Package: `@sveltia/cms`
- Version: `5.8.0`
- Source tarball: `https://registry.npmjs.org/@sveltia/cms/-/cms-5.8.0.tgz`
- Upstream: https://github.com/sveltia/sveltia-cms
- License: MIT (see `LICENSE.sveltia-cms-5.8.0.txt`)
- Bundle file: `sveltia-cms-5.8.0.js`
- SHA-256 of bundle: `fe7ededdebcfeffac0c10fd7504fcc1a24a37c522d295f3bb11ae3c090c73a31`
- Schema copy: `tests/schemas/sveltia-cms.schema.json` (same version, for CI validation)

## Update procedure

1. Fetch the exact package version from the npm registry (do not use a floating
   version or a CDN URL in production).
2. Copy `package/dist/sveltia-cms.js` to `public/admin/vendor/sveltia-cms-<version>.js`.
3. Copy `package/LICENSE.txt` to `public/admin/vendor/LICENSE.sveltia-cms-<version>.txt`.
4. Update the script path in `public/admin/index.html`, this file, and the
   SHA-256 value in `tests/cms-config.test.ts`.
5. Re-run the CMS config schema validation and the full test/build/scan suite.

No credentials, tokens, or authentication endpoints are stored in this
directory. Production OAuth is intentionally not configured.
