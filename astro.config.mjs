import { defineConfig } from "astro/config";

const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
const site = configuredSite || "https://example.invalid";

const integrations = [];
if (configuredSite) {
  const { default: sitemap } = await import("@astrojs/sitemap");
  integrations.push(sitemap());
}

export default defineConfig({
  site,
  output: "static",
  integrations,
  i18n: {
    defaultLocale: "fa",
    locales: ["fa", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    format: "directory",
  },
});
