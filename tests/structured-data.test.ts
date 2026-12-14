import { describe, it, expect } from "vitest";
import { breadcrumbList, articleSchema, productSchema } from "../src/lib/structured-data";

describe("structured data", () => {
  it("builds breadcrumb positions", () => {
    const data = breadcrumbList([
      { name: "Home", url: "/" },
      { name: "Products", url: "/products" },
    ]) as any;
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement[0].position).toBe(1);
    expect(data.itemListElement[1].position).toBe(2);
  });

  it("creates article schema with language", () => {
    const data = articleSchema({
      headline: "Test",
      url: "/articles/test",
      locale: "fa",
    }) as any;
    expect(data["@type"]).toBe("Article");
    expect(data.inLanguage).toBe("fa");
  });

  it("creates product schema", () => {
    const data = productSchema({ name: "P", url: "/products/p", locale: "en" }) as any;
    expect(data["@type"]).toBe("Product");
    expect(data.name).toBe("P");
  });
});
