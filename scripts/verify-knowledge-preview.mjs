import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  KNOWLEDGE_PREVIEW_LOCALES,
  KNOWLEDGE_PRODUCTS,
  PREVIEW_ARTICLE_IDS,
  TOPIC_CATEGORIES,
  articlePageSlug,
  getRelatedArticleIdsForProduct,
  getRelatedProductSlugs,
  loadPreviewArticles,
} from "../editorial/knowledge/preview-data.mjs";
import { escapeHtml, renderArticleBody } from "../editorial/knowledge/markdown.mjs";

// Offline verifier for the private bilingual Knowledge Center preview
// (PROMPT-024). It checks file:// style relative links, local assets, image
// byte hashes, locale pairing, draft banners, TOC/heading anchors, clickable
// references, responsive tables, related links, source-text preservation and
// absence of remote resources or private metadata.

export const PREVIEW_ROOT = ".editorial-preview/knowledge-024";

export const KNOWLEDGE_ARTICLE_SLUGS = [
  "A001-sterilization-science",
  "A002-cleaning-disinfection-sterilization",
  "A009-chemical-indicators-types-1-6",
  "A012-chemical-vs-biological-indicators",
  "A021-vaporized-hydrogen-peroxide-sterilization",
  "A025-ethylene-oxide-sterilization",
  "A029-bowie-dick-testing",
  "A038-protein-residue-testing",
  "A065-type-4-vs-type-5-vs-type-6-indicators",
];

export const CANONICAL_PERSIAN_TERMS = [
  "برس شست‌وشوی آندوسکوپی",
  "برس شست‌وشوی کانولا",
];

const EXPECTED_IMAGE_HASHES = {
  "margal-single-use-brush": "e413d3b1f3c6747ebd3750ab0ed9a64ed762300a0fec1c3697094ff18f1faad2",
  "margal-reusable-brush": "d54608197ea4bd408a8a7fa28282769426bff7a43566837b6269cf1e9b9731b4",
  "margal-protein-test": "4ba907b22f9837f1fb8df67a6ebe953bb771806733d0d42c72c69371146c2ee4",
  "4a-flat-reel-product": "792174928d2bcba870323520467a36b183c3784e9d0cb0ab5124c74c44202d34",
  "4a-type5-integrator-product": "c0102ab245c1e94bdceb6c40b2d6667021fcb7407ff21689750a80eafe882528",
  "4a-flat-reels-hero": "956a592dc51883a76dbc2dd1b522304aa4c4b3cdd459accba81b464b56497850",
  "margal-packaging-concept": "b903fdc6a86bd391f2f179a5c727f1c0be0dd45b17ffd0a888b43bc63e5bbf2f",
};

const VISIBLE_PRODUCT_IMAGE_HASHES = {
  "margal-single-use-endoscope-cleaning-brush": EXPECTED_IMAGE_HASHES["margal-single-use-brush"],
  "margal-reusable-endoscope-cleaning-brush": EXPECTED_IMAGE_HASHES["margal-reusable-brush"],
  "margal-surface-residual-protein-test": EXPECTED_IMAGE_HASHES["margal-protein-test"],
  "4a-sterilization-flat-reel": EXPECTED_IMAGE_HASHES["4a-flat-reel-product"],
  "4a-steam-type5-integrator": EXPECTED_IMAGE_HASHES["4a-type5-integrator-product"],
};

const UNUSED_PREVIEW_HASHES = [
  EXPECTED_IMAGE_HASHES["4a-flat-reels-hero"],
  EXPECTED_IMAGE_HASHES["margal-packaging-concept"],
];

const LOGO_HASHES = new Set([
  "61510d9f14c5b8cfeec057c1687709643eccd7578fbe60629a0a158226a8ec06",
  "13bd0ab916a876a1159b1fa280386d5d59af2d8d7fa11036748e15f9e8381b37",
]);
const FAVICON_HASH = "18fc463bdd2b1b4b6c9721211ea8938d9a7a2f9ab2b2b8880a2121a8642cda5f";

const CONCEPT_CAPTIONS = {
  fa: "طرح پیشنهادی بسته‌بندی مارگال — بسته‌بندی نهایی ممکن است متفاوت باشد.",
  en: "MARGAL packaging concept — final packaging may differ.",
};

const PRIVATE_TOKENS = [
  "publicationApproved",
  "translationReviewStatus",
  "originalLocale",
  "isTranslation",
  "editorialStatus",
  "approvalStatus",
  "MANUS-",
  "PROMPT-024",
  "PROMPT-025",
  "NIKAN-Knowledge-024",
  "NIKAN-Review-025",
  "NIKAN-025",
  "NIKAN-Products",
  "NIKAN-023",
  "src/content",
  "editorial/knowledge",
  "editorial/products",
  ".editorial-preview",
  "media/source",
  "4A_MedicalCatalogue_official",
  "visuals-023",
  "public/admin",
  "googletagmanager",
  "facebook.net",
];

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function walk(dir, callback) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, callback);
    else callback(full, entry.name);
  }
}

function parseAttributes(tag) {
  const attrs = {};
  for (const match of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g)) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
}

function parseSrcset(value) {
  return value
    .split(",")
    .map((candidate) => candidate.trim().split(/\s+/)[0])
    .filter(Boolean);
}

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, code) => String.fromCodePoint(parseInt(code, 16)));
}

function htmlText(html) {
  return decodeEntities(String(html).replace(/<[^>]*>/g, " "));
}

function tokenize(text) {
  return text.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function expandCitationNumbers(text) {
  const numbers = new Set();
  for (const match of text.matchAll(/\[([0-9][0-9,–\- ]*)\](?!\()/g)) {
    // Each written number (including range endpoints) is rendered as a separate
    // clickable citation; range endpoints stay compact without expanding text.
    for (const number of match[1].matchAll(/\d+/g)) {
      numbers.add(Number(number[0]));
    }
  }
  return [...numbers].sort((a, b) => a - b);
}

function countMarkdownTables(body) {
  let count = 0;
  let inTable = false;
  for (const line of body.split("\n")) {
    const isRow = /^\s*\|.*\|\s*$/.test(line);
    if (isRow && !inTable) {
      count += 1;
      inTable = true;
    } else if (!isRow) {
      inTable = false;
    }
  }
  return count;
}

function resolveReference(fromRel, href) {
  if (!href) return null;
  const [rawPath, fragment] = href.split("#");
  const clean = rawPath.split("?")[0];
  if (!clean) return { samePage: true, fragment: fragment || "" };
  let decoded;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    decoded = clean;
  }
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), decoded));
  return { samePage: false, target, fragment: fragment || "" };
}

function stripArticleBody(html) {
  const match = html.match(
    /<article\b[^>]*class="kn-article-body"[^>]*>([\s\S]*?)<\/article>/,
  );
  return match ? match[1] : "";
}

export function verifyKnowledgePreview(outDir, { root = process.cwd(), externalBase } = {}) {
  const absOut = path.resolve(root, outDir);
  const absBase = externalBase ? path.resolve(root, externalBase) : absOut;
  const errors = [];
  const fail = (message) => errors.push(message);
  if (!fs.existsSync(absOut)) {
    throw new Error(`Knowledge preview output folder is missing: ${outDir}`);
  }

  const allArticles = loadPreviewArticles();
  const expectedHtml = [
    "index.html",
    "fa.html",
    "en.html",
    ...allArticles.map((article) => `articles/${articlePageSlug(article.locale, article)}.html`),
    ...TOPIC_CATEGORIES.flatMap((topic) =>
      KNOWLEDGE_PREVIEW_LOCALES.map((locale) => `topics/${locale}-${topic.id}.html`),
    ),
    ...KNOWLEDGE_PREVIEW_LOCALES.map((locale) => `products/${locale}.html`),
    ...KNOWLEDGE_PREVIEW_LOCALES.flatMap((locale) =>
      KNOWLEDGE_PRODUCTS.map((product) => `products/${locale}-${product.slug}.html`),
    ),
  ].sort();

  for (const rel of expectedHtml) {
    if (!fs.existsSync(path.join(absOut, rel))) fail(`Missing required preview page: ${rel}`);
  }

  const allFiles = [];
  walk(absOut, (full) => allFiles.push(full));
  const relativeFiles = allFiles
    .map((full) => path.relative(absOut, full).replace(/\\/g, "/"))
    .sort();
  const htmlFiles = relativeFiles.filter((name) => name.endsWith(".html")).sort();
  if (JSON.stringify(htmlFiles) !== JSON.stringify(expectedHtml)) {
    fail(`Unexpected HTML file set (expected ${expectedHtml.length}, found ${htmlFiles.length}).`);
  }

  // Only approved output types; no admin, fixtures, PDFs, source notes or extra scripts.
  for (const name of relativeFiles) {
    if (/(^|\/)(admin|fixture|private|secret|draft)(\/|$)/i.test(name)) {
      fail(`Forbidden path in private preview: ${name}`);
    }
    if (/\.(pdf|json|xml|md|jpe?g|gif|svg)$/i.test(name)) {
      fail(`Forbidden file type in private preview: ${name}`);
    }
    if (name.endsWith(".js") && name !== "knowledge-preview.js") {
      fail(`Unexpected script file in private preview: ${name}`);
    }
  }
  if (!relativeFiles.includes("knowledge-preview.js")) {
    fail("Local search script knowledge-preview.js is missing");
  }

  // Exact private image/logo/favicon bytes. Hero and concept images are bundled
  // by the shared private mapping but must never be referenced by preview HTML.
  const assetHashes = new Map();
  for (const full of allFiles) {
    const rel = path.relative(absOut, full).replace(/\\/g, "/");
    if (/\.(webp|png|ico|jpe?g|gif|svg)$/i.test(rel)) {
      assetHashes.set(rel, sha256(full));
    }
  }
  const seenHashes = new Set(assetHashes.values());
  for (const [id, hash] of Object.entries(EXPECTED_IMAGE_HASHES)) {
    if (!seenHashes.has(hash)) fail(`Product/private image bytes changed or missing for ${id}`);
  }
  const allowedHashes = new Set([
    ...Object.values(EXPECTED_IMAGE_HASHES),
    ...LOGO_HASHES,
    FAVICON_HASH,
  ]);
  for (const [rel, hash] of assetHashes) {
    if (!allowedHashes.has(hash)) fail(`Unexpected image/logo asset in preview: ${rel}`);
  }
  if (assetHashes.size !== 10) {
    fail(`Expected exactly 10 image/logo/favicon assets, found ${assetHashes.size}`);
  }
  if (!seenHashes.has(FAVICON_HASH)) fail("Approved favicon asset missing from preview");
  for (const logoHash of LOGO_HASHES) {
    if (!seenHashes.has(logoHash)) fail("Approved NIKAN Logo 06 asset missing from preview");
  }

  const fontFiles = relativeFiles.filter((name) => name.endsWith(".woff2"));
  if (fontFiles.length !== 12) fail(`Expected 12 self-hosted font files, found ${fontFiles.length}`);

  // Search script safety checks.
  const scriptText = fs.existsSync(path.join(absOut, "knowledge-preview.js"))
    ? fs.readFileSync(path.join(absOut, "knowledge-preview.js"), "utf8")
    : "";
  if (scriptText) {
    for (const forbidden of ["http://", "https://", "fetch(", "XMLHttpRequest", "innerHTML", "document.write", "eval("]) {
      if (scriptText.includes(forbidden)) fail(`Local search script contains forbidden token: ${forbidden}`);
    }
    for (const required of ["data-knowledge-search", "data-article-item", "aria-pressed", "textContent"]) {
      if (!scriptText.includes(required)) fail(`Local search script missing expected hook: ${required}`);
    }
  }

  // CSS safety, responsive/layout feature checks.
  const cssFiles = relativeFiles.filter((name) => name.endsWith(".css"));
  for (const rel of cssFiles) {
    const full = path.join(absOut, rel);
    const text = fs.readFileSync(full, "utf8");
    const cssDir = path.dirname(full);
    if (/https?:\/\//i.test(text)) fail(`${rel}: remote URL in CSS`);
    if (/@import\b/i.test(text)) fail(`${rel}: @import found in CSS`);
    if (/url\(\s*["']?\/(?!\/)/i.test(text)) fail(`${rel}: root-absolute CSS url remains`);
    for (const match of text.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g)) {
      const reference = match[2].trim();
      if (/^(?:data:|#)/i.test(reference)) continue;
      if (/^(?:https?:)?\/\//i.test(reference)) {
        fail(`${rel}: remote CSS URL ${reference}`);
        continue;
      }
      const target = path.resolve(cssDir, reference.split("#")[0].split("?")[0]);
      if (!target.startsWith(absOut + path.sep) || !fs.existsSync(target)) {
        fail(`${rel}: broken CSS asset ${reference}`);
      }
    }
  }
  const cssText = cssFiles
    .map((rel) => fs.readFileSync(path.join(absOut, rel), "utf8"))
    .join("\n");
  for (const needle of [
    ".kn-banner",
    ".kn-mobile-nav",
    ".kn-mobile-panel",
    ".kn-desktop-nav",
    ".kn-table-wrap",
    ".kn-toc-nav",
    ".kn-heading-anchor",
    ".kn-cite",
    ".kn-references",
    ".kn-heading-anchor",
    ".kn-footer",
    ".kn-footer-grid",
    ".knowledge-preview .kn-footer",
    "@media print",
    "@supports not (margin-inline-start:1px)",
    "gap:0",
  ]) {
    if (!cssText.includes(needle)) fail(`Preview CSS is missing required rule/token: ${needle}`);
  }
  if (!/\.kn-table-wrap\{[^}]*overflow-x:auto/.test(cssText)) {
    fail("Preview CSS must make comparison tables horizontally scrollable");
  }
  if (!/\.kn-table\{[^}]*min-width:/.test(cssText)) {
    fail("Preview CSS must set a readable minimum table width for responsive overflow");
  }
  if (!/\.knowledge-preview \.kn-footer\{[^}]*padding-top:(?:clamp\(3rem,6vw,4\.5rem\)|max\(3rem,min\(6vw,4\.5rem\)\))/.test(cssText)) {
    fail("Preview CSS is missing improved desktop footer spacing");
  }
  if (!/@media \(max-width:639px\)[\s\S]*?\.knowledge-preview \.kn-footer\{[^}]*padding-top:var\(--space-12\)[^}]*padding-bottom:var\(--space-8\)/.test(cssText)) {
    fail("Preview CSS is missing improved mobile footer spacing");
  }
  if (!/\.kn-mobile-nav > summary/.test(cssText) && !/\.kn-mobile-nav>summary/.test(cssText)) {
    fail("Preview CSS is missing accessible mobile navigation toggle styles");
  }

  // Source draft records must remain unapproved.
  for (const article of allArticles) {
    if (article.data.status !== "draft") fail(`${article.sourcePath}: status is not draft`);
    if (article.data.publicationApproved !== false) {
      fail(`${article.sourcePath}: publicationApproved is not false`);
    }
    if (article.data.editorialStatus !== "draft") fail(`${article.sourcePath}: editorialStatus is not draft`);
    if (article.data.translationReviewStatus !== "not_started") {
      fail(`${article.sourcePath}: translationReviewStatus is not not_started`);
    }
    if (article.data.author !== undefined) fail(`${article.sourcePath}: unexpected author recorded`);
    if (Array.isArray(article.data.reviewers) && article.data.reviewers.length > 0) {
      fail(`${article.sourcePath}: unexpected reviewers recorded`);
    }
    if (Array.isArray(article.data.figures) && article.data.figures.length > 0) {
      fail(`${article.sourcePath}: unexpected figures recorded`);
    }
  }
  if (JSON.stringify(allArticles.map((article) => `${article.locale}:${article.id}`).sort()) !==
      JSON.stringify(KNOWLEDGE_PREVIEW_LOCALES.flatMap((locale) => PREVIEW_ARTICLE_IDS.map((id) => `${locale}:${id}`)).sort())) {
    fail("Loaded article pairs do not match the nine expected bilingual pairs");
  }

  // Page-by-page checks.
  const pageHtml = new Map();
  for (const rel of htmlFiles) {
    const full = path.join(absOut, rel);
    const html = fs.readFileSync(full, "utf8");
    pageHtml.set(rel, html);
    const isIndex = rel === "index.html";
    const locale = rel.startsWith("en") || rel.includes("/en-") || rel.includes("/en.") ? "en" : "fa";
    const isFa = locale === "fa" && !isIndex;

    if (!/^<!DOCTYPE html>/i.test(html)) fail(`${rel}: missing doctype`);
    if (isFa && !/<html lang="fa" dir="rtl">/.test(html)) fail(`${rel}: missing Persian RTL html attributes`);
    if (!isFa && !/<html lang="en" dir="ltr">/.test(html)) fail(`${rel}: missing English LTR html attributes`);
    if (!/<meta name="robots" content="noindex, nofollow, noarchive">/.test(html)) {
      fail(`${rel}: missing noindex robots meta`);
    }
    if (!/<meta name="referrer" content="no-referrer">/.test(html)) {
      fail(`${rel}: missing no-referrer meta`);
    }
    if (!html.includes('class="kn-banner"')) fail(`${rel}: missing private draft banner`);
    if (isFa && !html.includes("پیش‌نمایش خصوصی دانشنامه — پیش‌نویس تأییدنشده")) {
      fail(`${rel}: missing Persian private/unapproved banner text`);
    }
    if (!isFa && !isIndex && !html.includes("Private draft preview — unapproved draft")) {
      fail(`${rel}: missing English private/unapproved banner text`);
    }
    if (isIndex && !html.includes("Private Knowledge Center preview — unapproved draft")) {
      fail(`${rel}: missing bilingual private/unapproved banner text`);
    }
    if (isFa && !html.includes("پیش‌نویس تأییدنشده")) fail(`${rel}: missing Persian unapproved draft badge`);
    if (!isFa && !html.includes("Unapproved draft")) fail(`${rel}: missing English unapproved draft badge`);
    if (isIndex && !html.includes("پیش‌نویس تأییدنشده")) fail(`${rel}: missing Persian draft wording on index`);

    if (!html.includes('<a class="skip-link" href="#main">')) fail(`${rel}: missing skip link`);
    if (!html.includes('<main id="main" tabindex="-1">')) fail(`${rel}: missing accessible main target`);
    if (!html.includes('class="brand-logo brand-logo--header"')) fail(`${rel}: approved header logo missing`);
    if (!html.includes('class="brand-logo brand-logo--footer"')) fail(`${rel}: approved footer logo missing`);
    if (!html.includes('class="site-footer kn-footer"')) fail(`${rel}: footer wrapper missing`);
    if (!html.includes('class="footer-grid kn-footer-grid"')) fail(`${rel}: footer grid missing`);
    if (!isIndex) {
      if (!html.includes('class="kn-desktop-nav"')) fail(`${rel}: desktop navigation missing`);
      const mobileNav = html.match(/<details class="kn-mobile-nav">[\s\S]*?<\/details>/);
      if (!mobileNav) fail(`${rel}: accessible mobile navigation missing`);
      if (mobileNav) {
        if (!/<summary[^>]*class="kn-menu-toggle"[^>]*aria-label="[^"]+"/.test(mobileNav[0])) {
          fail(`${rel}: mobile nav summary is missing an accessible label`);
        }
        if (!/<nav class="kn-mobile-panel" aria-label="[^"]+">/.test(mobileNav[0])) {
          fail(`${rel}: mobile nav panel is missing an accessible nav label`);
        }
      }
    }

    // Scripts: one local classic script only; no inline script code or handlers.
    const scriptTags = [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)];
    if (scriptTags.length !== 1) fail(`${rel}: expected exactly one local script tag, found ${scriptTags.length}`);
    for (const tag of scriptTags) {
      const attrs = parseAttributes(tag[0].match(/<script\b[^>]*>/i)?.[0] ?? "");
      const src = attrs.src ?? "";
      if (!/(^|\/)knowledge-preview\.js$/.test(src)) fail(`${rel}: script must load local knowledge-preview.js`);
      if (tag[0].replace(/<script\b[^>]*>/i, "").replace(/<\/script>/i, "").trim() !== "") {
        fail(`${rel}: inline script content found`);
      }
      if (!/\bdefer\b/.test(tag[0].match(/<script\b[^>]*>/i)?.[0] ?? "")) {
        fail(`${rel}: local script should use defer`);
      }
    }
    if (/\son[a-z]+\s*=/i.test(html)) fail(`${rel}: inline event handler attribute found`);
    if (/<(iframe|object|embed|base)\b/i.test(html)) fail(`${rel}: active/embedded element found`);

    for (const token of PRIVATE_TOKENS) {
      if (html.includes(token)) fail(`${rel}: private/forbidden marker found: ${token}`);
    }

    // No unused private hero/concept images may be referenced in HTML.
    for (const needle of [
      "preview-hero-photo",
      "preview-concept-study",
      "preview-concept-image",
      "preview-concept-caption",
      CONCEPT_CAPTIONS.fa,
      CONCEPT_CAPTIONS.en,
    ]) {
      if (html.includes(needle)) fail(`${rel}: private product hero/concept marker leaked: ${needle}`);
    }

    // Collect anchors/ids and validate every local / external link.
    const anchorIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
    const resolvedLocalLinks = [];
    for (const match of html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)) {
      const tagName = match[1].toLowerCase();
      if (!["a", "link", "img", "source", "script"].includes(tagName)) continue;
      const attrs = parseAttributes(match[0]);
      const references = [];
      if (attrs.href) references.push({ value: attrs.href, attribute: "href" });
      if (attrs.src) references.push({ value: attrs.src, attribute: "src" });
      if (attrs.srcset) {
        for (const candidate of parseSrcset(attrs.srcset)) {
          references.push({ value: candidate, attribute: "srcset" });
        }
      }
      for (const reference of references) {
        const value = reference.value;
        if (!value) continue;
        if (value.startsWith("#")) {
          if (value.length > 1 && !anchorIds.has(value.slice(1))) {
            fail(`${rel}: missing same-page anchor ${value}`);
          }
          continue;
        }
        if (/^(?:https?:)?\/\//i.test(value)) {
          if (tagName !== "a") {
            fail(`${rel}: remote resource reference on <${tagName}>: ${value}`);
            continue;
          }
          const names = (attrs.class || "").split(/\s+/).filter(Boolean);
          if (!names.includes("kn-ref-link") && !names.includes("kn-ext-link")) {
            fail(`${rel}: unexpected external link: ${value}`);
          }
          if (attrs.target !== "_blank") fail(`${rel}: external link missing target=_blank: ${value}`);
          if (!/noopener/.test(attrs.rel || "") || !/noreferrer/.test(attrs.rel || "")) {
            fail(`${rel}: external link missing noopener noreferrer: ${value}`);
          }
          continue;
        }
        if (/^(?:data:|mailto:|tel:|javascript:)/i.test(value)) {
          if (/^javascript:/i.test(value)) fail(`${rel}: javascript URL found: ${value}`);
          continue;
        }
        if (value.startsWith("/")) {
          fail(`${rel}: root-absolute reference remains: ${value}`);
          continue;
        }
        const resolved = resolveReference(rel, value);
        if (!resolved) continue;
        if (resolved.samePage) {
          if (resolved.fragment && !anchorIds.has(resolved.fragment)) {
            fail(`${rel}: missing anchor #${resolved.fragment}`);
          }
          continue;
        }
        if (path.posix.isAbsolute(resolved.target)) {
          fail(`${rel}: absolute reference escapes preview folder: ${value}`);
          continue;
        }
        const targetFull = path.resolve(absOut, resolved.target);
        const insideOwn = targetFull.startsWith(absOut + path.sep);
        const insideExternal = absBase !== absOut && targetFull.startsWith(absBase + path.sep);
        if ((!insideOwn && !insideExternal) || !fs.existsSync(targetFull)) {
          fail(`${rel}: broken or escaping local ${tagName} target ${value}`);
          continue;
        }
        if (insideOwn) {
          resolvedLocalLinks.push({ ...resolved, tagName, attrs });
        }
        if (targetFull.endsWith(".html")) {
          if (resolved.fragment) {
            const targetText = pageHtml.get(resolved.target) ?? fs.readFileSync(targetFull, "utf8");
            if (!targetText.includes(`id="${resolved.fragment}"`)) {
              fail(`${rel}: anchor #${resolved.fragment} missing in ${resolved.target}`);
            }
          }
        } else if (resolved.fragment) {
          // non-HTML assets do not use fragments
          fail(`${rel}: fragment on non-HTML target ${value}`);
        }
        if (tagName === "img" || tagName === "source") {
          const hash = sha256(path.resolve(absOut, resolved.target));
          if (UNUSED_PREVIEW_HASHES.includes(hash)) {
            fail(`${rel}: unreferenced private hero/concept image is rendered: ${value}`);
          }
          if (tagName === "img") {
            const imgHash = hash;
            const allowedVisible = new Set([
              ...Object.values(VISIBLE_PRODUCT_IMAGE_HASHES),
              ...LOGO_HASHES,
            ]);
            if (!allowedVisible.has(imgHash)) {
              fail(`${rel}: unexpected image hash rendered in <img>: ${value}`);
            }
          }
        }
      }
    }

    // Locale pairing + navigation check on every content page.
    if (rel === "fa.html" || rel === "en.html" || rel.startsWith("topics/") || rel.startsWith("products/") || rel.startsWith("articles/")) {
      const otherLocale = locale === "fa" ? "en" : "fa";
      const counterpartTarget =
        locale === "fa"
          ? rel.replace(/(^|\/)fa(-|\.html)/, "$1en$2")
          : rel.replace(/(^|\/)en(-|\.html)/, "$1fa$2");
      const hasCounterpart = resolvedLocalLinks.some((link) => link.target === counterpartTarget);
      if (!hasCounterpart) fail(`${rel}: missing linked ${otherLocale} language counterpart ${counterpartTarget}`);
    }

    if (rel === "index.html") {
      if (!resolvedLocalLinks.some((link) => link.target === "fa.html")) fail("index.html: missing Persian link");
      if (!resolvedLocalLinks.some((link) => link.target === "en.html")) fail("index.html: missing English link");
    }

    if (rel === "fa.html" || rel === "en.html") {
      const expectedH1 =
        isFa
          ? "دانشنامه علمی بازفرآوری و استریلیزاسیون"
          : "Scientific Knowledge Center for reprocessing and sterilization";
      if (!html.includes(`<h1>${expectedH1}</h1>`)) fail(`${rel}: homepage H1 changed`);
      if (!html.includes("data-knowledge-search")) fail(`${rel}: local search missing`);
      if (!html.includes('role="search"')) fail(`${rel}: search landmark missing`);
      if (!/<label for="kn-search-input">/.test(html)) fail(`${rel}: search input label missing`);
      if (!/<input\b[^>]*id="kn-search-input"[^>]*type="search"/.test(html)) {
        fail(`${rel}: search input missing`);
      }
      if (!/<p\b[^>]*role="status"[^>]*aria-live="polite"[^>]*data-search-status/.test(html)) {
        fail(`${rel}: accessible live search status missing`);
      }
      const articleItems = html.match(/data-article-item/g)?.length ?? 0;
      if (articleItems !== 9) fail(`${rel}: expected 9 article items, found ${articleItems}`);
      const articleDataSearch = [...html.matchAll(/data-article-item[\s\S]*?data-search="([^"]+)"/g)].length;
      if (articleDataSearch < 9) fail(`${rel}: article search data attribute missing`);
      for (const article of allArticles.filter((entry) => entry.locale === locale)) {
        const target = `articles/${articlePageSlug(locale, article)}.html`;
        if (!resolvedLocalLinks.some((link) => link.target === target)) {
          fail(`${rel}: missing article link ${target}`);
        }
      }
      for (const topic of TOPIC_CATEGORIES) {
        const target = `topics/${locale}-${topic.id}.html`;
        if (!resolvedLocalLinks.some((link) => link.target === target)) {
          fail(`${rel}: missing topic category link ${target}`);
        }
      }
      for (const product of KNOWLEDGE_PRODUCTS) {
        const target = `products/${locale}-${product.slug}.html`;
        if (!resolvedLocalLinks.some((link) => link.target === target)) {
          fail(`${rel}: missing related product link ${target}`);
        }
      }
      if (!html.includes("data-topic-filter")) fail(`${rel}: topic filter controls missing`);
      if (!html.includes("kn-topic-filters")) fail(`${rel}: topic filter group missing`);
      if (!html.includes("kn-search-empty")) fail(`${rel}: empty search state missing`);
      if (!html.includes("<dl class=\"kn-stats\">")) fail(`${rel}: editorial stats block missing`);
      if (!html.includes("kn-draft-notice")) fail(`${rel}: draft notice missing`);
      if (!html.includes("kn-safeguards")) fail(`${rel}: editorial safeguards section missing`);
      for (const term of CANONICAL_PERSIAN_TERMS) {
        if (!html.includes(term)) fail(`${rel}: canonical Persian term missing: ${term}`);
      }
      if (html.includes("برس شوینده")) fail(`${rel}: old inconsistent Persian brush term remains`);
    }

    if (rel.startsWith("topics/")) {
      const topicId = rel.split("-")[1].replace(".html", "");
      const topic = TOPIC_CATEGORIES.find((entry) => entry.id === topicId);
      if (!topic) {
        fail(`${rel}: unknown topic page`);
      } else {
        if (!html.includes(topic.title[locale])) fail(`${rel}: localized topic title missing`);
        const topicArticles = allArticles.filter(
          (article) => article.locale === locale && article.topicIds.includes(topic.id),
        );
        for (const article of topicArticles) {
          const target = `articles/${articlePageSlug(locale, article)}.html`;
          if (!resolvedLocalLinks.some((link) => link.target === target)) {
            fail(`${rel}: missing topic article link ${target}`);
          }
        }
        if (!html.includes('class="kn-article-item"')) fail(`${rel}: topic article list missing`);
      }
      if (!html.includes("kn-draft-notice")) fail(`${rel}: topic draft notice missing`);
    }

    if (rel.startsWith("articles/")) {
      const expectedFile = rel.slice("articles/".length);
      const article = allArticles.find(
        (entry) => `${articlePageSlug(entry.locale, entry)}.html` === expectedFile,
      );
      if (!article) {
        fail(`${rel}: unknown article page`);
      } else {
        const bodyHtml = stripArticleBody(html);
        if (!bodyHtml) fail(`${rel}: rendered article body missing`);
        if (!/<details class="kn-toc" open>/.test(html)) fail(`${rel}: table of contents details missing`);
        if (!/<nav class="kn-toc-nav" aria-label="[^"]+">/.test(html)) {
          fail(`${rel}: accessible TOC navigation missing`);
        }
        if (!/<blockquote class="kn-blockquote">/.test(bodyHtml)) fail(`${rel}: draft blockquote missing`);
        if (!bodyHtml.includes("DRAFT — NOT APPROVED FOR PUBLICATION")) {
          fail(`${rel}: preserved draft warning missing from article body`);
        }
        if (!html.includes("kn-draft-notice")) fail(`${rel}: page-level draft notice missing`);
        if (!html.includes(article.data.title)) fail(`${rel}: article title missing`);
        if (!html.includes("not_started") && locale === "en") {
          // localized status is still shown; raw enum not required
        }
        if (!html.includes(locale === "fa" ? "ثبت نشده" : "Not recorded")) {
          fail(`${rel}: missing not-recorded author/reviewer disclosure`);
        }
        if (html.includes("برس شوینده")) fail(`${rel}: old inconsistent Persian brush term remains`);

        const rendered = renderArticleBody(article.body, { locale: article.locale });
        const headingIds = rendered.headings.map((heading) => heading.id);
        const tocBlockMatch = html.match(/<nav class="kn-toc-nav"[\s\S]*?<\/nav>/);
        const tocLinks = tocBlockMatch ? [...tocBlockMatch[0].matchAll(/href="#(sec-\d+)"/g)].map((m) => m[1]) : [];
        if (JSON.stringify(tocLinks) !== JSON.stringify(headingIds)) {
          fail(`${rel}: TOC anchors do not match rendered headings`);
        }
        for (const id of headingIds) {
          if (!html.includes(`id="${id}"`)) fail(`${rel}: heading id missing: ${id}`);
          if (!html.includes(`class="kn-heading-anchor" href="#${id}"`)) {
            fail(`${rel}: heading anchor link missing: ${id}`);
          }
        }
        const anchorLinkCount = html.match(/class="kn-heading-anchor"/g)?.length ?? 0;
        if (anchorLinkCount !== rendered.headings.length) {
          fail(`${rel}: heading anchor link count mismatch (${anchorLinkCount} vs ${rendered.headings.length})`);
        }

        const andHeadingsCount = rendered.html.match(/id="sec-\d+"/g)?.length ?? 0;
        if (andHeadingsCount !== rendered.headings.length) fail(`${rel}: rendered heading anchors mismatch`);

        const tableWraps = [...html.matchAll(/<div class="kn-table-wrap"[^>]*>/g)].map((m) => m[0]);
        const expectedTables = countMarkdownTables(article.content);
        if (tableWraps.length !== expectedTables) {
          fail(`${rel}: responsive table wrappers ${tableWraps.length} do not match source tables ${expectedTables}`);
        }
        for (const tag of tableWraps) {
          if (!/role="region"/.test(tag)) fail(`${rel}: table wrapper missing region role`);
          if (!/aria-label="[^"]+"/.test(tag)) fail(`${rel}: table wrapper missing accessible label`);
          if (!/tabindex="0"/.test(tag)) fail(`${rel}: table wrapper missing keyboard focus tabindex`);
        }
        const tableCount = html.match(/<table class="kn-table">/g)?.length ?? 0;
        if (tableCount !== expectedTables) fail(`${rel}: rendered table count mismatch`);

        // References and clickable numbered citations.
        if (!html.includes('class="kn-references"')) fail(`${rel}: reference list missing`);
        for (const reference of article.references) {
          if (!html.includes(`id="ref-${reference.number}"`)) {
            fail(`${rel}: reference id missing: ref-${reference.number}`);
          }
          if (!html.includes(`class="kn-ref-link" href="${escapeHtml(reference.url)}"`)) {
            fail(`${rel}: clickable reference link missing for [${reference.number}]`);
          }
        }
        const refItemCount = html.match(/class="kn-reference"/g)?.length ?? 0;
        if (refItemCount !== article.references.length) {
          fail(`${rel}: reference list count mismatch (${refItemCount} vs ${article.references.length})`);
        }
        const citedNumbers = expandCitationNumbers(article.content);
        for (const number of citedNumbers) {
          if (!bodyHtml.includes(`href="#ref-${number}"`)) {
            fail(`${rel}: inline citation link missing for [${number}]`);
          }
        }
        if (citedNumbers.length > 0 && !html.includes('class="kn-cite"')) {
          fail(`${rel}: clickable inline citations missing`);
        }
        for (const match of html.matchAll(/href="#ref-(\d+)"/g)) {
          if (!article.references.some((reference) => reference.number === Number(match[1]))) {
            fail(`${rel}: citation points to a missing reference [${match[1]}]`);
          }
        }

        // Exact scientific text preservation: compare word/number token sequence
        // of source body (without markdown markers/reference definitions/ordered
        // list markers) with rendered article body (without reference list).
        const bodyWithoutRefs = bodyHtml.replace(/<ol class="kn-references"[\s\S]*?<\/ol>/, "");
        const renderedTokens = tokenize(htmlText(bodyWithoutRefs));
        const sourceText = article.content
          .replace(/^\s*\d+\.\s+/gm, " ")
          .replace(/\*\*|\*|`/g, "");
        const sourceTokens = tokenize(sourceText);
        if (JSON.stringify(renderedTokens) !== JSON.stringify(sourceTokens)) {
          let index = 0;
          while (index < sourceTokens.length && sourceTokens[index] === renderedTokens[index]) index += 1;
          fail(
            `${rel}: scientific text token mismatch at ${index} (source "${sourceTokens
              .slice(index, index + 4)
              .join(" ")}" vs rendered "${renderedTokens.slice(index, index + 4).join(" ")}")`,
          );
        }
        if (bodyHtml.includes("**")) fail(`${rel}: unconverted Markdown emphasis remains in article body`);
        if (/<script\b/i.test(bodyHtml)) fail(`${rel}: script found inside article body`);

        // Related articles: explicit frontmatter relations and/or same topic.
        const relatedSection = html.match(/<section class="kn-related" id="related"[\s\S]*?<\/section>/);
        if (!relatedSection) {
          fail(`${rel}: related articles section missing`);
        } else {
          const relatedLinks = [...relatedSection[0].matchAll(/href="([^"]+)"/g)]
            .map((m) => resolveReference(rel, m[1]))
            .filter((resolved) => resolved && !resolved.samePage && resolved.target.startsWith("articles/"));
          if (relatedLinks.length === 0) fail(`${rel}: no related article links found`);
          const explicitIds = Array.isArray(article.data.relatedArticles)
            ? article.data.relatedArticles.map(String)
            : [];
          for (const explicitId of explicitIds) {
            const targetRecord = allArticles.find(
              (entry) => entry.locale === locale && entry.id === explicitId,
            );
            if (!targetRecord) continue;
            const target = `articles/${articlePageSlug(locale, targetRecord)}.html`;
            if (!relatedLinks.some((link) => link.target === target)) {
              fail(`${rel}: explicit related article link missing for ${explicitId}`);
            }
          }
        }

        // Relevant product links: only mapped products; no implied matches.
        const productSection = html.match(
          /<section class="kn-related" id="related-products"[\s\S]*?<\/section>/,
        );
        if (!productSection) {
          fail(`${rel}: related products section missing`);
        } else {
          const detailLinks = [...productSection[0].matchAll(/href="([^"]+)"/g)]
            .map((m) => resolveReference(rel, m[1]))
            .filter((resolved) => resolved && !resolved.samePage && /^products\/[a-z]{2}-.+\.html$/.test(resolved.target));
          const mappedSlugs = getRelatedProductSlugs(article.id);
          if (detailLinks.length !== mappedSlugs.length) {
            fail(`${rel}: related product link count ${detailLinks.length} does not match mapping ${mappedSlugs.length}`);
          }
          for (const slug of mappedSlugs) {
            const target = `products/${locale}-${slug}.html`;
            if (!detailLinks.some((link) => link.target === target)) {
              fail(`${rel}: mapped related product link missing: ${target}`);
            }
          }
          if (mappedSlugs.length === 0 && !productSection[0].includes("kn-section-deck")) {
            fail(`${rel}: missing no-mapped-product explanation`);
          }
          if (article.id === "A021" || article.id === "A025") {
            for (const forbidden of ["4a-steam-type5-integrator", "4a-steam-type5-integrator.html"]) {
              if (productSection[0].includes(forbidden)) {
                fail(`${rel}: unsupported steam indicator match linked to article ${article.id}`);
              }
            }
          }
        }

        // Language pair and back links.
        const counterpart = allArticles.find(
          (entry) => entry.locale !== locale && entry.id === article.id,
        );
        if (counterpart) {
          const target = `articles/${articlePageSlug(counterpart.locale, counterpart)}.html`;
          if (!resolvedLocalLinks.some((link) => link.target === target)) {
            fail(`${rel}: missing linked language pair detail ${target}`);
          }
        }
        if (!resolvedLocalLinks.some((link) => link.target === `${locale}.html`)) {
          fail(`${rel}: missing back link to localized Knowledge home`);
        }
      }
    }

    if (rel.startsWith("products/") && rel !== "products/fa.html" && rel !== "products/en.html") {
      const expectedFile = rel.slice("products/".length);
      const product = KNOWLEDGE_PRODUCTS.find(
        (entry) => `${locale}-${entry.slug}.html` === expectedFile,
      );
      if (!product) {
        fail(`${rel}: unknown product preview page`);
      } else {
        if (!html.includes(product.title[locale])) fail(`${rel}: canonical product title missing`);
        if (!html.includes('class="kn-product-gallery-frame"')) fail(`${rel}: product gallery frame missing`);
        const allImgs = [...html.matchAll(/<img\b[^>]*>/gi)];
        if (allImgs.length !== 3) fail(`${rel}: expected header/footer logo plus one product image`);
        const productImg = allImgs.find((match) => {
          const attrs = parseAttributes(match[0]);
          const resolved = resolveReference(rel, attrs.src || "");
          if (!resolved || resolved.samePage) return false;
          return sha256(path.resolve(absOut, resolved.target)) === VISIBLE_PRODUCT_IMAGE_HASHES[product.slug];
        });
        if (!productImg) fail(`${rel}: expected product image bytes missing`);
        else {
          const attrs = parseAttributes(productImg[0]);
          if (!attrs.alt || !attrs.alt.trim()) fail(`${rel}: product image alt text missing`);
          if (locale === "fa" && product.slug.includes("endoscope-cleaning-brush")) {
            if (!attrs.alt.includes("برس شست‌وشوی آندوسکوپی")) {
              fail(`${rel}: product image alt must use unified Persian terminology`);
            }
          }
        }
        if (!html.includes("kn-draft-notice")) fail(`${rel}: product draft notice missing`);
        if (!html.includes(locale === "fa" ? "تأیید انتشار" : "Publication approval")) {
          fail(`${rel}: product publication status missing`);
        }
        if (!html.includes(locale === "fa" ? "خیر" : "No")) {
          fail(`${rel}: product approval=no missing`);
        }
        if (locale === "fa" && html.includes("برس شوینده")) fail(`${rel}: old Persian brush term remains`);
        const relatedIds = getRelatedArticleIdsForProduct(product.slug);
        for (const id of relatedIds) {
          const targetRecord = allArticles.find((entry) => entry.locale === locale && entry.id === id);
          if (!targetRecord) continue;
          const target = `articles/${articlePageSlug(locale, targetRecord)}.html`;
          if (!resolvedLocalLinks.some((link) => link.target === target)) {
            fail(`${rel}: related article link missing for ${id}`);
          }
        }
        if (relatedIds.length === 0 && !html.includes("kn-section-deck")) {
          fail(`${rel}: empty related-article note missing`);
        }
        if (product.slug.startsWith("margal-")) {
          if (!html.includes("spec-table")) fail(`${rel}: confirmed MARGAL facts table missing`);
          if (/\b(?:REF|GTIN|IRC|ISO|stock|available|certified)\b/i.test(html)) {
            fail(`${rel}: unverified identifier/claim leaked into MARGAL preview page`);
          }
          if (html.includes("موجودی") || html.includes("گواهی")) {
            fail(`${rel}: unverified Persian claim leaked into MARGAL preview page`);
          }
        }
        const productMain = html.includes('<section class="kn-related"')
          ? html.slice(0, html.indexOf('<section class="kn-related"'))
          : html;
        if (product.slug === "4a-sterilization-flat-reel") {
          if (!html.includes(locale === "fa" ? "صفحه چاپی ۸" : "printed page 8")) {
            fail(`${rel}: missing supported catalogue source note (page 8)`);
          }
          if (!html.includes("spec-table") || !html.includes("PP+PET")) {
            fail(`${rel}: missing supported 4A flat-reel facts`);
          }
          for (const forbidden of ["ISO 11140", "ISO 11607", "4AFR"]) {
            if (productMain.includes(forbidden)) fail(`${rel}: unsupported 4A flat-reel marker: ${forbidden}`);
          }
        }
        if (product.slug === "4a-steam-type5-integrator") {
          if (!html.includes(locale === "fa" ? "صفحه چاپی ۲۱" : "printed page 21")) {
            fail(`${rel}: missing supported catalogue source note (page 21)`);
          }
          if (!html.includes("spec-table")) fail(`${rel}: missing supported integrator facts table`);
          for (const forbidden of ["biological", "بیولوژیک", "4AC5INT"]) {
            if (productMain.includes(forbidden)) fail(`${rel}: unsupported integrator marker: ${forbidden}`);
          }
        }
      }
    }

    if (rel === "products/fa.html" || rel === "products/en.html") {
      for (const product of KNOWLEDGE_PRODUCTS) {
        const target = `products/${locale}-${product.slug}.html`;
        if (!resolvedLocalLinks.some((link) => link.target === target)) {
          fail(`${rel}: product grid link missing for ${product.slug}`);
        }
      }
      for (const term of CANONICAL_PERSIAN_TERMS) {
        if (!html.includes(term)) fail(`${rel}: canonical Persian term missing: ${term}`);
      }
      if (html.includes("برس شوینده")) fail(`${rel}: old inconsistent Persian brush term remains`);
    }
  }

  // Global terminology consistency across all output HTML.
  const allHtmlText = [...pageHtml.values()].join("\n");
  for (const term of CANONICAL_PERSIAN_TERMS) {
    if (!allHtmlText.includes(term)) fail(`Canonical Persian terminology missing from preview: ${term}`);
  }
  if (allHtmlText.includes("برس شوینده")) fail("Inconsistent Persian brush term found in preview output");
  if (!pageHtml.get("fa.html")?.includes("برس شست‌وشوی کانولا")) {
    fail("Persian home is missing the unified cannula brush term");
  }

  if (errors.length > 0) {
    const error = new Error(
      `Knowledge preview verification failed (${errors.length}):\n- ${errors.join("\n- ")}`,
    );
    error.errors = errors;
    throw error;
  }
  return {
    outDir,
    pages: htmlFiles.length,
    articles: allArticles.length,
    topics: TOPIC_CATEGORIES.length * KNOWLEDGE_PREVIEW_LOCALES.length,
    products: (KNOWLEDGE_PRODUCTS.length + 1) * KNOWLEDGE_PREVIEW_LOCALES.length,
    fonts: fontFiles.length,
    images: assetHashes.size,
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const outDir = process.argv[2] || process.env.KNOWLEDGE_PREVIEW_OUT_DIR || PREVIEW_ROOT;
  try {
    const result = verifyKnowledgePreview(outDir);
    console.log(
      `Knowledge preview verification passed (${result.pages} pages, ${result.articles} articles, ${result.topics} topic pages, ${result.products} product pages, ${result.fonts} fonts, ${result.images} image/logo assets).`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
