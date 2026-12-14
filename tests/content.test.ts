import { describe, it, expect } from "vitest";
import { byLocale } from "../src/lib/content";

describe("content filtering", () => {
  it("filters entries by locale", () => {
    const entries = [
      { data: { locale: "fa" } },
      { data: { locale: "en" } },
    ] as any;
    expect(byLocale(entries, "fa")).toHaveLength(1);
    expect(byLocale(entries, "en")).toHaveLength(1);
  });
});
