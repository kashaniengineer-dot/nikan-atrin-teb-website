import { matchesSearch, normalizeSearchText } from "./catalogue";

export type KnowledgeLocale = "fa" | "en";

export type ReferenceItem = {
  sourceId: string;
  title: string;
  url: string;
  type: string;
  classification?: string;
  organization?: string;
  verifiedAt?: string;
};

export type TocItem = { id: string; text: string; level: number };

export type TopicRef = { slug: string; label: string };

export type PersonProfile = {
  id: string;
  name: string;
  credentials?: string;
  affiliation?: string;
  orcid?: string;
  bio?: string;
};

export type KnowledgeArticleSummary = {
  contentId: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  publishedAt?: string;
  updatedAt?: string;
  publishedLabel: string;
  updatedLabel: string;
  readingMinutes: number;
  readingLabel: string;
  authorNames: string[];
  reviewerNames: string[];
  topics: TopicRef[];
  searchText: string;
};

export type StandardStatus =
  | "draft"
  | "active"
  | "amended"
  | "superseded"
  | "withdrawn"
  | "unknown";

export type StandardAmendment = {
  id: string;
  title: string;
  date?: string;
  url?: string;
};

export type StandardStatusEvent = {
  status: StandardStatus;
  date?: string;
  note?: string;
};

export type RawStandardInput = {
  contentId: string;
  slug: string;
  url: string;
  code: string;
  title: string;
  organization: string;
  edition?: string;
  summary?: string;
  officialUrl?: string;
  amendments?: StandardAmendment[];
  statusHistory?: { status: string; date?: string; note?: string }[];
  lastReviewedAt?: string;
  nextReviewAt?: string;
  references?: ReferenceItem[];
  topicClusters?: string[];
};

export type KnowledgeStandard = {
  contentId: string;
  slug: string;
  url: string;
  code: string;
  title: string;
  organization: string;
  edition?: string;
  summary?: string;
  officialUrl?: string;
  amendments: StandardAmendment[];
  statusHistory: StandardStatusEvent[];
  status: StandardStatus;
  statusLabel: string;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  references: ReferenceItem[];
  referenceVerificationDates: string[];
  topics: TopicRef[];
  searchText: string;
};

export type RawGlossaryInput = {
  contentId: string;
  slug: string;
  url: string;
  term: string;
  definition: string;
  relatedTerms?: string[];
  references?: ReferenceItem[];
  relatedArticles?: string[];
  relatedStandards?: string[];
  topicClusters?: string[];
};

export type KnowledgeGlossaryTerm = {
  contentId: string;
  slug: string;
  url: string;
  term: string;
  definition: string;
  letter: string;
  relatedTerms: string[];
  references: ReferenceItem[];
  relatedArticles: string[];
  relatedStandards: string[];
  topics: TopicRef[];
  searchText: string;
};

export type RawToolInput = {
  contentId: string;
  title: string;
  description: string;
  toolType: string;
  lastReviewedAt?: string;
  references?: ReferenceItem[];
  topicClusters?: string[];
};

export type KnowledgeTool = {
  contentId: string;
  title: string;
  description: string;
  toolType: string;
  lastReviewedAt?: string;
  referenceCount: number;
  topics: TopicRef[];
  searchText: string;
};

export type TopicCluster = TopicRef & {
  articleCount: number;
  standardCount: number;
  glossaryCount: number;
  toolCount: number;
  total: number;
};

export const PERSIAN_ALPHABET = "ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی";
const LETTER_DIGITS = "0-9";
const OTHER_BUCKET = "#";

const STANDARD_STATUS_LABELS: Record<StandardStatus, { fa: string; en: string }> = {
  draft: { fa: "پیش‌نویس", en: "Draft" },
  active: { fa: "فعال", en: "Active" },
  amended: { fa: "اصلاح‌شده", en: "Amended" },
  superseded: { fa: "جایگزین‌شده", en: "Superseded" },
  withdrawn: { fa: "پس‌گرفته‌شده", en: "Withdrawn" },
  unknown: { fa: "وضعیت ثبت نشده", en: "Not recorded" },
};

const REFERENCE_TYPE_LABELS: Record<string, { fa: string; en: string }> = {
  standard: { fa: "استاندارد", en: "Standard" },
  guideline: { fa: "راهنما", en: "Guideline" },
  study: { fa: "پژوهش", en: "Study" },
  manufacturer_ifu: { fa: "دستورالعمل سازنده", en: "Manufacturer IFU" },
  other: { fa: "منبع دیگر", en: "Other source" },
};

const REFERENCE_CLASSIFICATION_LABELS: Record<string, { fa: string; en: string }> = {
  international_standard: { fa: "استاندارد بین‌المللی", en: "International standard" },
  peer_reviewed_study: { fa: "پژوهش داوری‌شده", en: "Peer-reviewed study" },
  clinical_guideline: { fa: "راهنمای بالینی", en: "Clinical guideline" },
  regulatory_authority: { fa: "مرجع مقرراتی", en: "Regulatory authority" },
  manufacturer_ifu: { fa: "دستورالعمل سازنده", en: "Manufacturer IFU" },
  reference_textbook: { fa: "کتاب مرجع", en: "Reference textbook" },
  other: { fa: "منبع دیگر", en: "Other" },
};

export function referenceTypeLabel(type: unknown, locale: KnowledgeLocale): string {
  const key = typeof type === "string" ? type : "";
  return REFERENCE_TYPE_LABELS[key]?.[locale] ?? key;
}

export function referenceClassificationLabel(value: unknown, locale: KnowledgeLocale): string {
  const key = typeof value === "string" ? value : "";
  return REFERENCE_CLASSIFICATION_LABELS[key]?.[locale] ?? key;
}

export function standardStatusLabel(status: StandardStatus, locale: KnowledgeLocale): string {
  return STANDARD_STATUS_LABELS[status][locale];
}

export function normalizeReferenceList(input: unknown): ReferenceItem[] {
  if (!Array.isArray(input)) return [];
  return input.filter((item): item is ReferenceItem => {
    if (!item || typeof item !== "object") return false;
    const value = item as Record<string, unknown>;
    return (
      typeof value.sourceId === "string" &&
      typeof value.title === "string" &&
      typeof value.url === "string" &&
      typeof value.type === "string"
    );
  });
}

// ---------------------------------------------------------------------------
// Reading experience helpers
// ---------------------------------------------------------------------------

/**
 * Build the table of contents from the rendered Markdown headings.
 * Heading IDs come from Astro's built-in heading slug plugin, so TOC links
 * match the rendered anchors.
 */
export function buildToc(
  headings: { depth: number; slug: string; text: string }[] | undefined,
): TocItem[] {
  if (!Array.isArray(headings)) return [];
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  for (const heading of headings) {
    if (!heading || typeof heading.slug !== "string" || typeof heading.text !== "string") continue;
    if (heading.depth < 2 || heading.depth > 4) continue;
    const text = heading.text.trim();
    if (!text) continue;
    let id = heading.slug;
    const count = seen.get(id) ?? 0;
    seen.set(id, count + 1);
    if (count > 0) id = `${id}-${count + 1}`;
    items.push({ id, text, level: heading.depth });
  }
  return items;
}

/**
 * Plain-language reading estimate. It counts words after removing Markdown
 * syntax and code blocks. The result never claims scientific completeness.
 */
export function estimateReadingMinutes(markdown: unknown, locale: KnowledgeLocale = "fa"): number {
  const text = typeof markdown === "string" ? markdown : "";
  const plain = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|]/g, " ");
  const words = plain.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  if (words === 0) return 1;
  const wordsPerMinute = locale === "fa" ? 180 : 200;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export function readingTimeLabel(minutes: number, locale: KnowledgeLocale): string {
  const safe = Math.max(1, Math.round(minutes));
  return locale === "fa" ? `${safe} دقیقه مطالعه` : `${safe} min read`;
}

export function buildArticleCitation(input: {
  authorNames: string[];
  title: string;
  siteName: string;
  url: string;
  publishedAt?: string;
  updatedAt?: string;
  locale: KnowledgeLocale;
}): string {
  const authors = input.authorNames.length > 0 ? input.authorNames.join(input.locale === "fa" ? "، " : ", ") : input.siteName;
  const published = input.publishedAt ? input.publishedAt.slice(0, 10) : "";
  const updated = input.updatedAt && input.updatedAt !== input.publishedAt ? input.updatedAt.slice(0, 10) : "";
  const title = input.title.trim().replace(/[.。]+$/, "");
  if (input.locale === "fa") {
    const datePart = published ? ` (${published})` : "";
    const updatePart = updated ? ` [به‌روزرسانی: ${updated}]` : "";
    return `${authors}${datePart}. ${title}. ${input.siteName}.${updatePart} ${input.url}`;
  }
  const datePart = published ? ` (${published})` : "";
  const updatePart = updated ? ` [Updated ${updated}]` : "";
  return `${authors}${datePart}. ${title}. ${input.siteName}.${updatePart} ${input.url}`;
}

// ---------------------------------------------------------------------------
// Topics / clusters
// ---------------------------------------------------------------------------

export function topicSlug(label: unknown): string {
  const normalized = normalizeSearchText(label).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return normalized || "topic";
}

export function extractTopics(labels: unknown): TopicRef[] {
  if (!Array.isArray(labels)) return [];
  const seen = new Set<string>();
  const topics: TopicRef[] = [];
  for (const raw of labels) {
    if (typeof raw !== "string") continue;
    const label = raw.trim();
    if (!label) continue;
    const slug = topicSlug(label);
    if (seen.has(slug)) continue;
    seen.add(slug);
    topics.push({ slug, label });
  }
  return topics;
}

export function buildTopicClusters(input: {
  articles: KnowledgeArticleSummary[];
  standards: KnowledgeStandard[];
  glossary: KnowledgeGlossaryTerm[];
  tools: KnowledgeTool[];
}): TopicCluster[] {
  const map = new Map<string, TopicCluster>();
  const ensure = (topic: TopicRef): TopicCluster => {
    let cluster = map.get(topic.slug);
    if (!cluster) {
      cluster = {
        ...topic,
        articleCount: 0,
        standardCount: 0,
        glossaryCount: 0,
        toolCount: 0,
        total: 0,
      };
      map.set(topic.slug, cluster);
    }
    return cluster;
  };
  for (const article of input.articles) {
    for (const topic of article.topics) ensure(topic).articleCount += 1;
  }
  for (const standard of input.standards) {
    for (const topic of standard.topics) ensure(topic).standardCount += 1;
  }
  for (const term of input.glossary) {
    for (const topic of term.topics) ensure(topic).glossaryCount += 1;
  }
  for (const tool of input.tools) {
    for (const topic of tool.topics) ensure(topic).toolCount += 1;
  }
  return [...map.values()]
    .map((cluster) => ({
      ...cluster,
      total: cluster.articleCount + cluster.standardCount + cluster.glossaryCount + cluster.toolCount,
    }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

// ---------------------------------------------------------------------------
// Article summaries
// ---------------------------------------------------------------------------

export function buildArticleSummary(input: {
  contentId: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  body?: string;
  publishedAt?: string;
  updatedAt?: string;
  authorNames?: string[];
  reviewerNames?: string[];
  topicClusters?: string[];
  locale: KnowledgeLocale;
}): KnowledgeArticleSummary {
  const readingMinutes = estimateReadingMinutes(input.body ?? "", input.locale);
  const isFa = input.locale === "fa";
  const authorNames = input.authorNames ?? [];
  const reviewerNames = input.reviewerNames ?? [];
  const topics = extractTopics(input.topicClusters);
  const searchText = normalizeSearchText(
    [
      input.title,
      input.description,
      ...authorNames,
      ...topics.map((topic) => topic.label),
      input.publishedAt ?? "",
    ].join(" "),
  );
  return {
    contentId: input.contentId,
    slug: input.slug,
    url: input.url,
    title: input.title,
    description: input.description,
    publishedAt: input.publishedAt,
    updatedAt: input.updatedAt,
    publishedLabel: isFa ? "انتشار" : "Published",
    updatedLabel: isFa ? "به‌روزرسانی" : "Revised",
    readingMinutes,
    readingLabel: readingTimeLabel(readingMinutes, input.locale),
    authorNames,
    reviewerNames,
    topics,
    searchText,
  };
}

export function sortArticleSummaries(articles: KnowledgeArticleSummary[]): KnowledgeArticleSummary[] {
  return [...articles].sort((a, b) => {
    const dateA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const dateB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    if (dateB !== dateA) return dateB - dateA;
    return a.title.localeCompare(b.title);
  });
}

export function filterArticleSummaries(
  articles: KnowledgeArticleSummary[],
  filters: { query?: string; topic?: string },
): KnowledgeArticleSummary[] {
  return articles.filter((article) => {
    if (filters.topic && !article.topics.some((topic) => topic.slug === filters.topic)) return false;
    return matchesSearch(filters.query, article.searchText);
  });
}

// ---------------------------------------------------------------------------
// Standards library
// ---------------------------------------------------------------------------

const STANDARD_STATUSES = new Set<StandardStatus>([
  "draft",
  "active",
  "amended",
  "superseded",
  "withdrawn",
]);

export function deriveStandardStatus(
  history: { status: string; date?: string }[] | undefined,
): StandardStatus {
  if (!Array.isArray(history) || history.length === 0) return "unknown";
  let latest: { status: StandardStatus; date?: string } | undefined;
  for (const event of history) {
    if (!event || typeof event.status !== "string") continue;
    const status = event.status as StandardStatus;
    if (!STANDARD_STATUSES.has(status)) continue;
    const dateValue = typeof event.date === "string" ? Date.parse(event.date) : Number.NaN;
    if (!latest) {
      latest = { status, date: event.date };
      continue;
    }
    const latestValue = latest.date ? Date.parse(latest.date) : Number.NaN;
    if (Number.isNaN(dateValue) || Number.isNaN(latestValue) || dateValue >= latestValue) {
      latest = { status, date: event.date };
    }
  }
  return latest?.status ?? "unknown";
}

export function buildKnowledgeStandard(
  locale: KnowledgeLocale,
  input: RawStandardInput,
): KnowledgeStandard {
  const statusHistory: StandardStatusEvent[] = (input.statusHistory ?? [])
    .filter((event) => event && typeof event.status === "string")
    .map((event) => ({
      status: STANDARD_STATUSES.has(event.status as StandardStatus)
        ? (event.status as StandardStatus)
        : "unknown",
      date: event.date,
      note: event.note,
    }));
  const status = deriveStandardStatus(input.statusHistory);
  const amendments = (input.amendments ?? []).map((amendment) => ({
    id: amendment.id,
    title: amendment.title,
    date: amendment.date,
    url: amendment.url,
  }));
  const references = normalizeReferenceList(input.references);
  const referenceVerificationDates = [
    ...new Set(
      references
        .map((reference) => reference.verifiedAt)
        .filter((value): value is string => typeof value === "string" && value.length > 0),
    ),
  ].sort();
  const topics = extractTopics(input.topicClusters);
  const searchText = normalizeSearchText(
    [
      input.code,
      input.title,
      input.organization,
      input.edition ?? "",
      input.summary ?? "",
      standardStatusLabel(status, locale),
      ...topics.map((topic) => topic.label),
    ].join(" "),
  );
  return {
    contentId: input.contentId,
    slug: input.slug,
    url: input.url,
    code: input.code,
    title: input.title,
    organization: input.organization,
    edition: input.edition,
    summary: input.summary,
    officialUrl: input.officialUrl,
    amendments,
    statusHistory,
    status,
    statusLabel: standardStatusLabel(status, locale),
    lastReviewedAt: input.lastReviewedAt,
    nextReviewAt: input.nextReviewAt,
    references,
    referenceVerificationDates,
    topics,
    searchText,
  };
}

export type StandardFilters = {
  query?: string;
  organization?: string;
  topic?: string;
  status?: string;
};

export function filterStandards(
  standards: KnowledgeStandard[],
  filters: StandardFilters,
): KnowledgeStandard[] {
  return standards.filter((standard) => {
    if (filters.organization && standard.organization !== filters.organization) return false;
    if (filters.topic && !standard.topics.some((topic) => topic.slug === filters.topic)) return false;
    if (filters.status && standard.status !== filters.status) return false;
    return matchesSearch(filters.query, standard.searchText);
  });
}

export function standardFacets(standards: KnowledgeStandard[]): {
  organizations: string[];
  topics: TopicRef[];
  statuses: { value: StandardStatus; label: string }[];
} {
  const organizations = [...new Set(standards.map((standard) => standard.organization))].sort((a, b) =>
    a.localeCompare(b),
  );
  const topicMap = new Map<string, TopicRef>();
  const statusSet = new Set<StandardStatus>();
  for (const standard of standards) {
    for (const topic of standard.topics) topicMap.set(topic.slug, topic);
    if (standard.status !== "unknown") statusSet.add(standard.status);
  }
  const statusOrder: StandardStatus[] = ["active", "amended", "superseded", "withdrawn", "draft"];
  const statuses = statusOrder
    .filter((status) => statusSet.has(status))
    .map((status) => ({ value: status, label: standardStatusLabel(status, "en") }));
  return {
    organizations,
    topics: [...topicMap.values()].sort((a, b) => a.label.localeCompare(b.label)),
    statuses,
  };
}

export function sortStandards(standards: KnowledgeStandard[]): KnowledgeStandard[] {
  return [...standards].sort((a, b) => a.code.localeCompare(b.code));
}

// ---------------------------------------------------------------------------
// Glossary
// ---------------------------------------------------------------------------

export function glossaryBucket(term: unknown): string {
  const normalized = normalizeSearchText(term);
  const first = [...normalized][0] ?? "";
  if (!first) return OTHER_BUCKET;
  if (/[a-z]/.test(first)) return first.toUpperCase();
  if (/[0-9]/.test(first)) return LETTER_DIGITS;
  if (PERSIAN_ALPHABET.includes(first)) return first;
  return OTHER_BUCKET;
}

function alphabetOrder(locale: KnowledgeLocale): string[] {
  if (locale === "fa") {
    return [
      ...PERSIAN_ALPHABET.split(""),
      ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
      LETTER_DIGITS,
      OTHER_BUCKET,
    ];
  }
  const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return [...latin, LETTER_DIGITS, OTHER_BUCKET];
}

export function sortGlossaryEntries(
  entries: KnowledgeGlossaryTerm[],
  locale: KnowledgeLocale,
): KnowledgeGlossaryTerm[] {
  const order = new Map(alphabetOrder(locale).map((letter, index) => [letter, index]));
  return [...entries].sort((a, b) => {
    const orderA = order.get(a.letter) ?? 999;
    const orderB = order.get(b.letter) ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return normalizeSearchText(a.term).localeCompare(normalizeSearchText(b.term));
  });
}

export function glossaryAlphabet(
  entries: KnowledgeGlossaryTerm[],
  locale: KnowledgeLocale,
): string[] {
  const present = new Set(entries.map((entry) => entry.letter));
  return alphabetOrder(locale).filter((letter) => present.has(letter));
}

export function filterGlossaryTerms(
  entries: KnowledgeGlossaryTerm[],
  filters: { query?: string; letter?: string },
): KnowledgeGlossaryTerm[] {
  return entries.filter((entry) => {
    if (filters.letter && entry.letter !== filters.letter) return false;
    return matchesSearch(filters.query, entry.searchText);
  });
}

export function buildGlossaryTerm(
  locale: KnowledgeLocale,
  input: RawGlossaryInput,
): KnowledgeGlossaryTerm {
  void locale;
  const topics = extractTopics(input.topicClusters);
  const relatedTerms = (input.relatedTerms ?? []).filter(
    (term): term is string => typeof term === "string" && term.trim().length > 0,
  );
  const searchText = normalizeSearchText(
    [input.term, input.definition, ...topics.map((topic) => topic.label)].join(" "),
  );
  return {
    contentId: input.contentId,
    slug: input.slug,
    url: input.url,
    term: input.term,
    definition: input.definition,
    letter: glossaryBucket(input.term),
    relatedTerms,
    references: normalizeReferenceList(input.references),
    relatedArticles: (input.relatedArticles ?? []).filter((id): id is string => typeof id === "string"),
    relatedStandards: (input.relatedStandards ?? []).filter((id): id is string => typeof id === "string"),
    topics,
    searchText,
  };
}

/**
 * Resolve a related term name to a public glossary entry when one exists.
 * Unmatched names stay as plain text; the site never invents a page.
 */
export function findGlossaryTerm(
  entries: KnowledgeGlossaryTerm[],
  term: string,
): KnowledgeGlossaryTerm | undefined {
  const wanted = normalizeSearchText(term);
  if (!wanted) return undefined;
  return entries.find((entry) => normalizeSearchText(entry.term) === wanted);
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

export function buildKnowledgeTool(
  locale: KnowledgeLocale,
  input: RawToolInput,
): KnowledgeTool {
  const topics = extractTopics(input.topicClusters);
  const references = normalizeReferenceList(input.references);
  const searchText = normalizeSearchText(
    [input.title, input.description, input.toolType, ...topics.map((topic) => topic.label)].join(" "),
  );
  void locale;
  return {
    contentId: input.contentId,
    title: input.title,
    description: input.description,
    toolType: input.toolType,
    lastReviewedAt: input.lastReviewedAt,
    referenceCount: references.length,
    topics,
    searchText,
  };
}
