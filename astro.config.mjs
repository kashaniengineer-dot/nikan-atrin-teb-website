import { defineConfig } from "astro/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { satteri } from "@astrojs/markdown-satteri";
import dropRawHtml from "./src/lib/satteri-drop-raw-html.mjs";

const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
const buildMode = process.env.BUILD_MODE || "preview";
const isProduction = buildMode === "production";
const useTestFixtures = process.env.CONTENT_TEST_FIXTURES === "1";

if (isProduction && !configuredSite) {
  throw new Error("Production build requires SITE_URL or PUBLIC_SITE_URL.");
}
if (isProduction && useTestFixtures) {
  throw new Error("Test fixtures must never be used in a production-mode build.");
}

const site = configuredSite || "https://example.invalid";

function hasApprovedContent(collection) {
  const dir = path.resolve(process.cwd(), "src/content", collection);
  if (!fs.existsSync(dir)) return false;
  const files = [];
  const walk = (current) => {
    for (const item of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, item.name);
      if (item.isDirectory()) walk(full);
      else if (item.name.endsWith(".md")) files.push(full);
    }
  };
  walk(dir);
  return files.some((file) => {
    const text = fs.readFileSync(file, "utf8");
    return /status:\s*["']?published/.test(text) && /publicationApproved:\s*true/.test(text);
  });
}

const collections = ["products", "categories", "brands", "standards", "authors", "articles", "glossary", "tools", "downloads"];
const emptyCollections = new Set(collections.filter((name) => !hasApprovedContent(name)));
const searchableCollections = ["products", "categories", "brands", "standards", "articles", "glossary", "tools", "downloads"];
const emptySearchIndex = searchableCollections.every((name) => emptyCollections.has(name));
const knowledgeCollections = ["articles", "standards", "glossary", "tools"];
const emptyKnowledgeCenter = knowledgeCollections.every((name) => emptyCollections.has(name));
// Placeholder pages with no verified unique content stay out of indexing and sitemaps.
const placeholderPaths = new Set(["/contact", "/en/contact"]);
if (emptyKnowledgeCenter) {
  placeholderPaths.add("/knowledge");
  placeholderPaths.add("/en/knowledge");
}

const collectionListPaths = {
  products: ["/products", "/en/products"],
  categories: ["/categories", "/en/categories"],
  brands: ["/brands", "/en/brands"],
  standards: ["/standards", "/en/standards"],
  articles: ["/articles", "/en/articles"],
  glossary: ["/glossary", "/en/glossary"],
  tools: ["/tools", "/en/tools"],
  downloads: ["/downloads", "/en/downloads"],
};

function syncPublicMedia() {
  return {
    name: "sync-public-media",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const manifestPath = path.join(outDir, "public-media.json");
        if (!fs.existsSync(manifestPath)) {
          throw new Error("Public media manifest is missing; refusing to finish build.");
        }
        const listed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        if (!Array.isArray(listed)) {
          throw new Error("Public media manifest is invalid.");
        }
        const mediaRoot = useTestFixtures
          ? path.resolve(process.cwd(), "tests/fixtures/media")
          : path.resolve(process.cwd(), "media");

        for (const publicUrl of listed) {
          if (typeof publicUrl !== "string" || !/^\/media\/[A-Za-z0-9._/-]+$/.test(publicUrl)) {
            throw new Error(`Unsafe public media path: ${String(publicUrl)}`);
          }
          if (publicUrl.includes("..")) {
            throw new Error(`Unsafe public media path: ${publicUrl}`);
          }
          const relative = publicUrl.slice("/media/".length);
          const source = path.join(mediaRoot, relative);
          if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
            throw new Error(`Approved public media file is missing: ${publicUrl}`);
          }
          const destination = path.join(outDir, "media", relative);
          fs.mkdirSync(path.dirname(destination), { recursive: true });
          fs.copyFileSync(source, destination);
        }

        fs.rmSync(manifestPath, { force: true });
        logger.info(`Published ${listed.length} approved media file(s).`);
      },
    },
  };
}

const integrations = [];
if (isProduction && configuredSite) {
  const { default: sitemap } = await import("@astrojs/sitemap");
  integrations.push(
    sitemap({
      filter: (page) => {
        try {
          const pathname = new URL(page).pathname.replace(/\/$/, "") || "/";
          if (pathname === "/public-media.json") return false;
          if (pathname === "/admin" || pathname.startsWith("/admin/")) return false;
          if (placeholderPaths.has(pathname)) return false;
          for (const [collection, paths] of Object.entries(collectionListPaths)) {
            if (emptyCollections.has(collection) && paths.includes(pathname)) {
              return false;
            }
          }
          if (emptySearchIndex && (pathname === "/search" || pathname === "/en/search")) {
            return false;
          }
        } catch {
          // Keep unknown pages in the sitemap.
        }
        return true;
      },
    }),
  );
}
// The Sveltia CMS shell is a credential-free local authoring prototype. Keep its
// source in public/admin/, but do not ship the unauthenticated shell in a
// production build.
function excludeAdminShellFromProduction() {
  return {
    name: "exclude-admin-shell-from-production",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        if (!isProduction) return;
        const adminDir = path.join(fileURLToPath(dir), "admin");
        if (fs.existsSync(adminDir)) {
          fs.rmSync(adminDir, { recursive: true, force: true });
          logger.info("Excluded unauthenticated CMS admin shell from production build.");
        }
      },
    },
  };
}

integrations.push(excludeAdminShellFromProduction());
integrations.push(syncPublicMedia());

export default defineConfig({
  site,
  output: "static",
  outDir: process.env.BUILD_OUT_DIR || "./dist",
  integrations,
  i18n: {
    defaultLocale: "fa",
    locales: ["fa", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    processor: satteri({
      hastPlugins: [dropRawHtml],
    }),
  },
  // Keep conventional media queries and older-browser-safe CSS in the built bundle.
  vite: {
    build: {
      cssTarget: ["chrome83", "safari13"],
    },
  },
  build: {
    format: "directory",
  },
});
