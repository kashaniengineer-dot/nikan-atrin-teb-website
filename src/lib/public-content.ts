import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import {
  filterRelated,
  findPublicCounterpart as findPublicCounterpartHelper,
  publicByLocale,
  publicAssets,
  type CollectionName,
  type PublicationContext,
  type PublicationLocale,
} from "./publication";
import { entrySlug } from "./content";

export type LocalizedCollection = Exclude<CollectionName, "authors" | "references">;

export async function getAuthors() {
  return await getCollection("authors");
}

export async function getPublicCollection<C extends LocalizedCollection>(
  collection: C,
  locale: PublicationLocale,
): Promise<CollectionEntry<C>[]> {
  const entries = await getCollection(collection);
  const authors = await getAuthors();
  return publicByLocale(collection, entries, locale, { authors }) as CollectionEntry<C>[];
}

export async function getCollectionContext<C extends LocalizedCollection>(
  collection: C,
  locale: PublicationLocale,
) {
  const entries = (await getCollection(collection)) as CollectionEntry<C>[];
  const authors = await getAuthors();
  const context: PublicationContext = { authors };
  const publicEntries = publicByLocale(collection, entries, locale, context) as CollectionEntry<C>[];

  return {
    entries,
    authors,
    visible: publicEntries,
    publicEntries,
    counterpart: (entry: CollectionEntry<C>, targetLocale: PublicationLocale) =>
      findPublicCounterpartHelper(collection, entries, entry, targetLocale, context) as
        | CollectionEntry<C>
        | undefined,
    related: async <R extends LocalizedCollection>(
      relatedCollection: R,
      ids: unknown,
      targetLocale: PublicationLocale = locale,
    ) => {
      const relatedEntries = await getPublicCollection(relatedCollection, targetLocale);
      return filterRelated(relatedEntries, ids) as CollectionEntry<R>[];
    },
  };
}

export { filterRelated, publicAssets, entrySlug };

export async function getSiteSettings() {
  try {
    return await getEntry("settings", "site");
  } catch {
    return undefined;
  }
}

export async function getPublicMediaPaths(): Promise<string[]> {
  const paths = new Set<string>();
  const products = await getPublicCollection("products", "fa");
  const productsEn = await getPublicCollection("products", "en");
  const downloads = await getPublicCollection("downloads", "fa");
  const downloadsEn = await getPublicCollection("downloads", "en");
  const articles = await getPublicCollection("articles", "fa");
  const articlesEn = await getPublicCollection("articles", "en");

  for (const entry of [...articles, ...articlesEn]) {
    const data = entry.data as any;
    for (const figure of publicAssets<{ url?: string }>(data.figures)) {
      if (typeof figure.url === "string" && figure.url.startsWith("/media/")) paths.add(figure.url);
    }
  }

  for (const entry of [...products, ...productsEn]) {
    const data = entry.data as any;
    for (const image of publicAssets<{ url?: string }>(data.images)) {
      if (typeof image.url === "string" && image.url.startsWith("/media/")) paths.add(image.url);
    }
    for (const doc of publicAssets<{ url?: string; publicationApproved?: boolean }>(data.documents)) {
      if (typeof doc.url === "string" && doc.url.startsWith("/media/")) paths.add(doc.url);
    }
  }

  for (const entry of [...downloads, ...downloadsEn]) {
    const data = entry.data as any;
    if (typeof data.fileUrl === "string" && data.fileUrl.startsWith("/media/")) {
      paths.add(data.fileUrl);
    }
  }

  return [...paths].sort();
}
