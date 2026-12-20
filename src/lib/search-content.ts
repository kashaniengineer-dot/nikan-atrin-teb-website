import { getCatalogue } from "./catalogue-content";
import { documentTypeLabel } from "./catalogue";
import {
  getArticleSummaries,
  getGlossaryEntries,
  getStandardSummaries,
  getToolSummaries,
} from "./knowledge-content";
import { entrySlug, getPublicCollection } from "./public-content";
import {
  createSearchIndex,
  type SearchIndex,
  type SearchLocale,
  type SearchRecordInput,
} from "./search";

const cache = new Map<SearchLocale, Promise<SearchIndex>>();

const BRAND_RELATIONSHIP_LABELS: Record<string, { fa: string; en: string }> = {
  current_exclusive: { fa: "نمایندگی انحصاری فعلی", en: "Current exclusive representation" },
  current_nonexclusive: {
    fa: "نمایندگی غیرانحصاری فعلی",
    en: "Current non-exclusive representation",
  },
  former: { fa: "نمایندگی پیشین", en: "Former representation" },
  historical: { fa: "رابطه تاریخی", en: "Historical relationship" },
  own_manufactured: { fa: "تولید اختصاصی نیکان آترین طب", en: "Nikan Atrin Teb own-manufactured product" },
};

/**
 * Strip Markdown syntax so approved article prose can contribute tokens to the
 * search index. The original body is never copied into the index.
 */
export function markdownToSearchText(markdown: unknown): string {
  if (typeof markdown !== "string") return "";
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, " $1 ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, " $1 ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function localePrefix(locale: SearchLocale): string {
  return locale === "fa" ? "" : "/en";
}

/**
 * Build a locale search index exclusively from the centralized public loaders.
 * Drafts, unapproved translations, missing/invalid scientific records, private
 * assets, editorial-preview output and test fixtures (unless the fixture build
 * explicitly loads them through the same public gate) never enter this index.
 */
export async function buildSearchIndexForLocale(locale: SearchLocale): Promise<SearchIndex> {
  const existing = cache.get(locale);
  if (existing) return existing;
  const pending = createIndex(locale);
  cache.set(locale, pending);
  try {
    return await pending;
  } catch (error) {
    cache.delete(locale);
    throw error;
  }
}

async function createIndex(locale: SearchLocale): Promise<SearchIndex> {
  const prefix = localePrefix(locale);
  const isFa = locale === "fa";

  const [
    catalogue,
    categories,
    brands,
    downloads,
    articleEntries,
    articles,
    standards,
    glossary,
    tools,
  ] = await Promise.all([
    getCatalogue(locale),
    getPublicCollection("categories", locale),
    getPublicCollection("brands", locale),
    getPublicCollection("downloads", locale),
    getPublicCollection("articles", locale),
    getArticleSummaries(locale),
    getStandardSummaries(locale),
    getGlossaryEntries(locale),
    getToolSummaries(locale),
  ]);

  const inputs: SearchRecordInput[] = [];

  for (const product of catalogue.products) {
    inputs.push({
      id: `product:${product.contentId}`,
      type: "product",
      title: product.title,
      description: product.description,
      url: product.url,
      identifier: product.refs.length > 0 ? product.refs.join(" · ") : product.identifiers[0],
      keywords: [
        product.brand.label,
        product.category.label,
        product.manufacturer,
        product.subcategory,
        ...product.refs,
        ...product.identifiers,
        ...product.sterilization.map((option) => option.label),
        ...product.documents.map((document) => document.title),
        ...product.variants.flatMap((variant) => [
          variant.label,
          variant.ref,
          variant.gtin,
          variant.irc,
          variant.imd,
          variant.countryOfManufacture,
          ...variant.specs.map((row) => `${row.label} ${row.value}`),
        ]),
      ],
      content: product.searchText,
    });
  }

  for (const entry of categories) {
    const slug = entrySlug(entry);
    inputs.push({
      id: `category:${entry.data.contentId}`,
      type: "category",
      title: entry.data.name,
      description:
        entry.data.description ?? (isFa ? "دسته‌بندی محصولات" : "Product category"),
      url: `${prefix}/categories/${slug}/`,
      keywords: [entry.data.contentId, slug, entry.data.parent],
      content: entry.data.seo?.description,
    });
  }

  for (const entry of brands) {
    const slug = entrySlug(entry);
    const relation =
      BRAND_RELATIONSHIP_LABELS[entry.data.relationshipType]?.[locale] ??
      entry.data.relationshipType;
    inputs.push({
      id: `brand:${entry.data.contentId}`,
      type: "brand",
      title: entry.data.name,
      description: entry.data.notes ?? relation,
      url: `${prefix}/brands/${slug}/`,
      keywords: [entry.data.contentId, slug, relation, entry.data.notes],
      content: entry.data.seo?.description,
    });
  }

  const articleBodyById = new Map<string, string>();
  for (const entry of articleEntries) {
    const key = entry.data.contentId;
    if (!articleBodyById.has(key)) {
      articleBodyById.set(key, markdownToSearchText((entry as { body?: string }).body));
    }
  }

  for (const article of articles) {
    inputs.push({
      id: `article:${article.contentId}`,
      type: "article",
      title: article.title,
      description: article.description,
      url: article.url,
      keywords: [
        article.contentId,
        ...article.topics.map((topic) => topic.label),
        ...article.authorNames,
        ...article.reviewerNames,
      ],
      content: articleBodyById.get(article.contentId),
    });
  }

  for (const standard of standards) {
    inputs.push({
      id: `standard:${standard.contentId}`,
      type: "standard",
      title: standard.title,
      description: standard.summary ?? standard.title,
      url: standard.url,
      identifier: standard.code,
      keywords: [
        standard.code,
        standard.organization,
        standard.edition,
        standard.statusLabel,
        ...standard.topics.map((topic) => topic.label),
        ...standard.amendments.map((amendment) => `${amendment.id} ${amendment.title}`),
      ],
    });
  }

  for (const term of glossary) {
    inputs.push({
      id: `glossary:${term.contentId}`,
      type: "glossary",
      title: term.term,
      description: term.definition,
      url: term.url,
      keywords: [
        term.contentId,
        ...term.relatedTerms,
        ...term.topics.map((topic) => topic.label),
      ],
    });
  }

  for (const entry of downloads) {
    const typeLabel = documentTypeLabel(entry.data.documentType, locale);
    inputs.push({
      id: `document:${entry.data.contentId}`,
      type: "document",
      title: entry.data.title,
      description: entry.data.description,
      url: entry.data.fileUrl,
      identifier: entry.data.version ? `${typeLabel} · ${entry.data.version}` : typeLabel,
      keywords: [
        entry.data.contentId,
        entry.data.fileType,
        entry.data.documentType,
        typeLabel,
        entry.data.version,
      ],
    });
  }

  for (const tool of tools) {
    inputs.push({
      id: `tool:${tool.contentId}`,
      type: "tool",
      title: tool.title,
      description: tool.description,
      url: `${prefix}/tools/`,
      keywords: [tool.contentId, tool.toolType, ...tool.topics.map((topic) => topic.label)],
    });
  }

  return createSearchIndex(locale, inputs);
}
