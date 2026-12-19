import { describe, expect, it } from "vitest";
import {
  STATIC_BILINGUAL_PATHS,
  bilingualPair,
  defaultAlternates,
  defaultLanguageSwitch,
  isStaticBilingualPath,
  normalizePagePath,
} from "../src/lib/routes";
import { canonicalUrl } from "../src/lib/seo";

describe("trailing slash normalization", () => {
  it("normalizes page paths to a single trailing slash", () => {
    expect(normalizePagePath("/about")).toBe("/about/");
    expect(normalizePagePath("/about/")).toBe("/about/");
    expect(normalizePagePath("about")).toBe("/about/");
    expect(normalizePagePath("/en//about")).toBe("/en/about/");
    expect(normalizePagePath("/")).toBe("/");
    expect(normalizePagePath("/search/?domain=steam")).toBe("/search/");
  });

  it("keeps file and asset paths unchanged", () => {
    expect(normalizePagePath("/media/report.pdf")).toBe("/media/report.pdf");
    expect(normalizePagePath("/search-index/fa.json")).toBe("/search-index/fa.json");
    expect(normalizePagePath("/robots.txt")).toBe("/robots.txt");
    expect(normalizePagePath("/fonts/inter-latin-400-normal.woff2")).toBe(
      "/fonts/inter-latin-400-normal.woff2",
    );
  });

  it("appends trailing slashes to canonical URLs for configured sites", () => {
    expect(canonicalUrl(new URL("https://example.com"), "/products")).toBe(
      "https://example.com/products/",
    );
    expect(canonicalUrl(new URL("https://example.com"), "/en/about")).toBe(
      "https://example.com/en/about/",
    );
    expect(canonicalUrl(new URL("https://example.com"), "/")).toBe("https://example.com/");
  });
});

describe("bilingual route mapping", () => {
  const routes = [
    ["/", "/en/"],
    ["/about", "/en/about"],
    ["/contact/", "/en/contact/"],
    ["/knowledge/", "/en/knowledge/"],
    ["/international-cooperation/", "/en/international-cooperation/"],
    ["/products", "/en/products"],
    ["/categories/", "/en/categories/"],
    ["/brands/", "/en/brands/"],
    ["/downloads/", "/en/downloads/"],
    ["/search/", "/en/search/"],
    ["/standards/", "/en/standards/"],
    ["/glossary/", "/en/glossary/"],
    ["/tools/", "/en/tools/"],
    ["/articles/", "/en/articles/"],
  ] as const;

  it("maps every static equivalent Persian and English route", () => {
    for (const [fa, en] of routes) {
      const normalizedFa = normalizePagePath(fa);
      const normalizedEn = normalizePagePath(en);
      expect(STATIC_BILINGUAL_PATHS.has(normalizedFa)).toBe(true);
      expect(isStaticBilingualPath(normalizedFa)).toBe(true);
      expect(isStaticBilingualPath(normalizedEn)).toBe(true);
      expect(bilingualPair(normalizedFa)).toEqual({ fa: normalizedFa, en: normalizedEn });
      expect(bilingualPair(normalizedEn)).toEqual({ fa: normalizedFa, en: normalizedEn });
      expect(defaultLanguageSwitch("fa", normalizedFa)).toBe(normalizedEn);
      expect(defaultLanguageSwitch("en", normalizedEn)).toBe(normalizedFa);
      expect(defaultAlternates(normalizedFa)).toEqual([
        { locale: "fa", href: normalizedFa },
        { locale: "en", href: normalizedEn },
      ]);
    }
  });

  it("uses x-default as the Persian alternate and preserves self references", () => {
    for (const [fa, en] of routes) {
      const pair = bilingualPair(fa);
      expect(pair.fa).toBe(normalizePagePath(fa));
      expect(pair.en).toBe(normalizePagePath(en));
      const alternates = defaultAlternates(en);
      expect(alternates.find((alt) => alt.locale === "fa")?.href).toBe(pair.fa);
      expect(alternates.find((alt) => alt.locale === "en")?.href).toBe(pair.en);
    }
  });
});
