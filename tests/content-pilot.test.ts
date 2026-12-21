import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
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
    confirmedFacts: true,
    published: false,
    categoryPublished: false,
  },
  {
    contentId: "margal-single-use-endoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شست‌وشوی دوطرفه آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
    en: "Single-use double-ended endoscope and colonoscope cleaning brush",
    confirmedFacts: true,
    published: true,
    categoryPublished: true,
  },
  {
    contentId: "margal-reusable-endoscope-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شست‌وشوی دوطرفه آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
    en: "Reusable double-ended endoscope and colonoscope cleaning brush",
    confirmedFacts: true,
    published: true,
    categoryPublished: true,
  },
  {
    contentId: "margal-cannula-cleaning-brush",
    category: "cleaning-brushes",
    fa: "برس شست‌وشوی کانولا",
    en: "Cannula cleaning brush",
    published: false,
    categoryPublished: true,
  },
  {
    contentId: "margal-surgical-instrument-rust-silicate-remover",
    category: "surgical-instrument-maintenance",
    fa: "رسوب‌شور زنگ و سیلیکات ابزار جراحی",
    en: "Surgical instrument rust and silicate remover",
    published: false,
    categoryPublished: false,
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
  "cleaning-brushes",
] as const;

const FOUR_A_CODES: Record<string, string | undefined> = {
  "4a-sterilization-flat-reel": "4AFR",
  "4a-sterilization-gusset-reel": "4AGR",
  "4a-tyvek-reel": "4ATR",
  "4a-autoclave-tapes": undefined,
  "4a-steam-type4-indicator": "4AC4",
  "4a-steam-type5-indicator": "4AC5",
  "4a-steam-type5-integrator": "4AC5INT",
  "4a-steam-type6-indicator": undefined,
  "4a-ethylene-oxide-indicator": "4AEOI",
  "4a-formaldehyde-indicator": "4AFOI",
  "4a-hydrogen-peroxide-indicator": "4API",
};

const EDITORIAL_ARTICLES = [
  {
    contentId: "A009",
    fa: "اندیکاتورهای شیمیایی استریلیزاسیون: انواع ۱ تا ۶، هدف و تفسیر",
    en: "Chemical Sterilization Indicators: Types 1–6, Purpose and Interpretation",
    faSlug: "A009-chemical-indicators-types-1-6-fa",
    enSlug: "A009-chemical-indicators-types-1-6-en",
    imported: true,
    faSeoTitle: "انواع اندیکاتور شیمیایی استریلیزاسیون: Type 1 تا Type 6",
    enSeoTitle: "Chemical Sterilization Indicator Types 1–6: Purpose and Use",
    faMarker: "اندیکاتور شیمیایی (CI) با تغییر فیزیکی",
    enMarker: "A chemical indicator (CI) responds to process exposure",
  },
  {
    contentId: "A021",
    fa: "استریلیزاسیون با پراکسید هیدروژن تبخیرشده: مرور فرایند و پایش اندیکاتورها",
    en: "Vaporized Hydrogen Peroxide Sterilization: Process Overview and Indicator Monitoring",
    faSlug: "A021-vaporized-hydrogen-peroxide-sterilization-fa",
    enSlug: "A021-vaporized-hydrogen-peroxide-sterilization-en",
    imported: true,
    faSeoTitle: "استریلیزاسیون پراکسید هیدروژن تبخیرشده: فرایند و پایش اندیکاتورها",
    enSeoTitle: "Vaporized Hydrogen Peroxide Sterilization: Process and Indicator Monitoring",
    faMarker: "استریلیزاسیون دمای پایین با پراکسید هیدروژن تبخیرشده",
    enMarker: "Low-temperature sterilization with vaporized hydrogen peroxide",
  },
  {
    contentId: "A025",
    fa: "استریلیزاسیون اتیلن اکساید: مرور فرایند و پایش اندیکاتورها",
    en: "Ethylene Oxide Sterilization: Process Overview and Indicator Monitoring",
    faSlug: "A025-ethylene-oxide-sterilization-fa",
    enSlug: "A025-ethylene-oxide-sterilization-en",
    imported: true,
    faSeoTitle: "استریلیزاسیون اتیلن اکساید: فرایند و پایش اندیکاتورها",
    enSeoTitle: "Ethylene Oxide Sterilization: Process and Indicator Monitoring",
    faMarker: "اتیلن اکساید (EO) گازی است",
    enMarker: "Ethylene oxide (EO) is a gas used",
  },
  {
    contentId: "A065",
    fa: "Type 4 در برابر Type 5 و Type 6: تفاوت اندیکاتورهای شیمیایی",
    en: "Type 4 vs Type 5 vs Type 6 Chemical Indicators",
    faSlug: "A065-type-4-vs-type-5-vs-type-6-indicators-fa",
    enSlug: "A065-type-4-vs-type-5-vs-type-6-indicators-en",
    imported: true,
    faSeoTitle: "تفاوت اندیکاتورهای Type 4، Type 5 و Type 6",
    enSeoTitle: "Type 4 vs Type 5 vs Type 6 Chemical Indicators",
    faMarker: "Type 4 به دو یا چند پارامتر مشخص پاسخ می‌دهد",
    enMarker: "Type 4 responds to two or more specified parameters",
  },
  {
    contentId: "A012",
    fa: "اندیکاتور شیمیایی در برابر اندیکاتور زیستی: هرکدام چه چیزی را نشان می‌دهد؟",
    en: "Chemical Indicators vs Biological Indicators: What Each Can Show",
    faSlug: "A012-chemical-vs-biological-indicators-fa",
    enSlug: "A012-chemical-vs-biological-indicators-en",
    imported: true,
    faSeoTitle: "تفاوت اندیکاتور شیمیایی و زیستی در استریلیزاسیون چیست؟",
    enSeoTitle: "Chemical vs Biological Indicators in Sterilization: What Each Shows",
    faMarker: "اندیکاتور شیمیایی به تغییر فیزیکی یا شیمیایی در پاسخ به شرایط مشخص فرایند واکنش نشان می‌دهد",
    enMarker: "A chemical indicator responds to physical or chemical changes associated with specified process conditions.",
  },
  {
    contentId: "A029",
    fa: "آزمون Bowie–Dick: هدف، دامنه، محدودیت‌ها و تفاوت منابع",
    en: "Bowie-Dick Testing: Purpose, Scope, Limitations and Standards",
    faSlug: "A029-bowie-dick-testing-fa",
    enSlug: "A029-bowie-dick-testing-en",
    imported: true,
    faSeoTitle: "آزمون Bowie–Dick چیست؟ تفاوت حذف هوا، نفوذ بخار و PCD",
    enSeoTitle: "What Is a Bowie-Dick Test? Air Removal, Steam Penetration and PCDs",
    faMarker: "Bowie–Dick نام یک آزمون تشخیصی برای بررسی توانایی استریلایزر بخار",
    enMarker: "Bowie-Dick is the name of a diagnostic test used to assess a dynamic-air-removal steam sterilizer’s ability to remove air from the chamber",
  },
  {
    contentId: "A001",
    fa: "علم استریلیزاسیون: تعریف‌ها، سازوکارها و محدودیت‌ها",
    en: "Sterilization Science: Definitions, Mechanisms and Limits",
    faSlug: "A001-sterilization-science-fa",
    enSlug: "A001-sterilization-science-en",
    imported: true,
    faSeoTitle: "علم استریلیزاسیون: تعریف‌ها، روش‌ها و پایش فرایند",
    enSeoTitle: "Sterilization Science: Definitions, Methods and Process Monitoring",
    faMarker: "استریلیزاسیون یکی از مراحل یک سامانه بازفرآوری کنترل‌شده",
    enMarker: "Sterilization is one component of a controlled reprocessing system",
  },
  {
    contentId: "A002",
    fa: "پاک‌سازی، ضدعفونی و استریلیزاسیون: جایگاه، هدف و محدودیت هر فرایند",
    en: "Cleaning, Disinfection and Sterilization: Where Each Process Fits",
    faSlug: "A002-cleaning-disinfection-sterilization-fa",
    enSlug: "A002-cleaning-disinfection-sterilization-en",
    imported: true,
    faSeoTitle: "تفاوت پاک‌سازی، ضدعفونی و استریلیزاسیون ابزار پزشکی",
    enSeoTitle: "Cleaning vs Disinfection vs Sterilization of Medical Devices",
    faMarker: "پاک‌سازی، ضدعفونی و استریلیزاسیون سه فرایند با هدف‌ها و شواهد متفاوت‌اند",
    enMarker: "Cleaning, disinfection, and sterilization are distinct processes with different purposes and evidence boundaries.",
  },
  {
    contentId: "A038",
    fa: "آزمون باقی‌مانده پروتئین روی ابزار پزشکی بازفرآوری‌شده: اصول، تفسیر و محدودیت‌ها",
    en: "Protein Residue Testing on Reprocessed Medical Instruments: Principles, Interpretation, and Limitations",
    faSlug: "A038-protein-residue-testing-fa",
    enSlug: "A038-protein-residue-testing-en",
    imported: true,
    faSeoTitle: "آزمون پروتئین باقیمانده روی ابزار پزشکی: روش‌ها و محدودیت‌ها",
    enSeoTitle: "Residual Protein Testing on Medical Instruments: Methods and Limits",
    faMarker: "آزمون باقی‌مانده پروتئین می‌تواند بخشی از ارزیابی پاک‌سازی ابزار پزشکی قابل استفاده مجدد باشد",
    enMarker: "Residual-protein testing can contribute to evaluation of cleaning for reusable medical devices",
  },
] as const;

const INTERNAL_EDITORIAL_ROOT = path.join(root, "editorial/knowledge/MANUS-005-006");
const MANUS_007_ROOT = path.join(root, "editorial/knowledge/MANUS-007");
const MANUS_008_ROOT = path.join(root, "editorial/knowledge/MANUS-008");
const MANUS_009_ROOT = path.join(root, "editorial/knowledge/MANUS-009");
const UNCHANGED_ARTICLES: Record<string, string> = {
  "src/content/articles/fa/A025-ethylene-oxide-sterilization-fa.md":
    "2309422ba79e61512602655415b6bd8b5550e997221994fbf1427e35095fe350",
  "src/content/articles/en/A025-ethylene-oxide-sterilization-en.md":
    "e357caab6b9693c8a65cd0de167b48c42b398f3a5c718800217caf7e6f00d84c",
};

type RawEntry = { relative: string; data: Record<string, any>; body: string };

function expandCitationNumbers(text: string): number[] {
  const numbers = new Set<number>();
  for (const match of text.matchAll(/\[([0-9][0-9,–\- ]*)\](?!\()/g)) {
    for (const rawPart of match[1].split(",")) {
      const part = rawPart.trim();
      if (/^\d+$/.test(part)) {
        numbers.add(Number(part));
        continue;
      }
      const range = part.match(/^(\d+)\s*[–-]\s*(\d+)$/);
      if (range) {
        for (let value = Number(range[1]); value <= Number(range[2]); value += 1) {
          numbers.add(value);
        }
      }
    }
  }
  return [...numbers].sort((a, b) => a - b);
}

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
  it("publishes consolidated MARGAL brush families and keeps the remaining MARGAL records as drafts", () => {
    const faProducts = parsedByContentId("products", "fa", productSchema);
    const enProducts = parsedByContentId("products", "en", productSchema);
    const brandFa = parsedByContentId("brands", "fa", brandSchema).get("margal");
    const brandEn = parsedByContentId("brands", "en", brandSchema).get("margal");
    expect(brandFa?.parsed.relationshipType).toBe("current_exclusive");
    expect(brandEn?.parsed.relationshipType).toBe("current_exclusive");
    for (const brand of [brandFa, brandEn]) {
      expect(brand?.parsed.status).toBe("published");
      expect(brand?.parsed.publicationApproved).toBe(true);
    }
    expect(isPubliclyVisible("brands", { id: "fa/margal", data: brandFa!.parsed })).toBe(true);
    expect(isPubliclyVisible("brands", { id: "en/margal", data: brandEn!.parsed })).toBe(true);

    const categoriesFa = parsedByContentId("categories", "fa", categorySchema);
    const categoriesEn = parsedByContentId("categories", "en", categorySchema);
    for (const removed of [
      "margal-single-use-colonoscope-cleaning-brush",
      "margal-reusable-colonoscope-cleaning-brush",
    ]) {
      expect(faProducts.has(removed)).toBe(false);
      expect(enProducts.has(removed)).toBe(false);
    }

    for (const expected of MARGAL_PRODUCTS) {
      const fa = faProducts.get(expected.contentId);
      const en = enProducts.get(expected.contentId);
      expect(fa, `missing Persian record for ${expected.contentId}`).toBeTruthy();
      expect(en, `missing English record for ${expected.contentId}`).toBeTruthy();
      for (const [locale, entry] of [
        ["fa", fa!],
        ["en", en!],
      ] as const) {
        const parsed = entry.parsed;
        expect(parsed.title).toBe(expected[locale]);
        expect(parsed.brand).toBe("margal");
        expect(parsed.category).toBe(expected.category);
        expect(parsed.originalLocale).toBe("fa");
        expect(parsed.isTranslation).toBe(locale === "en");
        if (expected.published) {
          expect(parsed.status).toBe("published");
          expect(parsed.publicationApproved).toBe(true);
          if (locale === "en") {
            expect(parsed.translationReviewStatus).toBe("approved");
            expect(entry.data.translationApproval?.sourceLocale).toBe("fa");
            expect(entry.data.translationApproval?.targetLocale).toBe("en");
            expect(entry.data.translationApproval?.approvedBy).toBe("Nikan Atrin Teb owner");
            expect(entry.data.translationApproval?.approvedAt).toBe("2026-12-21");
          } else {
            expect(parsed.translationReviewStatus).toBe("not_started");
            expect(entry.data.translationApproval).toBeUndefined();
          }
        } else {
          expect(parsed.status).toBe("draft");
          expect(parsed.publicationApproved).toBe(false);
          expect(parsed.translationReviewStatus).toBe("not_started");
          expect(entry.data.translationApproval).toBeUndefined();
        }
        // No invented identifiers, media, approvals or regulatory records.
        expect(parsed.images).toEqual([]);
        expect(parsed.documents).toEqual([]);
        expect(parsed.manufacturer).toBeUndefined();
        expect(parsed.commercialAvailability).toBeUndefined();
        expect(parsed.regulatoryVerification).toBeUndefined();
        expect(parsed.catalogueCode).toBeUndefined();
        expect(entry.relative.toLowerCase()).not.toMatch(/ref|gtin|irc|imd/);
        if ("confirmedFacts" in expected && expected.confirmedFacts) {
          expect(parsed.variants).toHaveLength(1);
          const variant = parsed.variants[0];
          expect(variant.ref).toBeUndefined();
          expect(Array.isArray(variant.technicalAttributes)).toBe(true);
          expect(variant.technicalAttributes.length).toBeGreaterThanOrEqual(3);
          const facts = JSON.stringify(variant.technicalAttributes);
          const isFa = locale === "fa";
          if (expected.contentId.includes("endoscope-cleaning-brush")) {
            expect(parsed.title).toContain(isFa ? "آندوسکوپی و کولونوسکوپی" : "endoscope and colonoscope");
            expect(parsed.title.toLowerCase()).toContain(isFa ? "دوطرفه" : "double-ended");
            expect(facts).toContain(isFa ? "۱٫۹ تا ۲ میلی‌متر" : "1.9–2 mm");
            expect(facts).toContain(isFa ? "۵ میلی‌متر" : "5 mm");
            expect(facts).toContain(isFa ? "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر" : "2300, 2500 and 2800 mm");
            expect(facts).toContain(isFa ? "دوطرفه" : "Double-ended");
            expect(facts).toContain(isFa ? "نایلون" : "Nylon");
            expect(facts).not.toContain(isFa ? "یک برس در هر جعبه" : "One brush per box");
            expect(facts).not.toContain(isFa ? "بسته‌بندی" : "Packaging");
            if (expected.contentId.includes("single-use")) {
              expect(facts).toContain(isFa ? "پلی‌پروپیلن و پلی‌آمید" : "Polypropylene and polyamide");
            } else {
              expect(facts).toContain(isFa ? "فولاد" : "Steel");
              expect(facts).toContain(isFa ? "تأیید نشده" : "not confirmed");
              expect(facts).not.toContain("Stainless steel");
            }
            expect(facts).not.toMatch(/2\.3|2\.5|2\.8|۲٫۳|۲٫۵|۲٫۸|30 s|>20|>150|20 µg|150 µg|sterilgut/i);
          } else {
            expect(facts).toContain("ProCheck-C");
            expect(facts).toContain(isFa ? "نه یکسان" : "not identical");
            expect(facts).toContain(isFa ? "۵۰ و ۱۰۰ واحد" : "50 and 100 units");
            expect(facts).not.toMatch(/30 s|>20|>150|20 µg|150 µg|sterilgut/i);
          }
        } else {
          expect(parsed.variants).toEqual([]);
        }
      }
      expect(categoriesFa.get(expected.category)?.parsed.status).toBe(expected.categoryPublished ? "published" : "draft");
      expect(categoriesEn.get(expected.category)?.parsed.status).toBe(expected.categoryPublished ? "published" : "draft");
      expect(
        isPubliclyVisible("products", { id: `fa/${expected.contentId}`, data: fa!.parsed }),
      ).toBe(expected.published);
      expect(
        isPubliclyVisible("products", { id: `en/${expected.contentId}`, data: en!.parsed }),
      ).toBe(expected.published);
    }
  });

  it("creates bilingual draft 4A catalogue pilot records with source-page evidence and no approvals", () => {
    const faProducts = parsedByContentId("products", "fa", productSchema);
    const enProducts = parsedByContentId("products", "en", productSchema);
    const brandFa = parsedByContentId("brands", "fa", brandSchema).get("4a");
    const brandEn = parsedByContentId("brands", "en", brandSchema).get("4a");
    for (const brand of [brandFa, brandEn]) {
      expect(brand?.parsed.relationshipType).toBe("current_nonexclusive");
      expect(brand?.parsed.status).toBe("published");
      expect(brand?.parsed.publicationApproved).toBe(true);
      expect(
        isPubliclyVisible("brands", { id: "fa/4a", data: brand!.parsed }),
      ).toBe(true);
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
        expect(category?.parsed.status).toBe("published");
        expect(category?.parsed.publicationApproved).toBe(true);
        expect(
          isPubliclyVisible("categories", { id: `${locale}/${categoryId}`, data: category!.parsed }),
        ).toBe(true);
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
        expect(parsed.status).toBe("published");
        expect(parsed.publicationApproved).toBe(true);
        expect(parsed.originalLocale).toBe("fa");
        expect(parsed.isTranslation).toBe(locale === "en");
        expect(parsed.catalogueCode).toBe(FOUR_A_CODES[expected.contentId]);
        if (locale === "en") {
          expect(parsed.translationReviewStatus).toBe("approved");
          expect(entry.data.translationApproval?.approvedBy).toBe("Nikan Atrin Teb owner");
          expect(entry.data.translationApproval?.approvedAt).toBe("2026-12-21");
        } else {
          expect(parsed.translationReviewStatus).toBe("not_started");
          expect(entry.data.translationApproval).toBeUndefined();
        }
        expect(parsed.sourceDocument).toContain("4A Medical Product Catalogue");
        expect(parsed.variants).toHaveLength(expected.variantCount);
        expect(parsed.images).toHaveLength(1);
        expect(parsed.images[0].publicationApproved).toBe(true);
        expect(parsed.images[0].url).toBe(`/media/products/4a/${expected.contentId}.webp`);
        expect(parsed.documents).toHaveLength(1);
        expect(parsed.documents[0].publicationApproved).toBe(false);
        expect(parsed.documents[0].url).toBe("/media/source/4A/4A_MedicalCatalogue_official.pdf");
        expect(parsed.regulatoryVerification?.status).toBe("owner_confirmed");
        expect(parsed.regulatoryVerification?.verifiedBy).toBe("Nikan Atrin Teb owner");
        expect(parsed.regulatoryVerification?.verifiedAt).toBe("2026-12-21");
        expect(parsed.regulatoryVerification?.notes).toMatch(locale === "fa" ? /تأیید مستقل/ : /not independent regulatory verification/);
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
        ).toBe(true);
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

  it("keeps all bilingual draft article records as drafts with no invented approvals", () => {
    const faArticles = parsedByContentId("articles", "fa", articleSchema);
    const enArticles = parsedByContentId("articles", "en", articleSchema);
    for (const expected of EDITORIAL_ARTICLES) {
      const fa = faArticles.get(expected.contentId);
      const en = enArticles.get(expected.contentId);
      expect(fa, `missing Persian article record ${expected.contentId}`).toBeTruthy();
      expect(en, `missing English article record ${expected.contentId}`).toBeTruthy();
      expect(EDITORIAL_ARTICLES.filter((article) => article.contentId === expected.contentId)).toHaveLength(1);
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
        expect(parsed.translationReviewStatus).toBe("not_started");
        // No fictional authors, reviewers, verified references, approvals or dates.
        expect(parsed.author).toBeUndefined();
        expect(parsed.reviewers).toEqual([]);
        expect(parsed.references).toEqual([]);
        expect(parsed.editorialApproval).toBeUndefined();
        expect(parsed.translationApproval).toBeUndefined();
        expect(parsed.publishedAt).toBeUndefined();
        expect(parsed.lastReviewedAt).toBeUndefined();
        expect(parsed.nextReviewAt).toBeUndefined();
        if (expected.imported) {
          expect(parsed.description).toBeTruthy();
          expect(parsed.seo?.description).toBe(parsed.description);
          expect(parsed.seo?.title).toBe(
            locale === "fa" ? expected.faSeoTitle : expected.enSeoTitle,
          );
          expect(parsed.seo?.keywords?.length ?? 0).toBeGreaterThan(0);
          expect(parsed.primarySearchIntent).toBeTruthy();
          expect(parsed.figures).toEqual([]);
          const body = entry.body;
          // A009/A065 use the exact period form; the Persian A021/A025 drafts
          // keep the supplied closing parenthesis punctuation verbatim.
          expect(body).toContain("DRAFT — NOT APPROVED FOR PUBLICATION");
          if (expected.contentId === "A009" || expected.contentId === "A065") {
            expect(body).toContain("DRAFT — NOT APPROVED FOR PUBLICATION.");
          }
          expect(body).toContain(locale === "fa" ? expected.faMarker : expected.enMarker);
          expect(body).toMatch(/^## /m);
          expect(body).toContain("### ");
          expect(body).toMatch(/^\|.*\|$/m);
          expect(body).toMatch(/^\[\d+\]: https?:\/\//m);
          expect(body).not.toContain("Suggested original scientific");
          expect(body).not.toContain("پیشنهاد شکل‌های علمی اصیل");
        } else {
          expect(parsed.seo).toBeUndefined();
          expect(parsed.figures).toEqual([]);
          expect(entry.body).toContain(locale === "fa" ? "طرح تحریریه —" : "Editorial plan —");
        }
        expect(
          isPubliclyVisible("articles", { id: `${locale}/${expected.contentId}`, data: parsed }, {
            authors: [],
          }),
        ).toBe(false);
      }
    }
  });

  it("prevents duplicate article IDs/routes, broken citations and invalid translation mappings", () => {
    const fa = readEntries("articles", "fa");
    const en = readEntries("articles", "en");
    const faIds = fa.map((entry) => entry.data.contentId);
    const enIds = en.map((entry) => entry.data.contentId);
    expect(new Set(faIds).size).toBe(faIds.length);
    expect(new Set(enIds).size).toBe(enIds.length);
    expect([...faIds].sort()).toEqual([...enIds].sort());
    expect([...faIds].sort()).toEqual(
      EDITORIAL_ARTICLES.map((article) => article.contentId).sort(),
    );

    for (const entries of [fa, en]) {
      const routes = entries.map((entry) => entry.relative);
      expect(new Set(routes).size).toBe(routes.length);
      for (const entry of entries) {
        const id = String(entry.data.contentId);
        const routeSlug = path.basename(entry.relative, ".md");
        expect(routeSlug.startsWith(`${id}-`), `${entry.relative} must keep its contentId prefix`).toBe(true);
        const definitions = [...entry.body.matchAll(/^\[(\d+)\]:\s*(\S+)(?:\s+"[^"]*")?\s*$/gm)];
        const numbers = definitions.map((match) => Number(match[1]));
        expect(new Set(numbers).size, `${entry.relative} has duplicate reference numbers`).toBe(numbers.length);
        for (const match of definitions) {
          expect(match[2], `${entry.relative} reference [${match[1]}] must use http(s)`).toMatch(/^https?:\/\//);
        }
        const withoutDefinitions = entry.body.replace(/^\[\d+\]:.*$/gm, "");
        const citations = expandCitationNumbers(withoutDefinitions);
        expect(
          citations.filter((number) => !numbers.includes(number)),
          `${entry.relative} cites missing reference numbers`,
        ).toEqual([]);
        // A002 preserves supplied reference [9] even though the supplied body
        // does not cite it; this remains an explicit editorial-review item.
        const preservedUncited = entry.relative.includes("/A002-") ? [9] : [];
        expect(
          numbers.filter((number) => !citations.includes(number) && !preservedUncited.includes(number)),
          `${entry.relative} defines uncited reference numbers`,
        ).toEqual([]);
      }
    }

    for (const expected of EDITORIAL_ARTICLES) {
      const faEntry = fa.find((entry) => entry.data.contentId === expected.contentId)!;
      const enEntry = en.find((entry) => entry.data.contentId === expected.contentId)!;
      expect(faEntry.data.locale).toBe("fa");
      expect(enEntry.data.locale).toBe("en");
      expect(faEntry.data.originalLocale).toBe("fa");
      expect(enEntry.data.originalLocale).toBe("fa");
      expect(faEntry.data.isTranslation).toBe(false);
      expect(enEntry.data.isTranslation).toBe(true);
      expect(faEntry.data.translationApproval).toBeUndefined();
      expect(enEntry.data.translationApproval).toBeUndefined();
      expect(faEntry.data.seo?.canonicalPath).toBeUndefined();
      expect(enEntry.data.seo?.canonicalPath).toBeUndefined();
      expect(path.basename(faEntry.relative).endsWith("-fa.md")).toBe(true);
      expect(path.basename(enEntry.relative).endsWith("-en.md")).toBe(true);
      expect(faEntry.data.title).toBe(expected.fa);
      expect(enEntry.data.title).toBe(expected.en);
    }
  });

  it("preserves the supplied source package, editorial notes and review findings without silent claim changes", () => {
    for (const [relative, expectedHash] of Object.entries(UNCHANGED_ARTICLES)) {
      const actual = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, relative))).digest("hex");
      expect(actual, `${relative} (A025) must stay unchanged`).toBe(expectedHash);
    }
    // A021 was revised from MANUS-010: reference labels 1–8 and 10–14 (13 refs),
    // duplicate [9] removed, [3] preserved and [14] added. A002 [9] stays open.
    const a021En = readEntries("articles", "en").find((entry) => entry.data.contentId === "A021");
    const a021Fa = readEntries("articles", "fa").find((entry) => entry.data.contentId === "A021");
    for (const entry of [a021En!, a021Fa!]) {
      expect(entry.body).toContain('[3]: https://www.iso.org/standard/88921.html');
      expect(entry.body).toContain('[14]: https://www.iso.org/standard/44954.html');
      expect(entry.body).not.toMatch(/^\[9\]:/m);
      expect(entry.body.match(/^\[\d+\]: https?:\/\//gm)?.length ?? 0).toBe(13);
    }

    // The internal editorial source directory keeps byte-for-byte originals,
    // source registers and specialist-review checklists outside public output.
    expect(fs.existsSync(path.join(INTERNAL_EDITORIAL_ROOT, "README-HANDOFF.md"))).toBe(true);
    expect(fs.existsSync(path.join(INTERNAL_EDITORIAL_ROOT, "evidence/MANUS-005-source-verification.csv"))).toBe(true);
    expect(fs.existsSync(path.join(INTERNAL_EDITORIAL_ROOT, "evidence/MANUS-006-source-verification.csv"))).toBe(true);
    expect(fs.existsSync(path.join(INTERNAL_EDITORIAL_ROOT, "evidence/MANUS-005-specialist-review.md"))).toBe(true);
    expect(fs.existsSync(path.join(INTERNAL_EDITORIAL_ROOT, "evidence/MANUS-006-specialist-review.md"))).toBe(true);
    const sums = fs.readFileSync(path.join(INTERNAL_EDITORIAL_ROOT, "SHA256SUMS.txt"), "utf8");
    const checksumLines = sums.trim().split(/\r?\n/);
    expect(checksumLines.length).toBe(13);
    for (const line of checksumLines) {
      const [expectedHash, relative] = line.trim().split(/\s+/, 2);
      const file = path.join(INTERNAL_EDITORIAL_ROOT, relative);
      expect(fs.existsSync(file), `${relative} must exist`).toBe(true);
      const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      expect(hash, `${relative} must match SHA256SUMS.txt`).toBe(expectedHash);
    }

    const manus005Ids = ["A009", "A021", "A025", "A065"];
    for (const expected of EDITORIAL_ARTICLES.filter(
      (article) => article.imported && manus005Ids.includes(article.contentId),
    )) {
      for (const locale of ["fa", "en"] as const) {
        const notePath = path.join(
          INTERNAL_EDITORIAL_ROOT,
          "editorial-notes",
          `${expected.contentId}-${locale}-illustration-notes.md`,
        );
        expect(fs.existsSync(notePath), `${notePath} must exist`).toBe(true);
        const note = fs.readFileSync(notePath, "utf8");
        expect(note).toContain("NOT APPROVED FOR PUBLICATION");
        expect(note).toContain(
          locale === "fa" ? "پیشنهاد شکل‌های علمی اصیل" : "Suggested original scientific illustrations",
        );
      }
    }

    // MANUS-007 holds the revised A009/A065 drafts and completed A012/A029 drafts.
    expect(fs.existsSync(path.join(MANUS_007_ROOT, "README.md"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_007_ROOT, "evidence/MANUS-007-source-verification.csv"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_007_ROOT, "evidence/MANUS-007-change-log.md"))).toBe(true);
    const sums007 = fs.readFileSync(path.join(MANUS_007_ROOT, "SHA256SUMS.txt"), "utf8");
    const checksumLines007 = sums007.trim().split(/\r?\n/);
    expect(checksumLines007.length).toBe(10);
    for (const line of checksumLines007) {
      const [expectedHash, relative] = line.trim().split(/\s+/, 2);
      const file = path.join(MANUS_007_ROOT, relative);
      expect(fs.existsSync(file), `${relative} must exist`).toBe(true);
      const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      expect(hash, `${relative} must match MANUS-007 SHA256SUMS.txt`).toBe(expectedHash);
    }
    for (const articleId of ["A009", "A012", "A029", "A065"]) {
      for (const locale of ["fa", "en"] as const) {
        const notePath = path.join(
          MANUS_007_ROOT,
          "editorial-notes",
          `${articleId}-${locale}-illustration-notes.md`,
        );
        expect(fs.existsSync(notePath), `${notePath} must exist`).toBe(true);
        const note = fs.readFileSync(notePath, "utf8");
        expect(note).toContain("NOT APPROVED FOR PUBLICATION");
        expect(note).toContain("MANUS-007");
        if (locale === "fa") {
          expect(note).toContain("پیشنهاد شکل‌های علمی اصیل");
        } else if (articleId === "A012" || articleId === "A029") {
          expect(note).toContain("Suggested original scientific figures");
        } else {
          expect(note).toContain("Suggested original scientific illustrations");
        }
      }
    }

    const reviewRecord = fs.readFileSync(path.join(root, "docs/KNOWLEDGE_DRAFT_REVIEW.md"), "utf8");
    expect(reviewRecord).toContain("README-HANDOFF.md");
    expect(reviewRecord).toContain("ISO/DIS 11138-6");
    expect(reviewRecord).toContain("[3]");
    expect(reviewRecord).toContain("[9]");
    expect(reviewRecord).toContain("specialist review");
    expect(reviewRecord).toContain("MANUS-007");
    expect(reviewRecord).toContain("MANUS-007-change-log.md");
    expect(reviewRecord).toContain("MANUS-007-source-verification.csv");
  });

  it("archives MANUS-008, preserves all 14 references and maps A001 related article IDs", () => {
    // The supplied pack is archived byte-for-byte under editorial/knowledge/MANUS-008/.
    expect(fs.existsSync(path.join(MANUS_008_ROOT, "README.md"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_008_ROOT, "README.txt"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_008_ROOT, "normalized/MANUS-008-source-verification.csv"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_008_ROOT, "normalized/MANUS-008-internal-links.csv"))).toBe(true);
    const sums008 = fs.readFileSync(path.join(MANUS_008_ROOT, "SHA256SUMS.txt"), "utf8");
    const checksumLines008 = sums008.trim().split(/\r?\n/);
    expect(checksumLines008.length).toBe(8);
    for (const line of checksumLines008) {
      const [expectedHash, relative] = line.trim().split(/\s+/, 2);
      const file = path.join(MANUS_008_ROOT, relative);
      expect(fs.existsSync(file), `${relative} must exist`).toBe(true);
      const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      expect(hash, `${relative} must match MANUS-008 SHA256SUMS.txt`).toBe(expectedHash);
    }

    // Normalized CSV keeps 14 numbered references, including distinct R14 rows
    // for citations [12] and [13].
    const register = fs.readFileSync(
      path.join(MANUS_008_ROOT, "normalized/MANUS-008-source-verification.csv"),
      "utf8",
    );
    const registerLines = register.trim().split(/\r?\n/);
    expect(registerLines.length).toBe(15);
    expect(registerLines.some((line) => line.includes("A001,[12],R14") && line.includes("11607-1"))).toBe(true);
    expect(registerLines.some((line) => line.includes("A001,[13],R14") && line.includes("70800.html"))).toBe(true);
    expect(registerLines.some((line) => line.includes("A001,[14],R19"))).toBe(true);

    const linksCsv = fs.readFileSync(
      path.join(MANUS_008_ROOT, "normalized/MANUS-008-internal-links.csv"),
      "utf8",
    );
    expect(linksCsv).toContain("A001,A002");
    expect(linksCsv).toContain("A001,A005");
    for (const target of ["A009", "A012", "A021", "A025", "A029", "A065"]) {
      expect(linksCsv).toContain(`A001,${target}`);
    }

    const faA001 = readEntries("articles", "fa").find((entry) => entry.data.contentId === "A001")!;
    const enA001 = readEntries("articles", "en").find((entry) => entry.data.contentId === "A001")!;
    for (const entry of [faA001, enA001]) {
      const definitions = [...entry.body.matchAll(/^\[(\d+)\]:\s*(\S+)/gm)];
      expect(definitions.map((match) => Number(match[1]))).toEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
      ]);
      expect(entry.body).toContain('[12]: https://www.iso.org/standard/11607-1');
      expect(entry.body).toContain('[13]: https://www.iso.org/standard/70800.html');
      expect(entry.data.relatedArticles).toEqual(["A009", "A012", "A021", "A025", "A029", "A065"]);
      expect(entry.data.relatedArticles).not.toContain("A002");
      expect(entry.data.relatedArticles).not.toContain("A005");
      expect(entry.body).not.toContain("Suggested original educational illustrations");
      expect(entry.body).not.toContain("پیشنهاد تصویرهای آموزشی اصیل");
    }

    // Nine completed bilingual pairs / 18 full drafts remain unpublished.
    const faArticles = readEntries("articles", "fa");
    const enArticles = readEntries("articles", "en");
    expect(faArticles).toHaveLength(9);
    expect(enArticles).toHaveLength(9);
    for (const entry of [...faArticles, ...enArticles]) {
      expect(entry.data.status).toBe("draft");
      expect(entry.data.publicationApproved).toBe(false);
      expect(entry.data.editorialStatus).toBe("draft");
      expect(entry.data.translationReviewStatus).toBe("not_started");
      expect(entry.body).not.toMatch(/^# /m);
      expect(entry.body).toContain("DRAFT — NOT APPROVED FOR PUBLICATION");
    }
  });

  it("archives MANUS-009, preserves 9 and 15 references and maps only existing related article IDs", () => {
    expect(fs.existsSync(path.join(MANUS_009_ROOT, "articles/A002-fa.md"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_009_ROOT, "evidence/MANUS-009-editorial-notes.md"))).toBe(true);
    expect(fs.existsSync(path.join(MANUS_009_ROOT, "PROMPT-020.md"))).toBe(false);
    const sums009 = fs.readFileSync(path.join(MANUS_009_ROOT, "SHA256SUMS.txt"), "utf8");
    const checksumLines009 = sums009.trim().split(/\r?\n/);
    expect(checksumLines009.length).toBe(7);
    for (const line of checksumLines009) {
      const [expectedHash, relative] = line.trim().split(/\s+/, 2);
      const file = path.join(MANUS_009_ROOT, relative);
      expect(fs.existsSync(file), `${relative} must exist`).toBe(true);
      const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      expect(hash, `${relative} must match MANUS-009 SHA256SUMS.txt`).toBe(expectedHash);
    }

    const register = fs.readFileSync(
      path.join(MANUS_009_ROOT, "evidence/MANUS-009-source-register.csv"),
      "utf8",
    );
    expect(register).toContain('"A002","A002-9"');
    expect(register).toContain('"A038","A038-15"');
    expect(register).toContain("Roadmap mapping only");

    const linksCsv = fs.readFileSync(
      path.join(MANUS_009_ROOT, "evidence/MANUS-009-internal-links.csv"),
      "utf8",
    );
    for (const futureTarget of ["A003", "A005", "A037", "A039", "A036", "A041"]) {
      expect(linksCsv).toContain(futureTarget);
    }

    for (const locale of ["fa", "en"] as const) {
      const a002 = readEntries("articles", locale).find((entry) => entry.data.contentId === "A002")!;
      const a038 = readEntries("articles", locale).find((entry) => entry.data.contentId === "A038")!;
      for (const [entry, expectedCount, preservedUncited] of [
        [a002, 9, [9]],
        [a038, 15, []],
      ] as const) {
        const definitions = [...entry.body.matchAll(/^\[(\d+)\]:\s*(\S+)(?:\s+"[^"]*")?\s*$/gm)];
        expect(definitions.map((match) => Number(match[1]))).toEqual(
          Array.from({ length: expectedCount }, (_, index) => index + 1),
        );
        for (const match of entry.body.matchAll(/^\[(\d+)\]:\s*(\S+)(.*)$/gm)) {
          expect(match[2]).toMatch(/^https?:\/\//);
          expect(match[3], "reference descriptions use supported quoted-title syntax").toMatch(/^\s+"[^"]+"\s*$/);
        }
        const bodyWithoutDefs = entry.body.replace(/^\[\d+\]:.*$/gm, "");
        const citations = expandCitationNumbers(bodyWithoutDefs);
        expect(
          definitions.map((match) => Number(match[1])).filter((number) => !citations.includes(number)),
        ).toEqual([...preservedUncited]);
        expect(entry.body).not.toContain("پیوندهای داخلی پیشنهادی");
        expect(entry.body).not.toContain("Suggested internal links");
        expect(entry.body).not.toContain("پیشنهاد شکل");
        expect(entry.body).not.toContain("Suggested original");
        expect(entry.body).not.toContain("**SEO title:**");
        expect(entry.body).not.toContain("**عنوان SEO:**");
        expect(entry.body).not.toMatch(/\]\((?:\/en)?\/articles\//);
        expect(entry.body).not.toMatch(/\]\((?:\/en)?\/products\//);
      }
      expect(a002.data.relatedArticles).toEqual(["A001", "A038"]);
      expect(a038.data.relatedArticles).toEqual(["A002"]);
      for (const futureTarget of ["A003", "A005", "A037", "A039", "A036", "A041"]) {
        expect(a002.data.relatedArticles).not.toContain(futureTarget);
        expect(a038.data.relatedArticles).not.toContain(futureTarget);
      }
      expect(a002.data.sourcesCheckedAt).toBe("2026-12-19");
      expect(a038.data.sourcesCheckedAt).toBe("2026-12-19");
    }
  });

  it("excludes the admin shell, draft knowledge routes and 404 from production indexing", () => {
    expect(existsInDist("admin")).toBe(false);
    expect(existsInDist("admin/index.html")).toBe(false);
    expect(existsInDist("admin/config.yml")).toBe(false);
    const sitemapText = fs
      .readdirSync(outDir)
      .filter((name) => /^sitemap.*\.xml$/.test(name))
      .map((name) => fs.readFileSync(path.join(outDir, name), "utf8"))
      .join("\n");
    for (const [page, token, canonical] of [
      ["contact/index.html", "/contact/", "https://ci-test.invalid/contact/"],
      ["en/contact/index.html", "/en/contact/", "https://ci-test.invalid/en/contact/"],
    ] as const) {
      const html = readDist(page);
      expect(html).toContain('content="index, follow"');
      expect(html).toContain(`rel="canonical" href="${canonical}"`);
      expect(html).toContain('rel="alternate"');
      expect(sitemapText).toContain(`ci-test.invalid${token}`);
    }
    for (const [page, token] of [
      ["knowledge/index.html", "/knowledge/"],
      ["en/knowledge/index.html", "/en/knowledge/"],
    ] as const) {
      const html = readDist(page);
      expect(html).toContain('content="noindex, nofollow"');
      expect(html).not.toContain('rel="alternate"');
      expect(sitemapText).not.toContain(`ci-test.invalid${token}`);
    }
    const notFound = readDist("404.html");
    expect(notFound).toContain('content="noindex, nofollow"');
    expect(notFound).toContain('rel="canonical" href="https://ci-test.invalid/404.html"');
    expect(sitemapText).not.toContain("ci-test.invalid/404");
    expect(existsInDist("fonts/inter-latin-400-normal.woff2")).toBe(true);
    expect(existsInDist("fonts/vazirmatn-arabic-400-normal.woff2")).toBe(true);
  });

  it("publishes only the approved launch catalogue and keeps drafts and private materials out of production", () => {
    const launchProductIds = [
      ...FOUR_A_PRODUCTS.map((product) => product.contentId),
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
    ];
    const draftProductIds = [
      "margal-surface-residual-protein-test",
      "margal-cannula-cleaning-brush",
      "margal-surgical-instrument-rust-silicate-remover",
      "margal-single-use-colonoscope-cleaning-brush",
      "margal-reusable-colonoscope-cleaning-brush",
    ];

    expect(existsInDist("products")).toBe(true);
    for (const id of launchProductIds) {
      expect(existsInDist(`products/${id}-fa/index.html`), `FA product ${id}`).toBe(true);
      expect(existsInDist(`en/products/${id}-en/index.html`), `EN product ${id}`).toBe(true);
    }
    for (const id of draftProductIds) {
      expect(existsInDist(`products/${id}-fa/index.html`), `draft FA product ${id}`).toBe(false);
      expect(existsInDist(`en/products/${id}-en/index.html`), `draft EN product ${id}`).toBe(false);
    }
    for (const categoryId of FOUR_A_CATEGORIES) {
      expect(existsInDist(`categories/${categoryId}-fa/index.html`)).toBe(true);
      expect(existsInDist(`en/categories/${categoryId}-en/index.html`)).toBe(true);
    }
    for (const categoryId of ["cleaning-verification", "surgical-instrument-maintenance"]) {
      expect(existsInDist(`categories/${categoryId}-fa/index.html`)).toBe(false);
      expect(existsInDist(`en/categories/${categoryId}-en/index.html`)).toBe(false);
    }
    for (const brandId of ["4a", "margal"]) {
      expect(existsInDist(`brands/${brandId}-fa/index.html`)).toBe(true);
      expect(existsInDist(`en/brands/${brandId}-en/index.html`)).toBe(true);
    }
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
    ]) {
      expect(existsInDist(asset), `${asset} must be published`).toBe(true);
    }
    for (const asset of [
      "media/source/4A/4A_MedicalCatalogue_official.pdf",
      "media/products/margal/margal-single-use-endoscope-cleaning-brush.webp",
      "media/products/margal/margal-reusable-endoscope-cleaning-brush.webp",
      "media/products/margal/margal-surface-residual-protein-test.webp",
      "media/products/margal/MARGAL-Concept.png",
    ]) {
      expect(existsInDist(asset), `${asset} must not enter public output`).toBe(false);
    }
    for (const article of EDITORIAL_ARTICLES) {
      expect(existsInDist(`articles/${article.faSlug}/index.html`)).toBe(false);
      expect(existsInDist(`en/articles/${article.enSlug}/index.html`)).toBe(false);
    }
    expect(existsInDist("editorial/knowledge/MANUS-005-006/README-HANDOFF.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-007/README.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-007/evidence/MANUS-007-change-log.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-008/README.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-008/articles/A001-en.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-009/articles/A002-en.md")).toBe(false);
    expect(existsInDist("editorial/knowledge/MANUS-009/evidence/MANUS-009-editorial-notes.md")).toBe(false);

    const text = allTextFiles(outDir);
    for (const id of launchProductIds) expect(text).toContain(id);
    for (const product of FOUR_A_PRODUCTS) {
      expect(text).toContain(product.fa);
      expect(text).toContain(product.en);
    }
    expect(text).toContain("برس شست‌وشوی دوطرفه آندوسکوپی و کولونوسکوپی یک‌بارمصرف");
    expect(text).toContain("Reusable double-ended endoscope and colonoscope cleaning brush");
    for (const id of draftProductIds) expect(text).not.toContain(id);
    for (const draftTitle of [
      "برس شست‌وشوی کانولا",
      "تست پروتئین باقیمانده سطوح",
      "رسوب‌شور زنگ و سیلیکات ابزار جراحی",
    ]) {
      expect(text).not.toContain(draftTitle);
    }
    for (const article of EDITORIAL_ARTICLES) {
      expect(text).not.toContain(article.contentId);
      for (const marker of [article.fa, article.en, article.faMarker, article.enMarker]) {
        expect(text).not.toContain(marker);
      }
    }
    for (const marker of [
      "DRAFT — NOT APPROVED FOR PUBLICATION",
      "Suggested original scientific illustrations",
      "پیشنهاد شکل‌های علمی اصیل",
      "Suggested original scientific figures",
      "MANUS-005",
      "MANUS-007-source-verification.csv",
      "MANUS-007-change-log.md",
      "MANUS-008",
      "MANUS-009",
      "Suggested original educational illustrations",
      "پیشنهاد تصویرهای آموزشی اصیل",
      "پیش‌نویس محصول خانواده",
      "پیش‌نویس خانواده رول",
      "Draft product record for the MARGAL",
      "Draft record for the 4A",
      "طرح تحریریه برای مقاله علمی",
      "Editorial plan for a scientific article",
      "MARGAL packaging concept",
      "طرح پیشنهادی بسته‌بندی مارگال",
      "preview-hero-photo",
      "preview-concept-study",
    ]) {
      expect(text).not.toContain(marker);
    }

    const catalogue = readDist("products/index.html");
    expect(catalogue).toContain("data-product-row");
    const match = catalogue.match(/<script[^>]*id="catalogue-data"[^>]*>([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const data = JSON.parse(match![1]) as { products: { contentId: string }[] };
    expect(data.products).toHaveLength(13);
    expect(new Set(data.products.map((product) => product.contentId))).toEqual(new Set(launchProductIds));
    for (const id of draftProductIds) expect(catalogue).not.toContain(id);

    const articlesFa = readDist("articles/index.html");
    const articlesEn = readDist("en/articles/index.html");
    expect(articlesFa).not.toContain("data-article-row");
    expect(articlesEn).not.toContain("data-article-row");
    expect(articlesFa).not.toContain("A009");
    expect(articlesEn).not.toContain("A009");
  });

  it("renders concise bilingual homepages without empty CTAs or draft links", () => {
    const fa = readDist("index.html");
    const en = readDist("en/index.html");
    const faCopy = {
      h1: "تجهیزات و ملزومات بخش استریل بیمارستانی",
      lead: "نیکان آترین طب از سال ۱۳۹۵ در تهران فعالیت می‌کند. تمرکز ما بر تأمین ملزومات شست‌وشو، بسته‌بندی و پایش فرایند استریلیزاسیون برای بیمارستان‌ها و مراکز درمانی است.",
      areas: ["شست‌وشوی ابزار", "بسته‌بندی", "پایش استریلیزاسیون"],
      examples: "برس‌های شست‌وشوی ابزار، رول‌های بسته‌بندی و نشانگرهای شیمیایی",
      about: "/about/",
      products: "/products/",
      contact: "/contact/",
      search: "/search/",
    };
    const enCopy = {
      h1: "Sterile processing supplies for hospitals",
      lead: "Based in Tehran, Nikan Atrin Teb supplies hospitals and healthcare facilities with products for cleaning, packaging and sterilization monitoring.",
      areas: ["Instrument cleaning", "Packaging", "Sterilization monitoring"],
      examples: "cleaning brushes, packaging rolls and chemical indicators",
      about: "/en/about/",
      products: "/en/products/",
      contact: "/en/contact/",
      search: "/en/search/",
    };
    for (const [html, copy] of [
      [fa, faCopy],
      [en, enCopy],
    ] as const) {
      expect(html).toContain(`<h1>${copy.h1}</h1>`);
      expect(html).toContain(copy.lead);
      expect(html).toContain('class="home-artwork"');
      expect(html).toContain('viewBox="0 0 600 540"');
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("brand-logo--hero");
      expect(html).not.toContain("hero-brand-logo");
      for (const area of copy.areas) expect(html).toContain(area);
      expect(html).toContain(copy.examples);
      expect(html).not.toContain("این سه حوزه بیانگر محدوده فعالیت شرکت هستند");
      expect(html).not.toContain("These areas describe the company");
      expect(html).not.toContain('class="home-expertise-index"');
      for (const id of ["expertise", "expertise-cleaning", "expertise-packaging", "expertise-monitoring"]) {
        expect(html).toContain(`id="${id}"`);
      }
      expect(html).toContain('class="home-roll home-roll--film"');
      expect(html).toContain('class="home-roll home-roll--paper"');
      expect(html).toContain('class="home-roll home-roll--film home-roll--film-blue"');
      expect(html).not.toMatch(/<svg class="home-artwork"[\s\S]*?<text/);
      expect(html).toContain('<a class="skip-link" href="#main">');
      expect(html).toContain('<main id="main" tabindex="-1">');
      expect(html).toContain('data-columns="4"');
      expect(html).toContain("matchMedia(`(min-width: 1024px)`)");
      expect(html).toContain("keydown");
      expect(html).toContain("Escape");
      expect(html).toContain(".focus()");
      expect(html).toContain('closest(`a`)');
      expect(html).toContain(`href="${copy.about}"`);
      expect(html).toContain(`href="${copy.search}"`);
      expect(html).toContain(`href="${copy.products}"`);
      expect(html).toContain(`href="${copy.contact}"`);
      expect(html).not.toContain('href="/standards/"');
      expect(html).not.toContain('href="/tools/"');
      expect(html).not.toContain('id="knowledge"');
      expect(html).toContain('id="products"');
      expect(html).toContain('id="brands"');
      expect(html).not.toContain("ISO 17665");
      expect(html).not.toContain("EN 556-1");
      expect(html).not.toContain("ISO 11135");
      expect(html).not.toContain("DRAFT");
      expect(html).not.toContain("MANUS");
      expect(html).not.toContain("A001");
      expect(html).not.toContain("پلتفرم");
      expect(html).not.toContain("platform");
      expect(html).not.toContain("development preview");
    }

    const assetsDir = path.join(outDir, "_astro");
    const cssFile = fs.readdirSync(assetsDir).find((name) => name.startsWith("BaseLayout.") && name.endsWith(".css"));
    expect(cssFile, "generated BaseLayout CSS bundle").toBeTruthy();
    const css = readDist(`_astro/${cssFile}`);
    for (const width of [640, 700, 768, 900, 960, 1024]) {
      expect(css, `conventional min-width ${width}px survived`).toContain(`@media (min-width:${width}px)`);
      expect(css, `no range syntax for ${width}px`).not.toContain(`@media (width>=${width}px)`);
    }
    for (const width of [359, 639]) {
      expect(css, `conventional max-width ${width}px survived`).toContain(`@media (max-width:${width}px)`);
    }
    expect(css).not.toContain("@media (width>=");
    expect(css).not.toContain("@media (width<=");
    const rule = (selector: string) => {
      const start = css.indexOf(`${selector}{`);
      expect(start, `rule ${selector}`).toBeGreaterThanOrEqual(0);
      const end = css.indexOf("}", start);
      return css.slice(start, end + 1);
    };
    const container = rule(".container");
    expect(container).toContain("margin-left:auto");
    expect(container).toContain("margin-right:auto");
    expect(container).toContain("padding-left:var(--space-6)");
    expect(container).toContain("padding-right:var(--space-6)");
    const skip = rule(".skip-link");
    expect(skip).toContain("clip:rect(0 0 0 0)");
    expect(skip).toContain("clip-path:inset(50%)");
    expect(skip).not.toContain("inset-inline-start:-9999px");
    const skipFocus = rule(".skip-link:focus");
    expect(skipFocus).toContain("clip:auto");
    expect(skipFocus).toContain("clip-path:none");
    expect(rule("html[dir=rtl] .skip-link:focus")).toContain("right:var(--space-4)");
    expect(css).toContain("@supports not (margin-inline-start:1px)");
    expect(rule("html[dir=rtl] .header-actions>*+*")).toContain("margin-right:var(--space-2)");
    expect(rule("html[dir=rtl] .home-hero-actions .btn+.btn")).toContain("margin-right:var(--space-3)");
    expect(css).toContain('grid-template-columns:repeat(2,minmax(0,1fr))');
    const supportsStart = css.indexOf("@supports not (margin-inline-start:1px){");
    expect(supportsStart).toBeGreaterThanOrEqual(0);
    let supportsDepth = 0;
    let supportsEnd = -1;
    for (let i = supportsStart; i < css.length; i += 1) {
      if (css[i] === "{") supportsDepth += 1;
      else if (css[i] === "}") {
        supportsDepth -= 1;
        if (supportsDepth === 0) {
          supportsEnd = i + 1;
          break;
        }
      }
    }
    const supports = css.slice(supportsStart, supportsEnd);
    expect(supports).toContain(".site-header .container{padding-top:var(--space-3);padding-bottom:var(--space-3)}");
    expect(supports).toContain(".site-footer{padding-top:var(--space-16);padding-bottom:var(--space-8)}");
    expect(supports).toContain(".home-hero{padding-top:max(3.5rem,min(7vw,6.5rem));padding-bottom:max(3rem,min(6vw,5.5rem))}");
    expect(supports).toContain(".section{padding-top:var(--space-20);padding-bottom:var(--space-20)}");
    expect(supports).toContain(".home-expertise{padding-top:max(3.5rem,min(6vw,6rem))}");
    expect(supports).toContain(".catalogue-masthead,.knowledge-masthead{padding-top:var(--space-10);padding-bottom:var(--space-12)}");
    expect(supports).toContain(".knowledge-section{padding-top:var(--space-16);padding-bottom:var(--space-16)}");
    expect(supports).toContain(".section--home{padding-top:max(3.5rem,min(7vw,5.5rem));padding-bottom:max(3.5rem,min(7vw,5.5rem))}");
  });

  it("keeps private Knowledge Center preview pages, terminology and script out of public output", () => {
    for (const rel of [
      "articles/fa-A001-sterilization-science.html",
      "articles/en-A001-sterilization-science.html",
      "articles/fa-A038-protein-residue-testing.html",
      "topics/fa-sterilization.html",
      "topics/en-cleaning.html",
      "products/fa.html",
      "products/en.html",
      "products/fa-margal-single-use-endoscope-cleaning-brush.html",
      "knowledge-preview.js",
      "knowledge-024/index.html",
    ]) {
      expect(existsInDist(rel), `private Knowledge preview file ${rel} leaked to dist`).toBe(false);
    }
    expect(fs.existsSync(path.join(root, "public/knowledge-preview.js"))).toBe(false);
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".html")) {
          const text = fs.readFileSync(full, "utf8");
          expect(text).not.toContain("class=\"kn-banner\"");
          expect(text).not.toContain("kn-mobile-nav");
          expect(text).not.toContain("knowledge-preview.js");
          expect(text).not.toContain("data-knowledge-search");
          expect(text).not.toContain("دانشنامه علمی بازفرآوری و استریلیزاسیون");
          expect(text).not.toContain("NIKAN Knowledge Center · private offline preview");
          expect(text).not.toContain("برس شست‌وشوی کانولا");
        }
      }
    };
    walk(outDir);
  });

  it("keeps private product-preview pages, mappings and MARGAL candidate photos out of public output", () => {
    const previewHtml = [
      "fa.html",
      ...FOUR_A_PRODUCTS.map((product) => `fa-${product.contentId}.html`),
      ...MARGAL_PRODUCTS.map((product) => `fa-${product.contentId}.html`),
    ];
    for (const rel of previewHtml) expect(existsInDist(rel), `preview file ${rel} leaked to dist`).toBe(false);
    expect(existsInDist("products-022/index.html")).toBe(false);
    expect(existsInDist("products-023/index.html")).toBe(false);
    expect(existsInDist("_astro/preview-data.mjs")).toBe(false);
    for (const name of [
      "margal-single-use-endoscope-cleaning-brush.webp",
      "margal-reusable-endoscope-cleaning-brush.webp",
      "margal-surface-residual-protein-test.webp",
      "4A-Flat-Reels.png",
      "MARGAL-Concept.png",
    ]) {
      expect(fs.existsSync(path.join(root, "public", name))).toBe(false);
    }
    expect(fs.existsSync(path.join(root, "public/media"))).toBe(false);
    const privateHashes = new Set([
      "e413d3b1f3c6747ebd3750ab0ed9a64ed762300a0fec1c3697094ff18f1faad2",
      "d54608197ea4bd408a8a7fa28282769426bff7a43566837b6269cf1e9b9731b4",
      "4ba907b22f9837f1fb8df67a6ebe953bb771806733d0d42c72c69371146c2ee4",
      "956a592dc51883a76dbc2dd1b522304aa4c4b3cdd459accba81b464b56497850",
      "b903fdc6a86bd391f2f179a5c727f1c0be0dd45b17ffd0a888b43bc63e5bbf2f",
    ]);
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else {
          const hash = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
          expect(privateHashes.has(hash), `private preview image leaked: ${path.relative(outDir, full)}`).toBe(false);
          if (entry.name.endsWith(".html")) {
            const text = fs.readFileSync(full, "utf8");
            expect(text).not.toContain("class=\"preview-banner\"");
            expect(text).not.toContain("مشاهده مجموعه ۵ محصولی");
            expect(text).not.toContain("Five products for review");
            expect(text).not.toContain("preview-hero-photo");
            expect(text).not.toContain("preview-concept-study");
            expect(text).not.toContain("MARGAL packaging concept");
            expect(text).not.toContain("طرح پیشنهادی بسته‌بندی مارگال");
          }
        }
      }
    };
    walk(outDir);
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

  it("builds the production search index from approved public catalogue records only", () => {
    const launchProductIds = [
      ...FOUR_A_PRODUCTS.map((product) => product.contentId),
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
    ];
    const draftProductIds = [
      "margal-surface-residual-protein-test",
      "margal-cannula-cleaning-brush",
      "margal-surgical-instrument-rust-silicate-remover",
      "margal-single-use-colonoscope-cleaning-brush",
      "margal-reusable-colonoscope-cleaning-brush",
    ];
    for (const locale of ["fa", "en"] as const) {
      const raw = readDist(`search-index/${locale}.json`);
      const index = JSON.parse(raw) as { total: number; records: unknown[]; locale: string };
      expect(index.locale).toBe(locale);
      expect(index.total).toBe(19);
      expect(index.records).toHaveLength(19);
      for (const id of launchProductIds) expect(raw).toContain(id);
      for (const id of draftProductIds) expect(raw).not.toContain(id);
      for (const expected of ["brand:4a", "brand:margal", "category:cleaning-brushes"]) {
        expect(raw).toContain(expected);
      }
      for (const expected of [...MARGAL_PRODUCTS, ...FOUR_A_PRODUCTS, ...EDITORIAL_ARTICLES]) {
        if (launchProductIds.includes(expected.contentId as string)) continue;
        expect(raw).not.toContain(expected.contentId);
      }
      for (const article of EDITORIAL_ARTICLES) {
        expect(raw).not.toContain(article.contentId);
        expect(raw).not.toContain(article.fa);
        expect(raw).not.toContain(article.en);
        expect(raw).not.toContain(article.faMarker);
        expect(raw).not.toContain(article.enMarker);
      }
      for (const marker of [
        "MANUS-005",
        "MANUS-006",
        "MANUS-007",
        "MANUS-009",
        "DRAFT — NOT APPROVED FOR PUBLICATION.",
        "Suggested original scientific illustrations",
        "Suggested original scientific figures",
        "پیش‌نویس محصول خانواده",
        "پیش‌نویس خانواده رول",
        "Draft product record for the MARGAL",
        "Draft record for the 4A",
      ]) {
        expect(raw).not.toContain(marker);
      }
      expect(raw).toContain("4ASAT1950");
      expect(raw).toContain("4AC5INT");
    }

    for (const pathName of ["search/index.html", "en/search/index.html"]) {
      const page = readDist(pathName);
      expect(page).toContain("data-search-experience");
      expect(page).toContain('role="search"');
      expect(page).toContain('content="index, follow"');
      expect(page).toContain('rel="canonical"');
      for (const id of draftProductIds) expect(page).not.toContain(id);
      for (const expected of EDITORIAL_ARTICLES) expect(page).not.toContain(expected.contentId);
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
