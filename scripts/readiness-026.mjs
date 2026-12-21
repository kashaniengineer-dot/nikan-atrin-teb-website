import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { PRODUCT_READINESS_META } from "../editorial/readiness-026/readiness-meta.mjs";
import { verifyReadiness026 } from "./verify-readiness-026.mjs";

// Private readiness package builder (PROMPT-026).
// Reads real draft records in src/content (read-only), generates the bilingual
// product readiness matrix plus CSV, copies the Persian owner guide, prioritized
// publication checklist and concise report, and creates the private
// NIKAN-Readiness-026.zip. Nothing here is imported by src/, public/ or dist/.

const root = process.cwd();
const sourceDir = path.resolve(root, "editorial/readiness-026");
const outDir = path.resolve(root, process.env.READINESS_026_OUT_DIR || ".editorial-preview/readiness-026");
const zipPath = path.resolve(root, process.env.READINESS_026_ZIP_PATH || "NIKAN-Readiness-026.zip");
const makeZip = process.env.READINESS_026_SKIP_ZIP !== "1";

const LOCALES = ["fa", "en"];
const STATIC_FILES = [
  "owner-guide-fa.md",
  "publication-readiness-checklist.md",
  "report-026.md",
  "README.txt",
];

function readFrontMatter(file) {
  const raw = fs.readFileSync(file, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Missing front matter in ${path.relative(root, file)}`);
  return parseYaml(match[1]);
}

function readLocalized(dir) {
  const byId = { fa: {}, en: {} };
  for (const locale of LOCALES) {
    const localeDir = path.join(root, dir, locale);
    for (const name of fs.readdirSync(localeDir).filter((item) => item.endsWith(".md")).sort()) {
      const data = readFrontMatter(path.join(localeDir, name));
      if (!data?.contentId) throw new Error(`Missing contentId in ${dir}/${locale}/${name}`);
      if (byId[locale][data.contentId]) throw new Error(`Duplicate contentId ${data.contentId} in ${dir}/${locale}`);
      byId[locale][data.contentId] = data;
    }
  }
  return byId;
}

function mdCell(value) {
  return String(value ?? "")
    .replace(/\r?\n/g, "<br>")
    .replace(/\|/g, "\\|")
    .trim();
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/\r?\n/g, " ").replace(/"/g, '""').trim()}"`;
}

function both(metaValue) {
  return { fa: metaValue?.fa ?? "", en: metaValue?.en ?? "" };
}

function cleanList(values) {
  return [...new Set(values.filter((value) => typeof value === "string" && value.trim()))];
}

function statusLabels(record, locale) {
  const isFa = locale === "fa";
  const regulatory = record.regulatoryVerification?.status ?? "unspecified";
  const regulatoryLabel = {
    verified: isFa ? "تأییدشده" : "verified",
    expired: isFa ? "منقضی‌شده" : "expired",
    pending: isFa ? "در انتظار بررسی" : "pending",
    owner_confirmed: isFa ? "مبتنی بر تأیید مالک" : "owner confirmed",
    not_verified: isFa ? "تأییدنشده" : "not verified",
    unspecified: isFa ? "ثبت‌نشده" : "not recorded",
  }[regulatory] ?? regulatory;
  const availability = record.commercialAvailability
    ? `${record.commercialAvailability}${isFa ? " (ثبت‌شده در رکورد)" : " (recorded)"}`
    : isFa
      ? "ثبت‌نشده"
      : "not recorded";
  const translation = record.translationReviewStatus ?? "not_started";
  const translationLabel = {
    not_started: isFa ? "شروع‌نشده" : "not started",
    in_review: isFa ? "در حال بازبینی" : "in review",
    approved: isFa ? "تأییدشده" : "approved",
  }[translation] ?? translation;
  const publication = record.status ?? "draft";
  return {
    regulatory: `${regulatory} (${regulatoryLabel})`,
    availability,
    translation: `${translation} (${translationLabel}); isTranslation=${record.isTranslation === true ? "true" : "false"}`,
    publication: `${publication} (${publication === "published" ? (isFa ? "منتشرشده" : "published") : publication === "archived" ? (isFa ? "بایگانی" : "archived") : isFa ? "پیش‌نویس" : "draft"}); publicationApproved=${record.publicationApproved === true ? "true" : "false"}`,
  };
}

function recordedSpecSummary(fa, en) {
  const variants = Array.isArray(fa.variants) ? fa.variants : [];
  if (variants.length === 0) return { fa: "هیچ گونه یا مشخصه ثبت نشده است.", en: "No variant or specification recorded." };
  const refs = cleanList(variants.map((variant) => variant.ref));
  const pages = cleanList([
    ...(fa.evidence ?? []).map((item) => item.page),
    ...variants.flatMap((variant) => (variant.evidence ?? []).map((item) => item.page)),
  ]).sort((a, b) => a - b);
  const linesFa = variants.map((variant, index) => {
    const attrs = (variant.technicalAttributes ?? []).map((item) => `${item.name}: ${item.value}${item.unit ? ` ${item.unit}` : ""}`);
    const dims = Object.entries(variant.dimensions ?? {}).map(([key, value]) => `${key}: ${value}`);
    const ster = (variant.sterilizationMethods ?? []).length
      ? `استریلیزاسیون: ${variant.sterilizationMethods.join(", ")}`
      : "استریلیزاسیون: ثبت‌نشده";
    return `گونه ${index + 1}${variant.ref ? ` (${variant.ref})` : ""}: ${[...dims, ...attrs, ster].join("؛ ")}`;
  });
  const linesEn = (Array.isArray(en.variants) ? en.variants : []).map((variant, index) => {
    const attrs = (variant.technicalAttributes ?? []).map((item) => `${item.name}: ${item.value}${item.unit ? ` ${item.unit}` : ""}`);
    const dims = Object.entries(variant.dimensions ?? {}).map(([key, value]) => `${key}: ${value}`);
    const ster = (variant.sterilizationMethods ?? []).length
      ? `sterilization: ${variant.sterilizationMethods.join(", ")}`
      : "sterilization: not recorded";
    return `Variant ${index + 1}${variant.ref ? ` (${variant.ref})` : ""}: ${[...dims, ...attrs, ster].join("; ")}`;
  });
  return {
    fa: `تعداد گونه‌ها: ${variants.length}${refs.length ? `؛ REFها: ${refs.join("، ")}` : ""}؛ صفحات شاهد: ${pages.join("، ") || "ندارد"}. ${linesFa.join(" || ")}`,
    en: `Variants: ${variants.length}${refs.length ? `; REFs: ${refs.join(", ")}` : ""}; evidence pages: ${pages.join(", ") || "none"}. ${linesEn.join(" || ")}`,
  };
}

function pictureSummary(record, metaImage) {
  const recorded = Array.isArray(record.images) ? record.images : [];
  const imageLinesFa = recorded.map((image) => `${image.url} — تأیید انتشار: ${image.publicationApproved === true ? "بله" : "خیر"}؛ دارنده حق: ${image.rights?.holder ?? "-"}؛ مجوز: ${image.rights?.license ?? "-"}؛ طبقه‌بندی: ${image.rights?.classification ?? "-"}؛ تاریخ بررسی حق: ${image.rights?.verifiedAt ?? "-"}`);
  const imageLinesEn = recorded.map((image) => `${image.url} - publicationApproved: ${image.publicationApproved === true ? "true" : "false"}; rights holder: ${image.rights?.holder ?? "-"}; license: ${image.rights?.license ?? "-"}; classification: ${image.rights?.classification ?? "-"}; rights verifiedAt: ${image.rights?.verifiedAt ?? "-"}`);
  const fa = [metaImage.fa, ...imageLinesFa].join(" | ");
  const en = [metaImage.en, ...imageLinesEn].join(" | ");
  return { fa, en };
}

function fileEntries() {
  const products = readLocalized("src/content/products");
  const brands = readLocalized("src/content/brands");
  const categories = readLocalized("src/content/categories");
  const articles = readLocalized("src/content/articles");
  const faIds = Object.keys(products.fa).sort();
  const enIds = Object.keys(products.en).sort();
  if (JSON.stringify(faIds) !== JSON.stringify(enIds)) {
    throw new Error("Product content IDs differ between Persian and English records.");
  }
  if (faIds.length !== 16) throw new Error(`Expected 16 bilingual product families, found ${faIds.length}.`);

  const rows = faIds.map((id) => {
    const fa = products.fa[id];
    const en = products.en[id];
    const meta = PRODUCT_READINESS_META[id];
    if (!meta) throw new Error(`Missing readiness metadata for product ${id}.`);
    if (!["draft", "published"].includes(fa.status) || fa.status !== en.status) {
      throw new Error(`Product ${id} has an unexpected or mismatched publication status.`);
    }
    if (fa.publicationApproved !== (fa.status === "published") || en.publicationApproved !== (en.status === "published")) {
      throw new Error(`Product ${id} has inconsistent publication approval flags.`);
    }
    if (fa.isTranslation !== false || en.isTranslation !== true) {
      throw new Error(`Product ${id} translation flags differ from the FA-original/EN-translation convention.`);
    }
    if (fa.status === "draft" && (fa.translationReviewStatus !== "not_started" || en.translationReviewStatus !== "not_started")) {
      throw new Error(`Product ${id} draft translation review is no longer not_started.`);
    }
    if (en.status === "published" && (en.translationReviewStatus !== "approved" || !en.translationApproval)) {
      throw new Error(`Product ${id} published translation lacks an approved translation record.`);
    }
    const brandFa = brands.fa[fa.brand]?.name ?? fa.brand;
    const brandEn = brands.en[en.brand]?.name ?? en.brand;
    const categoryFa = categories.fa[fa.category]?.name ?? fa.category;
    const categoryEn = categories.en[en.category]?.name ?? en.category;
    const statusFa = statusLabels(fa, "fa");
    const statusEn = statusLabels(en, "en");
    const recorded = recordedSpecSummary(fa, en);
    const images = pictureSummary(fa, both(meta.imageRights));
    const regulatory = {
      fa: `${statusFa.regulatory}${fa.regulatoryVerification?.notes ? ` — ${fa.regulatoryVerification.notes}` : ""}`,
      en: `${statusEn.regulatory}${en.regulatoryVerification?.notes ? ` - ${en.regulatoryVerification.notes}` : ""}`,
    };
    if (!fa.regulatoryVerification?.status) {
      regulatory.fa = "ثبت‌نشده — وضعیت تأیید مقرراتی در رکورد وجود ندارد.";
      regulatory.en = "not recorded - no regulatory verification status exists on the record.";
    }
    return {
      id,
      fa,
      en,
      meta,
      nameFa: fa.title,
      nameEn: en.title,
      brand: `${brandFa} / ${brandEn}`,
      category: `${categoryFa} / ${categoryEn}`,
      available: both(meta.availableSummary),
      missing: both(meta.missing),
      images,
      source: both(meta.sourceEvidence),
      regulatory,
      commercial: { fa: `${statusFa.availability} (در رکورد ثبت نشده؛ هیچ موجودی یا قیمتی تأیید نشده است)`, en: `${statusEn.availability} (not recorded on the record; no stock or price is confirmed)` },
      translation: { fa: `FA: ${statusFa.translation}`, en: `EN: ${statusEn.translation}` },
      publication: { fa: statusFa.publication, en: statusEn.publication },
      recorded,
      statuses: { fa, en, statusFa, statusEn },
    };
  });

  return { products, brands, categories, articles, rows };
}

function buildMarkdown({ rows, brands, categories, articles }) {
  const date = "20 December 2026";
  const lines = [];
  lines.push("# NIKAN ATRIN TEB — Product Readiness Matrix / ماتریس آمادگی محصولات");
  lines.push("");
  lines.push(`Date / تاریخ: ${date}`);
  lines.push("Status / وضعیت: **PRIVATE — PRE-LAUNCH STATUS SNAPSHOT — INTERNAL REVIEW ONLY — خصوصی، تصویر وضعیت پیش از انتشار، فقط برای بازبینی داخلی**");
  lines.push("");
  lines.push("This private matrix audits the existing bilingual product records. It is outside `src/`, `public/` and `dist/`. It does not publish, approve or invent any product data.");
  lines.push("این ماتریس خصوصی، رکوردهای دوزبانه محصولات موجود را بررسی می‌کند. این فایل خارج از `src/`، `public/` و `dist/` است و هیچ داده محصولی را منتشر، تأیید یا اختراع نمی‌کند.");
  lines.push("");
  lines.push("## How to read the provenance / راهنمای منشأ اطلاعات");
  lines.push("");
  lines.push("- **Confirmed owner-provided facts / اطلاعات تأییدشده مالک:** statements supplied by the owner on 20 December 2026 (or earlier owner statements where marked). These are not regulatory or IFU verification and not publication approval.");
  lines.push("- **Manufacturer catalogue evidence / شواهد کاتالوگ سازنده:** statements taken from the supplied official 4A Medical catalogue with printed page evidence. They are recorded as catalogue statements and are not independently verified.");
  lines.push("- **External comparator / مقایسه بیرونی:** ProCheck-C is named only as a similar product for the surface residual protein test (owner-confirmed similarity, not identity). Comparator numeric values are deliberately excluded from this rendered matrix.");
  lines.push("- **Missing data / داده‌های نامشخص:** not recorded in any source. Never fill these fields by guessing, copying another product or copying another sterilization method.");
  lines.push("- For the launch 4A records, matching against the owner-supplied IRC spreadsheet is recorded as owner-confirmed evidence, not independent regulatory verification; MARGAL records do not use that confirmation.");
  lines.push("");
  lines.push("## Scope summary / خلاصه دامنه");
  lines.push("");
  lines.push(`- Product families audited: ${rows.length} (${rows.filter((row) => row.fa.brand === "4a").length} 4A Medical + ${rows.filter((row) => row.fa.brand === "margal").length} MARGAL); published records: ${rows.filter((row) => row.fa.status === "published").length * 2} (FA/EN); draft records: ${rows.filter((row) => row.fa.status === "draft").length * 2} (FA/EN).`);
  lines.push(`- Brands: ${Object.keys(brands.fa).length} bilingual brand records (${Object.values(brands.fa).map((item) => `${item.name} [${item.relationshipType}]`).join(", ")}).`);
  lines.push(`- Categories: ${Object.keys(categories.fa).length} bilingual category records.`);
  lines.push(`- Scientific article drafts (unchanged): ${Object.keys(articles.fa).length * 2} records (${Object.keys(articles.fa).length} bilingual pairs); all draft and unapproved.`);
  lines.push("- Public visibility: launch records are published with owner approval in this release candidate; remaining draft products and all unpublished assets stay out of public output.");
  lines.push("");
  lines.push("## Product readiness matrix / ماتریس آمادگی محصولات");
  lines.push("");
  lines.push("| Product ID | نام فارسی / English name | Brand / Category | Available specifications (summary) / مشخصات موجود | Missing specifications / مشخصات ناموجود | Image availability & rights / تصویر و حقوق | Source evidence / شواهد منبع | Regulatory verification / تأیید مقرراتی | Commercial availability / دسترسی تجاری | Translation review / بازنگری ترجمه | Publication approval / تأیید انتشار |");
  lines.push("|---|---|---|---|---|---|---|---|---|---|---|");
  for (const row of rows) {
    lines.push(
      `| ${mdCell(row.id)} | ${mdCell(`${row.nameFa}<br>${row.nameEn}`)} | ${mdCell(`${row.brand}<br>${row.category}`)} | ${mdCell(`${row.available.fa}<br>${row.available.en}`)} | ${mdCell(`${row.missing.fa}<br>${row.missing.en}`)} | ${mdCell(`${row.images.fa}<br>${row.images.en}`)} | ${mdCell(`${row.source.fa}<br>${row.source.en}`)} | ${mdCell(`${row.regulatory.fa}<br>${row.regulatory.en}`)} | ${mdCell(`${row.commercial.fa}<br>${row.commercial.en}`)} | ${mdCell(`${row.translation.fa}<br>${row.translation.en}`)} | ${mdCell(`${row.publication.fa}<br>${row.publication.en}`)} |`,
    );
  }
  lines.push("");
  lines.push("## Per-product provenance and recorded details / جزئیات منشأ و رکورد هر محصول");
  lines.push("");
  for (const row of rows) {
    const meta = row.meta;
    lines.push(`### ${row.id}`);
    lines.push("");
    lines.push(`- **نام فارسی / English name:** ${row.nameFa} / ${row.nameEn}`);
    lines.push(`- **Brand / Category:** ${row.brand} — ${row.category}`);
    lines.push(`- **Confirmed owner-provided facts / تأیید مالک:** ${meta.ownerConfirmed.fa} / ${meta.ownerConfirmed.en}`);
    lines.push(`- **Manufacturer catalogue evidence / شواهد سازنده:** ${meta.manufacturerEvidence.fa} / ${meta.manufacturerEvidence.en}`);
    lines.push(`- **External comparator / مقایسه بیرونی:** ${meta.comparator.fa} / ${meta.comparator.en}`);
    lines.push(`- **Missing data / داده‌های نامشخص:** ${meta.missing.fa} / ${meta.missing.en}`);
    lines.push(`- **Image availability and rights / تصویر و حقوق:** ${row.images.fa} / ${row.images.en}`);
    lines.push(`- **Source evidence / شواهد منبع:** ${row.source.fa} / ${row.source.en}`);
    lines.push(`- **Recorded variants and specifications (from the product record, not new data):** ${row.recorded.fa} / ${row.recorded.en}`);
    lines.push(`- **Documents recorded:** ${(row.fa.documents ?? []).length} (catalogue PDF internal reference only; publicationApproved=false).`);
    lines.push(`- **Status:** FA ${row.statuses.statusFa.publication}; EN ${row.statuses.statusEn.publication}; FA translation ${row.statuses.statusFa.translation}; EN translation ${row.statuses.statusEn.translation}; regulatory ${row.statuses.statusFa.regulatory} / ${row.statuses.statusEn.regulatory}; commercial availability ${row.statuses.statusFa.availability} / ${row.statuses.statusEn.availability}.`);
    lines.push("");
  }
  lines.push("## Limitations / محدودیت‌ها");
  lines.push("");
  lines.push("- This audit reads the current product records only. It does not perform independent regulatory, legal, clinical or specialist review.");
  lines.push("- Image rights entries describe recorded metadata and private archive status; they are not a legal clearance.");
  lines.push("- Any product release requires owner approval, translation approval and completed regulatory/commercial verification in the records. See `publication-readiness-checklist.md`.");
  lines.push("");
  return lines.join("\n");
}

function buildCsv(rows) {
  const headers = [
    "Product ID / شناسه محصول",
    "Persian name / نام فارسی",
    "English name / نام انگلیسی",
    "Brand / برند",
    "Category / دسته‌بندی",
    "Available specifications FA / مشخصات موجود فارسی",
    "Available specifications EN / مشخصات موجود انگلیسی",
    "Confirmed owner facts FA / تأیید مالک فارسی",
    "Confirmed owner facts EN / تأیید مالک انگلیسی",
    "Manufacturer evidence FA / شواهد سازنده فارسی",
    "Manufacturer evidence EN / شواهد سازنده انگلیسی",
    "External comparator FA / مقایسه بیرونی فارسی",
    "External comparator EN / مقایسه بیرونی انگلیسی",
    "Missing specifications FA / مشخصات ناموجود فارسی",
    "Missing specifications EN / مشخصات ناموجود انگلیسی",
    "Image availability and rights FA / تصویر و حقوق فارسی",
    "Image availability and rights EN / تصویر و حقوق انگلیسی",
    "Source evidence FA / شواهد منبع فارسی",
    "Source evidence EN / شواهد منبع انگلیسی",
    "Regulatory verification FA / تأیید مقرراتی فارسی",
    "Regulatory verification EN / تأیید مقرراتی انگلیسی",
    "Commercial availability FA / دسترسی تجاری فارسی",
    "Commercial availability EN / دسترسی تجاری انگلیسی",
    "Translation review FA / بازنگری ترجمه فارسی",
    "Translation review EN / بازنگری ترجمه انگلیسی",
    "Publication approval FA / تأیید انتشار فارسی",
    "Publication approval EN / تأیید انتشار انگلیسی",
  ];
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) {
    const meta = row.meta;
    lines.push(
      [
        row.id,
        row.nameFa,
        row.nameEn,
        row.brand,
        row.category,
        row.available.fa,
        row.available.en,
        meta.ownerConfirmed.fa,
        meta.ownerConfirmed.en,
        meta.manufacturerEvidence.fa,
        meta.manufacturerEvidence.en,
        meta.comparator.fa,
        meta.comparator.en,
        meta.missing.fa,
        meta.missing.en,
        row.images.fa,
        row.images.en,
        row.source.fa,
        row.source.en,
        row.regulatory.fa,
        row.regulatory.en,
        row.commercial.fa,
        row.commercial.en,
        row.translation.fa,
        row.translation.en,
        row.publication.fa,
        row.publication.en,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

const data = fileEntries();
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const matrixPath = path.join(outDir, "product-readiness-matrix.md");
const csvPath = path.join(outDir, "product-readiness-matrix.csv");
fs.writeFileSync(matrixPath, buildMarkdown(data), "utf8");
fs.writeFileSync(csvPath, buildCsv(data.rows), "utf8");
for (const name of STATIC_FILES) {
  const from = path.join(sourceDir, name);
  if (!fs.existsSync(from)) throw new Error(`Missing private readiness deliverable: editorial/readiness-026/${name}`);
  fs.copyFileSync(from, path.join(outDir, name));
}

const summary = verifyReadiness026(outDir, { root });
console.log(`Private readiness package staged: ${path.relative(root, outDir)}/ (${summary.products} product families, ${summary.files} files).`);

if (makeZip) {
  const entries = [
    "README.txt",
    "product-readiness-matrix.md",
    "product-readiness-matrix.csv",
    "owner-guide-fa.md",
    "publication-readiness-checklist.md",
    "report-026.md",
  ];
  fs.rmSync(zipPath, { force: true });
  const zip = spawnSync("zip", ["-q", "-X", zipPath, ...entries], {
    cwd: outDir,
    encoding: "utf8",
    timeout: 90000,
  });
  if (zip.status !== 0) {
    console.error(zip.stdout, zip.stderr);
    throw new Error(`Could not create ${path.basename(zipPath)} (${zip.status}).`);
  }
  const test = spawnSync("unzip", ["-t", zipPath], { encoding: "utf8", timeout: 90000 });
  if (test.status !== 0) {
    console.error(test.stdout, test.stderr);
    throw new Error(`Zip integrity check failed for ${path.basename(zipPath)}.`);
  }
  console.log(`Private readiness archive built: ${path.basename(zipPath)} (${entries.length} entries, ${fs.statSync(zipPath).size} bytes).`);
}
