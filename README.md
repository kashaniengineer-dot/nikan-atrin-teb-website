# Nikan Atrin Teb Website

International scientific knowledge platform and professional B2B medical product catalogue for medical equipment, sterilization and infection prevention.

## Technology
- Astro
- TypeScript (strict)
- Static HTML generation
- Minimal client-side JavaScript
- Astro Content Collections with Zod validation

## Development

Requirements:
- Node.js >=22.23.4 (Node.js 24 LTS recommended).
- npm >=9.6.5.

```bash
npm ci
npm run dev
npm run check
npm test
npm run build
npm run scan:dist
```

## Localization
- Default locale: Persian (`fa`), RTL.
- Second locale: English (`en`), LTR.
- Localized URLs are independent.

## Content
Content lives in `src/content/*` and is validated by `src/content.config.ts`.
Only content with `status: published` and `publicationApproved: true` may appear on the public site.

## Deployment
Target: ordinary static shared hosting (for example Netafraz). No serverless functions or paid services are required.

## Status
Phase 1 foundation. No real product specifications or medical articles are published yet.
