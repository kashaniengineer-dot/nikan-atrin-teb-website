# Design System

## Principles
- Premium, scientific, industrial and editorial.
- Refined, trustworthy, distinctive, spacious.
- No generic gradients, heavy shadows, oversized icons or decorative clutter.
- Bronze accent used sparingly.

## Color tokens
| Token | Value | Use |
|---|---|---|
| `--color-navy` | #102c43 | Primary, headings, primary buttons |
| `--color-teal` | #087f8c | Accent, links, secondary emphasis |
| `--color-pale-blue` | #bddde0 | Soft backgrounds, badges |
| `--color-off-white` | #f3f6f7 | Surface backgrounds |
| `--color-bronze` | #b58d58 | Sparse accent, notices |
| `--color-text` | #1a2433 | Body text |
| `--color-text-muted` | #4a5568 | Secondary text |
| `--color-border` | #d6e0e2 | Borders |

## Typography
- Persian (RTL): Vazirmatn (weights 400, 500, 600, 700), locally hosted via @fontsource.
- English (LTR): Inter (weights 400, 500, 600, 700), locally hosted via @fontsource.
- Scale: xs 0.75rem to 6xl 3.75rem.
- Headings use tight leading and tight tracking.

## Spacing
Scale based on 0.25rem increments: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32.

## Grid and breakpoints
- Container max: 1200px, padding 1.5rem.
- Breakpoints: 640px, 768px, 1024px.
- Grids: 1 column mobile, 2 at 640px, 3/4 at 1024px.

## Buttons
- Primary: navy background, white text.
- Secondary: transparent with navy border.
- Ghost: teal text.
- Radius 4px, subtle hover lift.

## Links
- Accent teal, underline on hover.

## Forms
- Inputs use 1px border, 4px radius, focus outline 2px accent.

## Cards
- White background, 1px border, 8px radius, 2rem padding.
- Hover: border becomes primary, subtle shadow and 2px lift.

## Tables
- 1px borders, zebra rows optional, compact padding.

## Image handling
- Licensed images only, locally hosted.
- Development placeholders clearly marked.
- No generated or unrelated images as authentic product photos.

## Navigation
- Sticky header, wordmark, primary nav, search icon, language switcher.
- Mobile: hamburger menu with slide-down panel.

## Accessibility
- Skip link, semantic landmarks, focus styles, sufficient contrast.
- RTL/LTR direction set on html element.

## RTL and LTR behavior
- Direction driven by locale via `localeDir`.
- Logical properties (margin-inline, padding-inline) used throughout.
- Mirrored arrow icons via CSS.

## Reusable component architecture
- `src/components/SiteHeader.astro`
- `src/components/SiteFooter.astro`
- `src/lib/brand.ts` for configurable brand.
- `src/layouts/BaseLayout.astro` composes header, main, footer.