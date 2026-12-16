import {
  SCIENTIFIC_SYNONYMS,
  primarySynonymTerm,
  type SynonymGroup,
} from "./search-synonyms";
import { classifyNavigationDomains } from "./search-navigation";
import {
  compactSearchText,
  containsTokenSequence,
  normalizeSearchText,
  tokenizeSearchText,
} from "./search-text";

export const SEARCH_TYPES = [
  { id: "article", labelFa: "مقالات علمی", labelEn: "Scientific articles" },
  { id: "standard", labelFa: "استانداردها", labelEn: "Standards" },
  { id: "glossary", labelFa: "واژه‌نامه", labelEn: "Glossary" },
  { id: "product", labelFa: "محصولات", labelEn: "Products" },
  { id: "category", labelFa: "دسته‌بندی‌ها", labelEn: "Categories" },
  { id: "brand", labelFa: "برندها", labelEn: "Brands" },
  { id: "document", labelFa: "اسناد و دانلودها", labelEn: "Documents and downloads" },
  { id: "tool", labelFa: "ابزارهای علمی", labelEn: "Scientific tools" },
] as const;

export type SearchType = (typeof SEARCH_TYPES)[number]["id"];
export type SearchLocale = "fa" | "en";

const TYPE_ORDER = new Map<string, number>(SEARCH_TYPES.map((item, index) => [item.id, index]));

export function searchTypeLabel(type: string, locale: SearchLocale): string {
  const found = SEARCH_TYPES.find((item) => item.id === type);
  if (!found) return type;
  return locale === "fa" ? found.labelFa : found.labelEn;
}

export type SearchRecord = {
  id: string;
  type: SearchType;
  title: string;
  description: string;
  url: string;
  identifier?: string;
  keywords: string[];
  domains: string[];
  tokens: string[];
  compact: string;
  titleTokens: string[];
  titleCompact: string;
  titleNormalized: string;
};

export type SearchIndex = {
  version: 1;
  locale: SearchLocale;
  total: number;
  counts: Record<string, number>;
  records: SearchRecord[];
};

export type SearchRecordInput = {
  id: string;
  type: SearchType;
  title: string;
  description?: string;
  url: string;
  identifier?: string;
  /** Additional approved plain text (for example an article body) used for matching only. */
  content?: string;
  keywords?: readonly (string | undefined | null)[];
  domains?: readonly string[];
};

function uniqueStrings(values: readonly (string | undefined | null)[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

export function createSearchRecord(input: SearchRecordInput): SearchRecord {
  const title = input.title.trim();
  const description = (input.description ?? "").trim();
  const identifier = input.identifier?.trim();
  const keywords = uniqueStrings(input.keywords ?? []);
  const haystack = [title, description, identifier ?? "", input.content ?? "", ...keywords]
    .filter(Boolean)
    .join(" ");
  const tokens = [...new Set(tokenizeSearchText(haystack))];
  const titleTokens = [...new Set(tokenizeSearchText(title))];
  const domains = uniqueStrings([
    ...classifyNavigationDomains(input.type, [title, description, identifier ?? "", ...keywords]),
    ...(input.domains ?? []),
  ]);
  return {
    id: input.id,
    type: input.type,
    title,
    description,
    url: input.url,
    identifier: identifier || undefined,
    keywords,
    domains,
    tokens,
    compact: tokens.join(""),
    titleTokens,
    titleCompact: titleTokens.join(""),
    titleNormalized: normalizeSearchText(title),
  };
}

export function createSearchIndex(locale: SearchLocale, inputs: readonly SearchRecordInput[]): SearchIndex {
  const seen = new Set<string>();
  const records: SearchRecord[] = [];
  for (const input of inputs) {
    if (seen.has(input.id)) continue;
    seen.add(input.id);
    records.push(createSearchRecord(input));
  }
  records.sort((a, b) => {
    const orderA = TYPE_ORDER.get(a.type) ?? 99;
    const orderB = TYPE_ORDER.get(b.type) ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.title.localeCompare(b.title, locale === "fa" ? "fa" : "en");
  });
  const counts: Record<string, number> = {};
  for (const type of SEARCH_TYPES) counts[type.id] = 0;
  for (const record of records) counts[record.type] = (counts[record.type] ?? 0) + 1;
  return { version: 1, locale, total: records.length, counts, records };
}

// ---------------------------------------------------------------------------
// Synonyms
// ---------------------------------------------------------------------------

export type SynonymMatch = {
  groupIds: string[];
  relatedGroupIds: string[];
  expandedTerms: string[];
};

function groupMatchesQuery(group: SynonymGroup, queryTokens: string[]): boolean {
  if (queryTokens.length === 0) return false;
  return group.terms.some((term) => containsTokenSequence(queryTokens, tokenizeSearchText(term)));
}

/**
 * Detect which configured concept groups match the literal query. Groups are
 * detected only from the original query so expansion never chains from one
 * technology to another through a shared term.
 */
export function findActiveSynonymGroups(query: string): SynonymGroup[] {
  const queryTokens = tokenizeSearchText(query);
  if (queryTokens.length === 0) return [];
  return SCIENTIFIC_SYNONYMS.filter((group) => groupMatchesQuery(group, queryTokens));
}

export function describeSynonymMatch(query: string): SynonymMatch {
  const groups = findActiveSynonymGroups(query);
  const activeIds = new Set(groups.map((group) => group.id));
  const relatedGroupIds = uniqueStrings(
    groups.flatMap((group) =>
      (group.related ?? []).map((id) => {
        const related = SCIENTIFIC_SYNONYMS.find((candidate) => candidate.id === id);
        return related && !activeIds.has(related.id) ? related.id : undefined;
      }),
    ),
  );
  const expandedTerms = uniqueStrings(groups.flatMap((group) => group.terms));
  return {
    groupIds: groups.map((group) => group.id),
    relatedGroupIds,
    expandedTerms,
  };
}

function replaceMatches(
  variant: string[],
  group: SynonymGroup,
): string[][] {
  const results: string[][] = [];
  const spans: { start: number; length: number }[] = [];
  const seenSpans = new Set<string>();
  for (const term of group.terms) {
    const termTokens = tokenizeSearchText(term);
    if (termTokens.length === 0 || termTokens.length > variant.length) continue;
    for (let start = 0; start <= variant.length - termTokens.length; start += 1) {
      if (!containsTokenSequence(variant.slice(start, start + termTokens.length), termTokens)) continue;
      const key = `${start}:${termTokens.length}`;
      if (seenSpans.has(key)) continue;
      seenSpans.add(key);
      spans.push({ start, length: termTokens.length });
    }
  }
  for (const span of spans) {
    for (const term of group.terms) {
      const termTokens = tokenizeSearchText(term);
      if (termTokens.length === 0) continue;
      results.push([
        ...variant.slice(0, span.start),
        ...termTokens,
        ...variant.slice(span.start + span.length),
      ]);
    }
  }
  return results;
}

function expandQueryVariants(queryTokens: string[], groups: SynonymGroup[]): string[][] {
  let variants: string[][] = [queryTokens];
  const seen = new Set([queryTokens.join(" ")]);
  for (const group of groups) {
    const next: string[][] = [];
    for (const variant of variants) {
      for (const candidate of replaceMatches(variant, group)) {
        const key = candidate.join(" ");
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(candidate);
      }
    }
    variants = [...variants, ...next].slice(0, 120);
  }
  return variants;
}

// ---------------------------------------------------------------------------
// Matching and ranking
// ---------------------------------------------------------------------------

function queryTokenMatches(queryToken: string, recordTokens: string[]): boolean {
  for (const token of recordTokens) {
    if (token === queryToken) return true;
    if (queryToken.length >= 3 && token.startsWith(queryToken)) return true;
  }
  return false;
}

function tokensMatchRecord(tokens: string[], record: SearchRecord): boolean {
  if (tokens.length === 0) return false;
  if (tokens.every((token) => queryTokenMatches(token, record.tokens))) return true;
  const compact = tokens.join("");
  return compact.length >= 4 && record.compact.includes(compact);
}

function scoreAgainst(
  tokens: string[],
  record: SearchRecord,
  identifierNormalized: string,
  identifierCompact: string,
): number {
  if (tokens.length === 0) return 0;
  const normalized = tokens.join(" ");
  const compact = tokens.join("");
  let score = 0;

  if (record.titleNormalized === normalized) score += 150;
  else if (compact && record.titleCompact === compact) score += 130;
  else if (compact && record.titleCompact.startsWith(compact)) score += 80;
  else if (compact && record.titleCompact.includes(compact)) score += 50;
  else if (tokens.every((token) => queryTokenMatches(token, record.titleTokens))) score += 30;

  if (identifierNormalized && (identifierNormalized === normalized || identifierCompact === compact)) {
    score += 120;
  }

  if (tokens.every((token) => queryTokenMatches(token, record.tokens))) score += 10;
  return score + Math.min(tokens.length, 8);
}

export type SearchOptions = {
  query?: string;
  type?: SearchType | "";
  domain?: string;
};

export type SearchResult = {
  record: SearchRecord;
  score: number;
};

export type SearchGroup = {
  type: SearchType;
  results: SearchResult[];
};

export type SearchOutcome = {
  query: string;
  type: SearchType | "";
  domain: string;
  results: SearchResult[];
  groups: SearchGroup[];
  synonym: SynonymMatch;
};

/**
 * Search an already-approved index. Pure and deterministic; runs in the
 * browser on the public JSON index and in tests.
 */
export function searchIndex(index: SearchIndex, options: SearchOptions = {}): SearchOutcome {
  const rawQuery = typeof options.query === "string" ? options.query : "";
  const normalizedQuery = normalizeSearchText(rawQuery);
  const queryTokens = tokenizeSearchText(rawQuery);
  const type = options.type ?? "";
  const domain = options.domain ?? "";
  const synonym = describeSynonymMatch(rawQuery);
  const activeGroups = SCIENTIFIC_SYNONYMS.filter((group) => synonym.groupIds.includes(group.id));
  const variants = queryTokens.length > 0 ? expandQueryVariants(queryTokens, activeGroups) : [];

  const hasConstraint = queryTokens.length > 0 || Boolean(type) || Boolean(domain);
  const results: SearchResult[] = [];

  for (const record of index.records) {
    if (type && record.type !== type) continue;
    if (domain && !record.domains.includes(domain)) continue;
    if (!hasConstraint) continue;

    if (queryTokens.length > 0) {
      const originalMatches = tokensMatchRecord(queryTokens, record);
      const expandedMatches =
        !originalMatches && variants.some((variant) => tokensMatchRecord(variant, record));
      if (!originalMatches && !expandedMatches) continue;
    }

    const identifierNormalized = record.identifier ? normalizeSearchText(record.identifier) : "";
    const identifierCompact = record.identifier ? compactSearchText(record.identifier) : "";
    let score = scoreAgainst(queryTokens, record, identifierNormalized, identifierCompact);
    for (const variant of variants) {
      score = Math.max(
        score,
        scoreAgainst(variant, record, identifierNormalized, identifierCompact),
      );
    }
    // With no text query (filter-only browsing), use a stable alphabetical order.
    results.push({ record, score: queryTokens.length > 0 ? score : 0 });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const orderA = TYPE_ORDER.get(a.record.type) ?? 99;
    const orderB = TYPE_ORDER.get(b.record.type) ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.record.title.localeCompare(b.record.title, index.locale === "fa" ? "fa" : "en");
  });

  const groups: SearchGroup[] = [];
  for (const typeItem of SEARCH_TYPES) {
    const typeResults = results.filter((result) => result.record.type === typeItem.id);
    if (typeResults.length > 0) groups.push({ type: typeItem.id, results: typeResults });
  }

  return {
    query: normalizedQuery ? rawQuery.trim() : "",
    type,
    domain,
    results,
    groups,
    synonym,
  };
}

// ---------------------------------------------------------------------------
// Keyboard helpers (shared by client and tests)
// ---------------------------------------------------------------------------

/**
 * Return the next result index for Arrow/Home/End keys, with wrap-around.
 * Returns undefined for unhandled keys or an empty list.
 */
export function nextResultIndex(
  currentIndex: number,
  total: number,
  key: string,
): number | undefined {
  if (total <= 0) return undefined;
  if (key === "ArrowDown") {
    if (currentIndex < 0) return 0;
    return (currentIndex + 1) % total;
  }
  if (key === "ArrowUp") {
    if (currentIndex < 0) return total - 1;
    return (currentIndex - 1 + total) % total;
  }
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return undefined;
}

/** True for tags where typing text should not trigger the "/" shortcut. */
export function isEditableTag(tagName: string | undefined, isContentEditable = false): boolean {
  if (isContentEditable) return true;
  const tag = (tagName ?? "").toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/** Decide whether a key event should focus the site search input. */
export function shouldFocusSearch(
  event: { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean },
  targetTag: string | undefined,
  targetContentEditable = false,
): boolean {
  if (event.key !== "/") return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  return !isEditableTag(targetTag, targetContentEditable);
}

/** Related concept groups that are not already active in the current query. */
export function relatedSynonymGroups(query: string): SynonymGroup[] {
  return describeSynonymMatch(query).relatedGroupIds
    .map((id) => SCIENTIFIC_SYNONYMS.find((group) => group.id === id))
    .filter((group): group is SynonymGroup => Boolean(group));
}

export { primarySynonymTerm };
