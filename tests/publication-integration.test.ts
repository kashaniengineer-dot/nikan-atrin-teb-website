import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const tmpRoot = path.resolve(root, "tests/.tmp");
const outDir = path.join(tmpRoot, "fixture-dist");

function output(relative: string): string {
  return fs.readFileSync(path.join(outDir, relative), "utf8");
}

function exists(relative: string): boolean {
  return fs.existsSync(path.join(outDir, relative));
}

function allTextFiles(dir: string): string {
  let result = "";
  const walk = (current: string) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(html|json|xml|txt|js|css|svg|pdf)$/i.test(entry.name)) {
        result += fs.readFileSync(full, "utf8");
      }
    }
  };
  walk(dir);
  return result;
}

describe("temporary publication fixtures (integration build)", () => {
  beforeAll(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
    const astroBin = path.resolve(root, "node_modules/astro/bin/astro.mjs");
    const result = spawnSync(process.execPath, [astroBin, "build"], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        CONTENT_TEST_FIXTURES: "1",
        BUILD_MODE: "preview",
        BUILD_OUT_DIR: outDir,
      },
      timeout: 120000,
    });
    if (result.status !== 0) {
      throw new Error(
        `Fixture build failed (${result.status}).\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`,
      );
    }
  }, 150000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("publishes approved originals and approved translations with reciprocal hreflang", () => {
    expect(exists("articles/fixture-approved-original-fa/index.html")).toBe(true);
    expect(exists("en/articles/fixture-approved-translation-en/index.html")).toBe(true);

    const fa = output("articles/fixture-approved-original-fa/index.html");
    const en = output("en/articles/fixture-approved-translation-en/index.html");
    expect(fa).toContain('<link rel="alternate" hreflang="fa"');
    expect(fa).toContain('<link rel="alternate" hreflang="en"');
    expect(en).toContain('<link rel="alternate" hreflang="fa"');
    expect(en).toContain('<link rel="alternate" hreflang="en"');
    expect(fa).toContain("/en/articles/fixture-approved-translation-en");
    expect(en).toContain("/articles/fixture-approved-original-fa");
    // x-default points to the Persian version of this deep page, not the homepage.
    expect(fa).toMatch(/hreflang="x-default" href="https:\/\/example\.invalid\/articles\/fixture-approved-original-fa"/);
  });

  it("renders Markdown through Astro 7 render(entry) and drops raw HTML", () => {
    const fa = output("articles/fixture-approved-original-fa/index.html");
    expect(fa).toContain("آزمون رندر");
    expect(fa).toContain("این یک مقاله آزمایشی برای آزمون یکپارچه است.");
    expect(fa).not.toContain("__fixtureXss");
  });

  it("hides unapproved translations and never falls back to them for counterparts", () => {
    expect(exists("en/articles/fixture-unapproved-translation-en/index.html")).toBe(false);
    expect(exists("articles/fixture-unapproved-translation-fa/index.html")).toBe(true);
    const fa = output("articles/fixture-unapproved-translation-fa/index.html");
    expect(fa).not.toContain('<link rel="alternate" hreflang="en"');
    expect(fa).not.toContain("fixture-unapproved-translation-en");
  });

  it("hides missing reviewers, invalid references and drafts", () => {
    expect(exists("articles/fixture-missing-reviewer-fa/index.html")).toBe(false);
    expect(exists("articles/fixture-invalid-reference-fa/index.html")).toBe(false);
    expect(exists("articles/fixture-private-draft-fa/index.html")).toBe(false);
    expect(exists("standards/fixture-standard-unapproved-fa/index.html")).toBe(false);
    expect(exists("tools/fixture-tool-unapproved-fa/index.html")).toBe(false);
    expect(exists("products/fixture-product-private-draft-fa/index.html")).toBe(false);
    expect(exists("products/fixture-product-cms-draft-fa/index.html")).toBe(false);

    const text = allTextFiles(outDir);
    expect(text).not.toContain("PRIVATE_DRAFT_MARKER");
    expect(text).not.toContain("CMS_DRAFT_MARKER");
    expect(text).not.toContain("FIXTURE-STD-HIDDEN");
    expect(text).not.toContain("ابزار آزمایشی تأییدنشده");
    expect(text).not.toContain("مقاله آزمایشی بدون بازنگر");
    expect(text).not.toContain("مقاله آزمایشی با منبع نامعتبر");
  });

  it("applies the same policy to standards, glossary and tools", () => {
    expect(exists("standards/fixture-standard-fa/index.html")).toBe(true);
    expect(exists("en/standards/fixture-standard-en/index.html")).toBe(true);
    expect(exists("glossary/fixture-glossary-fa/index.html")).toBe(true);
    expect(exists("en/glossary/fixture-glossary-en/index.html")).toBe(true);
    const toolsFa = output("tools/index.html");
    expect(toolsFa).toContain("ابزار آزمایشی");
    expect(toolsFa).not.toContain("ابزار آزمایشی تأییدنشده");

    const faStandard = output("standards/fixture-standard-fa/index.html");
    expect(faStandard).toContain("FIXTURE-STD-1");
    expect(faStandard).toContain("اصلاحیه آزمایشی");
    expect(faStandard).toContain("active");
  });

  it("filters unpublished assets and copies only approved media", () => {
    const faProduct = output("products/fixture-product-fa/index.html");
    const enProduct = output("en/products/fixture-product-en/index.html");
    expect(faProduct).toContain("/media/fixture-approved-image.svg");
    expect(faProduct).toContain("/media/fixture-approved-document.pdf");
    expect(enProduct).toContain("/media/fixture-approved-image.svg");
    expect(enProduct).not.toContain("fixture-unpublished-image.svg");
    expect(enProduct).not.toContain("fixture-unpublished-document.pdf");

    expect(exists("media/fixture-approved-image.svg")).toBe(true);
    expect(exists("media/fixture-approved-document.pdf")).toBe(true);
    expect(exists("media/fixture-unpublished-image.svg")).toBe(false);
    expect(exists("media/fixture-unpublished-document.pdf")).toBe(false);
    expect(fs.readdirSync(path.join(outDir, "media")).sort()).toEqual([
      "fixture-approved-document.pdf",
      "fixture-approved-image-2.svg",
      "fixture-approved-image-3.svg",
      "fixture-approved-image.svg",
    ]);
    expect(allTextFiles(outDir)).not.toContain("UNPUBLISHED_ASSET_MARKER");
  });

  it("renders download listings only for approved documents and removes the manifest", () => {
    const fa = output("downloads/index.html");
    const en = output("en/downloads/index.html");
    expect(fa).toContain("دانلود آزمایشی");
    expect(fa).toContain("/media/fixture-approved-document.pdf");
    expect(fa).not.toContain("fixture-unpublished-document.pdf");
    expect(en).toContain("Fixture download");
    expect(en).not.toContain("fixture-unpublished-document.pdf");
    expect(exists("public-media.json")).toBe(false);
  });

  it("renders related links only to public entries", () => {
    const fa = output("articles/fixture-approved-original-fa/index.html");
    expect(fa).toContain("/articles/fixture-unapproved-translation-fa");
    expect(fa).toContain("/products/fixture-product-fa");
    expect(fa).toContain("/standards/fixture-standard-fa");
    expect(fa).toContain("/glossary/fixture-glossary-fa");
    expect(fa).not.toContain("fixture-private-draft-fa");
  });

  it("renders the bilingual catalogue with normalized search, filters, comparison and quotation basket", () => {
    const faList = output("products/index.html");
    const enList = output("en/products/index.html");
    for (const page of [faList, enList]) {
      expect(page).toContain("data-catalogue-browser");
      expect(page).toContain("data-catalogue-search");
      expect(page).toContain("data-filter-brand");
      expect(page).toContain("data-filter-sterilization");
      expect(page).toContain("data-compare-dialog");
      expect(page).toContain("data-basket-dialog");
      expect(page).toContain("data-quote-add");
      expect(page).toContain("data-compare-toggle");
      expect(page).not.toMatch(/<input[^>]+type="email"/i);
    }
    expect(faList).toContain("data-filter-category");
    expect(faList).toContain("data-search=");
    expect(faList).toContain("FIX-REF-201");
    expect(faList).toContain("FIX-IRC-201");
    expect(faList).toContain("برند آزمایشی");
    expect(faList).toContain("برند دوم آزمایشی");
    expect(faList).toContain("دسته آزمایشی");
    expect(faList).toContain("پایش آزمایشی");
    expect(faList).toContain("استعلام شود");
    expect(faList).toContain("قابل عرضه");
    expect(faList).toContain("منقضی‌شده");
    expect(enList).toContain("Fixture Brand");
    expect(enList).toContain("Second fixture brand");
    expect(enList).toContain("Fixture monitoring");
    expect(enList).toContain("Available on request");
    expect(enList).toContain("Expired");

    for (const page of [faList, enList]) {
      expect(page).not.toContain("fixture-unpublished-image.svg");
      expect(page).not.toContain("fixture-unpublished-document.pdf");
      expect(page).not.toContain("fixture-unpublished-document");
      expect(page).not.toContain("CMS_DRAFT_MARKER");
      expect(page).not.toContain("fixture-product-cms-draft");
      const match = page.match(/<script[^>]*id="catalogue-data"[^>]*>([\s\S]*?)<\/script>/);
      expect(match).not.toBeNull();
      const data = JSON.parse(match?.[1] ?? "{}") as { products: { contentId: string }[] };
      expect(data.products.map((product) => product.contentId).sort()).toEqual([
        "fixture-product",
        "fixture-product-autoclave",
        "fixture-product-expired",
      ]);
    }

    const rowIds = [...faList.matchAll(/data-product-row[^>]*data-product-id="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(rowIds.sort()).toEqual([
      "fixture-product",
      "fixture-product-autoclave",
      "fixture-product-expired",
    ]);
  });

  it("renders enriched bilingual product pages with gallery, variants, specifications, documents and related content", () => {
    const fa = output("products/fixture-product-fa/index.html");
    const en = output("en/products/fixture-product-en/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-gallery");
      expect((page.match(/data-gallery-x=/g) ?? []).length).toBe(2);
      expect(page).toContain("data-variant-select");
      expect(page).toContain("data-variant-specs");
      expect(page).toContain("FIX-REF-2");
      expect(page).toContain("data-quote-add");
      expect(page).toContain("data-basket-dialog");
      expect(page).toContain("data-regulatory-detail");
      expect(page).toContain("/media/fixture-approved-image-2.svg");
      expect(page).toContain("/media/fixture-approved-document.pdf");
      expect(page).toContain('id="product-detail-data"');
      expect(page).not.toContain("fixture-unpublished-image.svg");
      expect(page).not.toContain("fixture-unpublished-document.pdf");
      expect(page).not.toContain("CMS_DRAFT_MARKER");
      expect(page).not.toMatch(/<input[^>]+type="email"/i);
      expect(page).not.toMatch(/name="(email|phone|fullname)"/i);
    }
    expect(fa).toContain("برند آزمایشی");
    expect(fa).toContain("دسته آزمایشی");
    expect(fa).toContain("استعلام شود");
    expect(fa).toContain("سند آزمایشی تأییدشده");
    expect(fa).toContain("IRC یک شناسه است");
    expect(fa).toContain("محصولات مرتبط");
    expect(fa).toContain("منابع علمی مرتبط");
    expect(en).toContain("Fixture Brand");
    expect(en).toContain("Fixture category");
    expect(en).toContain("Available on request");
    expect(en).toContain("Approved fixture document");
    expect(en).toContain("Related products");
    expect(en).toContain("Related scientific resources");
  });

  it("shows verified and expired regulatory states honestly in both languages", () => {
    const expiredFa = output("products/fixture-product-expired-fa/index.html");
    const expiredEn = output("en/products/fixture-product-expired-en/index.html");
    expect(expiredFa).toContain("منقضی‌شده");
    expect(expiredFa).toContain("2025-01-01");
    expect(expiredFa).toContain("این تأیید فعلی نیست");
    expect(expiredFa).not.toContain("تأیید فعلی است");
    expect(expiredFa).not.toContain("در حال حاضر معتبر");
    expect(expiredEn).toContain("Expired");
    expect(expiredEn).toContain("2025-01-01");
    expect(expiredEn).toContain("not current verification");
    expect(expiredEn).not.toMatch(/currently valid/i);
    expect(expiredFa).toContain("در حال حاضر قابل عرضه نیست");
    expect(expiredEn).toContain("Not currently available");

    const verifiedFa = output("products/fixture-product-autoclave-fa/index.html");
    const verifiedEn = output("en/products/fixture-product-autoclave-en/index.html");
    expect(verifiedFa).toContain("تأییدشده");
    expect(verifiedFa).toContain("قابل عرضه");
    expect(verifiedFa).toContain("2030-12-31");
    expect(verifiedEn).toContain("Verified");
    expect(verifiedEn).toContain("Available");
    expect(verifiedEn).toContain("2030-12-31");
  });

  it("renders category pages with localized names, relevant products and catalogue controls", () => {
    const fa = output("categories/fixture-category-monitoring-fa/index.html");
    const en = output("en/categories/fixture-category-monitoring-en/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-catalogue-browser");
      expect(page).toContain("data-catalogue-search");
      expect(page).toContain("data-filter-brand");
      expect(page).toContain("data-filter-sterilization");
      expect(page).toContain("data-compare-dialog");
      expect(page).toContain("data-basket-dialog");
      expect(page).not.toContain("data-filter-category");
      const rowIds = [...page.matchAll(/data-product-row[^>]*data-product-id="([^"]+)"/g)].map(
        (match) => match[1],
      );
      expect(rowIds.sort()).toEqual(["fixture-product-autoclave", "fixture-product-expired"]);
    }
    expect(fa).toContain("پایش آزمایشی");
    expect(en).toContain("Fixture monitoring");
    expect(fa).toContain("FIX-REF-301");
    expect(en).toContain("FIX-REF-301");
  });
});
