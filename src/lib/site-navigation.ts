import { getPublicCollection } from "./public-content";
import type { PublicationLocale } from "./publication";

export type PublicNavigationState = {
  hasProducts: boolean;
  hasBrands: boolean;
  hasArticles: boolean;
  hasStandards: boolean;
  hasGlossary: boolean;
  hasTools: boolean;
  hasKnowledge: boolean;
  hasSearch: boolean;
};

const navigationCache = new Map<PublicationLocale, Promise<PublicNavigationState>>();

async function loadNavigationState(locale: PublicationLocale): Promise<PublicNavigationState> {
  const [products, categories, brands, downloads, articles, standards, glossary, tools] =
    await Promise.all([
      getPublicCollection("products", locale),
      getPublicCollection("categories", locale),
      getPublicCollection("brands", locale),
      getPublicCollection("downloads", locale),
      getPublicCollection("articles", locale),
      getPublicCollection("standards", locale),
      getPublicCollection("glossary", locale),
      getPublicCollection("tools", locale),
    ]);

  const hasKnowledge =
    articles.length + standards.length + glossary.length + tools.length > 0;
  const hasSearch =
    products.length +
      categories.length +
      brands.length +
      downloads.length +
      articles.length +
      standards.length +
      glossary.length +
      tools.length >
    0;

  return {
    hasProducts: products.length > 0,
    hasBrands: brands.length > 0,
    hasArticles: articles.length > 0,
    hasStandards: standards.length > 0,
    hasGlossary: glossary.length > 0,
    hasTools: tools.length > 0,
    hasKnowledge,
    hasSearch,
  };
}

/**
 * Public-only availability for header and footer navigation. Results are cached
 * per build process; no draft or unapproved entry can make a destination visible.
 */
export function getPublicNavigationState(locale: PublicationLocale): Promise<PublicNavigationState> {
  const cached = navigationCache.get(locale);
  if (cached) return cached;
  const pending = loadNavigationState(locale);
  navigationCache.set(locale, pending);
  return pending;
}
