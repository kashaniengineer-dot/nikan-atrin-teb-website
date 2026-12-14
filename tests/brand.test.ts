import { describe, it, expect } from "vitest";
import { brand } from "../src/lib/brand";
import { localeDir, isLocale } from "../src/lib/i18n";

describe("brand configuration", () => {
  it("uses NIKAN as display brand", () => {
    expect(brand.display).toBe("NIKAN");
    expect(brand.displayFa).toBe("نیکان");
  });

  it("keeps legal name separate", () => {
    expect(brand.legal).toBe("Nikan Atrin Teb");
  });

  it("names the knowledge section", () => {
    expect(brand.knowledgeSection).toBe("NIKAN Knowledge Center");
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