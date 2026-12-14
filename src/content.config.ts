import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const locale = z.enum(["fa", "en"]);

const publication = {
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publicationApproved: z.boolean().default(false),
};

const seo = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    canonicalPath: z.string().optional(),
  })
  .optional();

const image = z.object({
  url: z.string(),
  alt: z.string(),
  provenance: z.string(),
});

const document = z.object({
  type: z.enum(["catalogue", "ifu", "technical", "certificate", "other"]),
  url: z.string(),
  title: z.string(),
  locale: locale.optional(),
});

const variant = z.object({
  ref: z.string().optional(),
  gtin: z.string().optional(),
  irc: z.string().optional(),
  imd: z.string().optional(),
  dimensions: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  countryOfManufacture: z.string().optional(),
  sterilizationMethods: z.array(z.string()).default([]),
  commercialAvailability: z.string().optional(),
});

const products = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/products" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    title: z.string(),
    description: z.string(),
    brand: z.string(),
    manufacturer: z.string().optional(),
    category: z.string(),
    subcategory: z.string().optional(),
    variants: z.array(variant).default([]),
    images: z.array(image).default([]),
    documents: z.array(document).default([]),
    relatedProducts: z.array(z.string()).default([]),
    relatedArticles: z.array(z.string()).default([]),
    regulatory: z
      .object({
        market: z.string().optional(),
        verificationDate: z.string().optional(),
        expiryDate: z.string().optional(),
        notes: z.string().optional(),
      })
      .optional(),
    seo,
    ...publication,
  }),
});

const categories = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/categories" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    name: z.string(),
    description: z.string().optional(),
    parent: z.string().optional(),
    seo,
    ...publication,
  }),
});

const brands = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/brands" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    name: z.string(),
    relationshipType: z.enum([
      "current_nonexclusive",
      "current_exclusive",
      "former",
      "historical",
    ]),
    website: z.string().optional(),
    notes: z.string().optional(),
    seo,
    ...publication,
  }),
});

const references = z.object({
  title: z.string(),
  url: z.url(),
  type: z.enum(["standard", "guideline", "study", "manufacturer_ifu", "other"]),
  verifiedAt: z.string().optional(),
});

const standards = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/standards" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    code: z.string(),
    title: z.string(),
    edition: z.string().optional(),
    organization: z.string(),
    url: z.url().optional(),
    summary: z.string().optional(),
    editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
    translationReviewStatus: z
      .enum(["not_started", "in_review", "approved"])
      .default("not_started"),
    seo,
    ...publication,
  }),
});

const authors = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/authors" }),
  schema: z.object({
    contentId: z.string(),
    locale: locale.optional(),
    name: z.string(),
    credentials: z.string().optional(),
    affiliation: z.string().optional(),
    bio: z.string().optional(),
    seo,
    ...publication,
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    title: z.string(),
    description: z.string(),
    author: z.string(),
    reviewers: z.array(z.string()).default([]),
    publishedAt: z.string().optional(),
    updatedAt: z.string().optional(),
    references: z.array(references).default([]),
    standards: z
      .array(z.object({ id: z.string(), edition: z.string().optional() }))
      .default([]),
    safetyNotice: z.string().optional(),
    educationalLimitations: z.string().optional(),
    editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
    translationReviewStatus: z
      .enum(["not_started", "in_review", "approved"])
      .default("not_started"),
    relatedTopics: z.array(z.string()).default([]),
    relatedProducts: z.array(z.string()).default([]),
    seo,
    ...publication,
  }),
});

const glossary = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/glossary" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    term: z.string(),
    definition: z.string(),
    references: z.array(references).default([]),
    relatedTerms: z.array(z.string()).default([]),
    editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
    translationReviewStatus: z
      .enum(["not_started", "in_review", "approved"])
      .default("not_started"),
    seo,
    ...publication,
  }),
});

const tools = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/tools" }),
  schema: z.object({
    contentId: z.string(),
    locale,
    title: z.string(),
    description: z.string(),
    toolType: z.string(),
    editorialStatus: z.enum(["draft", "in_review", "approved"]).default("draft"),
    translationReviewStatus: z
      .enum(["not_started", "in_review", "approved"])
      .default("not_started"),
    seo,
    ...publication,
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
};
