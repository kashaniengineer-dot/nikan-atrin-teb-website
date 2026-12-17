// Approved NIKAN display brand configuration. The legal company name stays separate.
export const brand = {
  display: "NIKAN",
  displayFa: "نیکان",
  legal: "Nikan Atrin Teb",
  legalFa: "نیکان آترین طب",
  knowledgeSection: "NIKAN Knowledge Center",
  knowledgeSectionFa: "مرکز دانش نیکان",
  tagline: "International medical equipment and sterilization knowledge platform",
  logo: {
    design: "NIKAN Logo Design 06",
    // Unmodified raster master, stored outside public/ under the media policy.
    masterSource: "media/brand/NIKAN-Logo.png",
    masterWidth: 2172,
    masterHeight: 724,
    masterSha256: "c5d02b129284423f288a18f930b27a40a2ff3ef5e13e73f555f7de8fafdcb190",
    // Optimized web assets derived from the approved raster without redrawing.
    fullPng: "/brand/nikan-logo-full.png",
    fullWebp: "/brand/nikan-logo-full.webp",
    monogramPng: "/brand/nikan-logo-monogram.png",
    icon512: "/brand/nikan-icon-512.png",
    icon192: "/brand/nikan-icon-192.png",
    appleTouchIcon: "/brand/apple-touch-icon.png",
    favicon: "/favicon.ico",
    favicon32: "/brand/favicon-32x32.png",
    favicon16: "/brand/favicon-16x16.png",
    ogImage: "/brand/nikan-og-image.png",
    ogImageWebp: "/brand/nikan-og-image.webp",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    width: 1200,
    height: 244,
  },
} as const;
