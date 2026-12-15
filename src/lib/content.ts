import type { CollectionEntry } from "astro:content";
import {
  filterRelated,
  publicByLocale as publicByLocaleHelper,
  publicEntriesForCollection,
  type CollectionName,
  type PublicationContext,
  type PublicationFields,
  type PublicationLocale,
} from "./publication";

export type Locale = PublicationLocale;

export function byLocale<T extends { data: { locale?: string } }>(
  entries: T[],
  locale: Locale,
): T[] {
  return entries.filter((entry) => entry.data.locale === locale);
}

export function publicByLocale<T extends CollectionEntry<any>>(
  collection: CollectionName | string,
  entries: T[],
  locale: Locale,
  context: PublicationContext = {},
): T[] {
  return publicByLocaleHelper(
    collection,
    entries as unknown as { data: PublicationFields }[],
    locale,
    context,
  ) as T[];
}

export function publicEntries<T extends CollectionEntry<any>>(
  collection: CollectionName | string,
  entries: T[],
  context: PublicationContext = {},
): T[] {
  return publicEntriesForCollection(
    collection,
    entries as unknown as { data: PublicationFields }[],
    context,
  ) as T[];
}

export { filterRelated };

/**
 * Public slug for a localized entry. Entry IDs are `${locale}/${slug}` so
 * translations can share a slug; the public URL uses only the slug part.
 */
export function entrySlug(entry: { id?: string }): string {
  return String(entry.id ?? "")
    .replace(/^(fa|en)\//, "")
    .replace(/\.md$/, "");
}

export function localizedPath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "fa") return clean;
  return `/en${clean === "/" ? "/" : clean}`;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "fa" ? "en" : "fa";
}
