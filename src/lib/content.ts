import { publicEntries, publicScientificByLocale as publicScientificByLocaleHelper, isScientificallyPublishable } from "./publication";
import type { CollectionEntry } from "astro:content";

export type Locale = "fa" | "en";

export function byLocale<T extends { data: { locale?: string } }>(
  entries: T[],
  locale: Locale,
): T[] {
  return entries.filter((entry) => entry.data.locale === locale);
}

export function publicByLocale<T extends CollectionEntry<any>>(
  entries: T[],
  locale: Locale,
): T[] {
  return byLocale(publicEntries(entries as any), locale) as T[];
}

export function publicScientificByLocale<T extends CollectionEntry<any>>(
  entries: T[],
  authors: any[],
  locale: Locale,
): T[] {
  return publicScientificByLocaleHelper(entries as any, authors, locale) as T[];
}

export { isScientificallyPublishable };

export function entrySlug(entry: any): string {
  return entry.id;
}

export function localizedPath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "fa") return clean;
  return `/en${clean === "/" ? "/" : clean}`;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "fa" ? "en" : "fa";
}
