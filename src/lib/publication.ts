import type { CollectionEntry } from "astro:content";

export type PublicationFields = {
  status: "draft" | "published" | "archived";
  publicationApproved: boolean;
  editorialStatus?: "draft" | "in_review" | "approved";
  translationReviewStatus?: "not_started" | "in_review" | "approved";
  locale?: string;
  originalLocale?: string;
  isTranslation?: boolean;
  author?: string;
  reviewers?: string[];
  references?: { url?: string }[];
};

export type AuthorRecord = {
  id?: string;
  data: {
    contentId?: string;
    status?: string;
    publicationApproved?: boolean;
    locale?: string;
  };
};

export function isOriginalLanguage(entry: { data: PublicationFields }): boolean {
  if (entry.data.isTranslation === true) return false;
  if (entry.data.isTranslation === false) return true;
  if (!entry.data.locale) return true;
  const originalLocale = entry.data.originalLocale ?? "fa";
  return entry.data.locale === originalLocale;
}

export function isPubliclyVisible<T extends PublicationFields>(
  entry: { data: T },
  authors?: AuthorRecord[],
): boolean {
  if (entry.data.status !== "published") return false;
  if (entry.data.publicationApproved !== true) return false;

  // Scientific collections expose editorialStatus. When present, approval is mandatory.
  if (
    entry.data.editorialStatus !== undefined &&
    entry.data.editorialStatus !== "approved"
  ) {
    return false;
  }

  // Translated scientific content requires an approved translation review.
  // Original-language content is never blocked by its own translation status.
  if (!isOriginalLanguage(entry as any)) {
    if (entry.data.translationReviewStatus !== "approved") return false;
  }

  // Collection-specific scientific requirements when author data is available.
  if (authors && (entry.data.author !== undefined || entry.data.reviewers !== undefined)) {
    if (!hasApprovedScientificReferences(entry as any, authors)) return false;
  }

  return true;
}

export function hasApprovedAuthor(authors: AuthorRecord[], id: string): boolean {
  return authors.some((author) => {
    if (!author) return false;
    const authorId = author.data?.contentId ?? author.id;
    if (authorId !== id) return false;
    return (
      author.data?.status === "published" &&
      author.data?.publicationApproved === true
    );
  });
}

export function hasApprovedScientificReferences(
  entry: { data: PublicationFields },
  authors: AuthorRecord[],
): boolean {
  const data = entry.data as any;
  if (typeof data.author !== "string" || data.author.length === 0) return false;
  if (!hasApprovedAuthor(authors, data.author)) return false;
  if (!Array.isArray(data.reviewers) || data.reviewers.length === 0) return false;
  if (!data.reviewers.every((reviewer: string) => hasApprovedAuthor(authors, reviewer))) {
    return false;
  }
  if (!Array.isArray(data.references) || data.references.length === 0) return false;
  if (!data.references.every((reference: any) => typeof reference?.url === "string" && reference.url.length > 0)) {
    return false;
  }
  return true;
}

export function publicEntries<T extends CollectionEntry<any>>(entries: T[]): T[] {
  return entries.filter((entry) => isPubliclyVisible(entry as any));
}

export function isScientificallyPublishable<T extends CollectionEntry<any>>(
  entry: T,
  authors: any[],
): boolean {
  return isPubliclyVisible(entry as any, authors as AuthorRecord[]);
}

export function publicScientificByLocale<T extends CollectionEntry<any>>(
  entries: T[],
  authors: any[],
  locale: string,
): T[] {
  return entries.filter(
    (entry) =>
      (entry as any).data?.locale === locale &&
      isPubliclyVisible(entry as any, authors as AuthorRecord[]),
  );
}
