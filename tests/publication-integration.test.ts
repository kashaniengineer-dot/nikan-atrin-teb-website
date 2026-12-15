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

    const text = allTextFiles(outDir);
    expect(text).not.toContain("PRIVATE_DRAFT_MARKER");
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
});
