import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), "dist");
if (!fs.existsSync(root)) {
  console.error("dist directory is missing");
  process.exit(1);
}

const forbidden = ["PRIVATE_DRAFT_MARKER", "SECRET_TOKEN", "draft-leak", "FIXTURE_ONLY"];
let failed = false;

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

// Forbidden tokens and test fixtures/private assets.
walk(root, (full, name) => {
  const rel = path.relative(root, full);
  if (/fixture|private|secret|draft/i.test(rel)) {
    console.error(`Forbidden path in dist: ${rel}`);
    failed = true;
  }
  if (!/\.(html|json|xml|txt|js|css)$/i.test(name)) return;
  const text = fs.readFileSync(full, "utf8");
  for (const token of forbidden) {
    if (text.includes(token)) {
      console.error(`Forbidden token "${token}" found in ${full}`);
      failed = true;
    }
  }
  if (text.includes('href="#"')) {
    console.error(`Placeholder href="#" found in ${full}`);
    failed = true;
  }
});

// Required outputs.
const required = ["index.html", "en/index.html", "robots.txt"];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) {
    console.error(`Required output missing: ${rel}`);
    failed = true;
  }
}

// JSON-LD validation.
walk(root, (full, name) => {
  if (!name.endsWith(".html")) return;
  const text = fs.readFileSync(full, "utf8");
  const matches = [...text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  for (const match of matches) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      console.error(`Invalid JSON-LD in ${full}: ${error.message}`);
      failed = true;
    }
  }
});

// Internal link integrity.
const htmlFiles = [];
walk(root, (full, name) => {
  if (name.endsWith(".html")) htmlFiles.push(full);
});
function fileExistsForHref(href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean.startsWith("/")) return true;
  const normalized = clean.endsWith("/") ? clean : `${clean}/`;
  const candidate = path.join(root, normalized, "index.html");
  if (fs.existsSync(candidate)) return true;
  const direct = path.join(root, clean);
  if (fs.existsSync(direct)) return true;
  if (fs.existsSync(`${direct}.html`)) return true;
  return false;
}
for (const full of htmlFiles) {
  const text = fs.readFileSync(full, "utf8");
  const hrefs = [...text.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#")) continue;
    if (!fileExistsForHref(href)) {
      console.error(`Broken internal link "${href}" in ${full}`);
      failed = true;
    }
  }
}

// Sitemap validation (only when present).
const sitemapCandidates = ["sitemap-index.xml", "sitemap.xml", "sitemap-0.xml"];
const sitemapPath = sitemapCandidates.map((name) => path.join(root, name)).find((p) => fs.existsSync(p));
if (sitemapPath) {
  const sitemapText = fs.readFileSync(sitemapPath, "utf8");
  const urls = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) {
    console.error("Sitemap contains no URLs");
    failed = true;
  }
  const hosts = new Set(urls.map((url) => {
    try {
      return new URL(url).host;
    } catch {
      return "INVALID";
    }
  }));
  if (hosts.has("INVALID") || hosts.size > 1) {
    console.error(`Inconsistent or invalid sitemap hosts: ${[...hosts].join(", ")}`);
    failed = true;
  }
  for (const url of urls) {
    if (!/^https?:\/\//.test(url)) {
      console.error(`Non-absolute sitemap URL: ${url}`);
      failed = true;
    }
  }
}

// Canonical and hreflang absolute URL checks in production-like output.
for (const full of htmlFiles) {
  const text = fs.readFileSync(full, "utf8");
  const canonical = text.match(/<link rel="canonical" href="([^"]+)"/);
  if (canonical && !/^https?:\/\//.test(canonical[1])) {
    console.error(`Non-absolute canonical URL in ${full}: ${canonical[1]}`);
    failed = true;
  }
  for (const match of text.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g)) {
    if (!/^https?:\/\//.test(match[1]) && !match[1].startsWith("/")) {
      console.error(`Invalid hreflang URL in ${full}: ${match[1]}`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log("dist scan passed");
