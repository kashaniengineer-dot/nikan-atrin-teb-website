import type { CollectionEntry } from "astro:content";

export type PublicationFields = {
  status: "draft" | "published" | "archived";
  publicationApproved: boolean;
  editorialStatus?: "draft" | "in_review" | "approved";
  translationReviewStatus?: "not_started" | "in_review" | "approved";
};

export function isPubliclyVisible<T extends PublicationFields>(entry: {
  data: T;
}): boolean {
  if (entry.data.status !== "published") return false;
  if (entry.data.publicationApproved !== true) return false;
  if (
    entry.data.editorialStatus !== undefined &&
    entry.data.editorialStatus !== "approved"
  ) {
    return false;
  }
  if (
    entry.data.translationReviewStatus !== undefined &&
    entry.data.translationReviewStatus === "in_review"
  ) {
    return false;
  }
  return true;
}

export function publicEntries<T extends CollectionEntry<any>>(
  entries: T[],
): T[] {
  return entries.filter((entry) => isPubliclyVisible(entry as any));
}
