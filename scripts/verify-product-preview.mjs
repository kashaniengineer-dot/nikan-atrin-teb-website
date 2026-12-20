import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Offline verifier for the private bilingual product preview (PROMPT-022 / PROMPT-023).
// It checks file:// style relative links, local assets, image byte hashes,
// locale pairing, draft-banner presence and absence of remote/private data.

export const PREVIEW_ROOT = ".editorial-preview/products-023";

export const PREVIEW_PRODUCT_IDS = [
  "margal-single-use-endoscope-cleaning-brush",
  "margal-reusable-endoscope-cleaning-brush",
  "margal-surface-residual-protein-test",
  "4a-sterilization-flat-reel",
  "4a-steam-type5-integrator",
];

export const FEATURED_PRODUCT_IDS = [
  "margal-single-use-endoscope-cleaning-brush",
  "4a-sterilization-flat-reel",
  "4a-steam-type5-integrator",
];

const EXPECTED_IMAGE_HASHES = {
  "margal-single-use-endoscope-cleaning-brush": "e413d3b1f3c6747ebd3750ab0ed9a64ed762300a0fec1c3697094ff18f1faad2",
  "margal-reusable-endoscope-cleaning-brush": "d54608197ea4bd408a8a7fa28282769426bff7a43566837b6269cf1e9b9731b4",
  "margal-surface-residual-protein-test": "4ba907b22f9837f1fb8df67a6ebe953bb771806733d0d42c72c69371146c2ee4",
  "4a-sterilization-flat-reel": "792174928d2bcba870323520467a36b183c3784e9d0cb0ab5124c74c44202d34",
  "4a-steam-type5-integrator": "c0102ab245c1e94bdceb6c40b2d6667021fcb7407ff21689750a80eafe882528",
  "4a-flat-reels-hero": "956a592dc51883a76dbc2dd1b522304aa4c4b3cdd459accba81b464b56497850",
  "margal-packaging-concept": "b903fdc6a86bd391f2f179a5c727f1c0be0dd45b17ffd0a888b43bc63e5bbf2f",
};

const CONCEPT_CAPTIONS = {
  fa: "طرح پیشنهادی بسته‌بندی مارگال — بسته‌بندی نهایی ممکن است متفاوت باشد.",
  en: "MARGAL packaging concept — final packaging may differ.",
};

const LOGO_HASHES = new Set([
  "61510d9f14c5b8cfeec057c1687709643eccd7578fbe60629a0a158226a8ec06",
  "13bd0ab916a876a1159b1fa280386d5d59af2d8d7fa11036748e15f9e8381b37",
]);
const FAVICON_HASH = "18fc463bdd2b1b4b6c9721211ea8938d9a7a2f9ab2b2b8880a2121a8642cda5f";

const PRIVATE_TOKENS = [
  "publicationApproved",
  "translationReviewStatus",
  "originalLocale",
  "isTranslation",
  "regulatoryVerification",
  "commercialAvailability",
  "sourceDocument",
  "evidence",
  "media/source",
  "4A_MedicalCatalogue_official",
  ".pdf",
  "PROMPT-022",
  "PROMPT-023",
  "NIKAN-Products-022",
  "NIKAN-Products-023",
  "NIKAN-022",
  "NIKAN-023",
  "NIKAN-025",
  "NIKAN-Review-025",
  "MARGAL-022",
  "visuals-023",
  "approvalStatus",
  "unapproved",
  "IRC",
  "cannula",
  "کانولا",
  "admin",
  "analytics",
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
    .map((candidate) => candidate.trim())
    .filter(Boolean)
    .map((candidate) => candidate.split(/\s+/)[0]);
}

function findImageAttributesByClass(text, requiredClasses) {
  for (const match of text.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    const names = (attrs.class || "").split(/\s+/).filter(Boolean);
    if (requiredClasses.every((name) => names.includes(name))) return attrs;
  }
  return null;
}

function failImageHash(fail, absOut, attrs, expectedHash, label) {
  if (!attrs?.src) {
    fail(`${label}: missing image src`);
    return;
  }
  const clean = decodeURIComponent(attrs.src.split("?")[0].split("#")[0]);
  const target = path.resolve(absOut, clean);
  if (!target.startsWith(absOut + path.sep) || !fs.existsSync(target)) {
    fail(`${label}: broken local image target ${attrs.src}`);
    return;
  }
  if (sha256(target) !== expectedHash) {
    fail(`${label}: image bytes do not match the supplied asset`);
  }
}

export function verifyProductPreview(outDir, { root = process.cwd(), externalBase } = {}) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const absOut = path.resolve(root, outDir);
  const absBase = externalBase ? path.resolve(root, externalBase) : absOut;

  const detailFiles = PREVIEW_PRODUCT_IDS.flatMap((id) => [
    `fa-${id}.html`,
    `en-${id}.html`,
  ]);
  const requiredFiles = ["fa.html", "en.html", ...detailFiles];
  if (!fs.existsSync(absOut)) {
    throw new Error(`Preview output folder is missing: ${outDir}`);
  }
  for (const file of requiredFiles) {
    if (!fs.existsSync(path.join(absOut, file))) fail(`Missing required entry/detail page: ${file}`);
  }

  const allFiles = [];
  walk(absOut, (full) => allFiles.push(full));
  const relativeFiles = allFiles.map((full) => path.relative(absOut, full).replace(/\\/g, "/"));

  // Only the 12 expected HTML files; no admin, unrelated drafts or extra pages.
  const htmlFiles = relativeFiles.filter((name) => name.endsWith(".html")).sort();
  const expectedHtml = [...requiredFiles].sort();
  if (JSON.stringify(htmlFiles) !== JSON.stringify(expectedHtml)) {
    fail(`Unexpected HTML file set: ${htmlFiles.join(", ")}`);
  }
  for (const name of relativeFiles) {
    if (/(^|\/)(admin|fixture|private|secret|draft)|\.pdf$|\.jpe?g$|\.json$|\.js$|\.xml$|\.md$/i.test(name)) {
      fail(`Forbidden file type/path in private preview: ${name}`);
    }
  }

  // Exact image/logo/favicon bytes: no upscaling, cropping or mark removal.
  const assetHashes = new Map();
  for (const full of allFiles) {
    const rel = path.relative(absOut, full).replace(/\\/g, "/");
    if (/\.(webp|png|ico|jpe?g|gif|svg)$/i.test(rel)) {
      assetHashes.set(rel, sha256(full));
    }
  }
  const seenHashes = new Set(assetHashes.values());
  for (const [id, hash] of Object.entries(EXPECTED_IMAGE_HASHES)) {
    if (!seenHashes.has(hash)) fail(`Product image bytes changed or missing for ${id}`);
  }
  const allowedHashes = new Set([...Object.values(EXPECTED_IMAGE_HASHES), ...LOGO_HASHES, FAVICON_HASH]);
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

  // Fonts: every woff2 referenced by CSS must exist; no remote font.
  const fontFiles = relativeFiles.filter((name) => name.endsWith(".woff2"));
  if (fontFiles.length !== 12) fail(`Expected 12 self-hosted font files, found ${fontFiles.length}`);

  const htmlById = new Map();
  for (const rel of htmlFiles) {
    const full = path.join(absOut, rel);
    const text = fs.readFileSync(full, "utf8");
    htmlById.set(rel, text);
    const isFa = rel.startsWith("fa");
    const isDetail = rel.includes("-margal-") || rel.includes("-4a-");

    if (!/^<!DOCTYPE html>/i.test(text)) fail(`${rel}: missing doctype`);
    if (isFa && !/<html lang="fa" dir="rtl">/.test(text)) fail(`${rel}: missing Persian RTL html attributes`);
    if (!isFa && !/<html lang="en" dir="ltr">/.test(text)) fail(`${rel}: missing English LTR html attributes`);
    if (!/<meta name="robots" content="noindex, nofollow, noarchive">/.test(text)) {
      fail(`${rel}: missing noindex robots meta`);
    }
    if (!text.includes('class="preview-banner"')) fail(`${rel}: missing draft banner`);
    if (!text.includes('<a class="skip-link" href="#main">')) fail(`${rel}: missing skip link`);
    if (!text.includes('<main id="main" tabindex="-1">')) fail(`${rel}: missing accessible main target`);
    if (/<script\b/i.test(text)) fail(`${rel}: script tag found (offline preview must not run scripts)`);
    if (/<(form|iframe|object|embed)\b/i.test(text)) fail(`${rel}: active/embedded element found`);
    if (/https?:\/\//i.test(text)) fail(`${rel}: remote URL text found`);
    if (/\b(?:href|src|poster|action|srcset)="\s*(?:\/\/|https?:)/i.test(text)) {
      fail(`${rel}: remote resource reference found`);
    }
    if (/\b(?:href|src|poster)="\/(?!\/)/i.test(text)) fail(`${rel}: root-absolute URL remains`);
    if (/url\(\s*["']?\/(?!\/)/i.test(text)) fail(`${rel}: root-absolute CSS URL remains`);
    if (!text.includes('class="brand-logo brand-logo--header"')) fail(`${rel}: approved logo header missing`);
    if (!text.includes('class="brand-logo brand-logo--footer"')) fail(`${rel}: approved logo footer missing`);
    if (!text.includes('data-columns="2"')) fail(`${rel}: balanced footer columns missing`);

    for (const token of PRIVATE_TOKENS) {
      if (text.includes(token)) fail(`${rel}: private/forbidden marker found: ${token}`);
    }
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
      "sterilgutkreislauf",
    ]) {
      if (text.includes(forbidden)) fail(`${rel}: unconfirmed or comparison-only value leaked: ${forbidden}`);
    }
    if (/^(?:fa|en)-margal-(?:single-use|reusable)-endoscope-cleaning-brush\.html$/.test(rel)) {
      const isFa = rel.startsWith("fa-");
      for (const needle of isFa
        ? ["طول برس", "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر", "دوطرفه"]
        : ["Brush lengths", "2300, 2500 and 2800 mm", "Double-ended"]) {
        if (!text.includes(needle)) fail(`${rel}: confirmed brush specification missing: ${needle}`);
      }
    }

    // Check all local href/src/srcset targets and anchors (file:// resolution).
    const anchorIds = new Set([...text.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    for (const match of text.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)) {
      const tagName = match[1].toLowerCase();
      if (!["a", "link", "img", "source"].includes(tagName)) continue;
      const attrs = parseAttributes(match[0]);
      const references = [];
      if (attrs.href) references.push(attrs.href);
      if (attrs.src) references.push(attrs.src);
      if (attrs.srcset) references.push(...parseSrcset(attrs.srcset));
      for (const reference of references) {
        if (!reference || reference.startsWith("#")) continue;
        if (/^(?:https?:|\/\/|data:|mailto:|tel:|javascript:)/i.test(reference)) {
          fail(`${rel}: non-local reference ${reference}`);
          continue;
        }
        if (reference.startsWith("/")) {
          fail(`${rel}: root-absolute reference ${reference}`);
          continue;
        }
        const [rawPath, fragment] = reference.split("#");
        const clean = decodeURIComponent(rawPath.split("?")[0]);
        if (!clean) {
          if (fragment && !anchorIds.has(fragment)) fail(`${rel}: missing anchor #${fragment}`);
          continue;
        }
        const target = path.resolve(path.dirname(full), clean);
        const insideOwn = target.startsWith(absOut + path.sep);
        const insideExternal = absBase !== absOut && target.startsWith(absBase + path.sep);
        if (!insideOwn && !insideExternal) {
          fail(`${rel}: reference escapes preview folder: ${reference}`);
          continue;
        }
        if (!fs.existsSync(target)) {
          fail(`${rel}: broken local ${tagName} target ${reference}`);
          continue;
        }
        if (fragment && target.endsWith(".html")) {
          const targetText = fs.readFileSync(target, "utf8");
          if (!targetText.includes(`id="${fragment}"`)) {
            fail(`${rel}: anchor #${fragment} missing in ${clean}`);
          }
        }
      }
    }

    if (isDetail) {
      const locale = rel.slice(0, 2);
      const otherLocale = locale === "fa" ? "en" : "fa";
      const slug = rel.slice(3, -5);
      if (text.includes("preview-hero-photo")) {
        fail(`${rel}: hero reel photo must appear only on the homepages`);
      }
      if (
        text.includes("preview-concept-study") ||
        text.includes("preview-concept-caption") ||
        text.includes("preview-concept-image") ||
        Object.values(CONCEPT_CAPTIONS).some((caption) => text.includes(caption))
      ) {
        fail(`${rel}: packaging concept study must appear only on the collection homepage`);
      }
      if (!PREVIEW_PRODUCT_IDS.includes(slug)) fail(`${rel}: unknown product detail page`);
      if (!text.includes(`href="${otherLocale}-${slug}.html"`)) {
        fail(`${rel}: missing linked language pair detail`);
      }
      if (!text.includes(`href="${locale}.html#collection"`)) {
        fail(`${rel}: missing back link to localized collection`);
      }
      if (!/<h1>[^<]+<\/h1>/.test(text)) fail(`${rel}: missing detail h1`);
      if (!/<figure class="product-gallery preview-detail-gallery">/.test(text)) {
        fail(`${rel}: missing product gallery`);
      }
      if (!/<img\s[^>]*alt="[^"]+"[^>]*>/.test(text)) fail(`${rel}: missing product image alt text`);
      if (slug === "4a-sterilization-flat-reel" && !text.includes(locale === "fa" ? "صفحه چاپی ۸" : "printed page 8")) {
        fail(`${rel}: missing supported catalogue source note (page 8)`);
      }
      if (slug === "4a-steam-type5-integrator" && !text.includes(locale === "fa" ? "صفحه چاپی ۲۱" : "printed page 21")) {
        fail(`${rel}: missing supported catalogue source note (page 21)`);
      }
    }
  }

  // Homepage content and offline navigation checks.
  for (const locale of ["fa", "en"]) {
    const html = htmlById.get(`${locale}.html`) || "";
    const otherLocale = locale === "fa" ? "en" : "fa";
    const expectedH1 =
      locale === "fa"
        ? "تجهیزات و ملزومات بخش استریل بیمارستانی"
        : "Sterile processing supplies for hospitals";
    if (!html.includes(`<h1>${expectedH1}</h1>`)) fail(`${locale}.html: homepage H1 changed`);
    const heroImage = findImageAttributesByClass(html, ["home-artwork", "preview-hero-photo"]);
    if (!heroImage) fail(`${locale}.html: 4A reel hero photograph missing`);
    if (/<svg\b[^>]*class="[^"]*home-artwork/.test(html)) {
      fail(`${locale}.html: decorative SVG artwork remains in the hero`);
    }
    if (heroImage) {
      if (!heroImage.alt || !heroImage.alt.trim()) fail(`${locale}.html: hero photo alt text missing`);
      failImageHash(
        fail,
        absOut,
        heroImage,
        EXPECTED_IMAGE_HASHES["4a-flat-reels-hero"],
        `${locale}.html hero`,
      );
    }
    const conceptCaption = CONCEPT_CAPTIONS[locale];
    const otherConceptCaption = CONCEPT_CAPTIONS[otherLocale];
    const conceptCaptionCount = html.split(conceptCaption).length - 1;
    if (conceptCaptionCount !== 1) {
      fail(`${locale}.html: packaging concept caption must appear exactly once (found ${conceptCaptionCount})`);
    }
    if (html.includes(otherConceptCaption)) {
      fail(`${locale}.html: wrong-language packaging concept caption`);
    }
    const conceptStudyCount = (html.match(/class="preview-concept-study"/g) || []).length;
    const conceptImageCount = (html.match(/class="preview-concept-image"/g) || []).length;
    if (conceptStudyCount !== 1 || conceptImageCount !== 1) {
      fail(`${locale}.html: packaging concept study must be shown exactly once`);
    }
    const conceptImage = findImageAttributesByClass(html, ["preview-concept-image"]);
    if (!conceptImage) {
      fail(`${locale}.html: packaging concept image missing`);
    } else {
      if (!conceptImage.alt || !conceptImage.alt.trim()) {
        fail(`${locale}.html: packaging concept alt text missing`);
      }
      failImageHash(
        fail,
        absOut,
        conceptImage,
        EXPECTED_IMAGE_HASHES["margal-packaging-concept"],
        `${locale}.html concept`,
      );
    }
    const collectionPosition = html.indexOf('id="collection"');
    const conceptPosition = html.indexOf('class="preview-concept-study"');
    const collectionEnd = collectionPosition >= 0 ? html.indexOf("</ul>", collectionPosition) : -1;
    if (
      collectionPosition < 0 ||
      conceptPosition < 0 ||
      collectionEnd < 0 ||
      conceptPosition < collectionEnd
    ) {
      fail(`${locale}.html: packaging concept study must appear below the collection list`);
    }
    if (!html.includes(`href="${otherLocale}.html"`)) fail(`${locale}.html: language switch link missing`);
    if (!html.includes('id="expertise"') || !html.includes('id="collection"')) {
      fail(`${locale}.html: expertise/collection anchors missing`);
    }
    for (const id of FEATURED_PRODUCT_IDS) {
      if (!html.includes(`href="${locale}-${id}.html"`)) {
        fail(`${locale}.html: featured card link missing for ${id}`);
      }
    }
    for (const id of PREVIEW_PRODUCT_IDS) {
      if (!html.includes(`href="${locale}-${id}.html"`)) {
        fail(`${locale}.html: collection link missing for ${id}`);
      }
    }
    const bannerNeedle =
      locale === "fa" ? "پیش‌نمایش خصوصی پیش‌نویس" : "Private draft preview";
    if (!html.includes(bannerNeedle)) fail(`${locale}.html: draft banner text missing`);
  }

  // CSS checks: local-only font/assets, no remote or root-absolute URLs.
  for (const rel of relativeFiles.filter((name) => name.endsWith(".css"))) {
    const text = fs.readFileSync(path.join(absOut, rel), "utf8");
    const cssDir = path.dirname(path.join(absOut, rel));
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

  // CSS fallbacks for the private preview chrome and public site pages.
  const cssText = relativeFiles
    .filter((name) => name.endsWith(".css"))
    .map((name) => fs.readFileSync(path.join(absOut, name), "utf8"))
    .join("\n");
  if (!cssText.includes("@media (min-width:768px)") && !cssText.includes("@media (min-width: 768px)")) {
    fail("Preview CSS lost conventional min-width media queries");
  }
  if (!cssText.includes("gap:0")) fail("Preview CSS lost older-engine physical fallbacks");
  if (!cssText.includes(".preview-hero-photo")) fail("Preview CSS is missing the hero photo styles");
  if (!/\.preview-hero-photo\{[^}]*object-fit:contain/.test(cssText)) {
    fail("Preview CSS hero photo must use object-fit: contain");
  }
  if (!cssText.includes(".preview-concept-caption")) {
    fail("Preview CSS is missing the packaging concept caption styles");
  }

  if (errors.length > 0) {
    const error = new Error(`Product preview verification failed (${errors.length}):\n- ${errors.join("\n- ")}`);
    error.errors = errors;
    throw error;
  }
  return {
    outDir,
    pages: htmlFiles.length,
    detailPages: detailFiles.length,
    assets: relativeFiles.length,
    fonts: fontFiles.length,
    images: assetHashes.size,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const outDir = process.argv[2] || process.env.PRODUCT_PREVIEW_OUT_DIR || PREVIEW_ROOT;
  try {
    const result = verifyProductPreview(outDir);
    console.log(
      `Product preview verification passed (${result.pages} pages, ${result.detailPages} detail pages, ${result.fonts} fonts, ${result.images} image/logo assets).`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
