import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import {
  articleSchema,
  brandSchema,
  categorySchema,
  productSchema,
} from "../src/content-schemas";
import { isPubliclyVisible } from "../src/lib/publication";

const root = process.cwd();
const contentRoot = path.join(root, "src/content");
const tmpRoot = path.join(root, "tests/.tmp-content-pilot");
const outDir = path.join(tmpRoot, "dist");

const MARGAL_PRODUCTS = [
  {
    contentId: "margal-surface-residual-protein-test",
    category: "cleaning-verification",
    fa: "تست پروتئین باقیمانده سطوح",
    en: "Surface residual protein test",
  },
  {
    contentId: "margal-single-use-endoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شوینده آندوسکوپ یک‌بارمصرف",
    en: "Single-use endoscope cleaning brush",
  },
  {
    contentId: "margal-reusable-endoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شوینده آندوسکوپ قابل استفاده مجدد",
    en: "Reusable endoscope cleaning brush",
  },
  {
    contentId: "margal-single-use-colonoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شوینده کولونوسکوپ یک‌بارمصرف",
    en: "Single-use colonoscope cleaning brush",
  },
  {
    contentId: "margal-reusable-colonoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شوینده کولونوسکوپ قابل استفاده مجدد",
    en: "Reusable colonoscope cleaning brush",
  },
  {
    contentId: "margal-cannula-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شوینده کانولا",
    en: "Cannula cleaning brush",
  },
  {
    contentId: "margal-surgical-instrument-rust-silicate-remover",
    category: "surgical-instrument-maintenance",
    fa: "رسوب‌شور زنگ و سیلیکات ابزار جراحی",
    en: "Surgical instrument rust and silicate remover",
  },
] as const;

const FOUR_A_PRODUCTS = [
  {
    contentId: "4a-sterilization-flat-reel",
    category: "sterilization-packaging",
    fa: "رول‌های تخت استریلیزاسیون 4A",
    en: "4A Sterilization Flat Reels",
    page: 8,
    variantCount: 1,
  },
  {
    contentId: "4a-sterilization-gusset-reel",
    category: "sterilization-packaging",
    fa: "رول‌های استریلیزاسیون گیست 4A",
    en: "4A Sterilization Gusset Reels",
    page: 9,
    variantCount: 1,
  },
  {
    contentId: "4a-tyvek-reel",
    category: "sterilization-packaging",
    fa: "رول‌های Tyvek برند 4A",
    en: "4A Tyvek Reels",
    page: 13,
    variantCount: 1,
  },
  {
    contentId: "4a-autoclave-tapes",
    category: "sterilization-indicator-tapes",
    fa: "نوارهای اتوکلاو 4A",
    en: "4A Autoclave Tapes",
    page: 28,
    variantCount: 9,
  },
  {
    contentId: "4a-steam-type4-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی بخار نوع ۴ برند 4A",
    en: "4A Type 4 Steam Chemical Indicators",
    page: 20,
    variantCount: 3,
  },
  {
    contentId: "4a-steam-type5-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی بخار نوع ۵ برند 4A",
    en: "4A Type 5 Steam Chemical Indicators",
    page: 21,
    variantCount: 2,
  },
  {
    contentId: "4a-steam-type5-integrator",
    category: "chemical-indicators",
    fa: "انتگراتور شیمیایی بخار نوع ۵ برند 4A",
    en: "4A Type 5 Steam Chemical Integrator",
    page: 21,
    variantCount: 1,
  },
  {
    contentId: "4a-steam-type6-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی بخار نوع ۶ برند 4A",
    en: "4A Type 6 Steam Chemical Indicators",
    page: 22,
    variantCount: 6,
  },
  {
    contentId: "4a-ethylene-oxide-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی اکسید اتیلن برند 4A",
    en: "4A Ethylene Oxide Chemical Indicators",
    page: 30,
    variantCount: 1,
  },
  {
    contentId: "4a-formaldehyde-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی فرمالدهید برند 4A",
    en: "4A Formaldehyde Chemical Indicators",
    page: 30,
    variantCount: 1,
  },
  {
    contentId: "4a-hydrogen-peroxide-indicator",
    category: "chemical-indicators",
    fa: "شاخص‌های شیمیایی هیدروژن پراکسید (پلاسما) برند 4A",
    en: "4A Hydrogen Peroxide (Plasma) Chemical Indicators",
    page: 31,
    variantCount: 1,
  },
] as const;

const FOUR_A_TAPE_REFS = [
  "4ASAT1950",
  "4ASAT2550",
  "4AEOT1950",
  "4AEOT2550",
  "4AFOT1950",
  "4AFOT2550",
  "4APT",
  "4AAT1950",
  "4AAT2550",
] as const;

const FOUR_A_CATEGORIES = [
  "sterilization-packaging",
  "sterilization-indicator-tapes",
  "chemical-indicators",
] as const;

const EDITORIAL_ARTICLES = [
  { contentId: "A009", fa: "شاخص‌های شیمیایی انواع ۱ تا ۶", en: "Chemical indicators Types 1–6" },
  { contentId: "A065", fa: "مقایسه شاخص نوع ۴، نوع ۵ و نوع ۶", en: "Type 4 vs Type 5 vs Type 6 indicators" },
  { contentId: "A012", fa: "شاخص‌های شیمیایی در برابر شاخص‌های بیولوژیکی", en: "Chemical vs biological indicators" },
  { contentId: "A029", fa: "آزمون Bowie-Dick", en: "Bowie-Dick testing" },
  { contentId: "A001", fa: "علم استریلیزاسیون", en: "Sterilization science" },
] as const;

type RawEntry = { relative: string; data: Record<string, any>; body: string };

function readEntries(collection: string, locale: string): RawEntry[] {
  const base = path.join(contentRoot, collection, locale);
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const full = path.join(base, name);
      const raw = fs.readFileSync(full, "utf8");
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      expect(match, `${collection}/${locale}/${name} must have frontmatter`).not.toBeNull();
      return {
        relative: path.relative(root, full).replace(/\\/g, "/"),
        data: parseYaml(match![1]) ?? {},
        body: match![2] ?? "",
      };
    });
}

function parsedByContentId(collection: string, locale: string, schema: any) {
  const entries = readEntries(collection, locale).map((entry) => {
    expect(
      schema.safeParse(entry.data).success,
      `${entry.relative} must match the ${collection} schema`,
    ).toBe(true);
    return { ...entry, parsed: schema.parse(entry.data) };
  });
  return new Map(entries.map((entry) => [entry.parsed.contentId, entry]));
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

describe("real content pilot drafts", () => {
  it("creates bilingual draft MARGAL product records with no invented specifications", () => {
    const faProducts = parsedByContentId("products", "fa", productSchema);
    const enProducts = parsedByContentId("products", "en", productSchema);
    const brandFa = parsedByContentId("brands", "fa", brandSchema).get("margal");
    const brandEn = parsedByContentId("brands", "en", brandSchema).get("margal");
    expect(brandFa?.parsed.relationshipType).toBe("current_exclusive");
    expect(brandEn?.parsed.relationshipType).toBe("current_exclusive");
    for (const brand of [brandFa, brandEn]) {
      expect(brand?.parsed.status).toBe("draft");
      expect(brand?.parsed.publicationApproved).toBe(false);
    }

    const categoriesFa = parsedByContentId("categories", "fa", categorySchema);
    const categoriesEn = parsedByContentId("categories", "en", categorySchema);

    for (const expected of MARGAL_PRODUCTS) {
      const fa = faProducts.get(expected.contentId);
      const en = enProducts.get(expected.contentId);
      expect(fa, `missing Persian draft for ${expected.contentId}`).toBeTruthy();
      expect(en, `missing English draft for ${expected.contentId}`).toBeTruthy();
      for (const [locale, entry] of [
        ["fa", fa!],
        ["en", en!],
      ] as const) {
        const parsed = entry.parsed;
        expect(parsed.title).toBe(expected[locale]);
        expect(parsed.brand).toBe("margal");
        expect(parsed.category).toBe(expected.category);
        expect(parsed.status).toBe("draft");
        expect(parsed.publicationApproved).toBe(false);
        expect(parsed.originalLocale).toBe("fa");
        expect(parsed.isTranslation).toBe(locale === "en");
        // No invented identifiers, variants, media, claims or regulatory records.
        expect(parsed.variants).toEqual([]);
        expect(parsed.images).toEqual([]);
        expect(parsed.documents).toEqual([]);
        expect(parsed.manufacturer).toBeUndefined();
        expect(parsed.commercialAvailability).toBeUndefined();
        expect(parsed.regulatoryVerification).toBeUndefined();
        expect(entry.data.translationApproval).toBeUndefined();
        expect(entry.relative.toLowerCase()).not.toMatch(/ref|gtin|irc|imd/);
      }
      expect(categoriesFa.get(expected.category)?.parsed.status).toBe("draft");
      expect(categoriesEn.get(expected.category)?.parsed.status).toBe("draft");
      expect(
        isPubliclyVisible("products", { id: `fa/${expected.contentId}`, data: fa!.parsed }),
      ).toBe(false);
      expect(
        isPubliclyVisible("products", { id: `en/${expected.contentId}`, data: en!.parsed }),
      ).toBe(false);
    }
  });

  it("creates bilingual draft 4A catalogue pilot records with source-page evidence and no approvals", () => {
    const faProducts = parsedByContentId("products", "fa", productSchema);
    const enProducts = parsedByContentId("products", "en", productSchema);
    const brandFa = parsedByContentId("brands", "fa", brandSchema).get("4a");
    const brandEn = parsedByContentId("brands", "en", brandSchema).get("4a");
    for (const brand of [brandFa, brandEn]) {
      expect(brand?.parsed.relationshipType).toBe("current_nonexclusive");
      expect(brand?.parsed.status).toBe("draft");
      expect(brand?.parsed.publicationApproved).toBe(false);
      expect(
        isPubliclyVisible("brands", { id: "fa/4a", data: brand!.parsed }),
      ).toBe(false);
    }
    expect(brandEn?.parsed.notes).toContain("not the exclusive distributor");

    const categoriesFa = parsedByContentId("categories", "fa", categorySchema);
    const categoriesEn = parsedByContentId("categories", "en", categorySchema);
    for (const categoryId of FOUR_A_CATEGORIES) {
      for (const [locale, categories] of [
        ["fa", categoriesFa],
        ["en", categoriesEn],
      ] as const) {
        const category = categories.get(categoryId);
        expect(category, `missing ${locale} draft category ${categoryId}`).toBeTruthy();
        expect(category?.parsed.status).toBe("draft");
        expect(category?.parsed.publicationApproved).toBe(false);
        expect(
          isPubliclyVisible("categories", { id: `${locale}/${categoryId}`, data: category!.parsed }),
        ).toBe(false);
      }
    }

    for (const expected of FOUR_A_PRODUCTS) {
      const fa = faProducts.get(expected.contentId);
      const en = enProducts.get(expected.contentId);
      expect(fa, `missing Persian 4A draft for ${expected.contentId}`).toBeTruthy();
      expect(en, `missing English 4A draft for ${expected.contentId}`).toBeTruthy();
      for (const [locale, entry] of [
        ["fa", fa!],
        ["en", en!],
      ] as const) {
        const parsed = entry.parsed;
        expect(parsed.title).toBe(expected[locale]);
        expect(parsed.brand).toBe("4a");
        expect(parsed.category).toBe(expected.category);
        expect(parsed.status).toBe("draft");
        expect(parsed.publicationApproved).toBe(false);
        expect(parsed.originalLocale).toBe("fa");
        expect(parsed.isTranslation).toBe(locale === "en");
        expect(parsed.sourceDocument).toContain("4A Medical Product Catalogue");
        expect(parsed.variants).toHaveLength(expected.variantCount);
        expect(parsed.images).toHaveLength(1);
        expect(parsed.images[0].publicationApproved).toBe(false);
        expect(parsed.images[0].url).toBe(`/media/products/4a/${expected.contentId}.webp`);
        expect(parsed.documents).toHaveLength(1);
        expect(parsed.documents[0].publicationApproved).toBe(false);
        expect(parsed.documents[0].url).toBe("/media/source/4A/4A_MedicalCatalogue_official.pdf");
        expect(parsed.regulatoryVerification?.status).toBe("not_verified");
        expect(parsed.commercialAvailability).toBeUndefined();
        expect(parsed.evidence.some((item: { page: number }) => item.page === expected.page)).toBe(true);
        expect(
          parsed.variants.every((variant: { evidence: { page: number }[] }) =>
            variant.evidence.every((item: { page: number }) => item.page === expected.page),
          ),
        ).toBe(true);
        for (const variant of parsed.variants) {
          expect(variant.gtin).toBeUndefined();
          expect(variant.irc).toBeUndefined();
          expect(variant.imd).toBeUndefined();
          expect(variant.countryOfManufacture).toBeUndefined();
          expect(variant.commercialAvailability).toBeUndefined();
          expect(variant.regulatoryVerification).toBeUndefined();
        }
        expect(
          isPubliclyVisible("products", { id: `${locale}/${expected.contentId}`, data: parsed }),
        ).toBe(false);
      }

      const imagePath = path.join(root, "media/products/4a", `${expected.contentId}.webp`);
      expect(fs.existsSync(imagePath), `${expected.contentId} prepared image exists`).toBe(true);
      expect(fs.statSync(imagePath).size).toBeGreaterThan(0);
    }

    const tapes = faProducts.get("4a-autoclave-tapes")!.parsed;
    expect(tapes.variants.map((variant: { ref?: string }) => variant.ref).sort()).toEqual([...FOUR_A_TAPE_REFS].sort());
    const noIndicator = tapes.variants.filter((variant: { ref?: string }) => variant.ref?.startsWith("4AAT"));
    expect(noIndicator).toHaveLength(2);
    expect(
      noIndicator.every((variant: { sterilizationMethods: string[] }) => variant.sterilizationMethods.length === 0),
    ).toBe(true);
    const flatReel = faProducts.get("4a-sterilization-flat-reel")!.parsed;
    expect(flatReel.variants[0].ref).toBeUndefined();
    expect(flatReel.variants[0].sterilizationMethods).toEqual(["steam", "ethylene_oxide", "formaldehyde"]);
    const gussetReel = faProducts.get("4a-sterilization-gusset-reel")!.parsed;
    expect(gussetReel.variants[0].sterilizationMethods).toEqual([]);
    const tyvekReel = faProducts.get("4a-tyvek-reel")!.parsed;
    expect(tyvekReel.variants[0].sterilizationMethods).toEqual(["plasma", "ethylene_oxide", "gamma"]);

    const type4 = faProducts.get("4a-steam-type4-indicator")!.parsed;
    expect(type4.variants.every((v: { sterilizationMethods: string[] }) => v.sterilizationMethods.join() === "steam")).toBe(true);
    expect(type4.variants).toHaveLength(3);
    const type5 = faProducts.get("4a-steam-type5-indicator")!.parsed;
    expect(type5.variants.every((v: { sterilizationMethods: string[] }) => v.sterilizationMethods.join() === "steam")).toBe(true);
    const integrator = faProducts.get("4a-steam-type5-integrator")!.parsed;
    expect(integrator.variants[0].sterilizationMethods).toEqual(["steam"]);
    const type6 = faProducts.get("4a-steam-type6-indicator")!.parsed;
    expect(type6.variants).toHaveLength(6);
    expect(type6.variants.every((v: { sterilizationMethods: string[] }) => v.sterilizationMethods.join() === "steam")).toBe(true);
    expect(faProducts.get("4a-ethylene-oxide-indicator")!.parsed.variants[0].sterilizationMethods).toEqual(["ethylene_oxide"]);
    expect(faProducts.get("4a-formaldehyde-indicator")!.parsed.variants[0].sterilizationMethods).toEqual(["formaldehyde"]);
    expect(faProducts.get("4a-hydrogen-peroxide-indicator")!.parsed.variants[0].sterilizationMethods).toEqual(["hydrogen_peroxide"]);
    for (const expected of FOUR_A_PRODUCTS) {
      const record = enProducts.get(expected.contentId)!.parsed;
      expect(record.regulatory).toBeUndefined();
      expect(record.category).toBe(expected.category);
    }
    const chemicalIds = FOUR_A_PRODUCTS.filter((p) => p.category === "chemical-indicators");
    expect(chemicalIds).toHaveLength(7);
    expect(chemicalIds.map((p) => p.page)).toEqual([20, 21, 21, 22, 30, 30, 31]);
    expect(chemicalIds.every((p) => !/biological/i.test(p.contentId))).toBe(true);
    expect(
      fs
        .readdirSync(path.join(contentRoot, "products/en"))
        .filter((name) => /biological/i.test(name)),
    ).toEqual([]);
    expect(fs.existsSync(path.join(root, "media/source/4A/4A_MedicalCatalogue_official.pdf"))).toBe(true);
  });

  it("creates bilingual draft editorial plans preserving A001, A009, A012, A029 and A065", () => {
    const faArticles = parsedByContentId("articles", "fa", articleSchema);
    const enArticles = parsedByContentId("articles", "en", articleSchema);
    for (const expected of EDITORIAL_ARTICLES) {
      const fa = faArticles.get(expected.contentId);
      const en = enArticles.get(expected.contentId);
      expect(fa, `missing Persian editorial record ${expected.contentId}`).toBeTruthy();
      expect(en, `missing English editorial record ${expected.contentId}`).toBeTruthy();
      for (const [locale, entry] of [
        ["fa", fa!],
        ["en", en!],
      ] as const) {
        const parsed = entry.parsed;
        expect(parsed.title).toBe(expected[locale]);
        expect(parsed.status).toBe("draft");
        expect(parsed.publicationApproved).toBe(false);
        expect(parsed.editorialStatus).toBe("draft");
        expect(parsed.originalLocale).toBe("fa");
        expect(parsed.isTranslation).toBe(locale === "en");
        // No fictional authors, reviewers, references or approvals.
        expect(parsed.author).toBeUndefined();
        expect(parsed.reviewers).toEqual([]);
        expect(parsed.references).toEqual([]);
        expect(parsed.editorialApproval).toBeUndefined();
        expect(parsed.translationApproval).toBeUndefined();
        expect(parsed.publishedAt).toBeUndefined();
        expect(
          isPubliclyVisible("articles", { id: `${locale}/${expected.contentId}`, data: parsed }, {
            authors: [],
          }),
        ).toBe(false);
      }
    }
  });

  it("keeps all real draft records out of the public production build", () => {
    expect(existsInDist("products")).toBe(true);
    for (const expected of [...MARGAL_PRODUCTS, ...FOUR_A_PRODUCTS]) {
      expect(existsInDist(`products/${expected.contentId}/index.html`)).toBe(false);
      expect(existsInDist(`en/products/${expected.contentId}/index.html`)).toBe(false);
    }
    for (const categoryId of FOUR_A_CATEGORIES) {
      expect(existsInDist(`categories/${categoryId}/index.html`)).toBe(false);
      expect(existsInDist(`en/categories/${categoryId}/index.html`)).toBe(false);
    }
    expect(existsInDist("brands/4a/index.html")).toBe(false);
    expect(existsInDist("en/brands/4a/index.html")).toBe(false);
    for (const asset of [
      "media/products/4a/4a-sterilization-flat-reel.webp",
      "media/products/4a/4a-sterilization-gusset-reel.webp",
      "media/products/4a/4a-tyvek-reel.webp",
      "media/products/4a/4a-autoclave-tapes.webp",
      "media/products/4a/4a-steam-type4-indicator.webp",
      "media/products/4a/4a-steam-type5-indicator.webp",
      "media/products/4a/4a-steam-type5-integrator.webp",
      "media/products/4a/4a-steam-type6-indicator.webp",
      "media/products/4a/4a-ethylene-oxide-indicator.webp",
      "media/products/4a/4a-formaldehyde-indicator.webp",
      "media/products/4a/4a-hydrogen-peroxide-indicator.webp",
      "media/source/4A/4A_MedicalCatalogue_official.pdf",
    ]) {
      expect(existsInDist(asset), `${asset} must not enter public output`).toBe(false);
    }
    for (const slug of [
      "A009-chemical-indicators-types-1-6-fa",
      "A009-chemical-indicators-types-1-6-en",
      "A065-type-4-vs-type-5-vs-type-6-indicators-fa",
      "A012-chemical-vs-biological-indicators-fa",
      "A029-bowie-dick-testing-fa",
      "A001-sterilization-science-fa",
    ]) {
      expect(existsInDist(`articles/${slug}/index.html`)).toBe(false);
      expect(existsInDist(`en/articles/${slug}/index.html`)).toBe(false);
    }

    const text = allTextFiles(outDir);
    for (const expected of [...MARGAL_PRODUCTS, ...FOUR_A_PRODUCTS, ...EDITORIAL_ARTICLES]) {
      expect(text).not.toContain(expected.contentId);
    }
    for (const title of [
      "4A Sterilization Flat Reels",
      "4A Sterilization Gusset Reels",
      "4A Tyvek Reels",
      "4A Autoclave Tapes",
      "4A Type 4 Steam Chemical Indicators",
      "4A Type 5 Steam Chemical Indicators",
      "4A Type 5 Steam Chemical Integrator",
      "4A Type 6 Steam Chemical Indicators",
      "4A Ethylene Oxide Chemical Indicators",
      "4A Formaldehyde Chemical Indicators",
      "4A Hydrogen Peroxide (Plasma) Chemical Indicators",
      "شاخص‌های شیمیایی بخار نوع ۴ برند 4A",
      "شاخص‌های شیمیایی بخار نوع ۵ برند 4A",
      "انتگراتور شیمیایی بخار نوع ۵ برند 4A",
      "شاخص‌های شیمیایی بخار نوع ۶ برند 4A",
      "شاخص‌های شیمیایی اکسید اتیلن برند 4A",
      "شاخص‌های شیمیایی فرمالدهید برند 4A",
      "شاخص‌های شیمیایی هیدروژن پراکسید (پلاسما) برند 4A",
      ...FOUR_A_TAPE_REFS,
    ]) {
      expect(text).not.toContain(title);
    }
    expect(text).not.toContain("پیش‌نویس محصول خانواده");
    expect(text).not.toContain("پیش‌نویس خانواده رول");
    expect(text).not.toContain("Draft product record for the MARGAL");
    expect(text).not.toContain("Draft record for the 4A");
    expect(text).not.toContain("طرح تحریریه برای مقاله علمی");
    expect(text).not.toContain("Editorial plan for a scientific article");

    const catalogue = readDist("products/index.html");
    expect(catalogue).not.toContain("data-product-row");
    const match = catalogue.match(/<script[^>]*id="catalogue-data"[^>]*>([\s\S]*?)<\/script>/);
    if (match) {
      const data = JSON.parse(match[1]) as { products: unknown[] };
      expect(data.products).toEqual([]);
    }

    const articlesFa = readDist("articles/index.html");
    const articlesEn = readDist("en/articles/index.html");
    expect(articlesFa).not.toContain("data-article-row");
    expect(articlesEn).not.toContain("data-article-row");
    expect(articlesFa).not.toContain("A009");
    expect(articlesEn).not.toContain("A009");
  });

  it("keeps the private editorial preview output outside the public build folder", () => {
    const script = fs.readFileSync(path.join(root, "scripts/editorial-preview.mjs"), "utf8");
    expect(script).toContain('path.resolve(root, ".editorial-preview")');
    expect(script).toContain('server.listen(port, "127.0.0.1"');
    expect(script).not.toContain('"dist"');
    expect(script).not.toContain("tests/.tmp");
    const ignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
    expect(ignore).toContain(".editorial-preview/");
  });

  it("keeps real draft records out of the production search index and search pages", () => {
    for (const locale of ["fa", "en"] as const) {
      const raw = readDist(`search-index/${locale}.json`);
      const index = JSON.parse(raw) as { total: number; records: unknown[]; locale: string };
      expect(index.locale).toBe(locale);
      expect(index.total).toBe(0);
      expect(index.records).toEqual([]);
      for (const expected of [...MARGAL_PRODUCTS, ...FOUR_A_PRODUCTS, ...EDITORIAL_ARTICLES]) {
        expect(raw).not.toContain(expected.contentId);
        expect(raw).not.toContain(expected.fa);
        expect(raw).not.toContain(expected.en);
      }
      for (const ref of FOUR_A_TAPE_REFS) expect(raw).not.toContain(ref);
      expect(raw).not.toContain("پیش‌نویس محصول خانواده");
      expect(raw).not.toContain("پیش‌نویس خانواده رول");
      expect(raw).not.toContain("Draft product record for the MARGAL");
      expect(raw).not.toContain("Draft record for the 4A");
      expect(raw).not.toContain("طرح تحریریه برای مقاله علمی");
      expect(raw).not.toContain("Editorial plan for a scientific article");
    }

    for (const pathName of ["search/index.html", "en/search/index.html"]) {
      const page = readDist(pathName);
      expect(page).toContain("data-search-experience");
      expect(page).toContain('role="search"');
      expect(page).toMatch(/<meta name="robots" content="noindex, nofollow"/);
      for (const expected of [...MARGAL_PRODUCTS, ...FOUR_A_PRODUCTS, ...EDITORIAL_ARTICLES]) {
        expect(page).not.toContain(expected.contentId);
      }
    }
  });

  beforeAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    const astroBin = path.resolve(root, "node_modules/astro/bin/astro.mjs");
    const { CONTENT_TEST_FIXTURES: _fixtures, ...cleanEnv } = process.env;
    const env = {
      ...cleanEnv,
      BUILD_MODE: "production",
      SITE_URL: "https://ci-test.invalid",
      BUILD_OUT_DIR: outDir,
    };
    const build = spawnSync(process.execPath, [astroBin, "build"], {
      cwd: root,
      encoding: "utf8",
      env,
      timeout: 120000,
    });
    if (build.status !== 0) {
      throw new Error(
        `Production-mode build with real draft content failed (${build.status}).\nSTDOUT:\n${build.stdout}\nSTDERR:\n${build.stderr}`,
      );
    }
    const scan = spawnSync(process.execPath, [path.resolve(root, "scripts/scan-dist.mjs")], {
      cwd: root,
      encoding: "utf8",
      env: { ...env, DIST_DIR: outDir },
      timeout: 60000,
    });
    if (scan.status !== 0) {
      throw new Error(
        `Production output scan with real draft content failed (${scan.status}).\nSTDOUT:\n${scan.stdout}\nSTDERR:\n${scan.stderr}`,
      );
    }
  }, 180000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });
});

function existsInDist(relative: string): boolean {
  return fs.existsSync(path.join(outDir, relative));
}

function readDist(relative: string): string {
  return fs.readFileSync(path.join(outDir, relative), "utf8");
}
