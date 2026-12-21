import { z } from "astro/zod";

export const localeSchema = z.enum(["fa", "en"]);

export const isoDateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/,
  );

export const httpUrlSchema = z
  .url()
  .refine((value) => /^https?:\/\//.test(value), "URL must use http or https");

const seoSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    canonicalPath: z.string().optional(),
    // Additive: preserved from supplied article drafts; not a ranking claim.
    keywords: z.array(z.string()).optional(),
  })
  .optional();

export const rightsSchema = z.object({
  holder: z.string().min(1),
  license: z.string().min(1),
  classification: z
    .enum([
      "company_owned",
      "licensed",
      "manufacturer_permission",
      "public_domain",
      "official_source",
      "other",
    ])
    .default("other"),
  verifiedAt: isoDateSchema,
  notes: z.string().optional(),
});

export const imageSchema = z.object({
  url: z.string().min(1),
  alt: z.string().min(1),
  provenance: z.string().min(1),
  rights: rightsSchema,
  publicationApproved: z.boolean().default(false),
});

export const documentSchema = z.object({
  type: z.enum(["catalogue", "ifu", "technical", "certificate", "other"]),
  url: z.string().min(1),
  title: z.string().min(1),
  locale: localeSchema.optional(),
  rights: rightsSchema,
  publicationApproved: z.boolean().default(false),
});

export const approvalRecordSchema = z.object({
  approvedBy: z.string().min(1),
  approvedAt: isoDateSchema,
  notes: z.string().optional(),
});

export const translationApprovalSchema = z.object({
  sourceLocale: localeSchema,
  targetLocale: localeSchema,
  approvedBy: z.string().min(1),
  approvedAt: isoDateSchema,
  notes: z.string().optional(),
});

// Shared fields for localized commercial and scientific records.
export const publicationFields = {
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publicationApproved: z.boolean().default(false),
  originalLocale: localeSchema,
  isTranslation: z.boolean(),
  translationReviewStatus: z
    .enum(["not_started", "in_review", "approved"])
    .default("not_started"),
  translationApproval: translationApprovalSchema.optional(),
};

// Scientific governance fields. Publication-only requirements are optional in
// the schema so draft CMS entries still validate; the publication gate rejects
// any published record that does not have complete values.
export const scientificFields = {
  author: z.string().optional(),
  reviewers: z.array(z.string()).default([]),
  references: z.array(z.record(z.string(), z.unknown())).default([]),
  editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
  editorialApproval: approvalRecordSchema.optional(),
  conflictsOfInterest: z.string().optional(),
  lastReviewedAt: isoDateSchema.optional(),
  nextReviewAt: isoDateSchema.optional(),
  topicClusters: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  relatedGlossary: z.array(z.string()).default([]),
  relatedStandards: z.array(z.string()).default([]),
};

export const relatedFields = {
  relatedProducts: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  relatedStandards: z.array(z.string()).default([]),
  relatedGlossary: z.array(z.string()).default([]),
};

export const sourceEvidenceSchema = z.object({
  field: z.string().min(1),
  page: z.number().int().positive(),
  note: z.string().optional(),
});

export const variantSchema = z.object({
  ref: z.string().optional(),
  gtin: z.string().optional(),
  irc: z.string().optional(),
  imd: z.string().optional(),
  dimensions: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  technicalAttributes: z
    .array(
      z.object({
        name: z.string().min(1),
        value: z.string().min(1),
        unit: z.string().optional(),
      }),
    )
    .default([]),
  countryOfManufacture: z.string().optional(),
  sterilizationMethods: z.array(z.string()).default([]),
  evidence: z.array(sourceEvidenceSchema).default([]),
  commercialAvailability: z.string().optional(),
  regulatoryVerification: z
    .object({
      status: z.enum(["pending", "verified", "expired", "not_verified", "owner_confirmed"]),
      verifiedAt: isoDateSchema.optional(),
      expiresAt: isoDateSchema.optional(),
      sourceUrl: httpUrlSchema.optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

export const regulatoryVerificationSchema = z
  .object({
    status: z.enum(["pending", "verified", "expired", "not_verified", "owner_confirmed"]),
    verifiedAt: isoDateSchema.optional(),
    expiresAt: isoDateSchema.optional(),
    sourceUrl: httpUrlSchema.optional(),
    verifiedBy: z.string().optional(),
    notes: z.string().optional(),
  })
  .optional();

export const productSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  catalogueCode: z.string().min(1).optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  brand: z.string().min(1),
  manufacturer: z.string().optional(),
  category: z.string().min(1),
  subcategory: z.string().optional(),
  variants: z.array(variantSchema).default([]),
  images: z.array(imageSchema).default([]),
  documents: z.array(documentSchema).default([]),
  ...relatedFields,
  regulatory: z
    .object({
      market: z.string().optional(),
      registrationNumber: z.string().optional(),
      verificationDate: isoDateSchema.optional(),
      expiryDate: isoDateSchema.optional(),
      notes: z.string().optional(),
    })
    .optional(),
  regulatoryVerification: regulatoryVerificationSchema,
  sourceDocument: z.string().min(1).optional(),
  evidence: z.array(sourceEvidenceSchema).default([]),
  // Commercial availability is stored separately from publication approval.
  commercialAvailability: z.string().optional(),
  seo: seoSchema,
  ...publicationFields,
});

export const categorySchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  name: z.string().min(1),
  description: z.string().optional(),
  parent: z.string().optional(),
  seo: seoSchema,
  ...publicationFields,
});

export const brandSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  name: z.string().min(1),
  relationshipType: z.enum([
    "current_nonexclusive",
    "current_exclusive",
    "former",
    "historical",
    "own_manufactured",
  ]),
  website: httpUrlSchema.optional(),
  notes: z.string().optional(),
  seo: seoSchema,
  ...publicationFields,
});

export const referenceSchema = z.object({
  contentId: z.string().min(1),
  sourceId: z.string().min(1),
  title: z.string().min(1),
  url: httpUrlSchema,
  type: z.enum(["standard", "guideline", "study", "manufacturer_ifu", "other"]),
  classification: z.enum([
    "international_standard",
    "peer_reviewed_study",
    "clinical_guideline",
    "regulatory_authority",
    "manufacturer_ifu",
    "reference_textbook",
    "other",
  ]),
  organization: z.string().optional(),
  publishedAt: isoDateSchema.optional(),
  verifiedAt: isoDateSchema,
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publicationApproved: z.boolean().default(false),
});

export const standardSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  code: z.string().min(1),
  title: z.string().min(1),
  edition: z.string().optional(),
  organization: z.string().min(1),
  // `url` is kept for older content; `officialUrl` is the preferred field.
  url: httpUrlSchema.optional(),
  officialUrl: httpUrlSchema.optional(),
  summary: z.string().optional(),
  amendments: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        date: isoDateSchema.optional(),
        url: httpUrlSchema.optional(),
      }),
    )
    .default([]),
  statusHistory: z
    .array(
      z.object({
        status: z.enum(["draft", "active", "amended", "superseded", "withdrawn"]),
        date: isoDateSchema,
        note: z.string().optional(),
      }),
    )
    .default([]),
  seo: seoSchema,
  ...scientificFields,
  ...publicationFields,
});

export const authorSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema.optional(),
  name: z.string().min(1),
  credentials: z.string().optional(),
  affiliation: z.string().optional(),
  bio: z.string().optional(),
  identityVerified: z.boolean().default(false),
  orcid: z
    .string()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/)
    .optional(),
  roles: z.array(z.enum(["author", "reviewer"])).default([]),
  seo: seoSchema,
  status: publicationFields.status,
  publicationApproved: publicationFields.publicationApproved,
});

export const articleSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  publishedAt: isoDateSchema.optional(),
  updatedAt: isoDateSchema.optional(),
  standards: z
    .array(z.object({ id: z.string().min(1), edition: z.string().optional() }))
    .default([]),
  figures: z
    .array(imageSchema.extend({ caption: z.string().optional() }))
    .default([]),
  safetyNotice: z.string().optional(),
  educationalLimitations: z.string().optional(),
  // Additive article-planning metadata preserved from supplied drafts.
  primarySearchIntent: z.string().optional(),
  sourcesCheckedAt: z.string().optional(),
  seo: seoSchema,
  ...scientificFields,
  ...publicationFields,
});

export const glossarySchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  term: z.string().min(1),
  definition: z.string().min(1),
  relatedTerms: z.array(z.string()).default([]),
  seo: seoSchema,
  ...scientificFields,
  ...publicationFields,
});

export const toolSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  toolType: z.string().min(1),
  seo: seoSchema,
  ...scientificFields,
  ...publicationFields,
});

export const downloadSchema = z.object({
  contentId: z.string().min(1),
  locale: localeSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  fileUrl: z.string().min(1),
  fileType: z.enum(["pdf", "doc", "image", "other"]).default("pdf"),
  documentType: z
    .enum(["catalogue", "ifu", "technical", "certificate", "other"])
    .default("other"),
  version: z.string().optional(),
  rights: rightsSchema,
  relatedProducts: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  seo: seoSchema,
  ...publicationFields,
});

export const settingsSchema = z.object({
  siteNameFa: z.string().min(1),
  siteNameEn: z.string().min(1),
  taglineFa: z.string().optional(),
  taglineEn: z.string().optional(),
  contactEmail: z.email().optional(),
  defaultOgImage: z.string().optional(),
  socialLinks: z.array(z.object({ label: z.string().min(1), url: httpUrlSchema })).default([]),
});
