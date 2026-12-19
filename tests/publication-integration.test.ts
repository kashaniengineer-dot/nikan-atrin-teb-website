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
    expect(fa).toMatch(/hreflang="x-default" href="https:\/\/example\.invalid\/articles\/fixture-approved-original-fa\/"/);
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


  it("connects every equivalent Persian and English static page with reciprocal hreflang and language switch", () => {
    const pairs = [
      ["/", "/en/"],
      ["/about/", "/en/about/"],
      ["/contact/", "/en/contact/"],
      ["/knowledge/", "/en/knowledge/"],
      ["/international-cooperation/", "/en/international-cooperation/"],
      ["/products/", "/en/products/"],
      ["/categories/", "/en/categories/"],
      ["/brands/", "/en/brands/"],
      ["/downloads/", "/en/downloads/"],
      ["/search/", "/en/search/"],
      ["/standards/", "/en/standards/"],
      ["/glossary/", "/en/glossary/"],
      ["/tools/", "/en/tools/"],
      ["/articles/", "/en/articles/"],
    ] as const;
    const fileFor = (page: string) =>
      page === "/" ? "index.html" : `${page.replace(/^\//, "")}index.html`;
    for (const [faPath, enPath] of pairs) {
      const fa = output(fileFor(faPath));
      const en = output(fileFor(enPath));
      for (const [path, page] of [
        [faPath, fa],
        [enPath, en],
      ] as const) {
        expect(page, `${path} self hreflang`).toContain(`hreflang="fa" href="https://example.invalid${faPath}"`);
        expect(page, `${path} en hreflang`).toContain(`hreflang="en" href="https://example.invalid${enPath}"`);
        expect(page, `${path} x-default`).toContain(`hreflang="x-default" href="https://example.invalid${faPath}"`);
      }
      expect(fa, `${faPath} language switch`).toContain(`<a class="lang-switch" href="${enPath}"`);
      expect(en, `${enPath} language switch`).toContain(`<a class="lang-switch" href="${faPath}"`);
    }
  });

  it("renders bilingual Knowledge Center hubs and topic cluster pages with reciprocal hreflang", () => {
    for (const page of [output("knowledge/index.html"), output("en/knowledge/index.html")]) {
      expect(page).toContain("knowledge-masthead");
      expect(page).toContain("knowledge-nav");
    }
    for (const href of ["/articles", "/standards", "/glossary", "/tools"]) {
      expect(output("knowledge/index.html")).toContain(`href="${href}/"`);
      expect(output("en/knowledge/index.html")).toContain(`href="/en${href}/"`);
    }
    expect(output("knowledge/index.html")).toContain("مقاله آزمایشی چرخه استریلیزاسیون");
    expect(output("en/knowledge/index.html")).toContain("Fixture sterilization workflow article");

    const faTopic = output("knowledge/topics/sterilization/index.html");
    const enTopic = output("en/knowledge/topics/sterilization/index.html");
    expect(faTopic).toContain("مقاله آزمایشی چرخه استریلیزاسیون");
    expect(faTopic).toContain("FIXTURE-STD-1");
    expect(faTopic).toContain('hreflang="en"');
    expect(faTopic).toContain("/en/knowledge/topics/sterilization");
    expect(enTopic).toContain('hreflang="fa"');
    expect(enTopic).toContain("/knowledge/topics/sterilization");
    expect(enTopic).toContain("Fixture sterilization workflow article");

    const infectionTopic = output("knowledge/topics/infection-prevention/index.html");
    expect(infectionTopic).toContain("مقاله آزمایشی پیشگیری از عفونت");
    expect(infectionTopic).toContain("FIXTURE-STD-3");
    expect(infectionTopic).not.toContain('/en/knowledge/topics/infection-prevention');
    expect(exists("en/knowledge/topics/infection-prevention/index.html")).toBe(false);
  });

  it("renders the bilingual article directory with search and topic controls only for public entries", () => {
    const fa = output("articles/index.html");
    const en = output("en/articles/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-article-directory");
      expect(page).toContain("data-article-search");
      expect(page).toContain("data-article-row");
      expect(page).not.toContain("fixture-private-draft");
      expect(page).not.toContain("fixture-unapproved-translation-en");
      expect(page).not.toContain("fixture-missing-reviewer");
      expect(page).not.toContain("fixture-invalid-reference");
    }
    expect(fa).toContain("data-article-topic");
    expect(fa).toContain("مقاله آزمایشی اصلی تأییدشده");
    expect(fa).toContain("مقاله آزمایشی چرخه استریلیزاسیون");
    expect(fa).toContain("مقاله آزمایشی پیشگیری از عفونت");
    expect(fa).toContain("دقیقه مطالعه");
    expect(fa).not.toContain("PRIVATE_DRAFT_MARKER");
    expect(en).toContain("Approved fixture translation");
    expect(en).toContain("Fixture sterilization workflow article");
    expect(en).not.toContain("Unapproved fixture translation");
  });

  it("renders the scientific article reading experience with TOC, citation, figures and metadata", () => {
    const fa = output("articles/fixture-approved-original-fa/index.html");
    const en = output("en/articles/fixture-approved-translation-en/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-article-reader");
      expect(page).toContain("data-article-toc");
      expect(page).toContain("data-toc-link=\"");
      expect(page).toContain("data-citation-text");
      expect(page).toContain("data-citation-copy");
      expect(page).toContain("data-citation-status");
      expect(page).toContain("article-figure");
      expect(page).toContain("article-print-note");
    }
    expect(fa).toContain("در این مقاله");
    expect(fa).toContain("Fixture Author");
    expect(fa).toContain("Fixture Reviewer");
    expect(fa).toContain("دقیقه مطالعه");
    expect(fa).toContain("کپی ارجاع");
    expect(fa).toContain("مقدمه آزمایشی");
    expect(fa).toContain("زیربخش آزمایشی");
    expect(fa).toContain("هشدار ایمنی:");
    expect(fa).toContain("محدودیت آموزشی:");
    expect(fa).toContain("افشای تضاد منافع");
    expect(fa).toContain("Fixture official reference");
    expect(fa).toContain("/media/fixture-approved-image-3.svg");
    expect(fa).toContain("شکل آزمایشی برای آزمون چیدمان علمی.");
    expect(fa).toContain("<table>");
    expect(fa).not.toContain("__fixtureXss");
    expect(en).toContain("On this page");
    expect(en).toContain("Fixture introduction");
    expect(en).toContain("Copy citation");
    expect(en).toContain("Fixture safety notice.");
    expect(en).toContain("Fixture educational limitation.");
    expect(en).toContain("Conflict-of-interest disclosure");
    expect(en).toContain("/media/fixture-approved-image-2.svg");
    expect(en).toContain("hreflang=\"fa\"");
    expect(fa).toContain("/en/articles/fixture-approved-translation-en");
  });

  it("renders bilingual standards library pages with search, filters and legal disclaimer", () => {
    const fa = output("standards/index.html");
    const en = output("en/standards/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-standards-browser");
      expect(page).toContain("data-standards-search");
      expect(page).toContain("data-standards-organization");
      expect(page).toContain("data-standards-topic");
      expect(page).toContain("data-standards-status");
      expect(page).toContain("data-standard-row");
      expect(page).toContain("FIXTURE-STD-1");
      expect(page).toContain("FIXTURE-STD-2");
      expect(page).not.toContain("FIXTURE-STD-HIDDEN");
      expect(page).toContain("Fixture Standards Body");
    }
    expect(fa).toContain("FIXTURE-STD-3");
    expect(fa).toContain("Fixture Second Body");
    expect(fa).toContain("الزام قانونی آن در همه کشورها نیست");
    expect(fa).toContain("منتشرکننده");
    expect(fa).toContain("اصلاح‌شده");
    expect(fa).toContain("جایگزین‌شده");
    expect(en).toContain("legal requirement in");
    expect(en).toContain("every country");
    expect(en).toContain("Amended");
  });

  it("renders standard details with edition, amendments, status history, source and verification dates", () => {
    const faAmended = output("standards/fixture-standard-amended-fa/index.html");
    const enAmended = output("en/standards/fixture-standard-amended-en/index.html");
    const faSuperseded = output("standards/fixture-standard-superseded-fa/index.html");
    for (const page of [faAmended, enAmended]) {
      expect(page).toContain("FIXTURE-STD-2");
      expect(page).toContain('href="https://example.org/standards/fixture-2"');
      expect(page).toContain("2022");
      expect(page).toContain("A1");
      expect(page).toContain("2024-06-01");
      expect(page).toContain("2026-11-01");
      expect(page).toContain("Fixture official reference");
    }
    expect(faAmended).toContain("اصلاح‌شده");
    expect(faAmended).toContain("تاریخچه اصلاحیه‌ها");
    expect(faAmended).toContain("تاریخچه وضعیت انتشار");
    expect(faAmended).toContain("الزام قانونی آن در همه کشورها نیست");
    expect(faAmended).toContain("منابع علمی مرتبط");
    expect(faAmended).toContain("/articles/fixture-sterilization-workflow-fa");
    expect(faAmended).toContain("/glossary/fixture-glossary-fa");
    expect(enAmended).toContain("Amendment history");
    expect(enAmended).toContain("Publication status history");
    expect(enAmended).toContain("Amended");
    expect(enAmended).toContain("does not mean the standard is a legal requirement in every country");
    expect(faSuperseded).toContain("جایگزین‌شده");
    expect(faSuperseded).toContain("Fixture Second Body");
  });

  it("renders bilingual glossary pages with alphabetical navigation, normalized search and linked related terms", () => {
    const fa = output("glossary/index.html");
    const en = output("en/glossary/index.html");
    for (const page of [fa, en]) {
      expect(page).toContain("data-glossary-browser");
      expect(page).toContain("data-glossary-search");
      expect(page).toContain("data-glossary-letter");
      expect(page).toContain("data-glossary-row");
      expect(page).not.toContain("fixture-unapproved-translation");
    }
    expect(fa).toContain('data-glossary-letter="ا"');
    expect(fa).toContain('data-glossary-letter="پ"');
    expect(fa).toContain('data-glossary-letter="و"');
    expect(fa).toContain("اتوکلاو آزمایشی");
    expect(fa).toContain("پایش آزمایشی");
    expect(fa).toContain("واژه آزمایشی");
    expect(en).toContain('data-glossary-letter="A"');
    expect(en).toContain('data-glossary-letter="F"');
    expect(en).toContain("Autoclave fixture term");
    expect(en).toContain("Fixture term");

    const detailFa = output("glossary/fixture-glossary-autoclave-fa/index.html");
    const detailEn = output("en/glossary/fixture-glossary-en/index.html");
    expect(detailFa).toContain("اتوکلاو آزمایشی");
    expect(detailFa).toContain("/glossary/fixture-glossary-fa");
    expect(detailFa).toContain("Fixture Author");
    expect(detailFa).toContain("Fixture Reviewer");
    expect(detailFa).toContain("Fixture official reference");
    expect(detailFa).toContain("/articles/fixture-approved-original-fa");
    expect(detailFa).toContain("/standards/fixture-standard-fa");
    expect(detailEn).toContain("Fixture term");
    expect(detailEn).toContain("Fixture official reference");
  });

  it("renders bilingual scientific tools directories without unapproved entries", () => {
    const fa = output("tools/index.html");
    const en = output("en/tools/index.html");
    expect(fa).toContain("ابزار آزمایشی");
    expect(fa).not.toContain("ابزار آزمایشی تأییدنشده");
    expect(en).toContain("Fixture scientific tool");
    expect(en).toContain("verified references");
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

  it("builds approved-only bilingual search indexes with valid result URLs", () => {
    const forbiddenContentIds = [
      "fixture-private-draft",
      "fixture-product-private-draft",
      "fixture-product-cms-draft",
      "fixture-missing-reviewer",
      "fixture-invalid-reference",
      "fixture-standard-unapproved",
      "fixture-tool-unapproved",
      "fixture-download-private",
    ];
    const forbiddenTokens = [
      "PRIVATE_DRAFT_MARKER",
      "CMS_DRAFT_MARKER",
      "FIXTURE-STD-HIDDEN",
      "fixture-unpublished-image",
      "fixture-unpublished-document",
      "مقاله آزمایشی بدون بازنگر",
      "مقاله آزمایشی با منبع نامعتبر",
      "ابزار آزمایشی تأییدنشده",
    ];
    const expectedTypes = [
      "article",
      "standard",
      "glossary",
      "product",
      "category",
      "brand",
      "document",
      "tool",
    ];

    for (const locale of ["fa", "en"] as const) {
      const raw = output(`search-index/${locale}.json`);
      const index = JSON.parse(raw) as {
        version: number;
        locale: string;
        total: number;
        counts: Record<string, number>;
        records: {
          id: string;
          type: string;
          title: string;
          url: string;
          tokens: string[];
          domains: string[];
        }[];
      };
      expect(index.version).toBe(1);
      expect(index.locale).toBe(locale);
      expect(index.total).toBe(index.records.length);
      expect(index.total).toBeGreaterThan(0);
      expect(new Set(index.records.map((record) => record.id)).size).toBe(index.records.length);
      expect(Object.values(index.counts).reduce((sum, value) => sum + value, 0)).toBe(index.total);
      for (const type of expectedTypes) {
        expect(index.records.some((record) => record.type === type), `${locale} ${type}`).toBe(true);
        expect(index.counts[type]).toBeGreaterThan(0);
      }

      for (const record of index.records) {
        expect(record.url.startsWith("/")).toBe(true);
        if (record.url.startsWith("/media/")) {
          expect(exists(record.url.slice(1)), `missing media for ${record.id}`).toBe(true);
        } else {
          expect(
            exists(`${record.url.replace(/^\//, "")}/index.html`),
            `missing page for ${record.id}: ${record.url}`,
          ).toBe(true);
        }
        expect(record.domains.every((domain) => typeof domain === "string")).toBe(true);
      }

      for (const contentId of forbiddenContentIds) {
        expect(raw, `${locale} search index leaked ${contentId}`).not.toContain(contentId);
      }
      for (const token of forbiddenTokens) {
        expect(raw, `${locale} search index leaked ${token}`).not.toContain(token);
      }
    }

    // The Persian original of fixture-unapproved-translation is public, but its
    // unapproved English translation must not appear in the English index.
    expect(output("search-index/fa.json")).toContain("fixture-unapproved-translation");
    expect(output("search-index/en.json")).not.toContain("fixture-unapproved-translation");

    const faIndex = JSON.parse(output("search-index/fa.json")) as {
      records: { id: string; type: string; tokens: string[] }[];
    };
    const enIndex = JSON.parse(output("search-index/en.json")) as {
      records: { id: string; type: string; tokens: string[] }[];
    };
    expect(faIndex.records.some((record) => record.id === "article:fixture-sterilization-workflow")).toBe(true);
    expect(faIndex.records.some((record) => record.id === "product:fixture-product")).toBe(true);
    expect(faIndex.records.some((record) => record.id === "document:fixture-download")).toBe(true);
    expect(faIndex.records.some((record) => record.id === "standard:fixture-standard")).toBe(true);
    // Approved article Markdown body contributes tokens, but the body is not copied.
    const enArticle = enIndex.records.find((record) => record.id === "article:fixture-sterilization-workflow");
    expect(enArticle?.tokens).toContain("quotation");
    expect(output("search-index/en.json")).not.toContain("This is a fixture quotation for layout testing.");
  });

  it("renders accessible bilingual search pages with scientific navigation", () => {
    const fa = output("search/index.html");
    const en = output("en/search/index.html");
    for (const [locale, page, indexUrl] of [
      ["fa", fa, "/search-index/fa.json"],
      ["en", en, "/search-index/en.json"],
    ] as const) {
      expect(page).toContain(`lang="${locale}"`);
      expect(page).toContain(`dir="${locale === "fa" ? "rtl" : "ltr"}"`);
      expect(page).toContain("data-search-experience");
      expect(page).toContain('role="search"');
      expect(page).toContain("data-search-input");
      expect(page).toContain("for=\"site-search-input-" + locale + "\"");
      expect(page).toContain("data-search-status");
      expect(page).toContain('aria-live="polite"');
      expect(page).toContain("data-search-type");
      expect(page).toContain('aria-pressed="true"');
      expect(page).toContain(`data-index-url="${indexUrl}"`);
      expect(page).toContain("data-search-results");
      expect(page).toContain("data-search-synonyms");
      expect(page).toContain("search-nav");
      expect(page).not.toContain("PRIVATE_DRAFT_MARKER");
      expect(page).not.toContain("fixture-private-draft");
    }
    for (const domain of [
      "sterilization-methods",
      "monitoring-methods",
      "cleaning",
      "packaging",
      "device-reprocessing",
      "standards",
    ]) {
      expect(fa).toContain(`data-search-domain="${domain}"`);
      expect(en).toContain(`data-search-domain="${domain}"`);
    }
    expect(fa).toContain("ناوبری علمی");
    expect(fa).toContain("روش‌های استریلیزاسیون");
    expect(en).toContain("Scientific navigation");
    expect(en).toContain("Sterilization methods");
    expect(output("index.html")).toContain('href="/search/"');
    expect(output("en/index.html")).toContain('href="/en/search/"');
  });

  it("shows homepage listings and knowledge links only from approved public content", () => {
    const fa = output("index.html");
    const en = output("en/index.html");
    expect(fa).toContain("محصول آزمایشی");
    expect(fa).toContain("برند آزمایشی");
    expect(fa).toContain("مقاله آزمایشی اصلی تأییدشده");
    expect(fa).toContain("FIXTURE-STD-1");
    expect(fa).toContain("واژه آزمایشی");
    expect(fa).toContain("ابزار آزمایشی");
    expect(fa).toContain('href="/products/fixture-product-fa/"');
    expect(fa).toContain('href="/brands/fixture-brand-fa/"');
    expect(fa).toContain('href="/articles/fixture-approved-original-fa/"');
    expect(fa).toContain('href="/standards/fixture-standard-fa/"');
    expect(fa).toContain('href="/glossary/fixture-glossary-fa/"');
    expect(fa).toContain('href="/tools/"');
    expect(fa).toContain('id="products"');
    expect(fa).toContain('id="brands"');
    expect(fa).toContain('id="knowledge"');
    expect(fa).toContain('href="/products/"');
    expect(fa).toContain('href="/search/"');
    expect(fa).toContain('data-columns="4"');
    expect(fa).toContain('<main id="main" tabindex="-1">');
    expect(fa).not.toContain("PRIVATE_DRAFT_MARKER");
    expect(fa).not.toContain("fixture-private-draft");
    expect(fa).not.toContain("CMS_DRAFT_MARKER");
    expect(fa).not.toContain("مقاله آزمایشی بدون بازنگر");
    expect(fa).not.toContain("FIXTURE-STD-HIDDEN");
    expect(en).toContain('href="/en/products/"');
    expect(en).toContain('href="/en/search/"');
    expect(en).toContain('href="/en/about/"');
  });
});
