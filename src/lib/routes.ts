export type SiteLocale = "fa" | "en";

/**
 * Static bilingual routes that exist in both locales with the same structure.
 * Pages with localized slugs (articles, products, standards, glossary, brands,
 * categories) pass explicit alternates from their localized counterparts.
 */
export const STATIC_BILINGUAL_PATHS = new Set([
  "/",
  "/about/",
  "/articles/",
  "/brands/",
  "/categories/",
  "/contact/",
  "/downloads/",
  "/glossary/",
  "/international-cooperation/",
  "/knowledge/",
  "/products/",
  "/search/",
  "/standards/",
  "/tools/",
]);

/** File-like paths (assets, feeds, JSON) must keep their exact path. */
function looksLikeFile(pathname: string): boolean {
  const last = pathname.split("/").pop() ?? "";
  return last.includes(".");
}

/**
 * Normalize a public page path to the single canonical form: leading slash,
 * no duplicate slashes, and a trailing slash for directory-style pages.
 * Root stays "/" and asset/file paths keep their extension without a new slash.
 */
export function normalizePagePath(pathname: string): string {
  let value = (pathname || "/").split(/[?#]/)[0] || "/";
  if (!value.startsWith("/")) value = `/${value}`;
  value = value.replace(/\/{2,}/g, "/");
  if (value === "/") return "/";
  if (looksLikeFile(value)) return value;
  if (!value.endsWith("/")) value = `${value}/`;
  return value;
}

/** Return the Persian and English paths for a same-structure route. */
export function bilingualPair(pathname: string): { fa: string; en: string } {
  const normalized = normalizePagePath(pathname);
  if (normalized === "/en/") return { fa: "/", en: "/en/" };
  if (normalized.startsWith("/en/")) {
    return { fa: normalized.slice("/en".length), en: normalized };
  }
  return {
    fa: normalized,
    en: normalized === "/" ? "/en/" : `/en${normalized}`,
  };
}

export function isStaticBilingualPath(pathname: string): boolean {
  const { fa } = bilingualPair(pathname);
  return STATIC_BILINGUAL_PATHS.has(fa);
}

export function defaultAlternates(pathname: string): { locale: SiteLocale; href: string }[] {
  const { fa, en } = bilingualPair(pathname);
  return [
    { locale: "fa", href: fa },
    { locale: "en", href: en },
  ];
}

export function defaultLanguageSwitch(locale: SiteLocale, pathname: string): string {
  const { fa, en } = bilingualPair(pathname);
  return locale === "fa" ? en : fa;
}
