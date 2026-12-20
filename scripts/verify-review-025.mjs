import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { verifyProductPreview } from "./verify-product-preview.mjs";
import { verifyKnowledgePreview } from "./verify-knowledge-preview.mjs";

// Offline verifier for the combined private review archive (PROMPT-025):
// root entry page + complete product preview + complete Knowledge Center preview.

export const REVIEW_ROOT = ".editorial-preview/review-025";

const LOGO_HASHES = new Set([
  "61510d9f14c5b8cfeec057c1687709643eccd7578fbe60629a0a158226a8ec06",
  "13bd0ab916a876a1159b1fa280386d5d59af2d8d7fa11036748e15f9e8381b37",
]);

const FORBIDDEN_TEXT = [
  "publicationApproved",
  "translationReviewStatus",
  "originalLocale",
  "isTranslation",
  "approvalStatus",
  "MANUS-010",
  "PROMPT-025",
  "NIKAN-025",
  "editorial/knowledge",
  "editorial/products",
  "src/content",
  "media/source",
  "sterilgutkreislauf",
  "4A_MedicalCatalogue_official",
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

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function textOnly(html) {
  const withoutStyle = String(html).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
  const withoutScript = withoutStyle.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
  return decodeEntities(withoutScript.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ");
}

export function verifyReview025(outDir, { root = process.cwd() } = {}) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const absOut = path.resolve(root, outDir);
  if (!fs.existsSync(absOut)) throw new Error(`Review output folder is missing: ${outDir}`);

  const productsDir = path.join(absOut, "products");
  const knowledgeDir = path.join(absOut, "knowledge");
  const indexPath = path.join(absOut, "index.html");
  const readmePath = path.join(absOut, "README.txt");
  if (!fs.existsSync(indexPath)) {
    throw new Error("Review output is missing root index.html");
  }
  if (!fs.existsSync(readmePath)) fail("Review output is missing README.txt");
  if (!fs.existsSync(productsDir)) fail("Review output is missing products/ section");
  if (!fs.existsSync(knowledgeDir)) fail("Review output is missing knowledge/ section");

  // Each section must keep its standalone guarantees; external links are
  // allowed only when they resolve inside the combined review folder.
  if (fs.existsSync(productsDir)) {
    try {
      verifyProductPreview(productsDir, { root, externalBase: absOut });
    } catch (error) {
      fail(error.message);
    }
  }
  if (fs.existsSync(knowledgeDir)) {
    try {
      verifyKnowledgePreview(knowledgeDir, { root, externalBase: absOut });
    } catch (error) {
      fail(error.message);
    }
  }

  // Root combined entry page.
  const indexHtml = fs.readFileSync(indexPath, "utf8");
  if (!/^<!DOCTYPE html>/i.test(indexHtml)) fail("index.html: missing doctype");
  if (!/<meta name="robots" content="noindex, nofollow, noarchive"\s*\/?>/.test(indexHtml)) {
    fail("index.html: missing noindex robots meta");
  }
  if (!/<meta name="referrer" content="no-referrer"\s*\/?>/.test(indexHtml)) {
    fail("index.html: missing no-referrer meta");
  }
  if (!indexHtml.includes('href="#main"') || !indexHtml.includes('<main id="main" tabindex="-1">')) {
    fail("index.html: missing skip link or main target");
  }
  if (/<script\b/i.test(indexHtml)) fail("index.html: scripts are not allowed on the entry page");
  if (/<(form|iframe|object|embed|base)\b/i.test(indexHtml)) {
    fail("index.html: active/embedded element found");
  }
  if (/\son[a-z]+\s*=/i.test(indexHtml)) fail("index.html: inline event handler found");
  if (/https?:\/\//i.test(indexHtml)) fail("index.html: remote URL found");
  if (/\b(?:href|src|poster)="\/(?!\/)/i.test(indexHtml)) fail("index.html: root-absolute URL found");
  if (/url\(\s*["']?\/(?!\/)/i.test(indexHtml)) fail("index.html: root-absolute CSS URL found");
  for (const needle of [
    "پیش‌نمایش خصوصی",
    "پیش‌نویس تأییدنشده",
    "Private review 025 preview",
    "unapproved drafts",
    "راهنمای ورود",
    "Entry instructions",
    "Not for publication",
    "بازگشت به صفحه بازبینی ۰۲۵",
  ]) {
    if (!indexHtml.includes(needle)) fail(`index.html: missing required wording: ${needle}`);
  }

  const requiredIndexLinks = [
    "products/fa.html",
    "products/en.html",
    "knowledge/fa.html",
    "knowledge/en.html",
    "knowledge/index.html",
    "knowledge/articles/fa-A021-vaporized-hydrogen-peroxide-sterilization.html",
    "knowledge/articles/en-A021-vaporized-hydrogen-peroxide-sterilization.html",
    "knowledge/articles/fa-A002-cleaning-disinfection-sterilization.html",
    "knowledge/articles/en-A002-cleaning-disinfection-sterilization.html",
    "knowledge/articles/fa-A038-protein-residue-testing.html",
    "knowledge/articles/en-A038-protein-residue-testing.html",
    "knowledge/products/fa-margal-single-use-endoscope-cleaning-brush.html",
    "knowledge/products/fa-margal-surface-residual-protein-test.html",
    "products/fa-margal-single-use-endoscope-cleaning-brush.html",
    "products/en-margal-reusable-endoscope-cleaning-brush.html",
    "products/fa-margal-surface-residual-protein-test.html",
    "products/en-margal-surface-residual-protein-test.html",
  ];
  const indexHrefs = new Set(
    [...indexHtml.matchAll(/<a\b[^>]*>/gi)].map((match) => parseAttributes(match[0]).href).filter(Boolean),
  );
  for (const required of requiredIndexLinks) {
    if (!indexHrefs.has(required)) fail(`index.html: missing entry link ${required}`);
  }

  // Validate local root index links/images and image bytes (Logo 06 only).
  let indexLogoOk = false;
  for (const match of indexHtml.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)) {
    const tagName = match[1].toLowerCase();
    if (!["a", "link", "img", "source"].includes(tagName)) continue;
    const attrs = parseAttributes(match[0]);
    const refs = [attrs.href, attrs.src].filter(Boolean);
    for (const reference of refs) {
      if (reference.startsWith("#")) continue;
      if (/^(?:https?:|\/\/|data:|mailto:|tel:|javascript:)/i.test(reference)) {
        fail(`index.html: non-local reference ${reference}`);
        continue;
      }
      if (reference.startsWith("/")) {
        fail(`index.html: root-absolute reference ${reference}`);
        continue;
      }
      const [rawPath, fragment] = reference.split("#");
      const clean = decodeURIComponent(rawPath.split("?")[0]);
      const target = path.resolve(path.dirname(indexPath), clean);
      if (!target.startsWith(absOut + path.sep) || !fs.existsSync(target)) {
        fail(`index.html: broken local ${tagName} target ${reference}`);
        continue;
      }
      if (tagName === "img") {
        const hash = sha256(target);
        if (!LOGO_HASHES.has(hash)) fail(`index.html: unexpected image asset ${reference}`);
        else indexLogoOk = true;
      }
      if (fragment && target.endsWith(".html")) {
        const targetText = fs.readFileSync(target, "utf8");
        if (!targetText.includes(`id="${fragment}"`)) {
          fail(`index.html: missing anchor #${fragment} in ${clean}`);
        }
      }
    }
  }
  if (!indexLogoOk) fail("index.html: approved Logo 06 asset missing");

  // README entry instructions and safety wording.
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, "utf8");
    for (const needle of [
      "index.html",
      "products/fa.html",
      "products/en.html",
      "knowledge/fa.html",
      "knowledge/en.html",
      "HOW TO OPEN",
      "راهنمای فارسی",
      "DRAFT / UNAPPROVED / NOT FOR PUBLICATION",
    ]) {
      if (!readme.includes(needle)) fail(`README.txt: missing entry instruction or safeguard: ${needle}`);
    }
    for (const forbidden of ["IRC", "2.3", "2.5", "2.8", "30 s", ">20", ">150", "sterilgutkreislauf"]) {
      if (readme.includes(forbidden)) fail(`README.txt: private/comparison marker leaked: ${forbidden}`);
    }
  }

  // Combined folder file-set checks: no archives, PDFs, JSON, Markdown, admin or stray scripts.
  const allFiles = [];
  walk(absOut, (full) => allFiles.push(full));
  const relFiles = allFiles.map((full) => path.relative(absOut, full).replace(/\\/g, "/")).sort();
  const htmlFiles = relFiles.filter((name) => name.endsWith(".html"));
  const productHtml = htmlFiles.filter((name) => name.startsWith("products/"));
  const knowledgeHtml = htmlFiles.filter((name) => name.startsWith("knowledge/"));
  if (!relFiles.includes("index.html")) fail("Combined root index.html missing");
  if (productHtml.length !== 12) fail(`Expected 12 product HTML pages, found ${productHtml.length}`);
  if (knowledgeHtml.length !== 37) fail(`Expected 37 knowledge HTML pages, found ${knowledgeHtml.length}`);
  if (htmlFiles.length !== 50) fail(`Expected 50 combined HTML pages, found ${htmlFiles.length}`);
  for (const name of relFiles) {
    if (
      /(^|\/)(admin|fixture|secret|draft)|\\.(pdf|json|xml|md|zip|jpe?g|gif|svg)$|^editorial\/|^src\//i.test(
        name,
      )
    ) {
      fail(`Forbidden file or path in review export: ${name}`);
    }
    if (name.endsWith(".js") && name !== "knowledge/knowledge-preview.js") {
      fail(`Unexpected script in review export: ${name}`);
    }
    if (name.endsWith(".txt") && !(name === "README.txt" || /^(?:products|knowledge)\/fonts\/LICENSE-/.test(name))) {
      fail(`Unexpected text file in review export: ${name}`);
    }
  }

  // Combined cross-section links and educational context (A002 <-> brushes, A038 <-> protein test).
  const read = (rel) => fs.readFileSync(path.join(absOut, rel), "utf8");
  for (const locale of ["fa", "en"]) {
    const other = locale === "fa" ? "en" : "fa";
    const productHome = read(`products/${locale}.html`);
    if (!productHome.includes(`href="../knowledge/${locale}.html"`)) {
      fail(`products/${locale}.html: missing route to knowledge section`);
    }
    if (!productHome.includes('href="../index.html"')) {
      fail(`products/${locale}.html: missing route to review entry`);
    }
    const knowledgeHome = read(`knowledge/${locale}.html`);
    if (!knowledgeHome.includes(`href="../products/${locale}.html"`)) {
      fail(`knowledge/${locale}.html: missing route to product section`);
    }
    if (!knowledgeHome.includes('href="../index.html"')) {
      fail(`knowledge/${locale}.html: missing route to review entry`);
    }

    for (const slug of [
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
    ]) {
      const productPage = read(`products/${locale}-${slug}.html`);
      if (
        !productPage.includes(
          `href="../knowledge/articles/${locale}-A002-cleaning-disinfection-sterilization.html"`,
        )
      ) {
        fail(`products/${locale}-${slug}.html: missing A002 educational link`);
      }
      const knowledgeProduct = read(`knowledge/products/${locale}-${slug}.html`);
      if (!knowledgeProduct.includes(`href="../../products/${locale}-${slug}.html"`)) {
        fail(`knowledge/products/${locale}-${slug}.html: missing link to product section detail`);
      }
      if (!knowledgeProduct.includes('href="../../index.html"')) {
        fail(`knowledge/products/${locale}-${slug}.html: missing link to review entry`);
      }
      const articleA002 = read(
        `knowledge/articles/${locale}-A002-cleaning-disinfection-sterilization.html`,
      );
      if (!articleA002.includes(`href="../../products/${locale}-${slug}.html"`)) {
        fail(`A002 (${locale}): missing product-section link for ${slug}`);
      }
    }

    const proteinPage = read(`products/${locale}-margal-surface-residual-protein-test.html`);
    if (
      !proteinPage.includes(
        `href="../knowledge/articles/${locale}-A038-protein-residue-testing.html"`,
      )
    ) {
      fail(`products/${locale}-margal-surface-residual-protein-test.html: missing A038 educational link`);
    }
    const knowledgeProtein = read(
      `knowledge/products/${locale}-margal-surface-residual-protein-test.html`,
    );
    if (
      !knowledgeProtein.includes(
        `href="../../products/${locale}-margal-surface-residual-protein-test.html"`,
      )
    ) {
      fail(`knowledge product protein (${locale}): missing link to product section detail`);
    }
    const articleA038 = read(`knowledge/articles/${locale}-A038-protein-residue-testing.html`);
    if (
      !articleA038.includes(
        `href="../../products/${locale}-margal-surface-residual-protein-test.html"`,
      )
    ) {
      fail(`A038 (${locale}): missing product-section link for protein test`);
    }

    // Shared language pairs stay linked in both sections.
    if (!productHome.includes(`href="${other}.html"`)) fail(`products/${locale}.html: language pair missing`);
    if (!knowledgeHome.includes(`href="${other}.html"`)) fail(`knowledge/${locale}.html: language pair missing`);
  }

  // New confirmed values and sensible table headers in product details + knowledge product pages.
  for (const locale of ["fa", "en"]) {
    const isFa = locale === "fa";
    for (const surface of ["products", "knowledge/products"]) {
      const single = read(`${surface}/${locale}-margal-single-use-endoscope-cleaning-brush.html`);
      const reusable = read(`${surface}/${locale}-margal-reusable-endoscope-cleaning-brush.html`);
      const protein = read(`${surface}/${locale}-margal-surface-residual-protein-test.html`);
      for (const [label, html, needles] of [
        ["single-use brush", single, isFa ? ["برس شست‌وشوی آندوسکوپی و کولونوسکوپی", "۱٫۹ تا ۲ میلی‌متر", "۵ میلی‌متر", "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر", "دوطرفه", "نایلون", "پلی‌پروپیلن و پلی‌آمید", "یک برس در هر جعبه"] : ["endoscope and colonoscope", "1.9–2 mm", "5 mm", "2300, 2500 and 2800 mm", "Double-ended", "Nylon", "Polypropylene and polyamide", "One brush per box"]],
        ["reusable brush", reusable, isFa ? ["برس شست‌وشوی آندوسکوپی و کولونوسکوپی", "۱٫۹ تا ۲ میلی‌متر", "۵ میلی‌متر", "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر", "دوطرفه", "نایلون", "فولاد ضد زنگ", "یک برس در هر جعبه"] : ["endoscope and colonoscope", "1.9–2 mm", "5 mm", "2300, 2500 and 2800 mm", "Double-ended", "Nylon", "Stainless steel", "One brush per box"]],
        ["protein test", protein, isFa ? ["ProCheck-C", "نه یکسان", "۵۰ و ۱۰۰ واحد", "پایش کیفیت پاک‌سازی"] : ["ProCheck-C", "not identical", "50 and 100 units", "Cleaning-quality monitoring"]],
      ]) {
        for (const needle of needles) {
          if (!html.includes(needle)) fail(`${surface} ${locale} ${label}: missing confirmed value/text: ${needle}`);
        }
        if (!/<thead>[\s\S]*?<th scope="col">/.test(html)) {
          fail(`${surface} ${locale} ${label}: sensible table column headers missing`);
        }
      }
    }
  }

  // A021 revised reference set 1–8, 10–14 (13 refs), no duplicate [9], preserving A002 [9].
  const refUrlSets = {};
  for (const locale of ["fa", "en"]) {
    const a021 = read(`knowledge/articles/${locale}-A021-vaporized-hydrogen-peroxide-sterilization.html`);
    const refLinks = [...a021.matchAll(/class="kn-ref-link" href="([^"]+)"/g)].map((m) => m[1]);
    if (refLinks.length !== 13) fail(`A021 ${locale}: expected 13 clickable references, found ${refLinks.length}`);
    for (const number of [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14]) {
      if (!a021.includes(`id="ref-${number}"`)) fail(`A021 ${locale}: missing reference id ref-${number}`);
    }
    if (a021.includes('id="ref-9"')) fail(`A021 ${locale}: duplicate reference label [9] remains`);
    if (!a021.includes("https://www.iso.org/standard/44954.html")) {
      fail(`A021 ${locale}: missing ISO 14937 reference [14] URL`);
    }
    if (!a021.includes("https://www.iso.org/standard/88921.html")) {
      fail(`A021 ${locale}: missing single ISO/DIS 11138-6 reference [3] URL`);
    }
    const checked = locale === "fa" ? "۲۰ دسامبر ۲۰۲۶" : "20 December 2026";
    if (!a021.includes(checked)) fail(`A021 ${locale}: revised source-check date missing`);
    refUrlSets[locale] = [...refLinks].sort();
    const a002 = read(`knowledge/articles/${locale}-A002-cleaning-disinfection-sterilization.html`);
    if (!a002.includes('id="ref-9"')) fail(`A002 ${locale}: preserved reference [9] is missing`);
  }
  if (JSON.stringify(refUrlSets.fa) !== JSON.stringify(refUrlSets.en)) {
    fail("A021: Persian and English reference URL sets do not match");
  }

  // No unconfirmed sizes, comparator thresholds or private markers in rendered text.
  const rawTextSources = [["README.txt", fs.existsSync(readmePath) ? fs.readFileSync(readmePath, "utf8") : ""]];
  for (const rel of relFiles) {
    if (!rel.endsWith(".html")) continue;
    const html = read(rel);
    rawTextSources.push([rel, textOnly(html)]);
    for (const token of FORBIDDEN_TEXT) {
      if (html.includes(token)) fail(`${rel}: private/comparison marker found: ${token}`);
    }
    if (/https?:\/\//i.test(rel.startsWith("products/") ? html : "")) {
      // Product section pages must never carry remote URLs.
      fail(`${rel}: remote URL text found in product section`);
    }
  }
  for (const [rel, text] of rawTextSources) {
    for (const forbidden of [
      "2.3",
      "2.5",
      "2.8",
      "۲٫۳",
      "۲٫۵",
      "۲٫۸",
      "30 s",
      "30 seconds",
      "۳۰ ثانیه",
      ">20",
      ">150",
      "20 µg",
      "150 µg",
      "۲۰ میکرو",
      "۱۵۰ میکرو",
    ]) {
      if (text.includes(forbidden)) fail(`${rel}: unconfirmed or comparison-only value rendered: ${forbidden}`);
    }
  }

  if (errors.length > 0) {
    const error = new Error(`Review 025 verification failed (${errors.length}):\n- ${errors.join("\n- ")}`);
    error.errors = errors;
    throw error;
  }
  return {
    outDir,
    pages: htmlFiles.length,
    productPages: productHtml.length,
    knowledgePages: knowledgeHtml.length,
    files: relFiles.length,
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const outDir = process.argv[2] || process.env.REVIEW_025_OUT_DIR || REVIEW_ROOT;
  try {
    const summary = verifyReview025(outDir);
    console.log(
      `Review 025 verification passed (${summary.pages} pages: ${summary.productPages} product + ${summary.knowledgePages} knowledge, ${summary.files} files).`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
