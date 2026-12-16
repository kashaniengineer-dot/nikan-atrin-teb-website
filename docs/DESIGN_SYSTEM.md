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
- `src/components/CatalogueBrowser.astro`
- `src/components/ProductCard.astro`
- `src/components/ProductDetailView.astro`
- `src/components/ProductGallery.astro`
- `src/components/TechnicalSpecTable.astro`
- `src/components/QuotationBasket.astro`
- `src/lib/brand.ts` for configurable brand.
- `src/layouts/BaseLayout.astro` composes header, main, footer.

## Catalogue experience
- Preserves the existing navy/teal/bronze identity, typography and spacing; the catalogue adds editorial product rows, a filter panel, technical tables and native dialog panels rather than a new visual theme.
- Product listing: masthead with catalogue counts, category strip, filter bar, result count, product rows with media, localized brand/category labels, REF/identifier facts, commercial availability chip, regulatory chip and compare/request controls.
- Status chips use semantic tone attributes (`neutral`, `positive`, `warning`, etc.) so available, on-request, expired and pending states remain visually distinct without relying on color alone; text is always localized.
- Product detail: two-column editorial layout on desktop, single column on mobile; approved gallery with thumbnail strip and caption, variant selector, identifier/spec block, technical table, document list, related products and scientific resources.
- Comparison dialog: native dialog with responsive table; on narrow screens the table scrolls horizontally inside its wrapper, keeping the page itself free of horizontal overflow. Links use the existing teal accent.
- Quotation basket dialog: product-only lines, quantity stepper, copyable request text, clear action and status message; no pricing or personal-information fields.
- Approved image placeholders and fixture media are clearly labelled test content; no generated or unrelated image is presented as a product photo.
- Catalogue components keep logical properties and mirrored arrows so Persian RTL and English LTR share the same layout rules.

## Scientific Knowledge Center
- Editorial publication character using the existing navy/teal/bronze palette, hairline rules, numbered editorial lists, generous whitespace and readable measure (no repetitive card grids, gradients, heavy shadows or continuous animation).
- Mastheads pair a section eyebrow, display heading, deck and numeric summary; section sub-heads use a hairline rule and text link.
- Article page: wide masthead with byline facts, two-column desktop layout with sticky table-of-contents/citation/review aside and readable article column; mobile stacks to one column.
- Standards and glossary directories use filter bars, hairline result rows, status chips with text labels, alphabet buttons with `aria-pressed` state and clear empty states.
- Print stylesheet hides site chrome/aside/buttons and expands the article to a single column.
- New components: `ArticleReader.astro`, `TableOfContents.astro`, `ReferenceList.astro`, `ArticleDirectory.astro`, `StandardsBrowser.astro`, `GlossaryBrowser.astro`.

## Unified search
- Keeps the navy/teal/bronze editorial identity: masthead, hairline rules, restrained borders and generous whitespace rather than a new visual theme.
- Search page uses a two-column desktop layout (search controls/results + sticky scientific navigation aside) and a single-column mobile layout; all spacing and borders use logical properties for Persian RTL and English LTR parity.
- Search icon in the header uses the existing `.icon-btn` style; footer and mobile navigation include a plain text search link.
- Controls: large labeled search input with primary submit button, pill-like content-type chips with active navy state and `aria-pressed`, bronze-accented synonym panel with muted notes, grouped result sections with hairline headers and focus-visible outlines.
- Results are links with title, description and mono identifier; no cards, gradients or heavy shadows are added. Related concepts use the same small topic-button style as taxonomy child searches.
- New components: `SearchExperience.astro`; new styles are the `/* Unified site-wide search */` section in `src/styles/global.css`.