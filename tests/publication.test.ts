import { describe, it, expect } from "vitest";
import { isPubliclyVisible } from "../src/lib/publication";

describe("publication safeguard", () => {
  it("hides drafts", () => {
    expect(
      isPubliclyVisible({ data: { status: "draft", publicationApproved: true } }),
    ).toBe(false);
  });

  it("hides unapproved content", () => {
    expect(
      isPubliclyVisible({ data: { status: "published", publicationApproved: false } }),
    ).toBe(false);
  });

  it("hides archived content", () => {
    expect(
      isPubliclyVisible({ data: { status: "archived", publicationApproved: true } }),
    ).toBe(false);
  });

  it("publishes approved published content", () => {
    expect(
      isPubliclyVisible({ data: { status: "published", publicationApproved: true } }),
    ).toBe(true);
  });

  it("hides articles in review", () => {
    expect(
      isPubliclyVisible({
        data: {
          status: "published",
          publicationApproved: true,
          editorialStatus: "in_review",
        },
      }),
    ).toBe(false);
  });

  it("hides unapproved editorial articles", () => {
    expect(
      isPubliclyVisible({
        data: {
          status: "published",
          publicationApproved: true,
          editorialStatus: "draft",
        },
      }),
    ).toBe(false);
  });

  it("publishes approved original-language articles with unfinished translation status", () => {
    expect(
      isPubliclyVisible({
        data: {
          status: "published",
          publicationApproved: true,
          locale: "fa",
          editorialStatus: "approved",
          translationReviewStatus: "not_started",
        },
      }),
    ).toBe(true);
  });

  it("hides translated articles without approved translation review", () => {
    expect(
      isPubliclyVisible({
        data: {
          status: "published",
          publicationApproved: true,
          locale: "en",
          editorialStatus: "approved",
          translationReviewStatus: "not_started",
        },
      }),
    ).toBe(false);
  });

  it("publishes translated articles with approved translation review", () => {
    expect(
      isPubliclyVisible({
        data: {
          status: "published",
          publicationApproved: true,
          locale: "en",
          editorialStatus: "approved",
          translationReviewStatus: "approved",
        },
      }),
    ).toBe(true);
  });

  it("hides articles with missing reviewers", () => {
    const authors = [{ id: "author-1", data: { contentId: "author-1", status: "published", publicationApproved: true } }];
    expect(
      isPubliclyVisible(
        {
          data: {
            status: "published",
            publicationApproved: true,
            locale: "fa",
            editorialStatus: "approved",
            author: "author-1",
            reviewers: [],
            references: [{ url: "https://example.com" }],
          },
        },
        authors as any,
      ),
    ).toBe(false);
  });

  it("hides articles with unapproved reviewers", () => {
    const authors = [
      { id: "author-1", data: { contentId: "author-1", status: "published", publicationApproved: true } },
      { id: "reviewer-1", data: { contentId: "reviewer-1", status: "draft", publicationApproved: false } },
    ];
    expect(
      isPubliclyVisible(
        {
          data: {
            status: "published",
            publicationApproved: true,
            locale: "fa",
            editorialStatus: "approved",
            author: "author-1",
            reviewers: ["reviewer-1"],
            references: [{ url: "https://example.com" }],
          },
        },
        authors as any,
      ),
    ).toBe(false);
  });

  it("publishes articles with approved author, reviewer and references", () => {
    const authors = [
      { id: "author-1", data: { contentId: "author-1", status: "published", publicationApproved: true } },
      { id: "reviewer-1", data: { contentId: "reviewer-1", status: "published", publicationApproved: true } },
    ];
    expect(
      isPubliclyVisible(
        {
          data: {
            status: "published",
            publicationApproved: true,
            locale: "fa",
            editorialStatus: "approved",
            author: "author-1",
            reviewers: ["reviewer-1"],
            references: [{ url: "https://example.com" }],
          },
        },
        authors as any,
      ),
    ).toBe(true);
  });
});
