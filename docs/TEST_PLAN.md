# Test Plan

## Checks
- `npm run check`: Astro and TypeScript type checking.
- `npm test`: Vitest unit tests.
- `npm run build`: static production build.
- `npm run scan:dist`: leakage scan of generated output.

## Test areas
- Publication safeguard filtering.
- Content schema validation.
- Bilingual routing and language attributes.
- Accessibility basics: skip link, semantic navigation, focus styles.
- Build output contains no draft or private markers.

## Future
- Add end-to-end tests after more pages are implemented.
- Add Lighthouse or Web Vitals checks when a stable preview URL exists.
