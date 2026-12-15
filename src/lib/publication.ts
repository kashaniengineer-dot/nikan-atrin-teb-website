export type PublicationLocale = "fa" | "en";

export const PUBLICATION_COLLECTIONS = [
  "products",
  "categories",
  "brands",
  "articles",
  "standards",
  "glossary",
  "tools",
  "references",
  "downloads",
  "authors",
] as const;

export type CollectionName = (typeof PUBLICATION_COLLECTIONS)[number];

export const SCIENTIFIC_COLLECTIONS = ["articles", "standards", "glossary", "tools"] as const;

export type ScientificCollection = (typeof SCIENTIFIC_COLLECTIONS)[number];

export type PublicationFields = {
  status?: "draft" | "published" | "archived";
  publicationApproved?: boolean;
  editorialStatus?: "draft" | "in_review" | "approved";
  translationReviewStatus?: "not_started" | "in_review" | "approved";
  locale?: string;
  originalLocale?: string;
  isTranslation?: boolean;
  author?: unknown;
  reviewers?: unknown;
  references?: unknown;
  conflictsOfInterest?: unknown;
  lastReviewedAt?: unknown;
  nextReviewAt?: unknown;
  editorialApproval?: unknown;
  translationApproval?: unknown;
  [key: string]: unknown;
};

export type PublicationEntry<T = PublicationFields> = {
  id?: string;
  data: T;
};

export type AuthorRecord = {
  id?: string;
  data: {
    contentId?: string;
    status?: string;
    publicationApproved?: boolean;
    identityVerified?: boolean;
    locale?: string;
    [key: string]: unknown;
  };
};

export type PublicationContext = {
  authors?: AuthorRecord[];
};

const REFERENCE_CLASSIFICATIONS = new Set([
  "international_standard",
  "peer_reviewed_study",
  "clinical_guideline",
  "regulatory_authority",
  "manufacturer_ifu",
  "reference_textbook",
  "other",
]);

const REFERENCE_TYPES = new Set([
  "standard",
  "guideline",
  "study",
  "manufacturer_ifu",
  "other",
]);

export const RIGHT_CLASSIFICATIONS = new Set([
  "company_owned",
  "licensed",
  "manufacturer_permission",
  "public_domain",
  "official_source",
  "other",
]);

function isKnownCollection(collection: string): collection is CollectionName {
  return (PUBLICATION_COLLECTIONS as readonly string[]).includes(collection);
}

export function isScientificCollection(collection: string): collection is ScientificCollection {
  return (SCIENTIFIC_COLLECTIONS as readonly string[]).includes(collection);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(value)) {
    return false;
  }
  return !Number.isNaN(Date.parse(value));
}

export function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * A record must explicitly say whether it is an original or a translation.
 * Missing or contradictory origin data is rejected (fail closed).
 */
export function resolveTranslationState(data: PublicationFields):
  | { valid: true; isTranslation: boolean }
  | { valid: false } {
  if (data.originalLocale !== "fa" && data.originalLocale !== "en") return { valid: false };
  if (data.locale !== "fa" && data.locale !== "en") return { valid: false };
  if (typeof data.isTranslation !== "boolean") return { valid: false };

  if (data.isTranslation === false) {
    if (data.locale !== data.originalLocale) return { valid: false };
    return { valid: true, isTranslation: false };
  }

  // A translation must target a locale that differs from its source language.
  if (data.locale === data.originalLocale) return { valid: false };
  return { valid: true, isTranslation: true };
}

export function isOriginalLanguage(entry: { data: PublicationFields }): boolean {
  const state = resolveTranslationState(entry.data);
  return state.valid && !state.isTranslation;
}

function hasApprovalRecord(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return nonEmptyString(record.approvedBy) && isValidIsoDate(record.approvedAt);
}

export function hasValidTranslationApproval(data: PublicationFields): boolean {
  if (!hasApprovalRecord(data.translationApproval)) return false;
  const approval = data.translationApproval as Record<string, unknown>;
  return (
    approval.sourceLocale === data.originalLocale &&
    approval.targetLocale === data.locale &&
    approval.sourceLocale !== approval.targetLocale
  );
}

export function hasApprovedAuthor(authors: AuthorRecord[], id: string): boolean {
  return authors.some((author) => {
    if (!author || !author.data) return false;
    const authorId = author.data.contentId ?? author.id;
    return (
      authorId === id &&
      author.data.status === "published" &&
      author.data.publicationApproved === true &&
      author.data.identityVerified === true
    );
  });
}

export function isValidReference(reference: unknown): boolean {
  if (!reference || typeof reference !== "object") return false;
  const value = reference as Record<string, unknown>;
  return (
    nonEmptyString(value.sourceId) &&
    nonEmptyString(value.title) &&
    isValidHttpUrl(value.url) &&
    typeof value.type === "string" &&
    REFERENCE_TYPES.has(value.type) &&
    typeof value.classification === "string" &&
    REFERENCE_CLASSIFICATIONS.has(value.classification) &&
    isValidIsoDate(value.verifiedAt)
  );
}

export function hasApprovedScientificReferences(
  entry: { data: PublicationFields },
  authors: AuthorRecord[],
): boolean {
  const data = entry.data;
  if (!nonEmptyString(data.author)) return false;
  if (!Array.isArray(authors) || authors.length === 0) return false;
  if (!hasApprovedAuthor(authors, data.author)) return false;

  if (!Array.isArray(data.reviewers) || data.reviewers.length === 0) return false;
  const reviewers = data.reviewers;
  if (!reviewers.every((reviewer) => nonEmptyString(reviewer) && hasApprovedAuthor(authors, reviewer))) {
    return false;
  }
  if (new Set(reviewers).size !== reviewers.length) return false;
  // The author cannot be their own independent scientific reviewer.
  if (reviewers.includes(data.author)) return false;

  if (!Array.isArray(data.references) || data.references.length === 0) return false;
  return data.references.every((reference) => isValidReference(reference));
}

function hasScientificGovernance(data: PublicationFields): boolean {
  if (data.editorialStatus !== "approved") return false;
  if (!hasApprovalRecord(data.editorialApproval)) return false;
  if (!nonEmptyString(data.conflictsOfInterest)) return false;
  if (!isValidIsoDate(data.lastReviewedAt) || !isValidIsoDate(data.nextReviewAt)) return false;
  if (Date.parse(data.nextReviewAt) <= Date.parse(data.lastReviewedAt)) return false;
  return true;
}

function meetsCollectionRequirements(
  collection: CollectionName,
  data: PublicationFields,
  context: PublicationContext,
): boolean {
  if (!isScientificCollection(collection)) return true;

  if (!hasScientificGovernance(data)) return false;
  if (!Array.isArray(context.authors)) return false;
  if (!hasApprovedScientificReferences({ data }, context.authors)) return false;

  if (collection === "standards") {
    const officialUrl = (data.officialUrl ?? data.url) as unknown;
    if (!isValidHttpUrl(officialUrl)) return false;
    if (!nonEmptyString(data.edition) || !nonEmptyString(data.organization) || !nonEmptyString(data.code)) {
      return false;
    }
  }

  return true;
}

/**
 * Central, collection-aware publication gate.
 * Every public listing, detail route, counterpart, related-link set and media
 * manifest must call this function. Unknown collections and missing context fail closed.
 */
export function isPubliclyVisible(
  collection: CollectionName | string,
  entry: PublicationEntry<PublicationFields> | null | undefined,
  context: PublicationContext = {},
): boolean {
  if (!entry || typeof entry !== "object" || !entry.data) return false;
  if (!isKnownCollection(collection)) return false;

  const data = entry.data;
  if (data.status !== "published") return false;
  if (data.publicationApproved !== true) return false;

  // Translated content in every collection needs an approved translation review.
  const translation = resolveTranslationState(data);
  if (!translation.valid) return false;
  if (translation.isTranslation) {
    if (data.translationReviewStatus !== "approved") return false;
    if (!hasValidTranslationApproval(data)) return false;
  }

  if (!meetsCollectionRequirements(collection, data, context)) return false;

  if (collection === "downloads" && !hasValidRights(data.rights)) return false;

  return true;
}

export function publicEntriesForCollection<T extends PublicationEntry<PublicationFields>>(
  collection: CollectionName | string,
  entries: T[],
  context: PublicationContext = {},
): T[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter((entry) => isPubliclyVisible(collection, entry, context));
}

export function publicByLocale<T extends PublicationEntry<PublicationFields>>(
  collection: CollectionName | string,
  entries: T[],
  locale: PublicationLocale,
  context: PublicationContext = {},
): T[] {
  return publicEntriesForCollection(collection, entries, context).filter(
    (entry) => entry.data.locale === locale,
  );
}

/**
 * Find the public translation counterpart. Never falls back to a less strict filter.
 */
export function findPublicCounterpart<T extends PublicationEntry<PublicationFields>>(
  collection: CollectionName | string,
  entries: T[],
  entry: T,
  targetLocale: PublicationLocale,
  context: PublicationContext = {},
): T | undefined {
  if (!isPubliclyVisible(collection, entry, context)) return undefined;
  return publicByLocale(collection, entries, targetLocale, context).find(
    (item) =>
      item.data.contentId === entry.data.contentId &&
      item.id !== entry.id &&
      resolveTranslationState(item.data).valid,
  );
}

export function filterRelated<T extends PublicationEntry<PublicationFields>>(
  entries: T[],
  ids: unknown,
): T[] {
  if (!Array.isArray(ids)) return [];
  const wanted = new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0));
  if (wanted.size === 0) return [];
  return entries.filter((entry) => {
    const id = String(entry.id ?? "");
    const slug = id.replace(/^(fa|en)\//, "").replace(/\.md$/, "");
    const contentId = entry.data.contentId;
    return wanted.has(id) || wanted.has(slug) || (typeof contentId === "string" && wanted.has(contentId));
  });
}

export function hasValidRights(rights: unknown): boolean {
  if (!rights || typeof rights !== "object") return false;
  const value = rights as Record<string, unknown>;
  if (!nonEmptyString(value.holder) || !nonEmptyString(value.license)) return false;
  if (!isValidIsoDate(value.verifiedAt)) return false;
  if (value.classification !== undefined) {
    if (typeof value.classification !== "string" || !RIGHT_CLASSIFICATIONS.has(value.classification)) {
      return false;
    }
  }
  return true;
}

/**
 * Assets (images, documents, downloads) have their own approval. An unpublished
 * asset on a published product is never rendered or copied into the public build.
 */
export function isPublicAsset(asset: unknown): boolean {
  if (!asset || typeof asset !== "object") return false;
  const value = asset as Record<string, unknown>;
  return (
    value.publicationApproved === true &&
    nonEmptyString(value.url) &&
    hasValidRights(value.rights)
  );
}

export function publicAssets<T = Record<string, unknown>>(assets: unknown): T[] {
  if (!Array.isArray(assets)) return [];
  return assets.filter((asset) => isPublicAsset(asset)) as T[];
}
