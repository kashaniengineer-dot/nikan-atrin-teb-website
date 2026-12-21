# Design System

## Brand foundation
- Approved identity: **NIKAN Logo Design 06**, approved by the company owner.
- Display brand: **NIKAN**; legal company name: **Nikan Atrin Teb**; scientific section: **NIKAN Knowledge Center**.
- The exact approved monogram, wordmark, typography, proportions and colours are preserved. The logo is never redesigned, recoloured, regenerated, distorted or replaced.
- MARGAL keeps its independent visual identity and is never modified or redrawn as part of NIKAN branding.
- Visual character: internationally credible medical technology and scientific knowledge platform with a European industrial and Swiss editorial aesthetic. Calm typography, generous whitespace, hairline rules, editorial indexes and restrained colour. No generic gradients, oversized shadows, decorative clutter or unnecessary animation.

## Approved logo assets
| Asset | Path | Notes |
|---|---|---|
| Raster master (unmodified) | `media/brand/NIKAN-Logo.png` | 2172×724 PNG, white background; SHA-256 `c5d02b129284423f288a18f930b27a40a2ff3ef5e13e73f555f7de8fafdcb190`. Source master, not copied into `dist/`. |
| Full lockup PNG | `/brand/nikan-logo-full.png` | 1200×244, cropped from the master with 24px safety padding; no redraw. |
| Full lockup WebP | `/brand/nikan-logo-full.webp` | Same 1200×244 crop for modern browsers. |
| Monogram crop PNG | `/brand/nikan-logo-monogram.png` | Cropped from the approved monogram only, aspect ratio preserved. |
| App/favicon icons | `/brand/nikan-icon-512.png`, `/brand/nikan-icon-192.png`, `/brand/apple-touch-icon.png`, `/favicon.ico`, `/brand/favicon-32x32.png`, `/brand/favicon-16x16.png` | Faithful monogram crop on a white square; multi-size ICO for 16/32/48px. |
| Social-sharing image | `/brand/nikan-og-image.png` (WebP companion available) | 1200×630 white canvas with the approved lockup, navy top rule and turquoise bottom rule. |

Rules:
- Retain the raster master because faithful vector conversion is unavailable. No SVG wrapper is presented as a "true vector" logo.
- A transparent logo version is not produced because the approved master has a baked white matte. Keep the logo on white or off-white surfaces; in dark areas use a white logo plate.
- Never recolour, redraw, retype, rotate, stretch or apply effects to the logo.
- Derived assets use only cropping and proportional resampling.

### Clear space
- Keep clear space of at least 25% of the lockup height on every side.
- Do not place text, icons, borders or competing graphics inside this zone.
- In the dark footer, the lockup sits on a white plate with padding; the navy wordmark is never placed directly on navy.

### Minimum display size
- Full lockup: at least 160px wide in digital UI (about 33px high); do not use the full lockup below 140px wide.
- Header: 36px high on desktop, 30px on mobile, 26px below 360px viewport width.
- Footer: 32px high on a white plate; hero brand panel: up to 520px wide.
- Monogram icon: 16px minimum (favicon), 180px for apple-touch-icon, 512px for app/social use.

### Responsive logo behaviour
- `src/components/BrandLogo.astro` renders `<picture>` with WebP and PNG fallback, intrinsic `width`/`height` and automatic height.
- Header logo loads eagerly with high priority; footer logo loads lazily. Hero logo uses the shared component and scales within the panel.
- Width is always `auto`; the intrinsic 1200:244 ratio is preserved at all breakpoints.
- In RTL the logo is not mirrored because it is an approved brand mark.

## Color tokens
| Token | Value | Use |
|---|---|---|
| `--color-navy` | `#03284d` | Primary, headings, primary buttons, dark footer and Knowledge Center band |
| `--color-turquoise` | `#00a8a2` | Decorative brand accent: hairline rules, active nav underline, notice edge, large non-text highlights |
| `--color-turquoise-bright` | `#00c2b8` | Accent on deep navy surfaces (contrast ≈5.0:1 on `#03284d`) |
| `--color-teal` | `#006d73` | Accessible accent for links, eyebrows, labels and hover text on light surfaces |
| `--color-pale-blue` | `#dcebed` | Soft cool neutral background where needed |
| `--color-off-white` | `#f5f7f6` | Primary surface background, hero, notices |
| `--color-bronze` | `#9a866a` | Restrained warm neutral for sparse legacy notice/warning accents |
| `--color-text` | `#12212f` | Body text |
| `--color-text-muted` | `#3f4b57` | Secondary text |
| `--color-text-subtle` | `#4b5563` | Metadata and fineprint |
| `--color-border` | `#d7e0e0` | Hairline borders |
| `--color-border-strong` | `#b5c4c7` | Stronger editorial rules |

### Contrast requirements
- Normal body text must meet WCAG 2.2 AA: at least 4.5:1 against its background.
- Large text (≥24px regular or ≥18.66px bold) must meet at least 3:1.
- UI components, focus indicators and meaningful graphics must meet at least 3:1.
- Verified ratios: navy `#03284d` on white 14.85:1 and on off-white 13.8:1; teal `#006d73` on white 6.11:1 and on off-white 5.68:1; muted text `#3f4b57` on white 8.92:1; white on navy 14.85:1.
- Bright turquoise `#00a8a2` is 2.95:1 on white, so it is not used for normal text on light surfaces. Use `--color-teal` for text and reserve turquoise for decoration; `#00c2b8` is approved for accent text only on deep navy.
- Focus outlines use the accessible teal accent with a visible offset.

## Typography
- Persian (RTL): Vazirmatn (weights 400, 500, 600, 700), self-hosted woff2 files under `public/fonts/` and declared once in `src/styles/global.css`.
- English (LTR): Inter (weights 400, 500, 600, 700), self-hosted woff2 files under `public/fonts/` and declared once in `src/styles/global.css`.
- Monospace: system monospace stack for technical indexes, standard codes and numeric metadata.
- Scale: xs 0.75rem to 6xl 3.75rem; hero display uses a fluid clamp from 2.25rem to 4.25rem.
- Headings use tight leading and tracking; Persian RTL resets uppercase tracking where it does not apply.
- Editorial labels use small uppercase text in LTR and plain localized text in RTL.

## Spacing
Scale based on 0.25rem increments: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32.

## Grid and breakpoints
- Container max: 1200px, padding 1.5rem (1rem in the mobile header).
- Breakpoints: 640px, 768px, 900px, 960px, 1024px as appropriate for each component.
- Grids: 1 column mobile, 2 at 640px, 3/4 at desktop widths.
- Editorial sections use hairline top rules and asymmetric two-column heads rather than card grids.

## Buttons
- Primary: deep navy background, white text; hover shifts to accessible teal.
- Secondary: transparent with navy border; hover fills navy.
- Ghost: accessible teal text; underline on hover, no fill.
- Light (on navy band): white background with navy text; hover uses bright turquoise.
- Radius 4px; no hover lift or continuous animation.

## Links
- Accessible teal (`--color-teal`) for inline links; underline on hover with offset.
- Card links and text links use a restrained arrow; RTL mirrors the arrow direction.

## Forms
- Inputs use 1px border, 4px radius, focus outline 2px accessible teal with offset.
- Labels are explicit; search controls keep live status and keyboard support.

## Cards
- White background, 1px border, restrained radius and 2rem padding where a card is the right container (catalogue/product surfaces).
- No heavy shadows or 2px hover lifts. Hover changes border/shadow subtly only.
- Homepage avoids repetitive card grids: product categories, knowledge entries, tools and standards are editorial indexes/lists separated by hairlines.

## Tables
- 1px borders, compact padding, horizontal scroll inside wrappers where needed.

## Image handling
- Licensed or approved images only, locally hosted.
- Approved NIKAN brand assets are derived from the raster master by cropping/resizing only.
- Development placeholders remain clearly marked; no generated or unrelated images are presented as authentic product or facility photos.

## Navigation and header
- Sticky header on white with a bottom hairline; approved full logo on the left in LTR and right in RTL via logical layout.
- Desktop: primary navigation with `aria-current="page"` and a 2px turquoise underline for the active item.
- Mobile: menu toggle with `aria-expanded`/`aria-controls`; full navigation and search link open in the slide-down panel. The panel closes on Escape, link activation and crossing the 1024px desktop breakpoint; Escape restores focus to the toggle. The skip link is clipped until keyboard focus, uses RTL-aware physical/logical placement and targets `<main id="main" tabindex="-1">`.
- Header actions: search icon button, language switcher, mobile menu button.

## Footer
- Deep navy surface with approved logo on a white plate, company facts, platform/knowledge/company link columns and an approved-contact notice.
- Footer and header link destinations are data-driven from approved public content; empty sections and placeholder contact links are hidden, and the placeholder contact notice is not shown publicly. When only two footer columns exist (brand plus company), they balance into two equal columns on desktop.

## Homepage composition
- Shared components: `src/components/HomePage.astro` and `src/components/HomeArtwork.astro` render both locales from `src/lib/homepage-copy.ts`; the approved full logo stays in the header (and footer), never repeated as a large hero panel.
- Hero: off-white editorial split layout with text first in the DOM and on small screens; desktop balances copy and a custom lightweight SVG of three clearly separated, slightly staggered packaging rolls with distinct opaque paper and translucent film edges, fine cut ends and subtle shadows, with no fictitious markings. Dark navy text, teal accents, generous whitespace, eyebrow with turquoise rule, exact localized H1/lead copy, primary CTA to the expertise sections (or public products when available) and secondary CTA to the localized About page. No fake imagery, statistics, carousel or animation.
- Expertise: three readable, non-clickable rule-topped areas (instrument cleaning, packaging, sterilization monitoring) with original line icons and preserved card anchor IDs. A concise buyer-focused deck gives examples (cleaning brushes, packaging rolls, chemical indicators); the redundant numbered link strip is removed. These describe company scope, not inventory, approvals or stock.
- Public listings: repositories use existing public-only loaders for products, brands and knowledge; empty sections are omitted entirely. Knowledge links appear only for approved public articles/standards/glossary/tools.
- Removed generic platform/development language, dummy standards/tools, empty search CTAs, placeholder contact blocks and oversized repeated hero logo. Navigation and footer hide empty destinations.

## Unified search consistency
- Keeps the same editorial masthead, hairline rules, navy primary controls, accessible teal links, turquoise-accented synonym panel and generous whitespace.
- Search page uses a two-column desktop layout (search controls/results + sticky scientific navigation aside) and single-column mobile layout.
- Controls: large labeled search input with primary submit button, content-type chips with active navy state and `aria-pressed`, turquoise-edged synonym panel and grouped result sections with hairline headers.
- Search icon in the header uses `.icon-btn`; footer and mobile navigation include search links.

## Accessibility
- Skip link, semantic landmarks, visible focus styles, sufficient contrast, labelled controls.
- RTL/LTR direction set on the `html` element; logical properties used throughout, with targeted physical fallbacks for container centering/side padding, header actions and hero button spacing in older engines. Vite `cssTarget` keeps conventional `min-width`/`max-width` media queries in the built CSS bundle.
- Arrow glyphs are mirrored in RTL; the logo itself is never mirrored.
- Motion is minimal and respects `prefers-reduced-motion`.

## Reusable component architecture
- `src/components/BrandLogo.astro` — approved logo picture component with header/footer contexts (legacy hero context unused on homepages).
- `src/components/HomePage.astro` and `src/components/HomeArtwork.astro` — shared localized homepage sections and decorative three-roll packaging SVG.
- `src/lib/site-navigation.ts` — cached public-only availability for conditional header/footer links.
- `src/components/SiteHeader.astro` — brand logo, conditional navigation/search, language switcher, mobile panel.
- `src/components/SiteFooter.astro` — logo plate, company facts, concise scope tagline and conditional footer links.
- Catalogue components (`CatalogueBrowser`, `ProductCard`, `ProductDetailView`, `ProductGallery`, `TechnicalSpecTable`, `QuotationBasket`), Knowledge Center components (`ArticleReader`, `TableOfContents`, `ReferenceList`, `ArticleDirectory`, `StandardsBrowser`, `GlossaryBrowser`) and `SearchExperience` keep their existing editorial behaviour with the updated palette.
- `src/lib/brand.ts` holds brand and approved logo metadata.
- `src/layouts/BaseLayout.astro` composes head metadata (favicon, theme-color, Open Graph/Twitter image), header, main and footer.

## Catalogue experience
- Uses the approved navy/turquoise/off-white palette, typography and spacing with editorial product rows, filter panel, technical tables and native dialog panels rather than a new visual theme.
- Status chips use semantic tone attributes so available, on-request, expired and pending states remain visually distinct without relying on colour alone; text is always localized.
- Product detail keeps the two-column editorial layout on desktop and single column on mobile.
- Comparison and quotation dialogs keep logical properties, mirrored arrows and inner table scrolling on narrow screens.
- Approved image placeholders and fixture media remain clearly labelled; no generated image is presented as a product photo.
- The private offline product preview (PROMPT-022) reuses the same tokens, Logo Design 06, typography, neutral product-image surfaces, card/list rhythm, two-column detail layout and balanced footer. Its small draft banner, featured-card grid and five-item collection extend existing classes through preview-only CSS under `editorial/product-preview/`; no public inventory or approval state changes.
- PROMPT-023 replaces the private preview hero SVG with the authentic 4A flat-reel photograph on a white frame (`object-fit: contain`, natural colour, no crop/tint/text) while keeping the same hero grid, heading, Logo Design 06 and navigation. The MARGAL packaging concept appears once below the collection as a centered design study on a white frame with a small visible caption in both languages; it is never used as a product card/detail image. The public homepage hero keeps its decorative SVG pending owner approval. All preview-only styling stays under `editorial/product-preview/styles/preview.css` and does not enter public CSS or output.
- The private Knowledge Center preview (PROMPT-024) keeps the same approved palette, typography, Logo Design 06 and editorial identity while extending the scientific-editorial layout: a slim bilingual draft banner, sticky header with desktop nav and native `<details>` mobile menu, masthead with numeric summary, hairline topic cards, labeled local search field with live status, readable article measure, sticky TOC on desktop, numbered section headings with anchor links, horizontally scrollable table regions with visible focus, citation links and numbered reference lists, related article/product cards and a balanced two-column footer with improved desktop and mobile spacing. All preview-only styling lives under `editorial/knowledge-preview/styles/knowledge-preview.css` (including Chromium 83 physical fallbacks) and does not enter public CSS or output.

## Scientific Knowledge Center
- Editorial publication character using the approved palette, hairline rules, numbered editorial lists, generous whitespace and readable measure.
- Mastheads pair a section eyebrow, display heading, deck and numeric summary; section sub-heads use a hairline rule and text link.
- Article page: wide masthead with byline facts, two-column desktop layout with sticky table-of-contents/citation/review aside and readable article column; mobile stacks to one column.
- Standards and glossary directories keep filter bars, hairline result rows, status chips with text labels, alphabet buttons with `aria-pressed` state and clear empty states.
- Print stylesheet hides site chrome/aside/buttons and expands the article to a single column.

## RTL and LTR behaviour
- Direction is driven by locale via `localeDir`.
- Logical properties (`margin-inline`, `padding-inline`, `border-inline-start`) are used throughout.
- Mirrored arrow icons and RTL letter-spacing resets are applied where needed.
- Persian and English homepages share the same component structure and design tokens; only copy and localized links differ.
- Private combined review (PROMPT-025) adds a static offline entry page (`editorial/review-preview/index.html`) that reuses the approved Logo 06, local Vazirmatn/Inter fonts and the same navy/teal/paper palette with private-draft amber banners. Product and knowledge previews gain combined-only navigation links between sections and back to the entry; `TechnicalSpecTable.astro` accepts optional localized column headers used only by private previews, so public spec tables remain unchanged. Confirmed MARGAL facts render in the existing spec-table component; the A002/A038 educational-context block uses the same card/type hierarchy and preview-only CSS.

## Contact pages and 404 (V1.0)
- The bilingual contact and about pages use the existing Logo 06, palette, typography, spacing and RTL/LTR layout tokens; no visual identity was redesigned. The custom `404.html` page is bilingual, noindex, and routed to the homepages, catalogue and contact pages with the same design tokens. Product quotation CTAs reuse existing button styles.

