import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.invalid",
  output: "static",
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
