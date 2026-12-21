import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

// Offline verifier for the private Readiness 026 package. It checks that all
// 16 bilingual product families are represented with both names and honest
// statuses, that key provenance labels exist, and that comparison-only or
// superseded numeric values are never rendered.

export const READINESS_REQUIRED_FILES = [
  "README.txt",
  "product-readiness-matrix.md",
  "product-readiness-matrix.csv",
  "owner-guide-fa.md",
  "publication-readiness-checklist.md",
  "report-026.md",
];

const FORBIDDEN_RENDERED = [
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
];

function readFrontMatter(file) {
  const raw = fs.readFileSync(file, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Missing front matter in ${file}`);
  return parseYaml(match[1]);
}

function readLocale(dir, locale) {
  const map = {};
  const localeDir = path.join(dir, locale);
  for (const name of fs.readdirSync(localeDir).filter((item) => item.endsWith(".md")).sort()) {
    const data = readFrontMatter(path.join(localeDir, name));
    map[data.contentId] = data;
  }
  return map;
}

export function verifyReadiness026(outDir, { root = process.cwd() } = {}) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const absOut = path.resolve(root, outDir);
  if (!fs.existsSync(absOut)) throw new Error(`Readiness output folder is missing: ${outDir}`);

  for (const name of READINESS_REQUIRED_FILES) {
    if (!fs.existsSync(path.join(absOut, name))) fail(`Missing required deliverable: ${name}`);
  }

  const productsRoot = path.join(root, "src/content/products");
  const faProducts = readLocale(productsRoot, "fa");
  const enProducts = readLocale(productsRoot, "en");
  const faBrands = readLocale(path.join(root, "src/content/brands"), "fa");
  const enBrands = readLocale(path.join(root, "src/content/brands"), "en");
  const faCategories = readLocale(path.join(root, "src/content/categories"), "fa");
  const enCategories = readLocale(path.join(root, "src/content/categories"), "en");
  const faArticles = readLocale(path.join(root, "src/content/articles"), "fa");
  const enArticles = readLocale(path.join(root, "src/content/articles"), "en");
  const ids = Object.keys(faProducts).sort();
  if (ids.length !== 16) fail(`Expected 16 product families in content, found ${ids.length}`);
  if (JSON.stringify(ids) !== JSON.stringify(Object.keys(enProducts).sort())) {
    fail("Persian and English product content IDs do not match");
  }
  if (Object.keys(faArticles).length !== 9 || Object.keys(enArticles).length !== 9) {
    fail("Expected 18 article draft records (9 bilingual pairs) to remain unchanged");
  }
  for (const locale of ["fa", "en"]) {
    const products = locale === "fa" ? faProducts : enProducts;
    for (const id of ids) {
      const record = products[id];
      if (!record) {
        fail(`${locale}/${id}: missing product record`);
        continue;
      }
      if (!["draft", "published"].includes(record.status)) fail(`${locale}/${id}: unexpected status`);
      if (record.publicationApproved !== (record.status === "published")) fail(`${locale}/${id}: publicationApproved must match publication status`);
      if (record.status === "draft" && record.translationReviewStatus !== "not_started") fail(`${locale}/${id}: draft translation review must stay not_started`);
      if (record.translationReviewStatus === "approved" && !record.translationApproval) fail(`${locale}/${id}: approved translation lacks a translationApproval record`);
      if (record.regulatoryVerification?.status === "verified") fail(`${locale}/${id}: independent regulatory verification is not recorded`);
      if (record.regulatoryVerification?.status && !["owner_confirmed", "not_verified"].includes(record.regulatoryVerification.status)) {
        fail(`${locale}/${id}: unexpected regulatory status`);
      }
      if (record.commercialAvailability) fail(`${locale}/${id}: commercial availability must stay unrecorded`);
      for (const image of record.images ?? []) {
        if (record.status === "draft" && image.publicationApproved === true) fail(`${locale}/${id}: draft image cannot be publication-approved`);
      }
      for (const doc of record.documents ?? []) {
        if (doc.publicationApproved === true) fail(`${locale}/${id}: document cannot be publication-approved`);
      }
    }
    const articles = locale === "fa" ? faArticles : enArticles;
    for (const [id, article] of Object.entries(articles)) {
      if (article.status !== "draft" || article.publicationApproved !== false) {
        fail(`${locale}/article ${id}: article must stay draft and unapproved`);
      }
    }
  }

  const texts = {};
  for (const name of READINESS_REQUIRED_FILES) {
    const file = path.join(absOut, name);
    if (fs.existsSync(file)) texts[name] = fs.readFileSync(file, "utf8");
  }
  const matrix = texts["product-readiness-matrix.md"] ?? "";
  const csv = texts["product-readiness-matrix.csv"] ?? "";

  if (matrix) {
    for (const header of [
      "Product ID",
      "نام فارسی / English name",
      "Available specifications",
      "Missing specifications",
      "Image availability & rights",
      "Source evidence",
      "Regulatory verification",
      "Commercial availability",
      "Translation review",
      "Publication approval",
      "Confirmed owner-provided facts",
      "Manufacturer catalogue evidence",
      "External comparator",
      "Missing data",
    ]) {
      if (!matrix.includes(header)) fail(`Matrix missing required label/column: ${header}`);
    }
    if (!matrix.includes("INTERNAL REVIEW ONLY")) fail("Matrix missing internal-review warning");
    if (!matrix.includes("PRIVATE")) fail("Matrix missing private warning");

    for (const id of ids) {
      if (!matrix.includes(`### ${id}`)) fail(`Matrix missing per-product section for ${id}`);
      const fa = faProducts[id];
      const en = enProducts[id];
      if (!matrix.includes(fa.title)) fail(`Matrix missing Persian name for ${id}`);
      if (!matrix.includes(en.title)) fail(`Matrix missing English name for ${id}`);
      const brandFa = faBrands[fa.brand]?.name ?? fa.brand;
      const brandEn = enBrands[en.brand]?.name ?? en.brand;
      const catFa = faCategories[fa.category]?.name ?? fa.category;
      const catEn = enCategories[en.category]?.name ?? en.category;
      if (!matrix.includes(`${brandFa} / ${brandEn}`)) fail(`Matrix missing brand for ${id}`);
      if (!matrix.includes(`${catFa} / ${catEn}`)) fail(`Matrix missing category for ${id}`);
      const rowLine = matrix.split(/\r?\n/).find((line) => line.startsWith(`| ${id} |`));
      if (!rowLine) fail(`Matrix missing table row for ${id}`);
      else {
        if (!rowLine.includes(fa.status)) fail(`Matrix row for ${id} missing publication status`);
        if (!rowLine.includes(`publicationApproved=${fa.publicationApproved === true ? "true" : "false"}`)) fail(`Matrix row for ${id} missing publication approval flag`);
        if (!rowLine.includes(fa.translationReviewStatus ?? "not_started")) fail(`Matrix row for ${id} missing translation status`);
        if (fa.regulatoryVerification?.status) {
          if (!rowLine.includes(fa.regulatoryVerification.status)) fail(`Matrix row for ${id} missing honest regulatory status`);
        } else if (!rowLine.includes("ثبت‌نشده") && !rowLine.includes("not recorded")) {
          fail(`Matrix row for ${id} missing regulatory status`);
        }
        if (!rowLine.includes("not recorded") && !rowLine.includes("ثبت‌نشده")) {
          fail(`Matrix row for ${id} missing commercial availability status`);
        }
      }
    }
    for (const required of [
      "2300, 2500 and 2800 mm",
      "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر",
      "Double-ended",
      "دوطرفه",
      "ProCheck-C",
      "4ASAT1950",
      "4AC5INT",
      "4AFR",
      "4AGR",
      "4ATR",
      "not a complete",
      "Owner-provided facts",
      "20 December 2026",
    ]) {
      if (!matrix.includes(required)) fail(`Matrix missing expected audited fact/term: ${required}`);
    }
    for (const forbidden of FORBIDDEN_RENDERED) {
      if (matrix.includes(forbidden)) fail(`Matrix renders forbidden comparison/superseded value: ${forbidden}`);
    }
    const rowsCount = matrix.split(/\r?\n/).filter((line) => /^\| (?:4a|margal)-/.test(line)).length;
    if (rowsCount !== 16) fail(`Expected 16 product rows in matrix table, found ${rowsCount}`);
  }

  if (csv) {
    const csvLines = csv.trim().split(/\r?\n/);
    if (csvLines.length !== 17) fail(`Expected CSV header + 16 product rows, found ${csvLines.length} lines`);
    for (const id of ids) {
      if (!csv.includes(`"${id}"`)) fail(`CSV missing product ${id}`);
    }
    for (const forbidden of FORBIDDEN_RENDERED) {
      if (csv.includes(forbidden)) fail(`CSV renders forbidden comparison/superseded value: ${forbidden}`);
    }
  }

  const guide = texts["owner-guide-fa.md"] ?? "";
  if (guide) {
    if (!/[\u0600-\u06FF]/.test(guide)) fail("Owner guide must be in Persian");
    for (const needle of ["افزودن محصول", "ویرایش", "تصویر", "مقاله", "تأیید", "پیش‌نویس"]) {
      if (!guide.includes(needle)) fail(`Persian owner guide missing section/keyword: ${needle}`);
    }
    if (!guide.includes("مخفی") && !guide.includes("پنهان")) {
      fail("Persian owner guide must explain that the publish button is hidden / git review is required");
    }
    if (guide.includes("2.3") || guide.includes(">150") || guide.includes("30 s")) {
      fail("Persian owner guide contains comparison/superseded values");
    }
  }

  const checklist = texts["publication-readiness-checklist.md"] ?? "";
  if (checklist) {
    for (const heading of ["Launch blockers", "Post-launch improvements", "Publication safeguards"]) {
      if (!checklist.includes(heading)) fail(`Publication checklist missing section: ${heading}`);
    }
    for (const needle of ["18", "draft", "regulatory", "translation", "image rights", "SITE_URL", "admin"]) {
      if (!checklist.toLowerCase().includes(needle.toLowerCase())) {
        fail(`Publication checklist missing required topic: ${needle}`);
      }
    }
  }

  const report = texts["report-026.md"] ?? "";
  if (report) {
    for (const needle of ["dev/catalogue-readiness-026", "c1c8f1f9835a43ee20b0913d39b9fd8c3649129f", "NIKAN-Readiness-026.zip"]) {
      if (!report.includes(needle)) fail(`Report missing required reference: ${needle}`);
    }
  }

  const readme = texts["README.txt"] ?? "";
  if (readme) {
    for (const needle of ["NIKAN-Readiness-026.zip", "PRIVATE", "NOT FOR PUBLICATION", "owner-guide-fa.md", "product-readiness-matrix.md", "publication-readiness-checklist.md", "report-026.md"]) {
      if (!readme.includes(needle)) fail(`README.txt missing required instruction: ${needle}`);
    }
  }

  // Private material must never be wired into public source or assets.
  const publicAdmin = path.join(root, "public");
  for (const name of ["readiness-026", "owner-guide-fa.md", "product-readiness-matrix.md", "publication-readiness-checklist.md"]) {
    if (fs.existsSync(path.join(publicAdmin, name))) fail(`Private readiness file found under public/: ${name}`);
  }
  if (fs.existsSync(path.join(root, "src/pages/readiness-026"))) {
    fail("Private readiness route found under src/pages");
  }

  if (errors.length > 0) {
    const error = new Error(`Readiness 026 verification failed (${errors.length}):\n- ${errors.join("\n- ")}`);
    error.errors = errors;
    throw error;
  }
  return {
    outDir,
    products: ids.length,
    files: READINESS_REQUIRED_FILES.length,
    bytes: READINESS_REQUIRED_FILES.reduce(
      (sum, name) => sum + fs.statSync(path.join(absOut, name)).size,
      0,
    ),
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const outDir = process.argv[2] || process.env.READINESS_026_OUT_DIR || ".editorial-preview/readiness-026";
  try {
    const summary = verifyReadiness026(outDir);
    console.log(
      `Readiness 026 verification passed (${summary.products} product families, ${summary.files} deliverables, ${summary.bytes} bytes).`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
