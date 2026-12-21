import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import {
  FEATURED_PRODUCT_IDS,
  PREVIEW_PRODUCT_IDS,
  verifyProductPreview,
} from "../scripts/verify-product-preview.mjs";

const root = process.cwd();
const tmpRoot = path.join(root, "tests/.tmp-product-preview");
const outDir = path.join(tmpRoot, "products-023");
const mappingPath = path.join(root, "editorial/products/preview-data.mjs");
const suppliedRoot = path.join(root, "editorial/products/MARGAL-022");
const visualsRoot = path.join(root, "editorial/products/visuals-023");

const HERO_IMAGE_HASH =
  "956a592dc51883a76dbc2dd1b522304aa4c4b3cdd459accba81b464b56497850";
const CONCEPT_IMAGE_HASH =
  "b903fdc6a86bd391f2f179a5c727f1c0be0dd45b17ffd0a888b43bc63e5bbf2f";
const EXISTING_FLAT_REEL_HASH =
  "792174928d2bcba870323520467a36b183c3784e9d0cb0ab5124c74c44202d34";
const CONCEPT_CAPTIONS = {
  fa: "طرح پیشنهادی بسته‌بندی مارگال — بسته‌بندی نهایی ممکن است متفاوت باشد.",
  en: "MARGAL packaging concept — final packaging may differ.",
};

function sha256(file: string) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readProduct(rel: string) {
  const raw = fs.readFileSync(path.join(root, rel), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Missing front matter in ${rel}`);
  return parseYaml(match[1]) as Record<string, any>;
}

function parseAttrs(tag: string) {
  const attrs: Record<string, string> = {};
  for (const match of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g)) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
}

function findImageByClass(html: string, classes: string[]) {
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = parseAttrs(match[0]);
    const names = (attrs.class || "").split(/\s+/).filter(Boolean);
    if (classes.every((name) => names.includes(name))) return attrs;
  }
  return null;
}

function assetHash(src: string) {
  const clean = decodeURIComponent(src.split("?")[0].split("#")[0]);
  return sha256(path.resolve(outDir, clean));
}

describe("private bilingual product preview (PROMPT-022 / PROMPT-023)", () => {
  beforeAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    const result = spawnSync(process.execPath, [path.join(root, "scripts/product-preview.mjs")], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PRODUCT_PREVIEW_OUT_DIR: outDir,
        PRODUCT_PREVIEW_SKIP_ZIP: "1",
      },
      timeout: 120000,
    });
    if (result.status !== 0) {
      throw new Error(
        `Private product preview build failed (${result.status}).\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`,
      );
    }
  }, 150000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("verifies the supplied MARGAL-022 and NIKAN-023 SHA256SUMS and keeps originals private", () => {
    const sums = fs.readFileSync(path.join(suppliedRoot, "SHA256SUMS.txt"), "utf8");
    const entries = sums
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(/\s+/))
      .filter(([hash, name]) => hash && name);
    const imageEntries = entries.filter(([, name]) => name.includes("photos/")) as [string, string][];
    expect(imageEntries.length).toBe(3);
    for (const [hash, name] of imageEntries) {
      const base = path.basename(name);
      const full = path.join(suppliedRoot, base);
      expect(fs.existsSync(full), `${base} preserved privately`).toBe(true);
      expect(sha256(full)).toBe(hash);
      expect(fs.existsSync(path.join(root, "public", base))).toBe(false);
    }
    for (const name of [
      "margal-single-use-endoscope-cleaning-brush.webp",
      "margal-reusable-endoscope-cleaning-brush.webp",
      "margal-surface-residual-protein-test.webp",
    ]) {
      expect(fs.existsSync(path.join(suppliedRoot, name))).toBe(true);
    }

    const visualsSums = fs.readFileSync(path.join(visualsRoot, "SHA256SUMS.txt"), "utf8");
    const visualsEntries = visualsSums
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(/\s+/))
      .filter(([hash, name]) => hash && name) as [string, string][];
    expect(visualsEntries.map(([, name]) => name).sort()).toEqual([
      "4A-Flat-Reels.png",
      "MARGAL-Concept.png",
      "PROMPT-023.md",
    ]);
    for (const [hash, name] of visualsEntries) {
      const full = path.join(visualsRoot, path.basename(name));
      expect(fs.existsSync(full), `${name} preserved privately`).toBe(true);
      expect(sha256(full)).toBe(hash);
      expect(fs.existsSync(path.join(root, "public", path.basename(name)))).toBe(false);
    }
    expect(sha256(path.join(visualsRoot, "4A-Flat-Reels.png"))).toBe(HERO_IMAGE_HASH);
    expect(sha256(path.join(visualsRoot, "MARGAL-Concept.png"))).toBe(CONCEPT_IMAGE_HASH);
    const directions = fs.readFileSync(path.join(visualsRoot, "README.md"), "utf8");
    expect(directions).toContain("npm run build:product-preview");
    expect(directions).toContain('approvalStatus: "unapproved"');
    expect(directions).toContain("جایگزینی تصویر یا طرح، تأیید انتشار محسوب نمی‌شود");
  });

  it("maps only the five requested product IDs with three featured cards", () => {
    const source = fs.readFileSync(mappingPath, "utf8");
    const ids = [...source.matchAll(/^\s{4}contentId:\s*"([^"]+)",$/gm)].map((match) => match[1]);
    expect(ids).toEqual(PREVIEW_PRODUCT_IDS);
    expect(FEATURED_PRODUCT_IDS).toEqual([
      "margal-single-use-endoscope-cleaning-brush",
      "4a-sterilization-flat-reel",
      "4a-steam-type5-integrator",
    ]);
    expect(source).toMatch(
      /featured:\s*true,[\s\S]*?contentId:\s*"margal-single-use-endoscope-cleaning-brush"|contentId:\s*"margal-single-use-endoscope-cleaning-brush"[\s\S]*?featured:\s*true/,
    );
    expect(source).not.toContain("margal-cannula-cleaning-brush");
    expect(source).not.toContain("colonoscope-cleaning-brush");
    expect(source).not.toContain("margal-surgical-instrument-rust-silicate-remover");
  });

  it("uses one private image mapping with localized alt, kind, source and default unapproved status", () => {
    const source = fs.readFileSync(mappingPath, "utf8");
    expect(source).toContain("export const PREVIEW_IMAGES = Object.freeze({");
    expect(source).toContain('export const DEFAULT_IMAGE_APPROVAL_STATUS = "unapproved";');
    expect(source).toContain("approvalStatus = DEFAULT_IMAGE_APPROVAL_STATUS");
    expect(source).toContain('export const PREVIEW_HERO_IMAGE_ID = "4a-flat-reels-hero";');
    expect(source).toContain('export const PREVIEW_CONCEPT_IMAGE_ID = "margal-packaging-concept";');
    const productImageIds = [...source.matchAll(/^\s{4}imageId:\s*"([^"]+)",$/gm)].map(
      (match) => match[1],
    );
    expect(productImageIds).toEqual([
      "margal-single-use-brush",
      "margal-reusable-brush",
      "margal-protein-test",
      "4a-flat-reel-product",
      "4a-type5-integrator-product",
    ]);
    for (const field of ["asset:", "width:", "height:", "alt:", "kind:", "source:"]) {
      expect(source).toContain(field);
    }
    for (const kind of [
      "product-candidate-photo",
      "hero-photo",
      "packaging-concept",
      "product-catalogue-photo",
    ]) {
      expect(source).toContain(`kind: "${kind}"`);
    }
    expect(source).not.toContain('approvalStatus: "approved"');
    expect(source).not.toMatch(/approvalStatus:\s*"(?!unapproved)/);
    expect(source).toContain("4A-Flat-Reels.png");
    expect(source).toContain("MARGAL-Concept.png");
    expect(source).toContain("same genuine photo at lower resolution");
  });

  it("reflects launch publication status while keeping draft preview records and unrelated cannula naming intact", () => {
    const launched = new Set([
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
      "4a-sterilization-flat-reel",
      "4a-steam-type5-integrator",
    ]);
    for (const id of [...PREVIEW_PRODUCT_IDS]) {
      for (const locale of ["fa", "en"]) {
        const data = readProduct(`src/content/products/${locale}/${id}-${locale}.md`);
        if (launched.has(id)) {
          expect(data.status).toBe("published");
          expect(data.publicationApproved).toBe(true);
          expect(data.translationReviewStatus).toBe(locale === "en" ? "approved" : "not_started");
        } else {
          expect(data.status).toBe("draft");
          expect(data.publicationApproved).toBe(false);
          expect(data.translationReviewStatus).toBe("not_started");
        }
      }
    }
    const cannulaFa = readProduct("src/content/products/fa/margal-cannula-cleaning-brush-fa.md");
    const cannulaEn = readProduct("src/content/products/en/margal-cannula-cleaning-brush-en.md");
    expect(cannulaFa.title).toBe("برس شست‌وشوی کانولا");
    expect(cannulaEn.title).toBe("Cannula cleaning brush");
    expect(cannulaFa.status).toBe("draft");
    expect(cannulaEn.publicationApproved).toBe(false);
  });

  it("builds a verified offline bilingual preview with real hero photo and one concept study", () => {
    const summary = verifyProductPreview(outDir, { root });
    expect(summary.pages).toBe(12);
    expect(summary.detailPages).toBe(10);
    expect(summary.fonts).toBe(12);
    expect(summary.images).toBe(10);

    for (const locale of ["fa", "en"]) {
      const home = fs.readFileSync(path.join(outDir, `${locale}.html`), "utf8");
      expect(home).toContain('class="preview-banner"');
      expect(home).toContain('class="brand-logo brand-logo--header"');
      expect(home).toContain('class="brand-logo brand-logo--footer"');
      expect(home).toContain('id="expertise"');
      expect(home).toContain('id="collection"');
      expect(home).toContain('href="' + (locale === "fa" ? "en" : "fa") + '.html"');
      for (const id of PREVIEW_PRODUCT_IDS) {
        expect(home).toContain(`href="${locale}-${id}.html"`);
      }
      for (const id of FEATURED_PRODUCT_IDS) {
        expect(home).toContain(`href="${locale}-${id}.html"`);
      }
      const hero = findImageByClass(home, ["home-artwork", "preview-hero-photo"]);
      expect(hero, `${locale} hero photo`).not.toBeNull();
      expect(hero!.alt.trim().length).toBeGreaterThan(0);
      expect(assetHash(hero!.src)).toBe(HERO_IMAGE_HASH);
      expect(home).not.toMatch(/<svg\b[^>]*class="[^"]*home-artwork/);
      expect(home).not.toContain("home-roll");

      const caption = CONCEPT_CAPTIONS[locale as "fa" | "en"];
      expect(home.split(caption).length - 1).toBe(1);
      expect(home.match(/class="preview-concept-study"/g)?.length).toBe(1);
      expect(home.match(/class="preview-concept-image"/g)?.length).toBe(1);
      const concept = findImageByClass(home, ["preview-concept-image"]);
      expect(concept, `${locale} concept image`).not.toBeNull();
      expect(concept!.alt.trim().length).toBeGreaterThan(0);
      expect(assetHash(concept!.src)).toBe(CONCEPT_IMAGE_HASH);
      const collectionStart = home.indexOf('id="collection"');
      const collectionEnd = home.indexOf("</ul>", collectionStart);
      const conceptPosition = home.indexOf('class="preview-concept-study"');
      expect(conceptPosition).toBeGreaterThan(collectionEnd);

      expect(home).not.toMatch(/<script\b/i);
      expect(home).not.toMatch(/https?:\/\//);
      expect(home).not.toMatch(/\b(?:href|src)="\//);
    }

    for (const id of PREVIEW_PRODUCT_IDS) {
      for (const locale of ["fa", "en"]) {
        const other = locale === "fa" ? "en" : "fa";
        const html = fs.readFileSync(path.join(outDir, `${locale}-${id}.html`), "utf8");
        expect(html).toContain(`href="${other}-${id}.html"`);
        expect(html).toContain(`href="${locale}.html#collection"`);
        expect(html).toContain('<figure class="product-gallery preview-detail-gallery">');
        expect(html).not.toContain("preview-hero-photo");
        expect(html).not.toContain("preview-concept-study");
        expect(html).not.toContain(CONCEPT_CAPTIONS.fa);
        expect(html).not.toContain(CONCEPT_CAPTIONS.en);
        expect(html).not.toMatch(/<script\b/i);
        expect(html).not.toMatch(/https?:\/\//);
      }
    }

    const flatDetail = fs.readFileSync(
      path.join(outDir, "en-4a-sterilization-flat-reel.html"),
      "utf8",
    );
    const galleryStart = flatDetail.indexOf('<figure class="product-gallery preview-detail-gallery">');
    const galleryEnd = flatDetail.indexOf("</figure>", galleryStart);
    const galleryTag = flatDetail.slice(galleryStart, galleryEnd).match(/<img\b[^>]*>/i);
    expect(galleryTag, "flat reel detail image").not.toBeNull();
    expect(assetHash(parseAttrs(galleryTag![0]).src)).toBe(EXISTING_FLAT_REEL_HASH);
  });

  it("keeps 4A facts supported by catalogue pages and MARGAL unknowns out of the mockup", () => {
    const flatFa = fs.readFileSync(path.join(outDir, "fa-4a-sterilization-flat-reel.html"), "utf8");
    const flatEn = fs.readFileSync(path.join(outDir, "en-4a-sterilization-flat-reel.html"), "utf8");
    expect(flatFa).toContain("صفحه چاپی ۸");
    expect(flatEn).toContain("printed page 8");
    for (const html of [flatFa, flatEn]) {
      expect(html).toContain("spec-table");
      expect(html).toContain("PP+PET");
      expect(html).not.toContain("ISO 11140");
      expect(html).not.toContain("ISO 11607");
      expect(html).not.toContain("4AFR");
    }
    const integratorFa = fs.readFileSync(
      path.join(outDir, "fa-4a-steam-type5-integrator.html"),
      "utf8",
    );
    const integratorEn = fs.readFileSync(
      path.join(outDir, "en-4a-steam-type5-integrator.html"),
      "utf8",
    );
    expect(integratorFa).toContain("صفحه چاپی ۲۱");
    expect(integratorEn).toContain("printed page 21");
    for (const html of [integratorFa, integratorEn]) {
      expect(html).toContain("spec-table");
      expect(html).not.toContain("biological");
      expect(html).not.toContain("بیولوژیک");
      expect(html).not.toContain("4AC5INT");
    }
    for (const id of [
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
      "margal-surface-residual-protein-test",
    ]) {
      for (const locale of ["fa", "en"]) {
        const html = fs.readFileSync(path.join(outDir, `${locale}-${id}.html`), "utf8");
        expect(html).toContain("spec-table");
        expect(html).toContain('<th scope="col">');
        expect(html).not.toMatch(/\b(?:REF|GTIN|IRC|ISO|stock|available|certified)\b/i);
        expect(html).not.toContain("موجودی");
        expect(html).not.toContain("گواهی");
        expect(html).not.toMatch(/2\.3|2\.5|2\.8|۲٫۳|۲٫۵|۲٫۸|30 s|30 seconds|۳۰ ثانیه|>20|>150|20 µg|150 µg|۲۰ میکرو|۱۵۰ میکرو/);
        expect(html).not.toContain("sterilgutkreislauf");
        if (id.includes("cleaning-brush")) {
          expect(html).toContain(locale === "fa" ? "۱٫۹ تا ۲ میلی‌متر" : "1.9–2 mm");
          expect(html).toContain(locale === "fa" ? "۵ میلی‌متر" : "5 mm");
          expect(html).toContain(
            locale === "fa" ? "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر" : "2300, 2500 and 2800 mm",
          );
          expect(html).toContain(locale === "fa" ? "دوطرفه" : "Double-ended");
          expect(html).toContain(locale === "fa" ? "یک برس در هر جعبه" : "One brush per box");
          expect(html).toContain(locale === "fa" ? "آندوسکوپی و کولونوسکوپی" : "endoscope and colonoscope");
          expect(html).toContain(locale === "fa" ? "نایلون" : "Nylon");
        } else {
          expect(html).toContain("ProCheck-C");
          expect(html).toContain(locale === "fa" ? "نه یکسان" : "not identical");
          expect(html).toContain(locale === "fa" ? "۵۰ و ۱۰۰ واحد" : "50 and 100 units");
        }
      }
    }
  });
});
