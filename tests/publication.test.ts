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
});
