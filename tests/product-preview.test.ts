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
const outDir = path.join(tmpRoot, "products-022");
const mappingPath = path.join(root, "editorial/products/preview-data.mjs");
const suppliedRoot = path.join(root, "editorial/products/MARGAL-022");

function sha256(file: string) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readProduct(rel: string) {
  const raw = fs.readFileSync(path.join(root, rel), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Missing front matter in ${rel}`);
  return parseYaml(match[1]) as Record<string, any>;
}

describe("private bilingual product preview (PROMPT-022)", () => {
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

  it("verifies the supplied SHA256SUMS and keeps originals private", () => {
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
    for (const name of ["margal-single-use-endoscope-cleaning-brush.webp", "margal-reusable-endoscope-cleaning-brush.webp", "margal-surface-residual-protein-test.webp"]) {
      expect(fs.existsSync(path.join(suppliedRoot, name))).toBe(true);
    }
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
    expect(source).toMatch(/featured:\s*true,[\s\S]*?contentId:\s*"margal-single-use-endoscope-cleaning-brush"|contentId:\s*"margal-single-use-endoscope-cleaning-brush"[\s\S]*?featured:\s*true/);
    expect(source).not.toContain("margal-cannula-cleaning-brush");
    expect(source).not.toContain("colonoscope-cleaning-brush");
    expect(source).not.toContain("margal-surgical-instrument-rust-silicate-remover");
  });

  it("does not change draft records, approval flags or unrelated cannula naming", () => {
    const productIds = [...PREVIEW_PRODUCT_IDS];
    for (const id of productIds) {
      for (const locale of ["fa", "en"]) {
        const data = readProduct(`src/content/products/${locale}/${id}-${locale}.md`);
        expect(data.status).toBe("draft");
        expect(data.publicationApproved).toBe(false);
        expect(data.translationReviewStatus).toBe("not_started");
      }
    }
    const cannulaFa = readProduct("src/content/products/fa/margal-cannula-cleaning-brush-fa.md");
    const cannulaEn = readProduct("src/content/products/en/margal-cannula-cleaning-brush-en.md");
    expect(cannulaFa.title).toBe("برس شوینده کانولا");
    expect(cannulaEn.title).toBe("Cannula cleaning brush");
    expect(cannulaFa.status).toBe("draft");
    expect(cannulaEn.publicationApproved).toBe(false);
  });

  it("builds a verified offline bilingual preview with all entry points, links and assets", () => {
    const summary = verifyProductPreview(outDir, { root });
    expect(summary.pages).toBe(12);
    expect(summary.detailPages).toBe(10);
    expect(summary.fonts).toBe(12);
    expect(summary.images).toBe(8);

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
        expect(html).toContain("<figure class=\"product-gallery preview-detail-gallery\">");
        expect(html).not.toMatch(/<script\b/i);
        expect(html).not.toMatch(/https?:\/\//);
      }
    }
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
    const integratorFa = fs.readFileSync(path.join(outDir, "fa-4a-steam-type5-integrator.html"), "utf8");
    const integratorEn = fs.readFileSync(path.join(outDir, "en-4a-steam-type5-integrator.html"), "utf8");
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
        expect(html).not.toContain("spec-table");
        expect(html).not.toMatch(/\b(?:REF|GTIN|IRC|ISO|stock|available|certified)\b/i);
        expect(html).not.toContain("موجودی");
        expect(html).not.toContain("گواهی");
      }
    }
  });
});
