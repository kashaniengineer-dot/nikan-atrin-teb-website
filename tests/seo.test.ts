import { describe, it, expect } from "vitest";
import { isPlaceholderSite, canonicalUrl, serializeJsonLd } from "../src/lib/seo";

describe("SEO canonical configuration", () => {
  it("treats example.invalid as placeholder", () => {
    expect(isPlaceholderSite(new URL("https://example.invalid"))).toBe(true);
  });

  it("treats localhost as placeholder", () => {
    expect(isPlaceholderSite(new URL("http://localhost:3000"))).toBe(true);
  });

  it("treats a real domain as configured", () => {
    expect(isPlaceholderSite(new URL("https://example.com"))).toBe(false);
  });

  it("returns undefined canonical for placeholder site", () => {
    expect(canonicalUrl(new URL("https://example.invalid"), "/products")).toBeUndefined();
  });

  it("returns absolute canonical for configured site", () => {
    expect(canonicalUrl(new URL("https://example.com"), "/products")).toBe("https://example.com/products/");
  });

  it("escapes HTML in JSON-LD serialization", () => {
    expect(serializeJsonLd({ text: "</script><script>alert(1)</script>" })).not.toContain("<script>");
  });
});
