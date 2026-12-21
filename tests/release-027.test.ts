import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { buildQuotationSummary } from "../src/lib/catalogue";
import {
  company,
  mailtoUrl,
  quotationMessage,
  quotationSubject,
  telHref,
  whatsappUrl,
} from "../src/lib/company";

const root = process.cwd();

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function frontmatter(rel: string): Record<string, any> {
  const text = read(rel);
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`Missing frontmatter: ${rel}`);
  return parse(match[1]) as Record<string, any>;
}

function productFiles(locale: "fa" | "en"): string[] {
  return fs
    .readdirSync(path.join(root, "src/content/products", locale))
    .filter((name) => name.endsWith(".md"))
    .sort();
}

describe("PROMPT-027 confirmed company information and quotation links", () => {
  it("records the confirmed company details without invented values", () => {
    expect(company.nameFa).toBe("نیکان آترین طب");
    expect(company.nameEn).toBe("NIKAN ATRIN TEB");
    expect(company.establishedFa).toBe("۱۳۹۵");
    expect(company.domain).toBe("https://nikanatrinteb.ir");
    expect(company.phone).toBe("+982188888235");
    expect(company.email).toBe("info@nikanatrinteb.ir");
    expect(company.whatsapp).toBe("+989122864678");
    expect(company.addressFa).toContain("تهران، شهرک غرب، بلوار مهستان، کوچه هوافضا، پژوهشگاه هوافضا");
    expect(company.addressEn).toBe(
      "Aerospace Research Institute, Aerospace Alley, Mahestan Boulevard, Shahrak-e Gharb, Tehran, Iran",
    );
    expect(company.salesModelEn).toBe("Request for quotation");
    expect(company.hostingProvider).toBe("NetAfraz");
  });

  it("builds product-specific WhatsApp and email quotation links", () => {
    expect(telHref).toBe("tel:+982188888235");
    const wa = whatsappUrl(quotationMessage("en", { title: "4A Type 4 Steam Chemical Indicators", codes: ["4AC4"] }));
    expect(wa.startsWith("https://wa.me/989122864678?text=")).toBe(true);
    const decoded = decodeURIComponent(wa.split("text=")[1]);
    expect(decoded).toContain("4A Type 4 Steam Chemical Indicators");
    expect(decoded).toContain("4AC4");
    const fa = quotationMessage("fa", { title: "برس شست‌وشوی کانولا" });
    expect(fa).toContain("برس شست‌وشوی کانولا");
    expect(quotationSubject("en", { title: "Test", codes: ["X1"] })).toContain("X1");
    const mail = mailtoUrl(quotationSubject("fa", { title: "تست" }), "body");
    expect(mail.startsWith("mailto:info@nikanatrinteb.ir?")).toBe(true);
    expect(decodeURIComponent(mail)).toContain("تست");
  });

  it("uses the confirmed company data in pages, header/footer, structured data and settings", () => {
    const contactFa = read("src/pages/contact/index.astro");
    const contactEn = read("src/pages/en/contact/index.astro");
    for (const source of [contactFa, contactEn]) {
      expect(source).toContain("lib/company");
      expect(source).toContain("whatsappUrl");
      expect(source).toContain("telHref");
      expect(source).toContain("mailtoUrl");
      expect(source).not.toContain("<form");
      expect(source).not.toContain("noindex");
    }
    const header = read("src/components/SiteHeader.astro");
    const footer = read("src/components/SiteFooter.astro");
    expect(header).toContain("lib/company");
    expect(footer).toContain("lib/company");
    expect(footer).toContain("company.addressFa");
    expect(footer).toContain("company.addressEn");

    const structured = read("src/lib/structured-data.ts");
    expect(structured).toContain("company.nameFa");
    expect(structured).toContain("company.nameEn");
    expect(structured).toContain("foundingDate");
    expect(structured).toContain("company.phone");
    expect(structured).toContain("company.email");
    expect(structured).toContain("company.addressEn");
    expect(read("src/layouts/BaseLayout.astro")).toContain("organizationSchema");

    const site = read("src/content/settings/site.yml");
    expect(site).toContain("NIKAN ATRIN TEB");
    expect(site).toContain("info@nikanatrinteb.ir");
  });

  it("passes confirmed catalogue codes into direct quote links and the quotation list", () => {
    expect(read("src/lib/catalogue-content.ts")).toContain("catalogueCode: data.catalogueCode");
    const summary = buildQuotationSummary("en", [
      {
        productId: "4a-steam-type4-indicator",
        slug: "4a-steam-type4-indicator-en",
        locale: "en",
        title: "4A Type 4 Steam Chemical Indicators",
        catalogueCode: "4AC4",
        quantity: 1,
      },
    ]);
    expect(summary).toContain("Code: 4AC4");
    const faSummary = buildQuotationSummary("fa", [
      {
        productId: "4a-steam-type4-indicator",
        slug: "4a-steam-type4-indicator-fa",
        locale: "fa",
        title: "شاخص‌های شیمیایی بخار نوع ۴",
        catalogueCode: "4AC4",
        quantity: 1,
      },
    ]);
    expect(faSummary).toContain("کد: 4AC4");
    expect(read("src/components/ProductDetailView.astro")).toContain("data-catalogue-code");
    expect(read("src/components/ProductCard.astro")).toContain("data-catalogue-code");
    expect(read("src/scripts/catalogue-client.ts")).toContain("dataset.catalogueCode");
  });

  it("product quote UI includes WhatsApp and telephone/email alternatives without forms", () => {
    const detail = read("src/components/ProductDetailView.astro");
    const card = read("src/components/ProductCard.astro");
    const basket = read("src/components/QuotationBasket.astro");
    expect(detail).toContain("whatsappUrl");
    expect(detail).toContain("quotationCodes");
    expect(detail).toContain("telHref");
    expect(detail).toContain("mailtoUrl");
    expect(card).toContain("whatsappUrl");
    expect(card).toContain("quotationMessage");
    expect(basket).toContain("whatsappUrl");
    expect(read("src/scripts/catalogue-client.ts")).toContain("whatsappUrl");
  });
});

describe("PROMPT-027 launch catalogue and preserved drafts", () => {
  it("publishes 13 bilingual launch families and keeps 3 MARGAL records as drafts", () => {
    for (const locale of ["fa", "en"] as const) {
      const files = productFiles(locale);
      expect(files).toHaveLength(16);
      const records = files.map((name) => frontmatter(`src/content/products/${locale}/${name}`));
      const published = records.filter((r) => r.status === "published" && r.publicationApproved === true);
      const drafts = records.filter((r) => r.status === "draft" && r.publicationApproved === false);
      expect(published).toHaveLength(13);
      expect(drafts).toHaveLength(3);
      expect(published.filter((r) => r.brand === "4a" && r.contentId.startsWith("4a-"))).toHaveLength(11);
      expect(published.filter((r) => r.brand === "margal")).toHaveLength(2);
      expect(drafts.map((r) => r.contentId).sort()).toEqual([
        "margal-cannula-cleaning-brush",
        "margal-surface-residual-protein-test",
        "margal-surgical-instrument-rust-silicate-remover",
      ]);
      for (const rec of published.filter((r) => r.brand === "4a")) {
        expect(rec.regulatoryVerification?.status).toBe("owner_confirmed");
        const serialized = JSON.stringify(rec.regulatoryVerification);
        expect(serialized).toContain(locale === "en" ? "not independent" : "مستقل");
        expect(serialized).toContain("IRC");
        expect(serialized).not.toMatch(/\bIRC\s*[:\-]?\s*\d+/i);
      }
      for (const rec of drafts) {
        expect(rec.brand).toBe("margal");
      }
    }
    for (const slug of [
      "margal-single-use-colonoscope-cleaning-brush",
      "margal-reusable-colonoscope-cleaning-brush",
    ]) {
      expect(fs.existsSync(path.join(root, `src/content/products/fa/${slug}-fa.md`))).toBe(false);
      expect(fs.existsSync(path.join(root, `src/content/products/en/${slug}-en.md`))).toBe(false);
    }
    expect(frontmatter("src/content/products/fa/margal-cannula-cleaning-brush-fa.md").title).toBe(
      "برس شست‌وشوی کانولا",
    );
  });

  it("records confirmed catalogue codes and owner-confirmed 4A regulatory scope only", () => {
    const codes: Record<string, string> = {
      "4a-autoclave-tapes": "",
      "4a-ethylene-oxide-indicator": "4AEOI",
      "4a-formaldehyde-indicator": "4AFOI",
      "4a-hydrogen-peroxide-indicator": "4API",
      "4a-steam-type4-indicator": "4AC4",
      "4a-steam-type5-indicator": "4AC5",
      "4a-steam-type5-integrator": "4AC5INT",
      "4a-steam-type6-indicator": "",
      "4a-sterilization-flat-reel": "4AFR",
      "4a-sterilization-gusset-reel": "4AGR",
      "4a-tyvek-reel": "4ATR",
    };
    for (const [slug, code] of Object.entries(codes)) {
      for (const locale of ["fa", "en"] as const) {
        const rec = frontmatter(`src/content/products/${locale}/${slug}-${locale}.md`);
        if (code) expect(rec.catalogueCode).toBe(code);
        else expect(rec.catalogueCode ?? "").toBe("");
        expect(rec.category).not.toBe("biological-indicators");
      }
    }
    const schema = read("src/content-schemas.ts");
    expect(schema).toContain("catalogueCode");
    expect(schema).toContain("owner_confirmed");
    const cms = read("public/admin/config.yml");
    expect(cms).toContain("catalogueCode");
    expect(cms).toContain("owner_confirmed");
  });

  it("publishes only supported consolidated MARGAL brush facts", () => {
    const singleFa = frontmatter("src/content/products/fa/margal-single-use-endoscope-cleaning-brush-fa.md");
    const singleEn = frontmatter("src/content/products/en/margal-single-use-endoscope-cleaning-brush-en.md");
    const reusableFa = frontmatter("src/content/products/fa/margal-reusable-endoscope-cleaning-brush-fa.md");
    const reusableEn = frontmatter("src/content/products/en/margal-reusable-endoscope-cleaning-brush-en.md");

    expect(singleFa.title).toContain("دوطرفه");
    expect(singleFa.title).toContain("یک‌بارمصرف");
    expect(singleEn.title.toLowerCase()).toContain("double-ended");
    expect(reusableFa.title).toContain("دوطرفه");
    expect(reusableFa.title).toContain("قابل استفاده مجدد");
    expect(reusableEn.title.toLowerCase()).toContain("double-ended");

    const singleEnAttrs = JSON.stringify(singleEn.variants);
    expect(singleEnAttrs).toContain("2300, 2500 and 2800 mm");
    expect(singleEnAttrs).toContain("1.9–2 mm");
    expect(singleEnAttrs).toContain("5 mm");
    expect(singleEnAttrs.toLowerCase()).toContain("nylon");
    expect(singleEnAttrs.toLowerCase()).toContain("polypropylene");
    expect(singleEnAttrs.toLowerCase()).toContain("polyamide");
    const singleFaAttrs = JSON.stringify(singleFa.variants);
    expect(singleFaAttrs).toContain("۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر");
    expect(singleFaAttrs).toContain("۱٫۹ تا ۲ میلی‌متر");
    expect(singleFaAttrs).toContain("۵ میلی‌متر");
    expect(singleFaAttrs).toContain("نایلون");
    expect(singleFaAttrs).toContain("پلی‌پروپیلن و پلی‌آمید");
    for (const rec of [reusableFa, reusableEn, singleFa, singleEn]) {
      expect(rec.status).toBe("published");
      expect(rec.publicationApproved).toBe(true);
      expect(JSON.stringify(rec.variants)).not.toMatch(/package quantity|تعداد در بسته|stainless steel shaft|شفت استیل ضدزنگ/i);
      expect(rec.images ?? []).toHaveLength(0);
    }
    const reusableEnAttributes = JSON.stringify(reusableEn.variants);
    expect(reusableEnAttributes).toContain("Steel (stainless steel not confirmed)");
    expect(reusableEnAttributes).not.toContain('"Stainless steel"');

    expect(fs.existsSync(path.join(root, "src/pages/products"))).toBe(true);
    expect(frontmatter("src/content/products/en/margal-reusable-endoscope-cleaning-brush-en.md").translationApproval.approvedBy).toBe(
      "Nikan Atrin Teb owner",
    );
  });

  it("keeps all nine bilingual article pairs and roadmap unpublished", () => {
    const articleDir = path.join(root, "src/content/articles");
    const files = fs
      .readdirSync(path.join(articleDir, "fa"))
      .concat(fs.readdirSync(path.join(articleDir, "en")))
      .filter((f) => f.endsWith(".md"));
    expect(files.length).toBe(18);
    for (const locale of ["fa", "en"] as const) {
      for (const name of fs.readdirSync(path.join(articleDir, locale)).filter((f) => f.endsWith(".md"))) {
        const rec = frontmatter(`src/content/articles/${locale}/${name}`);
        expect(rec.status).toBe("draft");
        expect(rec.publicationApproved).toBe(false);
      }
    }
    expect(read("docs/KNOWLEDGE_DRAFT_REVIEW.md").length).toBeGreaterThan(100);
  });

  it("keeps draft categories and draft brand/category gates consistent", () => {
    for (const locale of ["fa", "en"] as const) {
      const files = fs.readdirSync(path.join(root, "src/content/categories", locale)).filter((f) => f.endsWith(".md"));
      const published = files
        .map((f) => frontmatter(`src/content/categories/${locale}/${f}`))
        .filter((r) => r.status === "published" && r.publicationApproved === true)
        .map((r) => r.contentId)
        .sort();
      expect(published).toEqual([
        "chemical-indicators",
        "cleaning-brushes",
        "sterilization-indicator-tapes",
        "sterilization-packaging",
      ]);
    }
  });
});

describe("PROMPT-027 production SEO, 404 and private deployment materials", () => {
  it("has a bilingual noindex custom 404 excluded from sitemap and admin blocked", () => {
    const page404 = read("src/pages/404.astro");
    expect(page404).toContain('canonicalPath="/404.html"');
    expect(page404).toContain("noindex");
    expect(page404).toContain("صفحه پیدا نشد");
    expect(page404).toContain("Page not found");
    expect(read("src/pages/robots.txt.ts")).toContain("Disallow: /admin/");
    const astroConfig = read("astro.config.mjs");
    expect(astroConfig).not.toContain('"/contact/"');
    expect(astroConfig).toContain("404");
  });

  it("provides the Persian NetAfraz guide covering every required topic without invented credentials", () => {
    const guide = read("editorial/release-027/netafraz-deployment-guide-fa.md");
    for (const term of [
      "NIKAN-Hosting-027.zip",
      "اتصال دامنه",
      "DNS",
      "Document Root",
      "آپلود و استخراج",
      "HTTPS",
      "SSL",
      "تغییر مسیرها",
      "Redirects",
      "ایمیل",
      "پشتیبان‌گیری",
      "Rollback",
      "Google Search Console",
      "به‌روزرسانی‌های بعدی",
      "info@nikanatrinteb.ir",
      "https://nikanatrinteb.ir",
      "Node.js",
    ]) {
      expect(guide).toContain(term);
    }
    expect(guide).not.toMatch(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
    expect(guide).not.toMatch(/password\s*[:=]/i);
    expect(guide).toContain("حدس نمی‌زند");
  });

  it("includes private approval checklist identifying launch and draft records", () => {
    const checklist = read("editorial/release-027/release-approval-checklist.md");
    expect(checklist).toContain("RELEASE CANDIDATE");
    expect(checklist).toContain("FINAL OWNER APPROVAL REQUIRED");
    expect(checklist).toContain("4AFR");
    expect(checklist).toContain("4AC5INT");
    expect(checklist).toContain("margal-surface-residual-protein-test");
    expect(checklist).toContain("margal-cannula-cleaning-brush");
    expect(checklist).toContain("margal-surgical-instrument-rust-silicate-remover");
    expect(checklist).toContain("not independent regulatory verification");
    expect(checklist).toContain("not in `dist/` or the hosting ZIP");
    expect(checklist).toContain("nine bilingual");
  });
});
