import { describe, it, expect } from "vitest";
import {
  findPublicCounterpart,
  isPubliclyVisible,
  publicAssets,
  publicByLocale,
  type AuthorRecord,
  type PublicationEntry,
  type PublicationFields,
} from "../src/lib/publication";

const authors: AuthorRecord[] = [
  {
    id: "author-1",
    data: {
      contentId: "author-1",
      status: "published",
      publicationApproved: true,
      identityVerified: true,
    },
  },
  {
    id: "reviewer-1",
    data: {
      contentId: "reviewer-1",
      status: "published",
      publicationApproved: true,
      identityVerified: true,
    },
  },
  {
    id: "reviewer-draft",
    data: {
      contentId: "reviewer-draft",
      status: "draft",
      publicationApproved: false,
      identityVerified: false,
    },
  },
];

function reference(overrides: Record<string, unknown> = {}) {
  return {
    sourceId: "SRC-001",
    title: "Example official source",
    url: "https://example.org/source",
    type: "standard",
    classification: "international_standard",
    verifiedAt: "2026-11-01",
    ...overrides,
  };
}

function scientificEntry(
  overrides: Record<string, unknown> = {},
): PublicationEntry<PublicationFields> {
  return {
    id: "fa/demo",
    data: {
      contentId: "demo",
      locale: "fa",
      originalLocale: "fa",
      isTranslation: false,
      status: "published",
      publicationApproved: true,
      editorialStatus: "approved",
      editorialApproval: { approvedBy: "editorial-board", approvedAt: "2026-11-20" },
      author: "author-1",
      reviewers: ["reviewer-1"],
      references: [reference()],
      conflictsOfInterest: "none declared",
      lastReviewedAt: "2026-11-20",
      nextReviewAt: "2027-11-20",
      ...overrides,
    },
  };
}

function translatedEntry(overrides: Record<string, unknown> = {}): PublicationEntry<PublicationFields> {
  const base = scientificEntry();
  return {
    id: "en/demo",
    data: {
      ...base.data,
      locale: "en",
      originalLocale: "fa",
      isTranslation: true,
      translationReviewStatus: "approved",
      translationApproval: {
        sourceLocale: "fa",
        targetLocale: "en",
        approvedBy: "translation-editor",
        approvedAt: "2026-11-22",
      },
      ...overrides,
    },
  };
}

describe("centralized publication policy", () => {
  it("hides drafts, unapproved and archived content", () => {
    expect(
      isPubliclyVisible("articles", scientificEntry({ status: "draft" }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ publicationApproved: false }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ status: "archived" }), { authors }),
    ).toBe(false);
  });

  it("fails closed for unknown collections and scientific entries without author context", () => {
    expect(isPubliclyVisible("unknown", scientificEntry(), { authors })).toBe(false);
    expect(isPubliclyVisible("articles", scientificEntry())).toBe(false);
    expect(isPubliclyVisible("standards", scientificEntry())).toBe(false);
    expect(isPubliclyVisible("glossary", scientificEntry())).toBe(false);
    expect(isPubliclyVisible("tools", scientificEntry())).toBe(false);
  });

  it("requires explicit and consistent translation origin fields", () => {
    const missingOrigin = scientificEntry({
      originalLocale: undefined,
      isTranslation: undefined,
    });
    expect(isPubliclyVisible("articles", missingOrigin, { authors })).toBe(false);

    const contradictory = scientificEntry({
      locale: "en",
      originalLocale: "fa",
      isTranslation: false,
    });
    expect(isPubliclyVisible("articles", contradictory, { authors })).toBe(false);

    const sameLocaleTranslation = scientificEntry({
      locale: "fa",
      originalLocale: "fa",
      isTranslation: true,
      translationReviewStatus: "approved",
      translationApproval: {
        sourceLocale: "fa",
        targetLocale: "fa",
        approvedBy: "translation-editor",
        approvedAt: "2026-11-22",
      },
    });
    expect(isPubliclyVisible("articles", sameLocaleTranslation, { authors })).toBe(false);
  });

  it("publishes an approved original article with complete governance", () => {
    expect(isPubliclyVisible("articles", scientificEntry(), { authors })).toBe(true);
  });

  it("publishes an approved translation with approved translation review and record", () => {
    expect(isPubliclyVisible("articles", translatedEntry(), { authors })).toBe(true);
  });

  it("hides a translation with unapproved or missing translation review", () => {
    expect(
      isPubliclyVisible(
        "articles",
        translatedEntry({ translationReviewStatus: "not_started" }),
        { authors },
      ),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        translatedEntry({ translationApproval: undefined }),
        { authors },
      ),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        translatedEntry({
          translationApproval: {
            sourceLocale: "en",
            targetLocale: "fa",
            approvedBy: "translation-editor",
            approvedAt: "2026-11-22",
          },
        }),
        { authors },
      ),
    ).toBe(false);
  });

  it("hides articles without editorial approval, conflicts disclosure or review dates", () => {
    expect(
      isPubliclyVisible("articles", scientificEntry({ editorialStatus: "in_review" }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ editorialApproval: undefined }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ conflictsOfInterest: "" }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ nextReviewAt: "2026-01-01" }), { authors }),
    ).toBe(false);
  });

  it("hides articles with missing, unapproved or self reviewers", () => {
    expect(
      isPubliclyVisible("articles", scientificEntry({ reviewers: [] }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ reviewers: ["reviewer-draft"] }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("articles", scientificEntry({ reviewers: ["author-1"] }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        scientificEntry({ author: "missing-author" }),
        { authors },
      ),
    ).toBe(false);
  });

  it("hides articles with missing or invalid references", () => {
    expect(isPubliclyVisible("articles", scientificEntry({ references: [] }), { authors })).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        scientificEntry({ references: [reference({ url: "javascript:alert(1)" })] }),
        { authors },
      ),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        scientificEntry({ references: [reference({ sourceId: "" })] }),
        { authors },
      ),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        scientificEntry({ references: [reference({ classification: "unknown" })] }),
        { authors },
      ),
    ).toBe(false);
    expect(
      isPubliclyVisible(
        "articles",
        scientificEntry({ references: [reference({ verifiedAt: undefined })] }),
        { authors },
      ),
    ).toBe(false);
  });

  it("applies the same scientific rules to standards, glossary and tools", () => {
    const standardFields = { officialUrl: "https://example.org/std", edition: "2026", organization: "ISO", code: "ISO 1" };
    for (const collection of ["articles", "glossary", "tools"]) {
      expect(isPubliclyVisible(collection, scientificEntry(), { authors })).toBe(true);
      expect(
        isPubliclyVisible(collection, scientificEntry({ reviewers: ["reviewer-draft"] }), { authors }),
      ).toBe(false);
      expect(
        isPubliclyVisible(collection, scientificEntry({ references: [] }), { authors }),
      ).toBe(false);
      expect(
        isPubliclyVisible(collection, translatedEntry({ translationReviewStatus: "in_review" }), {
          authors,
        }),
      ).toBe(false);
    }
    expect(isPubliclyVisible("standards", scientificEntry(standardFields), { authors })).toBe(true);
    expect(
      isPubliclyVisible("standards", scientificEntry({ ...standardFields, reviewers: [] }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("standards", translatedEntry({ ...standardFields, translationReviewStatus: "in_review" }), { authors }),
    ).toBe(false);
  });

  it("requires standards to include edition, organization and an official URL", () => {
    expect(
      isPubliclyVisible("standards", scientificEntry({ officialUrl: "https://example.org/std", edition: "2026", organization: "ISO", code: "ISO 1" }), { authors }),
    ).toBe(true);
    expect(
      isPubliclyVisible("standards", scientificEntry({ edition: "2026", organization: "ISO", code: "ISO 1" }), { authors }),
    ).toBe(false);
    expect(
      isPubliclyVisible("standards", scientificEntry({ officialUrl: "https://example.org/std", organization: "ISO", code: "ISO 1" }), { authors }),
    ).toBe(false);
  });

  it("keeps commercial approval separate from assets and filters unpublished assets", () => {
    const product: PublicationEntry<PublicationFields> = {
      id: "fa/product",
      data: {
        contentId: "product",
        locale: "fa",
        originalLocale: "fa",
        isTranslation: false,
        status: "published",
        publicationApproved: true,
      },
    };
    expect(isPubliclyVisible("products", product)).toBe(true);

    const rights = {
      holder: "Nikan Atrin Teb",
      license: "company-owned",
      verifiedAt: "2026-11-01",
    };
    expect(
      publicAssets([
        { url: "/media/approved.svg", publicationApproved: true, rights },
        { url: "/media/unapproved.svg", publicationApproved: false, rights },
        { url: "/media/no-rights.svg", publicationApproved: true },
      ]),
    ).toHaveLength(1);
  });

  it("finds only strict public counterparts and never falls back to weaker filters", () => {
    const fa = scientificEntry();
    const enApproved = translatedEntry();
    const enUnapproved: PublicationEntry<PublicationFields> = {
      ...translatedEntry({ translationReviewStatus: "not_started" }),
      id: "en/demo-unapproved",
    };
    expect(
      findPublicCounterpart("articles", [fa, enApproved], fa, "en", { authors })?.id,
    ).toBe("en/demo");
    expect(
      findPublicCounterpart("articles", [fa, enUnapproved], fa, "en", { authors }),
    ).toBeUndefined();
    expect(
      publicByLocale("articles", [fa, enApproved, enUnapproved], "en", { authors }).map((e) => e.id),
    ).toEqual(["en/demo"]);
  });
});
