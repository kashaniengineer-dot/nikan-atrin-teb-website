import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { brandSchema } from "../src/content-schemas";
import { buildCatalogueProduct, buildLookup, filterCatalogueProducts } from "../src/lib/catalogue";
import { verifyReadiness026 } from "../scripts/verify-readiness-026.mjs";

const root = process.cwd();
const tmpRoot = path.join(root, "tests/.tmp-readiness-026");
const outDir = path.join(tmpRoot, "readiness-026");
const zipPath = path.join(tmpRoot, "NIKAN-Readiness-026.zip");

function productIds() {
  const dir = path.join(root, "src/content/products/fa");
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const raw = fs.readFileSync(path.join(dir, name), "utf8");
      return parseYaml(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)![1]).contentId as string;
    })
    .sort();
}

describe("PROMPT-026 catalogue readiness and private deliverables", () => {
  beforeAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    const result = spawnSync(process.execPath, [path.join(root, "scripts/readiness-026.mjs")], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        READINESS_026_OUT_DIR: outDir,
        READINESS_026_ZIP_PATH: zipPath,
      },
      timeout: 90000,
    });
    if (result.status !== 0) {
      throw new Error(`Readiness build failed (${result.status}).\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`);
    }
  }, 100000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("builds and verifies the private package and ZIP with exactly the required deliverables", () => {
    const summary = verifyReadiness026(outDir, { root });
    expect(summary.products).toBe(16);
    expect(summary.files).toBe(6);

    const test = spawnSync("unzip", ["-t", zipPath], { encoding: "utf8" });
    expect(test.status).toBe(0);
    const listed = spawnSync("unzip", ["-Z1", zipPath], { encoding: "utf8" }).stdout
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .sort();
    expect(listed).toEqual(
      [
        "README.txt",
        "owner-guide-fa.md",
        "product-readiness-matrix.csv",
        "product-readiness-matrix.md",
        "publication-readiness-checklist.md",
        "report-026.md",
      ].sort(),
    );
    for (const name of listed) {
      expect(fs.readFileSync(path.join(outDir, name), "utf8").length).toBeGreaterThan(100);
    }
  });

  it("covers every real product family with both names, provenance and honest draft statuses", () => {
    const matrix = fs.readFileSync(path.join(outDir, "product-readiness-matrix.md"), "utf8");
    const csv = fs.readFileSync(path.join(outDir, "product-readiness-matrix.csv"), "utf8");
    const ids = productIds();
    expect(ids).toHaveLength(16);
    for (const id of ids) {
      expect(matrix).toContain(`### ${id}`);
      expect(matrix).toContain(`| ${id} |`);
      expect(csv).toContain(`"${id}"`);
    }
    for (const required of [
      "2300, 2500 and 2800 mm",
      "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر",
      "Double-ended",
      "دوطرفه",
      "ProCheck-C",
      "Similar to ProCheck-C, not identical",
      "شبیه ProCheck-C؛ نه یکسان با آن",
      "4ASAT1950",
      "4AC5INT",
      "4AFR",
      "4AGR",
      "4ATR",
      "owner_confirmed",
      "not recorded",
      "not_started",
      "publicationApproved=false",
      "Owner-provided facts",
      "Manufacturer catalogue evidence",
      "External comparator",
      "Missing data",
    ]) {
      expect(matrix).toContain(required);
    }
    // Comparator numeric values and superseded unitless brush sizes never render.
    for (const forbidden of ["2.3", "2.5", "2.8", "۲٫۳", "30 s", "30 seconds", "۳۰ ثانیه", ">20", ">150", "20 µg", "150 µg", "۲۰ میکرو", "۱۵۰ میکرو"]) {
      expect(matrix).not.toContain(forbidden);
      expect(csv).not.toContain(forbidden);
    }
    // All real product records remain draft, unapproved and unreviewed.
    for (const locale of ["fa", "en"]) {
      const dir = path.join(root, "src/content/products", locale);
      for (const name of fs.readdirSync(dir).filter((item) => item.endsWith(".md"))) {
        const data = parseYaml(
          fs.readFileSync(path.join(dir, name), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)![1],
        ) as Record<string, any>;
        expect(["draft", "published"]).toContain(data.status);
        expect(data.publicationApproved).toBe(data.status === "published");
        if (data.status === "draft") expect(data.translationReviewStatus).toBe("not_started");
        if (data.translationReviewStatus === "approved") expect(data.translationApproval).toBeTruthy();
        expect(data.regulatoryVerification?.status).not.toBe("verified");
        expect(data.commercialAvailability).toBeUndefined();
        for (const image of data.images ?? []) {
          if (data.status === "draft") expect(image.publicationApproved).toBe(false);
        }
        for (const doc of data.documents ?? []) expect(doc.publicationApproved).toBe(false);
      }
    }
  });

  it("keeps the Persian owner guide, prioritized checklist and report complete and private", () => {
    const guide = fs.readFileSync(path.join(outDir, "owner-guide-fa.md"), "utf8");
    for (const phrase of ["افزودن محصول", "ویرایش محصول", "جایگزینی یا افزودن تصویر", "افزودن یا ویرایش مقاله علمی", "درخواست تأیید", "پنهان", "پیش‌نویس"]) {
      expect(guide).toContain(phrase);
    }
    expect(guide).toMatch(/Git/);
    expect(guide).toMatch(/احراز هویت/);

    const checklist = fs.readFileSync(path.join(outDir, "publication-readiness-checklist.md"), "utf8");
    expect(checklist).toContain("P0 — Launch blockers");
    expect(checklist).toContain("P1 — Post-launch improvements");
    expect(checklist).toContain("Publication safeguards");
    expect(checklist).toMatch(/18 scientific article draft|18 article drafts/);

    const report = fs.readFileSync(path.join(outDir, "report-026.md"), "utf8");
    expect(report).toContain("dev/catalogue-readiness-026");
    expect(report).toContain("c1c8f1f9835a43ee20b0913d39b9fd8c3649129f");

    expect(fs.existsSync(path.join(root, "public/readiness-026"))).toBe(false);
    expect(fs.existsSync(path.join(root, "public/owner-guide-fa.md"))).toBe(false);
    expect(fs.existsSync(path.join(root, "src/pages/readiness-026"))).toBe(false);
    expect(fs.existsSync(path.join(root, "editorial/readiness-026/readiness-meta.mjs"))).toBe(true);
  });

  it("supports the additive own_manufactured brand relationship without changing existing content", () => {
    const ownBrand = brandSchema.parse({
      contentId: "nikan-own",
      locale: "fa",
      name: "محصولات تولیدی نیکان",
      relationshipType: "own_manufactured",
      originalLocale: "fa",
      isTranslation: false,
    });
    expect(ownBrand.relationshipType).toBe("own_manufactured");
    expect(() =>
      brandSchema.parse({
        contentId: "bad-brand",
        locale: "fa",
        name: "برند نامعتبر",
        relationshipType: "unknown_relationship",
        originalLocale: "fa",
        isTranslation: false,
      }),
    ).toThrow();

    const config = parseYaml(fs.readFileSync(path.join(root, "public/admin/config.yml"), "utf8")) as any;
    const brandSelection = config.collections
      .find((collection: any) => collection.name === "brands")
      .fields.find((field: any) => field.name === "relationshipType");
    expect(brandSelection.options).toContain("own_manufactured");

    const lookup = buildLookup([
      { keys: ["nikan-own", "brand-own"], id: "nikan-own", label: "محصولات تولیدی نیکان", href: "/brands/own" },
    ]);
    const categoryLookup = buildLookup([
      { keys: ["sterilization-packaging"], id: "sterilization-packaging", label: "بسته‌بندی استریل", href: "/categories/packaging" },
    ]);
    const ownProduct = buildCatalogueProduct(
      "fa",
      {
        contentId: "nikan-future-product",
        slug: "nikan-future-product",
        title: "محصول آینده تولید نیکان",
        description: "رکورد آزمایشی برای ساختار آینده",
        brand: "nikan-own",
        category: "sterilization-packaging",
        manufacturer: "Nikan Atrin Teb",
      },
      lookup,
      categoryLookup,
    );
    expect(ownProduct.brand.label).toBe("محصولات تولیدی نیکان");
    expect(ownProduct.manufacturer).toBe("Nikan Atrin Teb");
    expect(filterCatalogueProducts([ownProduct], { query: "تولید نیکان" })).toHaveLength(1);
    expect(filterCatalogueProducts([ownProduct], { brand: "nikan-own" })).toHaveLength(1);
    expect(filterCatalogueProducts([ownProduct], { category: "sterilization-packaging" })).toHaveLength(1);
  });
});
