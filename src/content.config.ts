import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { file, glob } from "astro/loaders";

const useTestFixtures = process.env.CONTENT_TEST_FIXTURES === "1";
const contentRoot = useTestFixtures ? "./tests/fixtures/content" : "./src/content";

const locale = z.enum(["fa", "en"]);
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/);
const httpUrl = z.url().refine((value) => /^https?:\/\//.test(value), "URL must use http or https");

const seo = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    canonicalPath: z.string().optional(),
  })
  .optional();

const rights = z.object({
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
  verifiedAt: isoDate,
  notes: z.string().optional(),
});

const image = z.object({
  url: z.string().min(1),
  alt: z.string().min(1),
  provenance: z.string().min(1),
  rights,
  publicationApproved: z.boolean().default(false),
});

const document = z.object({
  type: z.enum(["catalogue", "ifu", "technical", "certificate", "other"]),
  url: z.string().min(1),
  title: z.string().min(1),
  locale: locale.optional(),
  rights,
  publicationApproved: z.boolean().default(false),
});

const approvalRecord = z.object({
  approvedBy: z.string().min(1),
  approvedAt: isoDate,
  notes: z.string().optional(),
});

const translationApproval = z.object({
  sourceLocale: locale,
  targetLocale: locale,
  approvedBy: z.string().min(1),
  approvedAt: isoDate,
  notes: z.string().optional(),
});

// Shared fields for localized commercial and scientific records.
const publication = {
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publicationApproved: z.boolean().default(false),
  originalLocale: locale,
  isTranslation: z.boolean(),
  translationReviewStatus: z
    .enum(["not_started", "in_review", "approved"])
    .default("not_started"),
  translationApproval: translationApproval.optional(),
};

// Scientific governance fields. Publication-only requirements are optional in
// the schema so draft CMS entries still validate; the publication gate rejects
// any published record that does not have complete values.
const scientific = {
  author: z.string().optional(),
  reviewers: z.array(z.string()).default([]),
  references: z.array(z.record(z.string(), z.unknown())).default([]),
  editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
  editorialApproval: approvalRecord.optional(),
  conflictsOfInterest: z.string().optional(),
  lastReviewedAt: isoDate.optional(),
  nextReviewAt: isoDate.optional(),
  topicClusters: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  relatedGlossary: z.array(z.string()).default([]),
  relatedStandards: z.array(z.string()).default([]),
};

const related = {
  relatedProducts: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  relatedStandards: z.array(z.string()).default([]),
  relatedGlossary: z.array(z.string()).default([]),
};

function localizedCollection(name: string) {
  return glob({
    pattern: "**/*.md",
    base: `${contentRoot}/${name}`,
    // Entry IDs include the locale so both translations can share a slug.
    // Pages derive the public slug with entrySlug().
    generateId: ({ entry, data }) => {
      const clean = entry.replace(/^\.\//, "").replace(/\.md$/, "");
      const fallbackLocale = typeof data.locale === "string" ? data.locale : "unknown";
      const parts = clean.split("/");
      const hasLocaleFolder = parts[0] === "fa" || parts[0] === "en";
      const slug = hasLocaleFolder ? parts.slice(1).join("/") : clean;
      return `${fallbackLocale}/${slug}`;
    },
  });
}

function flatCollection(name: string) {
  return glob({
    pattern: "**/*.md",
    base: `${contentRoot}/${name}`,
    generateId: ({ entry }) => entry.replace(/^\.\//, "").replace(/\.md$/, ""),
  });
}

const variant = z.object({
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
  commercialAvailability: z.string().optional(),
  regulatoryVerification: z
    .object({
      status: z.enum(["pending", "verified", "expired", "not_verified"]),
      verifiedAt: isoDate.optional(),
      expiresAt: isoDate.optional(),
      sourceUrl: httpUrl.optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

const regulatoryVerification = z
  .object({
    status: z.enum(["pending", "verified", "expired", "not_verified"]),
    verifiedAt: isoDate.optional(),
    expiresAt: isoDate.optional(),
    sourceUrl: httpUrl.optional(),
    verifiedBy: z.string().optional(),
    notes: z.string().optional(),
  })
  .optional();

const products = defineCollection({
  loader: localizedCollection("products"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    title: z.string().min(1),
    description: z.string().min(1),
    brand: z.string().min(1),
    manufacturer: z.string().optional(),
    category: z.string().min(1),
    subcategory: z.string().optional(),
    variants: z.array(variant).default([]),
    images: z.array(image).default([]),
    documents: z.array(document).default([]),
    ...related,
    regulatory: z
      .object({
        market: z.string().optional(),
        registrationNumber: z.string().optional(),
        verificationDate: isoDate.optional(),
        expiryDate: isoDate.optional(),
        notes: z.string().optional(),
      })
      .optional(),
    regulatoryVerification,
    // Commercial availability is stored separately from publication approval.
    commercialAvailability: z.string().optional(),
    seo,
    ...publication,
  }),
});

const categories = defineCollection({
  loader: localizedCollection("categories"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    name: z.string().min(1),
    description: z.string().optional(),
    parent: z.string().optional(),
    seo,
    ...publication,
  }),
});

const brands = defineCollection({
  loader: localizedCollection("brands"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    name: z.string().min(1),
    relationshipType: z.enum([
      "current_nonexclusive",
      "current_exclusive",
      "former",
      "historical",
    ]),
    website: httpUrl.optional(),
    notes: z.string().optional(),
    seo,
    ...publication,
  }),
});

const references = defineCollection({
  loader: flatCollection("references"),
  schema: z.object({
    contentId: z.string().min(1),
    sourceId: z.string().min(1),
    title: z.string().min(1),
    url: httpUrl,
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
    publishedAt: isoDate.optional(),
    verifiedAt: isoDate,
    status: z.enum(["draft", "published", "archived"]).default("draft"),
    publicationApproved: z.boolean().default(false),
  }),
});

const standards = defineCollection({
  loader: localizedCollection("standards"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    code: z.string().min(1),
    title: z.string().min(1),
    edition: z.string().optional(),
    organization: z.string().min(1),
    // `url` is kept for older content; `officialUrl` is the preferred field.
    url: httpUrl.optional(),
    officialUrl: httpUrl.optional(),
    summary: z.string().optional(),
    amendments: z
      .array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1),
          date: isoDate.optional(),
          url: httpUrl.optional(),
        }),
      )
      .default([]),
    statusHistory: z
      .array(
        z.object({
          status: z.enum(["draft", "active", "amended", "superseded", "withdrawn"]),
          date: isoDate,
          note: z.string().optional(),
        }),
      )
      .default([]),
    seo,
    ...scientific,
    ...publication,
  }),
});

const authors = defineCollection({
  loader: flatCollection("authors"),
  schema: z.object({
    contentId: z.string().min(1),
    locale: locale.optional(),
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
    seo,
    status: publication.status,
    publicationApproved: publication.publicationApproved,
  }),
});

const articles = defineCollection({
  loader: localizedCollection("articles"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    title: z.string().min(1),
    description: z.string().min(1),
    publishedAt: isoDate.optional(),
    updatedAt: isoDate.optional(),
    standards: z
      .array(z.object({ id: z.string().min(1), edition: z.string().optional() }))
      .default([]),
    safetyNotice: z.string().optional(),
    educationalLimitations: z.string().optional(),
    seo,
    ...scientific,
    ...publication,
  }),
});

const glossary = defineCollection({
  loader: localizedCollection("glossary"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    term: z.string().min(1),
    definition: z.string().min(1),
    relatedTerms: z.array(z.string()).default([]),
    seo,
    ...scientific,
    ...publication,
  }),
});

const tools = defineCollection({
  loader: localizedCollection("tools"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    title: z.string().min(1),
    description: z.string().min(1),
    toolType: z.string().min(1),
    seo,
    ...scientific,
    ...publication,
  }),
});

const downloads = defineCollection({
  loader: localizedCollection("downloads"),
  schema: z.object({
    contentId: z.string().min(1),
    locale,
    title: z.string().min(1),
    description: z.string().min(1),
    fileUrl: z.string().min(1),
    fileType: z.enum(["pdf", "doc", "image", "other"]).default("pdf"),
    documentType: z.enum(["catalogue", "ifu", "technical", "certificate", "other"]).default("other"),
    version: z.string().optional(),
    rights,
    relatedProducts: z.array(z.string()).default([]),
    relatedArticles: z.array(z.string()).default([]),
    seo,
    ...publication,
  }),
});

const settings = defineCollection({
  loader: file(
    useTestFixtures
      ? "tests/fixtures/content/settings/site.yml"
      : "src/content/settings/site.yml",
  ),
  schema: z.object({
    siteNameFa: z.string().min(1),
    siteNameEn: z.string().min(1),
    taglineFa: z.string().optional(),
    taglineEn: z.string().optional(),
    contactEmail: z.email().optional(),
    defaultOgImage: z.string().optional(),
    socialLinks: z.array(z.object({ label: z.string().min(1), url: httpUrl })).default([]),
  }),
});

export const collections = {
  products,
  categories,
  brands,
  standards,
  authors,
  articles,
  glossary,
  tools,
  references,
  downloads,
  settings,
};
