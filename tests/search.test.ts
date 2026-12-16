import { describe, expect, it } from "vitest";
import {
  SEARCH_TYPES,
  createSearchIndex,
  createSearchRecord,
  describeSynonymMatch,
  findActiveSynonymGroups,
  isEditableTag,
  nextResultIndex,
  relatedSynonymGroups,
  searchIndex,
  shouldFocusSearch,
} from "../src/lib/search";
import {
  SCIENTIFIC_SYNONYMS,
  getSynonymGroup,
  primarySynonymTerm,
} from "../src/lib/search-synonyms";
import {
  SCIENTIFIC_NAVIGATION,
  classifyNavigationDomains,
  navigationCategoryById,
} from "../src/lib/search-navigation";
import { compactSearchText, textContainsKeyword, tokenizeSearchText } from "../src/lib/search-text";

function idsFor(index: ReturnType<typeof createSearchIndex>, query: string, extra = {}) {
  return searchIndex(index, { query, ...extra }).results.map((result) => result.record.id);
}

const bilingualIndex = createSearchIndex("fa", [
  {
    id: "article:fa-steam",
    type: "article",
    title: "استریلیزاسیون با بخار",
    description: "مقاله آزمایشی درباره بخار.",
    url: "/articles/fa-steam",
  },
  {
    id: "article:en-steam",
    type: "article",
    title: "Steam sterilization",
    description: "Test article about steam.",
    url: "/articles/en-steam",
  },
  {
    id: "article:eo",
    type: "article",
    title: "Ethylene oxide sterilization",
    description: "Test article about اکسید اتیلن.",
    url: "/articles/eo",
  },
  {
    id: "glossary:term",
    type: "glossary",
    title: "واژه آزمایشی",
    description: "تعریف آزمایشی با کد ۱۲۳.",
    url: "/glossary/term",
  },
  {
    id: "product:brush",
    type: "product",
    title: "برس شوینده آندوسکوپ",
    description: "محصول آزمایشی برای تمیزسازی.",
    url: "/products/brush",
  },
  {
    id: "standard:std",
    type: "standard",
    title: "Fixture title without keyword",
    description: "Standard record.",
    url: "/standards/std",
  },
]);

const technologyIndex = createSearchIndex("en", [
  {
    id: "article:plasma",
    type: "article",
    title: "Hydrogen peroxide gas plasma",
    description: "Gas plasma sterilization process.",
    url: "/articles/plasma",
  },
  {
    id: "article:vhp",
    type: "article",
    title: "Vaporized hydrogen peroxide",
    description: "Process using vaporized hydrogen peroxide.",
    keywords: ["VH2O2", "VHP"],
    url: "/articles/vhp",
  },
  {
    id: "article:hydrogen-peroxide",
    type: "article",
    title: "Hydrogen peroxide",
    description: "Chemical agent.",
    url: "/articles/hydrogen-peroxide",
  },
  {
    id: "article:bowie",
    type: "article",
    title: "Bowie-Dick test",
    description: "Test for air removal.",
    url: "/articles/bowie",
  },
  {
    id: "article:pcd",
    type: "article",
    title: "Process challenge device",
    description: "General PCD.",
    keywords: ["PCD"],
    url: "/articles/pcd",
  },
  {
    id: "article:helix",
    type: "article",
    title: "Helix test",
    description: "Helix test device.",
    url: "/articles/helix",
  },
  {
    id: "article:chemical",
    type: "article",
    title: "Chemical indicator",
    description: "Chemical monitoring.",
    url: "/articles/chemical",
  },
  {
    id: "article:biological",
    type: "article",
    title: "Biological indicator",
    description: "Biological monitoring.",
    url: "/articles/biological",
  },
  {
    id: "article:formaldehyde",
    type: "article",
    title: "Formaldehyde process",
    description: "Formaldehyde based process.",
    url: "/articles/formaldehyde",
  },
  {
    id: "article:ltsf",
    type: "article",
    title: "LTSF process",
    description: "Low temperature steam and formaldehyde.",
    url: "/articles/ltsf",
  },
  {
    id: "article:steam",
    type: "article",
    title: "Steam sterilization",
    description: "Moist heat sterilization.",
    url: "/articles/steam",
  },
  {
    id: "article:eo",
    type: "article",
    title: "Ethylene oxide sterilization",
    description: "EtO process.",
    keywords: ["EO"],
    url: "/articles/eo",
  },
  {
    id: "product:filter",
    type: "product",
    title: "Fixture Filter",
    description: "Test filter.",
    identifier: "MRG-REF-900",
    keywords: ["MRG-REF-900"],
    url: "/products/filter",
  },
  {
    id: "standard:iso",
    type: "standard",
    title: "Sterilization standard",
    description: "Standard record.",
    identifier: "ISO 17665:2024",
    keywords: ["ISO", "17665", "2024", "ISO 17665:2024"],
    url: "/standards/iso",
  },
]);

describe("search text normalization", () => {
  it("normalizes Persian/Arabic letters, ZWNJ and Persian/Latin digits", () => {
    const index = createSearchIndex("fa", [
      {
        id: "article:normalize",
        type: "article",
        title: "استریل‌کننده بخار",
        description: "کد ۱۲۳ آزمایشی",
        url: "/articles/normalize",
      },
    ]);
    expect(idsFor(index, "استريل كننده")).toEqual(["article:normalize"]);
    expect(idsFor(index, "استریل کننده")).toEqual(["article:normalize"]);
    expect(idsFor(index, "بخار 123")).toEqual(["article:normalize"]);
    expect(idsFor(index, "بخار ۱۲۳")).toEqual(["article:normalize"]);
    expect(idsFor(index, "۱۲۳")).toEqual(["article:normalize"]);
    expect(idsFor(index, "123")).toEqual(["article:normalize"]);
  });

  it("tokenizes technical identifiers and separates punctuation", () => {
    expect(tokenizeSearchText("FIX-REF_201 / ISO 17665")).toEqual([
      "fix",
      "ref",
      "201",
      "iso",
      "17665",
    ]);
    expect(compactSearchText("FIX-REF-201")).toBe("fixref201");
    expect(
      textContainsKeyword(
        tokenizeSearchText("اندیکاتور شیمیایی"),
        "اندیکاتور شیمیایی",
        "اندیکاتور شیمیایی",
      ),
    ).toBe(true);
    expect(
      textContainsKeyword(
        tokenizeSearchText("اندیکاتور بیولوژیک"),
        "اندیکاتور بیولوژیک",
        "اندیکاتور شیمیایی",
      ),
    ).toBe(false);
  });

  it("finds REF identifiers, compact REF forms and standard numbers", () => {
    expect(idsFor(technologyIndex, "MRG-REF-900")).toEqual(["product:filter"]);
    expect(idsFor(technologyIndex, "mrg ref 900")).toEqual(["product:filter"]);
    expect(idsFor(technologyIndex, "mrgref900")).toEqual(["product:filter"]);
    expect(idsFor(technologyIndex, "ISO 17665")).toEqual(["standard:iso"]);
    expect(idsFor(technologyIndex, "iso17665")).toEqual(["standard:iso"]);
    expect(idsFor(technologyIndex, "17665")).toEqual(["standard:iso"]);
    expect(idsFor(technologyIndex, "MRG-REF-999")).toEqual([]);
  });

  it("matches technical abbreviations exactly and supports synonym expansion", () => {
    expect(idsFor(technologyIndex, "VHP")).toContain("article:vhp");
    expect(idsFor(technologyIndex, "VH2O2")).toContain("article:vhp");
    expect(idsFor(technologyIndex, "EO")).toContain("article:eo");
    expect(idsFor(technologyIndex, "EtO")).toContain("article:eo");
    expect(idsFor(technologyIndex, "EO")).not.toContain("article:steam");
  });
});

describe("configurable scientific synonyms", () => {
  const requiredPairs: [string, string][] = [
    ["Steam", "steam"],
    ["بخار", "steam"],
    ["Chemical indicator", "chemical-indicator"],
    ["اندیکاتور شیمیایی", "chemical-indicator"],
    ["Biological indicator", "biological-indicator"],
    ["اندیکاتور بیولوژیک", "biological-indicator"],
    ["Hydrogen peroxide", "hydrogen-peroxide"],
    ["پراکسید هیدروژن", "hydrogen-peroxide"],
    ["VH2O2", "vh2o2"],
    ["VHP", "vh2o2"],
    ["Hydrogen peroxide gas plasma", "hydrogen-peroxide-gas-plasma"],
    ["پلاسما", "hydrogen-peroxide-gas-plasma"],
    ["Ethylene oxide", "ethylene-oxide"],
    ["EO", "ethylene-oxide"],
    ["EtO", "ethylene-oxide"],
    ["اتیلن اکساید", "ethylene-oxide"],
    ["Formaldehyde", "formaldehyde"],
    ["LTSF", "formaldehyde"],
    ["Bowie-Dick", "bowie-dick"],
    ["PCD", "pcd"],
    ["Helix", "helix"],
  ];

  it("covers every required scientific synonym term with a configured group", () => {
    for (const [query, expectedGroup] of requiredPairs) {
      const active = findActiveSynonymGroups(query).map((group) => group.id);
      expect(active, `query ${query}`).toContain(expectedGroup);
      expect(describeSynonymMatch(query).expandedTerms.length).toBeGreaterThan(0);
    }
    expect(SCIENTIFIC_SYNONYMS.length).toBeGreaterThanOrEqual(11);
  });

  it("expands Persian and English terms in both directions", () => {
    expect(idsFor(bilingualIndex, "steam")).toContain("article:fa-steam");
    expect(idsFor(bilingualIndex, "بخار")).toContain("article:en-steam");
    expect(idsFor(bilingualIndex, "اتیلن اکساید")).toContain("article:eo");
    expect(idsFor(bilingualIndex, "EO")).toContain("article:eo");
    expect(idsFor(bilingualIndex, "EO")).not.toContain("article:en-steam");
    expect(idsFor(bilingualIndex, "LTSF")).not.toContain("article:fa-steam");
    expect(idsFor(technologyIndex, "LTSF")).toEqual(
      expect.arrayContaining(["article:formaldehyde", "article:ltsf"]),
    );
    expect(idsFor(technologyIndex, "formaldehyde")).toContain("article:ltsf");
  });

  it("never merges distinct technologies through synonym expansion", () => {
    expect(idsFor(technologyIndex, "VHP")).toContain("article:vhp");
    expect(idsFor(technologyIndex, "VHP")).not.toContain("article:plasma");
    expect(idsFor(technologyIndex, "VH2O2")).not.toContain("article:plasma");
    expect(idsFor(technologyIndex, "plasma")).toContain("article:plasma");
    expect(idsFor(technologyIndex, "plasma")).not.toContain("article:vhp");
    expect(idsFor(technologyIndex, "پلاسما")).not.toContain("article:vhp");

    expect(idsFor(technologyIndex, "Bowie-Dick")).toEqual(["article:bowie"]);
    expect(idsFor(technologyIndex, "PCD")).not.toContain("article:bowie");
    expect(idsFor(technologyIndex, "PCD")).not.toContain("article:helix");
    expect(idsFor(technologyIndex, "Helix")).toEqual(["article:helix"]);

    expect(idsFor(technologyIndex, "chemical indicator")).not.toContain("article:biological");
    expect(idsFor(technologyIndex, "biological indicator")).not.toContain("article:chemical");
    expect(idsFor(technologyIndex, "EO")).not.toContain("article:steam");
  });

  it("exposes related concepts as separate searches, not merged results", () => {
    const vhpMatch = describeSynonymMatch("VHP");
    expect(vhpMatch.groupIds).toEqual(["vh2o2"]);
    expect(vhpMatch.relatedGroupIds).toContain("hydrogen-peroxide-gas-plasma");
    expect(relatedSynonymGroups("VHP").map((group) => group.id)).toContain(
      "hydrogen-peroxide-gas-plasma",
    );

    const bowieMatch = describeSynonymMatch("Bowie-Dick");
    expect(bowieMatch.groupIds).toEqual(["bowie-dick"]);
    expect(bowieMatch.relatedGroupIds).toEqual(["pcd", "helix"]);

    const pcdGroup = getSynonymGroup("pcd");
    expect(pcdGroup).toBeTruthy();
    expect(primarySynonymTerm(pcdGroup!, "fa")).toMatch(/[\u0600-\u06FF]/);
    expect(primarySynonymTerm(pcdGroup!, "en")).toMatch(/[A-Za-z]/);
    expect(SCIENTIFIC_SYNONYMS.every((group) => group.terms.length > 0)).toBe(true);
  });

  it("does not chain expansion from one technology into another", () => {
    // VH2O2 group has terms containing "hydrogen peroxide"; the hydrogen
    // peroxide group must not also become active and pull in unrelated terms.
    expect(findActiveSynonymGroups("VHP").map((group) => group.id)).toEqual(["vh2o2"]);
    expect(describeSynonymMatch("VHP").expandedTerms).not.toContain("plasma");
    expect(describeSynonymMatch("VHP").expandedTerms).not.toContain("پلاسما");
  });
});

describe("bilingual search, grouping and filters", () => {
  it("returns no results without a query or filter, and groups filtered records", () => {
    const empty = searchIndex(bilingualIndex, {});
    expect(empty.results).toEqual([]);
    expect(empty.groups).toEqual([]);

    const domainOnly = searchIndex(bilingualIndex, { domain: "cleaning" });
    expect(domainOnly.results.map((result) => result.record.id)).toContain("product:brush");
    expect(domainOnly.groups.every((group) => group.type === "product")).toBe(true);

    const typeOnly = searchIndex(bilingualIndex, { type: "glossary" });
    expect(typeOnly.results.map((result) => result.record.id)).toEqual(["glossary:term"]);
  });

  it("groups results by content type in a stable order", () => {
    const outcome = searchIndex(bilingualIndex, { query: "آزمایشی" });
    expect(outcome.results.length).toBeGreaterThan(0);
    const groupTypes = outcome.groups.map((group) => group.type);
    const expectedOrder = SEARCH_TYPES.map((type) => type.id).filter((type) =>
      groupTypes.includes(type as never),
    );
    expect(groupTypes).toEqual(expectedOrder);
    expect(outcome.groups.flatMap((group) => group.results)).toHaveLength(outcome.results.length);
  });

  it("filters by content type and combines type with query", () => {
    expect(idsFor(bilingualIndex, "استریلیزاسیون", { type: "article" })).toEqual([
      "article:fa-steam",
    ]);
    expect(idsFor(bilingualIndex, "استریلیزاسیون", { type: "glossary" })).toEqual([]);
  });

  it("ranks exact title matches before description-only matches", () => {
    const outcome = searchIndex(bilingualIndex, { query: "استریلیزاسیون با بخار" });
    expect(outcome.results[0]?.record.id).toBe("article:fa-steam");
  });

  it("uses a deterministic record builder and index metadata", () => {
    const record = createSearchRecord({
      id: "product:sample",
      type: "product",
      title: "نمونه محصول",
      description: "توضیح با کد FIX-1",
      url: "/products/sample",
      keywords: ["برند نمونه", "FIX-1", "FIX-1"],
    });
    expect(record.keywords).toEqual(["برند نمونه", "FIX-1"]);
    expect(new Set(record.tokens).size).toBe(record.tokens.length);
    expect(record.domains).toEqual([]);

    const duplicateIndex = createSearchIndex("en", [
      { id: "a", type: "article", title: "Zulu", url: "/z" },
      { id: "a", type: "article", title: "Alpha", url: "/a" },
      { id: "b", type: "standard", title: "Beta", url: "/b" },
    ]);
    expect(duplicateIndex.version).toBe(1);
    expect(duplicateIndex.total).toBe(2);
    expect(duplicateIndex.records.map((item) => item.id)).toEqual(["a", "b"]);
    expect(Object.values(duplicateIndex.counts).reduce((sum, value) => sum + value, 0)).toBe(2);
  });
});

describe("scientific navigation taxonomy", () => {
  it("contains the required extensible top-level areas", () => {
    expect(SCIENTIFIC_NAVIGATION.map((category) => category.id)).toEqual([
      "sterilization-methods",
      "monitoring-methods",
      "cleaning",
      "packaging",
      "device-reprocessing",
      "standards",
    ]);
    for (const category of SCIENTIFIC_NAVIGATION) {
      expect(category.labelFa.length).toBeGreaterThan(0);
      expect(category.labelEn.length).toBeGreaterThan(0);
      expect(category.keywords.length).toBeGreaterThan(0);
      expect(new Set(category.children.map((child) => child.id)).size).toBe(
        category.children.length,
      );
      expect(navigationCategoryById(category.id)).toBe(category);
    }
  });

  it("assigns subject areas from public record text and always includes standards", () => {
    expect(
      classifyNavigationDomains("product", ["برس شوینده آندوسکوپ یک‌بارمصرف"]),
    ).toEqual(expect.arrayContaining(["cleaning", "device-reprocessing"]));
    expect(classifyNavigationDomains("product", ["Sterile packaging pouch"])).toContain(
      "packaging",
    );
    expect(classifyNavigationDomains("product", ["Endoscope cleaning brush"])).toEqual(
      expect.arrayContaining(["cleaning", "device-reprocessing"]),
    );
    expect(classifyNavigationDomains("standard", ["Neutral title"])).toEqual(["standards"]);
    expect(classifyNavigationDomains("glossary", ["Neutral definition"])).toEqual([]);
    // Broad words such as "en" in English slugs and "verification" in
    // regulatory labels must not classify unrelated records.
    expect(
      classifyNavigationDomains("category", [
        "Fixture category",
        "Temporary integration-test category.",
        "fixture-category-en",
      ]),
    ).toEqual([]);
    expect(
      classifyNavigationDomains("product", ["Sample product", "Regulatory verification pending"]),
    ).toEqual([]);
  });

  it("drives result domains and navigation filtering", () => {
    const outcome = searchIndex(bilingualIndex, { query: "برس", domain: "cleaning" });
    expect(outcome.results.map((result) => result.record.id)).toEqual(["product:brush"]);
    expect(
      searchIndex(bilingualIndex, { query: "برس", domain: "packaging" }).results,
    ).toEqual([]);
    const unknownDomain = searchIndex(bilingualIndex, { query: "برس", domain: "does-not-exist" });
    expect(unknownDomain.results).toEqual([]);
  });
});

describe("keyboard accessibility helpers", () => {
  it("moves through results with wrap-around, Home and End", () => {
    expect(nextResultIndex(-1, 3, "ArrowDown")).toBe(0);
    expect(nextResultIndex(0, 3, "ArrowDown")).toBe(1);
    expect(nextResultIndex(2, 3, "ArrowDown")).toBe(0);
    expect(nextResultIndex(-1, 3, "ArrowUp")).toBe(2);
    expect(nextResultIndex(0, 3, "ArrowUp")).toBe(2);
    expect(nextResultIndex(1, 3, "Home")).toBe(0);
    expect(nextResultIndex(1, 3, "End")).toBe(2);
    expect(nextResultIndex(1, 3, "Enter")).toBeUndefined();
    expect(nextResultIndex(0, 0, "ArrowDown")).toBeUndefined();
  });

  it("activates the slash shortcut only outside editable controls", () => {
    expect(shouldFocusSearch({ key: "/" }, "BODY")).toBe(true);
    expect(shouldFocusSearch({ key: "/" }, "INPUT")).toBe(false);
    expect(shouldFocusSearch({ key: "/" }, "TEXTAREA")).toBe(false);
    expect(shouldFocusSearch({ key: "/" }, "SELECT")).toBe(false);
    expect(shouldFocusSearch({ key: "/" }, "DIV", true)).toBe(false);
    expect(shouldFocusSearch({ key: "/", ctrlKey: true }, "BODY")).toBe(false);
    expect(shouldFocusSearch({ key: "/", metaKey: true }, "BODY")).toBe(false);
    expect(shouldFocusSearch({ key: "a" }, "BODY")).toBe(false);
    expect(isEditableTag("input")).toBe(true);
    expect(isEditableTag("DIV", true)).toBe(true);
    expect(isEditableTag("DIV")).toBe(false);
  });
});
