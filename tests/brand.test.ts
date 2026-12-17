import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { brand } from "../src/lib/brand";
import { localeDir, isLocale } from "../src/lib/i18n";

const root = fileURLToPath(new URL("../", import.meta.url));

function pngSize(relativePath: string): { width: number; height: number } {
  const buffer = fs.readFileSync(path.join(root, relativePath));
  expect(buffer.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

describe("brand configuration", () => {
  it("uses NIKAN as display brand", () => {
    expect(brand.display).toBe("NIKAN");
    expect(brand.displayFa).toBe("نیکان");
  });

  it("keeps legal name separate", () => {
    expect(brand.legal).toBe("Nikan Atrin Teb");
    expect(brand.legalFa).toBe("نیکان آترین طب");
  });

  it("names the knowledge section", () => {
    expect(brand.knowledgeSection).toBe("NIKAN Knowledge Center");
    expect(brand.knowledgeSectionFa).toBe("مرکز دانش نیکان");
  });

  it("identifies the approved logo design and web asset dimensions", () => {
    expect(brand.logo.design).toBe("NIKAN Logo Design 06");
    expect(brand.logo.width).toBe(1200);
    expect(brand.logo.height).toBe(244);
    expect(brand.logo.ogImageWidth).toBe(1200);
    expect(brand.logo.ogImageHeight).toBe(630);
  });
});

describe("approved logo assets", () => {
  it("preserves the original raster master unchanged", () => {
    const masterPath = path.join(root, brand.logo.masterSource);
    expect(fs.existsSync(masterPath)).toBe(true);
    const bytes = fs.readFileSync(masterPath);
    const hash = crypto.createHash("sha256").update(bytes).digest("hex");
    expect(hash).toBe(brand.logo.masterSha256);
    expect(pngSize(brand.logo.masterSource)).toEqual({
      width: brand.logo.masterWidth,
      height: brand.logo.masterHeight,
    });
  });

  it("ships optimized full-lockup, monogram, favicon and social-sharing assets", () => {
    const publicAssets = [
      brand.logo.fullPng,
      brand.logo.fullWebp,
      brand.logo.monogramPng,
      brand.logo.icon512,
      brand.logo.icon192,
      brand.logo.appleTouchIcon,
      brand.logo.favicon,
      brand.logo.favicon32,
      brand.logo.favicon16,
      brand.logo.ogImage,
      brand.logo.ogImageWebp,
    ];
    for (const asset of publicAssets) {
      const fullPath = path.join(root, "public", asset.replace(/^\//, ""));
      expect(fs.existsSync(fullPath), `${asset} exists`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(0);
    }
    expect(pngSize(`public${brand.logo.fullPng}`)).toEqual({
      width: brand.logo.width,
      height: brand.logo.height,
    });
    expect(pngSize(`public${brand.logo.ogImage}`)).toEqual({
      width: brand.logo.ogImageWidth,
      height: brand.logo.ogImageHeight,
    });
    expect(fs.existsSync(path.join(root, "public", "brand", "nikan-logo.svg"))).toBe(false);
  });
});

describe("locale direction", () => {
  it("marks Persian as RTL and English as LTR", () => {
    expect(localeDir.fa).toBe("rtl");
    expect(localeDir.en).toBe("ltr");
  });

  it("validates locale values", () => {
    expect(isLocale("fa")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("de")).toBe(false);
  });
});
