import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), process.env.DIST_DIR || "dist");
const mode = process.env.BUILD_MODE || "preview";
const isProduction = mode === "production";
const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;

if (!fs.existsSync(root)) {
  console.error("dist directory is missing");
  process.exit(1);
}
if (isProduction && !configuredSite) {
  console.error("Production scan requires SITE_URL or PUBLIC_SITE_URL.");
  process.exit(1);
}

const expectedOrigin = configuredSite ? new URL(configuredSite).origin : undefined;
const forbidden = ["PRIVATE_DRAFT_MARKER", "SECRET_TOKEN", "draft-leak", "FIXTURE_ONLY"];
let failed = false;

function fail(message) {
  console.error(message);
  failed = true;
}

function walk(dir, callback) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, callback);
      continue;
    }
    callback(full, entry.name);
  }
}

function normalizePathname(pathname) {
  let value = pathname.replace(/\/index\.html$/, "/");
  value = value.replace(/\/+$/, "");
  return value === "" ? "/" : value;
}

function urlPathname(href) {
  try {
    return normalizePathname(new URL(href).pathname);
  } catch {
    return undefined;
  }
}

function htmlForPath(pathname) {
  const normalized = normalizePathname(pathname);
  if (normalized === "/") return path.join(root, "index.html");
  return path.join(root, normalized.replace(/^\//, ""), "index.html");
}

function readHtml(full) {
  return fs.readFileSync(full, "utf8");
}

function analyseHtml(full, text) {
  const rel = path.relative(root, full).replace(/\\/g, "/");
  const pathname = normalizePathname(`/${rel}`);
  const htmlLang = (text.match(/<html[^>]*\blang="([^"]+)"/) || [])[1];
  const robots = (text.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || "";
  const canonicalTag = text.match(/<link rel="canonical" href="([^"]*)"/);
  const alternates = [...text.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]*)"/g)].map((m) => ({
    hreflang: m[1],
    href: m[2],
  }));
  return {
    full,
    rel,
    pathname,
    htmlLang,
    noindex: /noindex/i.test(robots),
    canonical: canonicalTag ? canonicalTag[1] : undefined,
    alternates,
  };
}

const htmlFiles = [];
walk(root, (full, name) => {
  if (name.endsWith(".html")) htmlFiles.push(full);
});

// Forbidden tokens, placeholder links and test fixture/private assets.
walk(root, (full, name) => {
  const rel = path.relative(root, full).replace(/\\/g, "/");
  if (/(^|\/)(fixture|private|secret|draft)|fixture-|private-|secret-|draft-/i.test(rel)) {
    fail(`Forbidden path in dist: ${rel}`);
  }
  if (rel === "public-media.json") {
    fail("Build-time public media manifest leaked into dist.");
  }
  if (!/\.(html|json|xml|txt|js|css)$/i.test(name)) return;
  const text = fs.readFileSync(full, "utf8");
  for (const token of forbidden) {
    if (text.includes(token)) fail(`Forbidden token "${token}" found in ${rel}`);
  }
  if (text.includes('href="#"')) fail(`Placeholder href="#" found in ${rel}`);
});

// Required outputs.
const required = ["index.html", "en/index.html", "robots.txt"];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) fail(`Required output missing: ${rel}`);
}

// JSON-LD validation.
for (const full of htmlFiles) {
  const text = readHtml(full);
  const matches = [...text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  for (const match of matches) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      fail(`Invalid JSON-LD in ${path.relative(root, full)}: ${error.message}`);
    }
  }
}

// Internal link integrity.
function fileExistsForHref(href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean.startsWith("/")) return true;
  const direct = path.join(root, clean.replace(/^\//, ""));
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  if (fs.existsSync(htmlForPath(clean))) return true;
  if (fs.existsSync(direct.replace(/\/$/, "") + ".html")) return true;
  return false;
}
for (const full of htmlFiles) {
  const text = readHtml(full);
  const hrefs = [...text.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#")) continue;
    if (!fileExistsForHref(href)) {
      fail(`Broken internal link "${href}" in ${path.relative(root, full)}`);
    }
    if (href.startsWith("/")) {
      const clean = href.split("#")[0].split("?")[0];
      const last = clean.split("/").pop() ?? "";
      if (clean !== "/" && !clean.endsWith("/") && !last.includes(".")) {
        fail(`Internal page link is missing a trailing slash "${href}" in ${path.relative(root, full)}`);
      }
    }
  }
}

// Local asset integrity: HTML src/srcset, emitted CSS url() references, and
// inline <style> url() references. External URLs, data URIs and fragments are ignored.
function isLocalAssetReference(value) {
  if (!value) return false;
  const clean = value.trim().replace(/^['"]|['"]$/g, "");
  if (!clean || clean.startsWith("#") || clean.startsWith("//")) return false;
  if (/^(?:data|blob|mailto|tel|javascript):/i.test(clean)) return false;
  if (/^https?:/i.test(clean)) return false;
  return true;
}

function assetFileExists(reference, sourceFile) {
  const clean = reference.trim().replace(/^['"]|['"]$/g, "").split("#")[0].split("?")[0];
  if (!clean) return false;
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    decoded = clean;
  }
  const candidate = decoded.startsWith("/")
    ? path.join(root, decoded.replace(/^\//, ""))
    : path.resolve(path.dirname(sourceFile), decoded);
  const relative = path.relative(root, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return false;
  return fs.existsSync(candidate) && fs.statSync(candidate).isFile();
}

function parseSrcset(value) {
  return value
    .split(",")
    .map((candidate) => candidate.trim())
    .filter(Boolean)
    .map((candidate) => candidate.split(/\s+/)[0]);
}

function cssAssetReferences(text) {
  const refs = [];
  for (const match of text.matchAll(/url\(\s*([^)]+?)\s*\)/g)) {
    const raw = match[1].trim().replace(/^['"]|['"]$/g, "");
    if (isLocalAssetReference(raw)) refs.push(raw);
  }
  for (const match of text.matchAll(/@import\s+(?:url\(\s*)?['"]([^'"]+)['"]/g)) {
    if (isLocalAssetReference(match[1])) refs.push(match[1]);
  }
  return refs;
}

for (const full of htmlFiles) {
  const text = readHtml(full);
  const rel = path.relative(root, full).replace(/\\/g, "/");
  for (const match of text.matchAll(/\bsrc="([^"]+)"/g)) {
    if (isLocalAssetReference(match[1]) && !assetFileExists(match[1], full)) {
      fail(`Missing local asset "${match[1]}" referenced by src in ${rel}`);
    }
  }
  for (const match of text.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const reference of parseSrcset(match[1])) {
      if (isLocalAssetReference(reference) && !assetFileExists(reference, full)) {
        fail(`Missing local asset "${reference}" referenced by srcset in ${rel}`);
      }
    }
  }
  for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const reference of cssAssetReferences(match[1])) {
      if (!assetFileExists(reference, full)) {
        fail(`Missing local asset "${reference}" referenced by inline CSS in ${rel}`);
      }
    }
  }
}

walk(root, (full, name) => {
  if (!name.endsWith(".css")) return;
  const text = fs.readFileSync(full, "utf8");
  const rel = path.relative(root, full).replace(/\\/g, "/");
  for (const reference of cssAssetReferences(text)) {
    if (!assetFileExists(reference, full)) {
      fail(`Missing local asset "${reference}" referenced by CSS url() in ${rel}`);
    }
  }
});

if (isProduction && fs.existsSync(path.join(root, "admin"))) {
  fail("Unauthenticated CMS admin shell must not be present in production output.");
}

const pages = htmlFiles.map((full) => analyseHtml(full, readHtml(full)));
const pageByPath = new Map(pages.map((page) => [page.pathname, page]));

// Mode-specific robots, canonical and hreflang rules.
for (const page of pages) {
  if (isProduction) {
    if (page.canonical) {
      if (!/^https?:\/\//.test(page.canonical)) {
        fail(`Non-absolute canonical URL in ${page.rel}: ${page.canonical}`);
      } else if (urlPathname(page.canonical) !== page.pathname) {
        fail(`Canonical does not match page in ${page.rel}: ${page.canonical}`);
      } else if (expectedOrigin && new URL(page.canonical).origin !== expectedOrigin) {
        fail(`Canonical uses an unexpected origin in ${page.rel}: ${page.canonical}`);
      }
    }
    if (!page.noindex) {
      if (!page.canonical) fail(`Indexable page is missing a canonical URL: ${page.rel}`);
      if (!configuredSite || !page.canonical || urlPathname(page.canonical) !== page.pathname) {
        // Detailed error already reported above when relevant.
      }
    }
  } else {
    if (!page.noindex) fail(`Preview page is indexable: ${page.rel}`);
    if (page.canonical) fail(`Preview page must not emit a canonical URL: ${page.rel}`);
    if (page.rel !== "admin/index.html" && !page.alternates.some((alt) => alt.hreflang === "x-default")) {
      fail(`Preview page is missing x-default: ${page.rel}`);
    }
  }

  for (const alt of page.alternates) {
    if (!/^https?:\/\//.test(alt.href)) {
      fail(`Non-absolute hreflang URL in ${page.rel}: ${alt.href}`);
    }
  }
}

if (isProduction) {
  // Reciprocal hreflang validation.
  for (const page of pages) {
    if (page.alternates.length === 0) continue;
    if (page.noindex) {
      fail(`Noindex page emits hreflang links: ${page.rel}`);
      continue;
    }
    const byLang = new Map();
    for (const alt of page.alternates) {
      if (!byLang.has(alt.hreflang)) byLang.set(alt.hreflang, []);
      byLang.get(alt.hreflang).push(alt.href);
    }
    if (page.htmlLang) {
      const selfAlts = byLang.get(page.htmlLang) || [];
      if (selfAlts.length === 0) fail(`Missing self hreflang for ${page.rel}`);
      for (const href of selfAlts) {
        if (urlPathname(href) !== page.pathname) {
          fail(`Self hreflang points to a different page in ${page.rel}: ${href}`);
        }
      }
    }

    const xDefaults = byLang.get("x-default") || [];
    if (xDefaults.length !== 1) fail(`Expected exactly one x-default in ${page.rel}`);
    if (xDefaults.length === 1) {
      const xPath = urlPathname(xDefaults[0]);
      const localeTargets = page.alternates.filter((alt) => alt.hreflang !== "x-default");
      if (!localeTargets.some((alt) => urlPathname(alt.href) === xPath)) {
        fail(`x-default in ${page.rel} does not point to a language alternate of the page: ${xDefaults[0]}`);
      }
      if (page.pathname !== "/" && xPath === "/" && !localeTargets.some((alt) => urlPathname(alt.href) === "/")) {
        fail(`Deep page x-default unexpectedly points to the homepage: ${page.rel}`);
      }
    }

    for (const alt of page.alternates) {
      if (alt.hreflang === "x-default") continue;
      if (!/^https?:\/\//.test(alt.href)) continue;
      const targetPath = urlPathname(alt.href);
      const target = targetPath ? pageByPath.get(targetPath) : undefined;
      if (!target) {
        fail(`hreflang target does not exist in dist: ${alt.href} (from ${page.rel})`);
        continue;
      }
      if (target.noindex) {
        fail(`hreflang target is noindex: ${target.rel} (from ${page.rel})`);
        continue;
      }
      if (page.htmlLang === alt.hreflang) continue;
      const back = target.alternates.find(
        (candidate) => candidate.hreflang === page.htmlLang && urlPathname(candidate.href) === page.pathname,
      );
      if (!back) {
        fail(`hreflang is not reciprocal: ${page.rel} -> ${target.rel}`);
      }
    }
  }
}

// Sitemap validation.
function sitemapFilesInDir() {
  return fs.readdirSync(root).filter((name) => /^sitemap.*\.xml$/.test(name));
}
const sitemapFiles = sitemapFilesInDir();

function parseLocs(text) {
  return [...text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
}

if (!isProduction) {
  if (sitemapFiles.length > 0) fail(`Preview output must not contain sitemaps: ${sitemapFiles.join(", ")}`);
  const robots = fs.existsSync(path.join(root, "robots.txt"))
    ? fs.readFileSync(path.join(root, "robots.txt"), "utf8")
    : "";
  if (!/Disallow:\s*\//.test(robots)) fail("Preview robots.txt must disallow crawling.");
} else {
  if (sitemapFiles.length === 0) fail("Production output is missing sitemap files.");
  const sitemapUrlSet = new Set();
  let childSitemapUrls = [];

  if (sitemapFiles.includes("sitemap-index.xml")) {
    const indexText = fs.readFileSync(path.join(root, "sitemap-index.xml"), "utf8");
    childSitemapUrls = parseLocs(indexText);
    if (childSitemapUrls.length === 0) fail("sitemap-index.xml contains no child sitemaps.");
    for (const childUrl of childSitemapUrls) {
      if (!/^https?:\/\//.test(childUrl)) {
        fail(`Non-absolute sitemap child URL: ${childUrl}`);
        continue;
      }
      if (expectedOrigin && new URL(childUrl).origin !== expectedOrigin) {
        fail(`Sitemap child uses an unexpected origin: ${childUrl}`);
      }
      const childName = path.basename(new URL(childUrl).pathname);
      const childPath = path.join(root, childName);
      if (!fs.existsSync(childPath)) {
        fail(`Sitemap child file is missing: ${childName}`);
        continue;
      }
      const childText = fs.readFileSync(childPath, "utf8");
      for (const loc of parseLocs(childText)) sitemapUrlSet.add(loc);
    }
  } else {
    for (const name of sitemapFiles) {
      const text = fs.readFileSync(path.join(root, name), "utf8");
      for (const loc of parseLocs(text)) sitemapUrlSet.add(loc);
    }
  }

  if (sitemapUrlSet.size === 0) fail("Sitemap contains no page URLs.");
  const hosts = new Set();
  for (const url of sitemapUrlSet) {
    if (!/^https?:\/\//.test(url)) {
      fail(`Non-absolute sitemap URL: ${url}`);
      continue;
    }
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      fail(`Invalid sitemap URL: ${url}`);
      continue;
    }
    hosts.add(parsed.host);
    if (expectedOrigin && parsed.origin !== expectedOrigin) {
      fail(`Sitemap URL uses an unexpected origin: ${url}`);
    }
    if (!parsed.pathname.endsWith("/")) {
      fail(`Sitemap page URL is missing a trailing slash: ${url}`);
    }
    const page = pageByPath.get(normalizePathname(parsed.pathname));
    if (!page) {
      fail(`Sitemap URL has no generated HTML page: ${url}`);
    } else if (page.noindex) {
      fail(`Sitemap contains a noindex page: ${url}`);
    }
  }
  if (hosts.size > 1) fail(`Inconsistent sitemap hosts: ${[...hosts].join(", ")}`);

  for (const page of pages) {
    if (page.noindex) continue;
    if (page.rel === "admin/index.html") continue;
    const expectedUrl = (() => {
      try {
        return new URL(page.pathname === "/" ? "/" : page.pathname, expectedOrigin).href;
      } catch {
        return undefined;
      }
    })();
    const matches = [...sitemapUrlSet].some((url) => urlPathname(url) === page.pathname);
    if (!matches) {
      fail(`Indexable page is missing from sitemap: ${page.rel}${expectedUrl ? ` (${expectedUrl})` : ""}`);
    }
  }

  const robots = fs.existsSync(path.join(root, "robots.txt"))
    ? fs.readFileSync(path.join(root, "robots.txt"), "utf8")
    : "";
  if (!/Allow:\s*\//.test(robots)) fail("Production robots.txt must allow crawling.");
  if (!configuredSite) {
    fail("Production scan requires a configured site URL.");
  } else {
    const expectedSitemap = `${expectedOrigin}/sitemap-index.xml`;
    if (!robots.includes(`Sitemap: ${expectedSitemap}`)) {
      fail(`Production robots.txt must declare Sitemap: ${expectedSitemap}`);
    }
  }
}

if (failed) process.exit(1);
console.log(`dist scan passed (${mode})`);
