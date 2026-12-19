import { describe, expect, it } from "vitest";
import {
  MAX_BASKET_ITEMS,
  addBasketItem,
  basketItemKey,
  buildCatalogueProduct,
  buildLookup,
  buildQuotationSummary,
  catalogueFacets,
  filterCatalogueProducts,
  localizeAvailability,
  matchesSearch,
  normalizeBasket,
  normalizeBasketItem,
  normalizeSearchText,
  regulatoryDisplay,
  removeBasketItem,
  selectComparisonProducts,
  setBasketQuantity,
  type RawProductInput,
} from "../src/lib/catalogue";

const brandLookup = buildLookup([
  { keys: ["fixture-brand", "brand-a"], id: "brand-a", label: "برند الف", href: "/brands/alpha" },
  { keys: ["fixture-brand-beta"], id: "brand-b", label: "برند ب", href: "/brands/beta" },
]);
const categoryLookup = buildLookup([
  { keys: ["fixture-category"], id: "cat-a", label: "دسته الف", href: "/categories/alpha" },
  { keys: ["fixture-category-monitoring"], id: "cat-b", label: "دسته ب", href: "/categories/beta" },
]);

const rawA: RawProductInput = {
  contentId: "product-a",
  slug: "product-a",
  title: "دستگاه استریل‌کننده آزمایشی",
  description: "توضیح آزمایشی الف",
  brand: "fixture-brand",
  category: "fixture-category",
  manufacturer: "Fixture Manufacturer",
  commercialAvailability: "available",
  regulatoryVerification: { status: "verified", verifiedAt: "2026-11-01", expiresAt: "2030-12-31" },
  variants: [
    {
      ref: "FIX-REF-201",
      gtin: "00000000000021",
      irc: "FIX-IRC-201",
      imd: "FIX-IMD-201",
      sterilizationMethods: ["steam", "ethylene_oxide"],
      dimensions: { length: "60 cm", custom_key: "value" },
      technicalAttributes: [{ name: "حجم اتاقک آزمایشی", value: "24", unit: "L" }],
      commercialAvailability: "on_request",
    },
  ],
};
const rawB: RawProductInput = {
  contentId: "product-b",
  slug: "product-b",
  title: "کیت آزمایشی",
  description: "توضیح آزمایشی ب",
  brand: "fixture-brand-beta",
  category: "fixture-category-monitoring",
  commercialAvailability: "unavailable",
  regulatoryVerification: { status: "verified", verifiedAt: "2023-01-01", expiresAt: "2025-01-01" },
  variants: [
    {
      ref: "FIX-REF-301",
      gtin: "00000000000031",
      sterilizationMethods: ["plasma"],
    },
  ],
};
const rawC: RawProductInput = {
  contentId: "product-c",
  slug: "product-c",
  title: "محصول سوم آزمایشی",
  description: "توضیح آزمایشی ج",
  brand: "fixture-brand",
  category: "fixture-category-monitoring",
  variants: [{ ref: "FIX-REF-401", sterilizationMethods: ["steam"] }],
};

const productA = buildCatalogueProduct("fa", rawA, brandLookup, categoryLookup, "2026-12-15");
const productB = buildCatalogueProduct("fa", rawB, brandLookup, categoryLookup, "2026-12-15");
const productC = buildCatalogueProduct("fa", rawC, brandLookup, categoryLookup, "2026-12-15");
const products = [productA, productB, productC];

describe("Persian search normalization", () => {
  it("normalizes Arabic letters, diacritics, tatweel, ZWNJ and Persian/Arabic digits", () => {
    expect(normalizeSearchText("استريل‌كننده ۱۲٣")).toBe("استریل کننده 123");
    expect(normalizeSearchText("كِيتٌ مُحصَّل")).toBe("کیت محصل");
    expect(normalizeSearchText("  AUTOCLAVE\t۱۲  ")).toBe("autoclave 12");
  });

  it("matches normalized product names, ZWNJ variants, REF and identifiers", () => {
    expect(matchesSearch("استریل کننده", "دستگاه استریل‌کننده آزمایشی")).toBe(true);
    expect(matchesSearch("استريل‌كننده", "دستگاه استریل‌کننده آزمایشی")).toBe(true);
    expect(matchesSearch("fix-ref-201", productA.searchText)).toBe(true);
    expect(matchesSearch("FIX-IRC-201", productA.searchText)).toBe(true);
    expect(matchesSearch("00000000000031", productB.searchText)).toBe(true);
    expect(matchesSearch("FIX-REF-999", productA.searchText)).toBe(false);
    expect(matchesSearch("", "anything")).toBe(true);
    expect(matchesSearch("missing", "")).toBe(false);
  });
});

describe("catalogue model, localized labels and statuses", () => {
  it("resolves brand/category IDs to human-readable localized names", () => {
    expect(productA.brand).toEqual({ id: "brand-a", label: "برند الف", href: "/brands/alpha" });
    expect(productA.category).toEqual({ id: "cat-a", label: "دسته الف", href: "/categories/alpha" });
    expect(productA.url).toBe("/products/product-a/");
  });

  it("keeps unknown brand/category references as an honest fallback", () => {
    const unknown = buildCatalogueProduct(
      "en",
      { ...rawA, brand: "missing-brand", category: "missing-category" },
      brandLookup,
      categoryLookup,
    );
    expect(unknown.brand).toEqual({ id: "missing-brand", label: "missing-brand" });
    expect(unknown.category).toEqual({ id: "missing-category", label: "missing-category" });
  });

  it("localizes commercial availability and never invents a value", () => {
    expect(localizeAvailability("on_request", "fa").label).toBe("استعلام شود");
    expect(localizeAvailability("on_request", "en").label).toBe("Available on request");
    expect(localizeAvailability("available", "en").label).toBe("Available");
    expect(localizeAvailability("unavailable", "fa").label).toBe("در حال حاضر قابل عرضه نیست");
    expect(localizeAvailability("custom-status", "en")).toMatchObject({
      state: "unknown",
      label: "custom-status",
    });
    expect(localizeAvailability(undefined, "fa").label).toBe("نامشخص");
  });

  it("computes localized dimensions, attributes, documents and sterilization labels", () => {
    expect(productA.sterilization.map((item) => item.label).sort()).toEqual(
      ["بخار", "اکسید اتیلن"].sort(),
    );
    expect(productA.variants[0].dimensions).toEqual([
      { label: "طول", value: "60 cm" },
      { label: "custom_key", value: "value" },
    ]);
    expect(productA.variants[0].attributes).toEqual([
      { label: "حجم اتاقک آزمایشی", value: "24 L" },
    ]);
    expect(productA.variants[0].availability.label).toBe("استعلام شود");
    expect(productB.sterilization[0].label).toBe("پلاسما");
    expect(productA.regulatory.label).toBe("تأییدشده");
  });

  it("marks past expiry dates as expired even when stored status says verified", () => {
    const fa = regulatoryDisplay(
      { status: "verified", verifiedAt: "2023-01-01", expiresAt: "2025-01-01" },
      "fa",
      "2026-12-15",
    );
    expect(fa.state).toBe("expired");
    expect(fa.label).toBe("منقضی‌شده");
    expect(fa.label).not.toBe("تأییدشده");
    expect(fa.detail).toContain("2025-01-01");
    expect(fa.detail).toContain("تأیید فعلی نیست");

    const en = regulatoryDisplay(
      { status: "verified", expiresAt: "2025-01-01" },
      "en",
      "2026-12-15",
    );
    expect(en.state).toBe("expired");
    expect(en.label).toBe("Expired");
    expect(en.detail).toContain("not current verification");

    expect(productB.regulatory.state).toBe("expired");
    expect(productB.variants[0].regulatory.state).toBe("expired");
  });

  it("handles pending, unreadable expiry and verified states conservatively", () => {
    expect(regulatoryDisplay({ status: "pending" }, "en", "2026-12-15")).toMatchObject({
      state: "pending",
      label: "Pending verification",
    });
    expect(
      regulatoryDisplay({ status: "verified", expiresAt: "not-a-date" }, "en", "2026-12-15"),
    ).toMatchObject({ state: "not_verified", label: "Not verified" });
    const valid = regulatoryDisplay(
      { status: "verified", verifiedAt: "2026-11-01", expiresAt: "2030-12-31" },
      "en",
      "2026-12-15",
    );
    expect(valid.state).toBe("verified");
    expect(valid.detail).toContain("2030-12-31");
    expect(regulatoryDisplay(undefined, "en").state).toBe("unspecified");
  });
});

describe("catalogue filters and comparison", () => {
  it("exposes unique brand, category and sterilization facets", () => {
    const facets = catalogueFacets(products);
    expect(facets.brands.map((item) => item.value).sort()).toEqual(["brand-a", "brand-b"]);
    expect(facets.categories.map((item) => item.value).sort()).toEqual(["cat-a", "cat-b"]);
    expect(facets.sterilizations.map((item) => item.value).sort()).toEqual([
      "ethylene_oxide",
      "plasma",
      "steam",
    ]);
  });

  it("filters by name, REF, approved identifiers, brand, category and sterilization", () => {
    expect(filterCatalogueProducts(products, { query: "استریل کننده" }).map((p) => p.contentId)).toEqual([
      "product-a",
    ]);
    expect(filterCatalogueProducts(products, { query: "FIX-REF-301" }).map((p) => p.contentId)).toEqual([
      "product-b",
    ]);
    expect(filterCatalogueProducts(products, { query: "FIX-IMD-201" }).map((p) => p.contentId)).toEqual([
      "product-a",
    ]);
    expect(filterCatalogueProducts(products, { brand: "brand-a" }).map((p) => p.contentId)).toEqual([
      "product-a",
      "product-c",
    ]);
    expect(filterCatalogueProducts(products, { category: "cat-b" }).map((p) => p.contentId)).toEqual([
      "product-b",
      "product-c",
    ]);
    expect(filterCatalogueProducts(products, { sterilization: "plasma" }).map((p) => p.contentId)).toEqual([
      "product-b",
    ]);
    expect(
      filterCatalogueProducts(products, {
        brand: "brand-a",
        category: "cat-b",
        sterilization: "steam",
      }).map((p) => p.contentId),
    ).toEqual(["product-c"]);
    expect(filterCatalogueProducts(products, { query: "no-such-product" })).toEqual([]);
  });

  it("selects up to three unique known products for comparison in stored order", () => {
    const selected = selectComparisonProducts(products, [
      "product-b",
      "product-a",
      "product-b",
      "missing",
      "product-c",
    ]);
    expect(selected.map((p) => p.contentId)).toEqual(["product-b", "product-a", "product-c"]);
    expect(selected[0].regulatory.label).toBe("منقضی‌شده");
    expect(selected[1].brand.label).toBe("برند الف");
    expect(selectComparisonProducts(products, ["product-c", "product-a", "product-b"], 2).map((p) => p.contentId)).toEqual([
      "product-c",
      "product-a",
    ]);
    expect(selectComparisonProducts(products, "product-a")).toEqual([]);
    expect(selectComparisonProducts(products, null)).toEqual([]);
  });
});

describe("local quotation basket", () => {
  const baseItem = {
    productId: "product-a",
    slug: "product-a",
    locale: "fa" as const,
    title: "دستگاه استریل‌کننده آزمایشی",
    variantRef: "FIX-REF-201",
    variantLabel: "REF FIX-REF-201",
    quantity: 1,
  };

  it("adds, merges and updates variant-specific items", () => {
    let basket = addBasketItem([], baseItem);
    expect(basket).toHaveLength(1);
    expect(basket[0].quantity).toBe(1);

    basket = addBasketItem(basket, { ...baseItem, quantity: 2 });
    expect(basket).toHaveLength(1);
    expect(basket[0].quantity).toBe(3);

    basket = addBasketItem(basket, {
      ...baseItem,
      variantRef: "FIX-REF-202",
      variantLabel: "REF FIX-REF-202",
    });
    expect(basket).toHaveLength(2);

    const key = basketItemKey(basket[0]);
    basket = setBasketQuantity(basket, key, 5000);
    expect(basket[0].quantity).toBe(999);
    basket = setBasketQuantity(basket, key, -4);
    expect(basket).toHaveLength(1);
    expect(basket[0].variantRef).toBe("FIX-REF-202");
    basket = removeBasketItem(basket, basketItemKey(basket[0]));
    expect(basket).toHaveLength(0);
  });

  it("sanitizes local storage data and drops unknown/personal fields", () => {
    const normalized = normalizeBasket([
      {
        ...baseItem,
        quantity: -8,
        email: "person@example.org",
        phone: "000",
        name: "Personal Name",
      },
      { ...baseItem, quantity: 2 },
      { productId: "", title: "bad" },
      "bad",
    ]);
    expect(normalized).toHaveLength(1);
    expect(normalized[0].quantity).toBe(1);
    expect(Object.keys(normalized[0]).sort()).toEqual([
      "locale",
      "productId",
      "quantity",
      "slug",
      "title",
      "variantLabel",
      "variantRef",
    ]);
    expect(normalizeBasketItem({ ...baseItem, locale: "de" })).toBeUndefined();
    expect(normalizeBasket("not-an-array")).toEqual([]);
  });

  it("caps basket size and builds a non-personal bilingual summary", () => {
    let basket: ReturnType<typeof addBasketItem> = [];
    for (let i = 0; i < MAX_BASKET_ITEMS + 5; i += 1) {
      basket = addBasketItem(basket, {
        ...baseItem,
        productId: `product-${i}`,
        slug: `product-${i}`,
        variantRef: "",
        variantLabel: "",
      });
    }
    expect(basket).toHaveLength(MAX_BASKET_ITEMS);
    basket = addBasketItem(basket, {
      ...baseItem,
      productId: "overflow",
      slug: "overflow",
      variantRef: "",
      variantLabel: "",
    });
    expect(basket).toHaveLength(MAX_BASKET_ITEMS);
    expect(basket.some((item) => item.productId === "overflow")).toBe(false);

    const en = buildQuotationSummary("en", [baseItem]);
    expect(en).toContain("Product quotation request");
    expect(en).toContain(baseItem.title);
    expect(en).toContain("REF FIX-REF-201");
    expect(en).toContain("Quantity: 1");
    expect(en).toContain("no personal information");
    expect(en).not.toContain("email");

    const fa = buildQuotationSummary("fa", [{ ...baseItem, quantity: 2 }]);
    expect(fa).toContain("درخواست استعلام محصولات");
    expect(fa).toContain("تعداد: 2");
    expect(fa).toContain("اطلاعات شخصی");
    expect(buildQuotationSummary("en", [])).toContain("empty");
  });
});
