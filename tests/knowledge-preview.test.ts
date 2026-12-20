import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  CANONICAL_PERSIAN_TERMS,
  KNOWLEDGE_ARTICLE_SLUGS,
  verifyKnowledgePreview,
} from "../scripts/verify-knowledge-preview.mjs";
import {
  KNOWLEDGE_COPY,
  KNOWLEDGE_PRODUCTS,
  KNOWLEDGE_PREVIEW_LOCALES,
  PREVIEW_ARTICLE_IDS,
  RELATED_PRODUCTS_BY_ARTICLE,
  TERMINOLOGY_TERMS,
  TOPIC_CATEGORIES,
  articlePageSlug,
  getRelatedArticleIdsForProduct,
  getRelatedProductSlugs,
  loadPreviewArticles,
} from "../editorial/knowledge/preview-data.mjs";
import { renderArticleBody } from "../editorial/knowledge/markdown.mjs";

const root = process.cwd();
const tmpRoot = path.join(root, "tests/.tmp-knowledge-preview");
const outDir = path.join(tmpRoot, "knowledge-024");
const scriptPath = path.join(root, "scripts/knowledge-preview.mjs");
const configPath = path.join(root, "editorial/knowledge-preview/astro.config.mjs");

// Scientific text, tables, FAQs, limitations, references and draft metadata
// of the nine bilingual pairs must stay byte-for-byte unchanged in PROMPT-024.
const ARTICLE_HASHES: Record<string, string> = {
  "src/content/articles/fa/A001-sterilization-science-fa.md":
    "ac71ae9aa01bc791421de0fcbcf1defaa6097af1c327eb3d40f6ed343941226a",
  "src/content/articles/fa/A002-cleaning-disinfection-sterilization-fa.md":
    "943ec4af1f0b56addaf5f2bbfd25b74c9298b676816b12398e697261fab48051",
  "src/content/articles/fa/A009-chemical-indicators-types-1-6-fa.md":
    "641f7d9c2fe2f0118169c25c554bc8c55b2b1e4a6dc0570252a08080ef8a9f21",
  "src/content/articles/fa/A012-chemical-vs-biological-indicators-fa.md":
    "e46263de2a2ae85b7582243451f19eb9f6c364b03e7bd2447d993b988dee916b",
  "src/content/articles/fa/A021-vaporized-hydrogen-peroxide-sterilization-fa.md":
    "3a4f1674d6a90016ed232094f73dfe0ff2540bf2c8fdc20237f5cf87dfebd2dd",
  "src/content/articles/fa/A025-ethylene-oxide-sterilization-fa.md":
    "2309422ba79e61512602655415b6bd8b5550e997221994fbf1427e35095fe350",
  "src/content/articles/fa/A029-bowie-dick-testing-fa.md":
    "856bde5fccb1dc7a0007039690e4fcce61ba61ee7277682fe07e147cac7560d2",
  "src/content/articles/fa/A038-protein-residue-testing-fa.md":
    "231d8b3ecb0c20e8a24296a6af904ef27baf3247ae5592f8b5ed2ef609453b4e",
  "src/content/articles/fa/A065-type-4-vs-type-5-vs-type-6-indicators-fa.md":
    "feb806ded54630e12b3be109a9ee88577646385992c652eb3888b274af4e9d2d",
  "src/content/articles/en/A001-sterilization-science-en.md":
    "42a9cf820d8aa0faa36336621cb46d69c0f31654e0ccbf635141ae76378498d6",
  "src/content/articles/en/A002-cleaning-disinfection-sterilization-en.md":
    "a7e9b5f4d8eac2baca493be01531ebf83f9b8704a5124ba218a616f2eef03311",
  "src/content/articles/en/A009-chemical-indicators-types-1-6-en.md":
    "4478a906bccb5f246321df502bb04118f04bd0cca2b9b8bf67988d3033333192",
  "src/content/articles/en/A012-chemical-vs-biological-indicators-en.md":
    "8ddf0961a3f6d0550ba810bbda5bde0cc6da77e8ab3329ddedd3177521f48791",
  "src/content/articles/en/A021-vaporized-hydrogen-peroxide-sterilization-en.md":
    "c1836ca655af10b1ad4ae74cc6ae31a9e24fae695f5216ffc8c172c04de7c3e6",
  "src/content/articles/en/A025-ethylene-oxide-sterilization-en.md":
    "e357caab6b9693c8a65cd0de167b48c42b398f3a5c718800217caf7e6f00d84c",
  "src/content/articles/en/A029-bowie-dick-testing-en.md":
    "1dbec3a0dc79ae2588916ccecb2faf9b4851a979091d4601334570da260bf669",
  "src/content/articles/en/A038-protein-residue-testing-en.md":
    "a21aca5fdf7c01890a45d7ab7cb196cb1018955e8cdb16a67139d7cf200a687a",
  "src/content/articles/en/A065-type-4-vs-type-5-vs-type-6-indicators-en.md":
    "3b87ba9daa7db0228e6a7f0876ca9cf8f56dda08a32de1951da7eef9b7b1ca3d",
};

function sha256(file: string) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readOut(rel: string) {
  return fs.readFileSync(path.join(outDir, rel), "utf8");
}

describe("private bilingual Knowledge Center preview (PROMPT-024)", () => {
  beforeAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    const result = spawnSync(process.execPath, [scriptPath], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        KNOWLEDGE_PREVIEW_OUT_DIR: outDir,
        KNOWLEDGE_PREVIEW_SKIP_ZIP: "1",
      },
      timeout: 180000,
    });
    if (result.status !== 0) {
      throw new Error(
        `Private Knowledge Center preview build failed (${result.status}).\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`,
      );
    }
  }, 210000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("preserves all nine bilingual article pairs, scientific text and draft safeguards", () => {
    for (const [rel, expectedHash] of Object.entries(ARTICLE_HASHES)) {
      const full = path.join(root, rel);
      expect(fs.existsSync(full), `${rel} exists`).toBe(true);
      expect(sha256(full), `${rel} must remain unchanged`).toBe(expectedHash);
    }
    const articles = loadPreviewArticles();
    expect(articles).toHaveLength(18);
    expect([...new Set(articles.map((entry: any) => entry.id))].sort()).toEqual(
      [...PREVIEW_ARTICLE_IDS].sort(),
    );
    expect(PREVIEW_ARTICLE_IDS).toHaveLength(9);
    expect(KNOWLEDGE_ARTICLE_SLUGS).toHaveLength(9);
    for (const article of articles) {
      expect(article.data.status).toBe("draft");
      expect(article.data.publicationApproved).toBe(false);
      expect(article.data.editorialStatus).toBe("draft");
      expect(article.data.translationReviewStatus).toBe("not_started");
      expect(article.data.originalLocale).toBe("fa");
      expect(article.data.author).toBeUndefined();
      expect(article.data.reviewers ?? []).toEqual([]);
      expect(article.data.figures).toEqual([]);
      expect(article.data.editorialApproval).toBeUndefined();
      expect(article.data.translationApproval).toBeUndefined();
      expect(article.references.length).toBeGreaterThan(0);
      const rendered = renderArticleBody(article.body, { locale: article.locale });
      expect(rendered.headings.length).toBeGreaterThan(2);
      expect(rendered.references.length).toBe(article.references.length);
      expect(rendered.html).toContain("DRAFT — NOT APPROVED FOR PUBLICATION");
      expect(rendered.html).not.toContain("**");
    }
    // Pending review items are preserved, not silently resolved.
    const a002 = articles.filter((entry: any) => entry.id === "A002");
    for (const entry of a002) {
      expect(entry.references.map((r: any) => r.number)).toContain(9);
    }
    const a021 = articles.filter((entry: any) => entry.id === "A021");
    for (const entry of a021) {
      const refs = entry.references as { number: number; url: string }[];
      expect(refs.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14]);
      expect(refs.map((r) => r.number)).not.toContain(9);
      expect(refs.find((r) => r.number === 3)?.url).toBe("https://www.iso.org/standard/88921.html");
      expect(refs.find((r) => r.number === 14)?.url).toBe("https://www.iso.org/standard/44954.html");
    }
  });

  it("builds a verified offline preview with all pages, assets and draft banners", () => {
    const summary = verifyKnowledgePreview(outDir, { root });
    expect(summary.pages).toBe(37);
    expect(summary.articles).toBe(18);
    expect(summary.topics).toBe(4);
    expect(summary.products).toBe(12);
    expect(summary.fonts).toBe(12);
    expect(summary.images).toBe(10);

    for (const rel of ["index.html", "fa.html", "en.html"]) {
      const html = readOut(rel);
      expect(html).toContain('class="kn-banner"');
      expect(html).toContain('class="brand-logo brand-logo--header"');
      expect(html).toContain('class="brand-logo brand-logo--footer"');
      expect(html).toContain('name="robots" content="noindex, nofollow, noarchive"');
      expect(html).not.toMatch(/<script(?![^>]*src="[^"]*knowledge-preview\.js")/i);
    }
    const faHome = readOut("fa.html");
    const enHome = readOut("en.html");
    for (const home of [faHome, enHome]) {
      expect(home).toContain("data-knowledge-search");
      expect(home).toContain("data-article-list");
      expect((home.match(/data-article-item/g) ?? []).length).toBe(9);
      expect(home).toContain("data-topic-filter");
      expect(home).toContain('role="status"');
      expect(home).toContain('aria-live="polite"');
      expect(home).toContain('class="kn-mobile-nav"');
      expect(home).toContain('class="kn-menu-toggle"');
      expect(home).toContain('class="kn-mobile-panel"');
      expect(home).toContain('class="kn-desktop-nav"');
      expect(home).not.toContain("preview-hero-photo");
      expect(home).not.toContain("preview-concept-study");
      expect(home).not.toContain("MARGAL packaging concept");
      for (const term of CANONICAL_PERSIAN_TERMS) {
        expect(home).toContain(term);
      }
      expect(home).not.toContain("برس شوینده");
    }
    expect(faHome).toContain("دانشنامه علمی بازفرآوری و استریلیزاسیون");
    expect(enHome).toContain("Scientific Knowledge Center for reprocessing and sterilization");
    expect(faHome).toContain('href="en.html"');
    expect(enHome).toContain('href="fa.html"');
  });

  it("renders the editorial article experience with TOC anchors, responsive tables, clickable references and related links", () => {
    const articles = loadPreviewArticles();
    for (const article of articles) {
      const rel = `articles/${articlePageSlug(article.locale, article)}.html`;
      const html = readOut(rel);
      const rendered = renderArticleBody(article.body, { locale: article.locale });
      expect(html).toContain('class="kn-toc"');
      expect(html).toContain('class="kn-toc-nav"');
      for (const heading of rendered.headings) {
        expect(html).toContain(`id="${heading.id}"`);
        expect(html).toContain(`class="kn-heading-anchor" href="#${heading.id}"`);
      }
      const tocBlock = html.match(/<nav class="kn-toc-nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
      expect((tocBlock.match(/href="#sec-\d+"/g) ?? []).length).toBe(rendered.headings.length);
      expect(html).toContain('class="kn-table-wrap"');
      expect(html).toContain('tabindex="0"');
      expect(html).toContain('class="kn-cite"');
      expect((html.match(/class="kn-ref-link"/g) ?? []).length).toBe(article.references.length);
      expect((html.match(/class="kn-reference"/g) ?? []).length).toBe(article.references.length);
      expect(html).toContain("DRAFT — NOT APPROVED FOR PUBLICATION");
      expect(html).toContain("kn-draft-notice");
      expect(html).toContain('id="related"');
      expect(html).toContain('id="related-products"');
      expect(html).toContain('class="kn-mobile-nav"');
      expect(html).not.toContain("**");
      expect(html).not.toContain("publicationApproved");
      expect(html).not.toContain("translationReviewStatus");
      for (const reference of article.references) {
        expect(html).toContain(`id="ref-${reference.number}"`);
      }
    }

    const faA001 = readOut("articles/fa-A001-sterilization-science.html");
    expect(faA001).toContain("articles/en-A001-sterilization-science.html");
    expect(faA001).toContain("فهرست مطالب");
    expect(faA001).toContain("14 منبع شماره‌دار");
  });

  it("keeps related articles, product links, reference anchors and unified terminology honest", () => {
    const articles = loadPreviewArticles();
    // Related articles: explicit frontmatter + topic fallback, no article left empty.
    for (const article of articles) {
      const html = readOut(`articles/${articlePageSlug(article.locale, article)}.html`);
      const related = html.match(/<section class="kn-related" id="related"[\s\S]*?<\/section>/)?.[0] ?? "";
      expect(related).toMatch(/href="[^"]*articles\/[^"]*"/);
      expect(related).toContain((KNOWLEDGE_COPY as Record<string, any>)[article.locale].badgeDraft);
    }
    const a001 = articles.find((entry: any) => entry.id === "A001" && entry.locale === "en")!;
    const a001Related = readOut("articles/en-A001-sterilization-science.html");
    for (const id of ["A009", "A012", "A021", "A025", "A029", "A065"]) {
      expect(a001Related).toContain(`en-${id}-`);
    }
    expect(a001.data.relatedArticles).toEqual(["A009", "A012", "A021", "A025", "A029", "A065"]);

    // References remain clickable: A002 keeps its open [9]; revised A021 has
    // 13 references (1–8, 10–14), one [3] record and the added [14].
    const faA002 = readOut("articles/fa-A002-cleaning-disinfection-sterilization.html");
    expect(faA002).toContain('id="ref-9"');
    expect(faA002).toContain('class="kn-ref-link"');
    const faA021 = readOut("articles/fa-A021-vaporized-hydrogen-peroxide-sterilization.html");
    expect(faA021).toContain('id="ref-3"');
    expect(faA021).toContain('id="ref-14"');
    expect(faA021).not.toContain('id="ref-9"');
    expect(faA021.match(/class="kn-ref-link"/g)?.length ?? 0).toBe(13);
    expect(faA021.match(/https:\/\/www\.iso\.org\/standard\/88921\.html/g)?.length ?? 0).toBe(2);

    // Related product mapping: only existing preview products; no steam/VH2O2 mismatch.
    expect(RELATED_PRODUCTS_BY_ARTICLE.A021).toEqual([]);
    expect(RELATED_PRODUCTS_BY_ARTICLE.A025).toEqual([]);
    expect(RELATED_PRODUCTS_BY_ARTICLE.A029).toEqual([]);
    expect(getRelatedProductSlugs("A038")).toEqual(["margal-surface-residual-protein-test"]);
    expect(getRelatedProductSlugs("A065")).toEqual(["4a-steam-type5-integrator"]);
    expect(KNOWLEDGE_PRODUCTS).toHaveLength(5);
    for (const product of KNOWLEDGE_PRODUCTS as any[]) {
      const ids = getRelatedArticleIdsForProduct(product.slug);
      expect(Array.isArray(ids)).toBe(true);
      expect(ids.length).toBeGreaterThan(0);
    }
    const a021Html = readOut("articles/en-A021-vaporized-hydrogen-peroxide-sterilization.html");
    const a021Products = a021Html.match(/<section class="kn-related" id="related-products"[\s\S]*?<\/section>/)?.[0] ?? "";
    expect(a021Products).not.toContain("4a-steam-type5-integrator");
    expect(a021Products).toContain("kn-section-deck");

    // Unified Persian terminology in preview copy and product links; old wording absent.
    expect(TERMINOLOGY_TERMS.map((term: any) => term.fa)).toEqual([
      "برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
      "برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
      "برس شست‌وشوی کانولا",
    ]);
    const brushTitles = (KNOWLEDGE_PRODUCTS as any[])
      .filter((product) => product.slug.includes("endoscope-cleaning-brush"))
      .map((product) => product.title.fa);
    expect(brushTitles).toEqual([
      "برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
      "برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
    ]);
    for (const rel of ["fa.html", "en.html", "products/fa.html", "products/en.html"]) {
      const html = readOut(rel);
      for (const term of CANONICAL_PERSIAN_TERMS) expect(html).toContain(term);
      expect(html).not.toContain("برس شوینده");
    }
    const productFa = readOut("products/fa-margal-single-use-endoscope-cleaning-brush.html");
    expect(productFa).toContain("برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف");
    expect(productFa).toContain("۱٫۹ تا ۲ میلی‌متر");
    expect(productFa).toContain("۵ میلی‌متر");
    expect(productFa).toContain("۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر");
    expect(productFa).toContain("دوطرفه");
    expect(productFa).toContain("یک برس در هر جعبه");
    const productEn = readOut("products/en-margal-reusable-endoscope-cleaning-brush.html");
    expect(productEn).toContain("2300, 2500 and 2800 mm");
    expect(productEn).toContain("Double-ended");
    expect(productFa).toContain("کولونوسکوپی");
    expect(productFa).not.toContain("برس شوینده");
    const proteinFa = readOut("products/fa-margal-surface-residual-protein-test.html");
    expect(proteinFa).toContain("ProCheck-C");
    expect(proteinFa).toContain("نه یکسان");
    expect(proteinFa).toContain("۵۰ و ۱۰۰ واحد");
    const proteinEn = readOut("products/en-margal-surface-residual-protein-test.html");
    expect(proteinEn).toContain("ProCheck-C");
    expect(proteinEn).toContain("not identical");
    expect(proteinEn).toContain("50 and 100 units");
    // A021 revised reference set and A002/A038 evolutionary context links remain intact.
    const a021Fa = readOut("articles/fa-A021-vaporized-hydrogen-peroxide-sterilization.html");
    expect(a021Fa).toContain('id="ref-14"');
    expect(a021Fa).not.toContain('id="ref-9"');
    expect(readOut("articles/fa-A002-cleaning-disinfection-sterilization.html")).toContain("margal-single-use-endoscope-cleaning-brush");
    expect(readOut("articles/fa-A038-protein-residue-testing.html")).toContain("margal-surface-residual-protein-test");
    for (const rel of [
      "products/fa-margal-single-use-endoscope-cleaning-brush.html",
      "products/en-margal-single-use-endoscope-cleaning-brush.html",
      "products/fa-margal-reusable-endoscope-cleaning-brush.html",
      "products/en-margal-reusable-endoscope-cleaning-brush.html",
      "products/fa-margal-surface-residual-protein-test.html",
      "products/en-margal-surface-residual-protein-test.html",
    ]) {
      const html = readOut(rel);
      expect(html).toContain('class="spec-table"');
      expect(html).toContain('<th scope="col">');
      expect(html).not.toMatch(/2\.3|2\.5|2\.8|۲٫۳|۲٫۵|۲٫۸|30 s|30 seconds|۳۰ ثانیه|>20|>150|20 µg|150 µg/);
    }
    expect(readOut("products/fa-4a-steam-type5-integrator.html")).toContain("صفحه چاپی ۲۱");
    expect(readOut("products/en-4a-steam-type5-integrator.html")).toContain("printed page 21");

    // Language pairing on every topic/article/product pair.
    for (const locale of ["fa", "en"]) {
      const other = locale === "fa" ? "en" : "fa";
      for (const topic of TOPIC_CATEGORIES) {
        const html = readOut(`topics/${locale}-${topic.id}.html`);
        expect(html).toContain(`topics/${other}-${topic.id}.html`);
      }
      for (const product of KNOWLEDGE_PRODUCTS as any[]) {
        const html = readOut(`products/${locale}-${product.slug}.html`);
        expect(html).toContain(`products/${other}-${product.slug}.html`);
      }
      for (const article of articles.filter((entry: any) => entry.locale === locale)) {
        const html = readOut(`articles/${articlePageSlug(locale, article)}.html`);
        expect(html).toContain(`articles/${other}-${article.slug}.html`);
      }
    }
  });

  it("keeps the private Knowledge Center preview outside public output, Git and search", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    expect(pkg.scripts["build:knowledge-preview"]).toBe("node scripts/knowledge-preview.mjs");
    expect(pkg.scripts["verify:knowledge-preview"]).toBe("node scripts/verify-knowledge-preview.mjs");
    const ignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
    expect(ignore).toContain("/NIKAN-Knowledge-*.zip");
    expect(ignore).toContain(".editorial-preview/");
    const config = fs.readFileSync(configPath, "utf8");
    expect(config).toContain('srcDir: "./editorial/knowledge-preview"');
    expect(config).toContain(".editorial-preview/knowledge-024");
    expect(config).not.toContain('publicDir: "./public"');
    const script = fs.readFileSync(scriptPath, "utf8");
    expect(script).toContain('"NIKAN-Knowledge-024.zip"');
    expect(script).not.toContain("../dist");
    expect(fs.existsSync(path.join(root, "public/knowledge-preview.js"))).toBe(false);
    expect(fs.existsSync(path.join(root, "public/knowledge-024"))).toBe(false);

    // Nothing in public src/pages imports the private preview data or CSS.
    const srcFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|astro|mjs|js)$/.test(entry.name)) srcFiles.push(full);
      }
    };
    walk(path.join(root, "src"));
    const combined = srcFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");
    expect(combined).not.toContain("editorial/knowledge");
    expect(combined).not.toContain("editorial/knowledge-preview");
    expect(combined).not.toContain("knowledge-preview.css");

    // Search data attributes exist for local filtering.
    for (const locale of KNOWLEDGE_PREVIEW_LOCALES) {
      const home = readOut(`${locale}.html`);
      for (const id of PREVIEW_ARTICLE_IDS) {
        expect(home).toContain(`data-article-item`);
        expect(home).toContain(id);
      }
    }
    // Related copy exists for every article with no explicit relatedArticles.
    for (const article of loadPreviewArticles()) {
      const related = article.data.relatedArticles ?? [];
      const sameTopic = loadPreviewArticles().filter(
        (entry: any) =>
          entry.locale === article.locale &&
          entry.id !== article.id &&
          entry.topicIds.some((topicId: string) => article.topicIds.includes(topicId)),
      );
      expect(related.length + sameTopic.length).toBeGreaterThan(0);
    }
    // Local script is syntactically valid classic JavaScript.
    const check = spawnSync(process.execPath, ["--check", path.join(outDir, "knowledge-preview.js")], {
      encoding: "utf8",
      timeout: 30000,
    });
    expect(check.status, check.stderr).toBe(0);
  });
});
