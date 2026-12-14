import { defineConfig } from "astro/config";
import fs from "node:fs";
import path from "node:path";

const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
const buildMode = process.env.BUILD_MODE || "preview";
const isProduction = buildMode === "production";

if (isProduction && !configuredSite) {
  throw new Error("Production build requires SITE_URL or PUBLIC_SITE_URL.");
}

const site = configuredSite || "https://example.invalid";

function hasApprovedContent(collection) {
  const dir = path.resolve(process.cwd(), "src/content", collection);
  if (!fs.existsSync(dir)) return false;
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".md"));
  return files.some((name) => {
    const text = fs.readFileSync(path.join(dir, name), "utf8");
    return /status:\s*published/.test(text) && /publicationApproved:\s*true/.test(text);
  });
}

const collections = ["products", "categories", "brands", "standards", "authors", "articles", "glossary", "tools"];
const emptyCollections = new Set(collections.filter((name) => !hasApprovedContent(name)));

const collectionListPaths = {
  products: ["/products", "/en/products"],
  categories: ["/categories", "/en/categories"],
  brands: ["/brands", "/en/brands"],
  standards: ["/standards", "/en/standards"],
  articles: ["/articles", "/en/articles", "/knowledge", "/en/knowledge"],
  glossary: ["/glossary", "/en/glossary"],
  tools: ["/tools", "/en/tools"],
};

const integrations = [];
if (isProduction && configuredSite) {
  const { default: sitemap } = await import("@astrojs/sitemap");
  integrations.push(
    sitemap({
      filter: (page) => {
        try {
          const pathname = new URL(page).pathname.replace(/\/$/, "") || "/";
          for (const [collection, paths] of Object.entries(collectionListPaths)) {
            if (emptyCollections.has(collection) && paths.includes(pathname)) {
              return false;
            }
          }
        } catch {
          // Keep unknown pages in the sitemap.
        }
        return true;
      },
    }),
  );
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
