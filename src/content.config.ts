import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import {
  articleSchema,
  authorSchema,
  brandSchema,
  categorySchema,
  downloadSchema,
  glossarySchema,
  productSchema,
  referenceSchema,
  settingsSchema,
  standardSchema,
  toolSchema,
} from "./content-schemas";

const useTestFixtures = process.env.CONTENT_TEST_FIXTURES === "1";
const contentRoot = useTestFixtures ? "./tests/fixtures/content" : "./src/content";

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

const products = defineCollection({
  loader: localizedCollection("products"),
  schema: productSchema,
});

const categories = defineCollection({
  loader: localizedCollection("categories"),
  schema: categorySchema,
});

const brands = defineCollection({
  loader: localizedCollection("brands"),
  schema: brandSchema,
});

const references = defineCollection({
  loader: flatCollection("references"),
  schema: referenceSchema,
});

const standards = defineCollection({
  loader: localizedCollection("standards"),
  schema: standardSchema,
});

const authors = defineCollection({
  loader: flatCollection("authors"),
  schema: authorSchema,
});

const articles = defineCollection({
  loader: localizedCollection("articles"),
  schema: articleSchema,
});

const glossary = defineCollection({
  loader: localizedCollection("glossary"),
  schema: glossarySchema,
});

const tools = defineCollection({
  loader: localizedCollection("tools"),
  schema: toolSchema,
});

const downloads = defineCollection({
  loader: localizedCollection("downloads"),
  schema: downloadSchema,
});

const settings = defineCollection({
  loader: file(
    useTestFixtures
      ? "tests/fixtures/content/settings/site.yml"
      : "src/content/settings/site.yml",
  ),
  schema: settingsSchema,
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
