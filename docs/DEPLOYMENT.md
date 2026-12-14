# Deployment

## Target
Ordinary static shared hosting, such as Netafraz.

## Build

Requirements: Node.js >=22.23.4 (Node.js 24 LTS recommended), npm >=9.6.5.

```bash
npm ci
npm run build:preview
# Production build requires a configured domain:
SITE_URL=https://example.com BUILD_MODE=production npm run build:production
```
Upload the contents of `dist/` to the hosting document root.

## Requirements
- Static files only.
- No serverless functions.
- No mandatory paid services or proprietary hosting dependencies.
- Update `site` in `astro.config.mjs` to the final domain before production.
- Configure redirects for stable URLs if needed.
