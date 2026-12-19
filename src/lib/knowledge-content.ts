import { getCollection, type CollectionEntry } from "astro:content";
import { entrySlug, getPublicCollection } from "./public-content";
import {
  buildArticleSummary,
  buildGlossaryTerm,
  buildKnowledgeStandard,
  buildKnowledgeTool,
  buildTopicClusters,
  normalizeReferenceList,
  sortArticleSummaries,
  sortGlossaryEntries,
  sortStandards,
  type KnowledgeArticleSummary,
  type KnowledgeGlossaryTerm,
  type KnowledgeLocale,
  type KnowledgeStandard,
  type KnowledgeTool,
  type PersonProfile,
  type TopicCluster,
} from "./knowledge";

function localePrefix(locale: KnowledgeLocale): string {
  return locale === "fa" ? "" : "/en";
}

/**
 * Author and reviewer profiles are shown only when the person record is
 * approved, identity-verified and published. Missing fields stay hidden.
 */
export async function getApprovedAuthorProfiles(): Promise<Map<string, PersonProfile>> {
  const authors = await getCollection("authors");
  const profiles = new Map<string, PersonProfile>();
  for (const author of authors) {
    const data = author.data;
    if (
      data.status !== "published" ||
      data.publicationApproved !== true ||
      data.identityVerified !== true
    ) {
      continue;
    }
    const id = data.contentId ?? author.id;
    if (profiles.has(id)) continue;
    profiles.set(id, {
      id,
      name: data.name,
      credentials: data.credentials,
      affiliation: data.affiliation,
      orcid: data.orcid,
      bio: data.bio,
    });
  }
  return profiles;
}

export function resolvePeople(
  ids: unknown,
  profiles: Map<string, PersonProfile>,
): PersonProfile[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  const people: PersonProfile[] = [];
  for (const id of ids) {
    if (typeof id !== "string" || seen.has(id)) continue;
    const profile = profiles.get(id);
    if (!profile) continue;
    seen.add(id);
    people.push(profile);
  }
  return people;
}

export function entryBody(entry: { body?: string }): string {
  return typeof entry.body === "string" ? entry.body : "";
}

export async function getArticleSummaries(
  locale: KnowledgeLocale,
): Promise<KnowledgeArticleSummary[]> {
  const entries = await getPublicCollection("articles", locale);
  const profiles = await getApprovedAuthorProfiles();
  const prefix = localePrefix(locale);
  const summaries = entries.map((entry) => {
    const slug = entrySlug(entry);
    const author = entry.data.author ? profiles.get(entry.data.author) : undefined;
    // Resolve reviewer names only from approved identity-verified records.
    const reviewerNames = resolvePeople(entry.data.reviewers, profiles).map((person) => person.name);
    return buildArticleSummary({
      contentId: entry.data.contentId,
      slug,
      url: `${prefix}/articles/${slug}/`,
      title: entry.data.title,
      description: entry.data.description,
      body: entryBody(entry as { body?: string }),
      publishedAt: entry.data.publishedAt,
      updatedAt: entry.data.updatedAt,
      authorNames: author ? [author.name] : [],
      reviewerNames,
      topicClusters: entry.data.topicClusters,
      locale,
    });
  });
  return sortArticleSummaries(summaries);
}

export async function getStandardSummaries(
  locale: KnowledgeLocale,
): Promise<KnowledgeStandard[]> {
  const entries = await getPublicCollection("standards", locale);
  const prefix = localePrefix(locale);
  const standards = entries.map((entry) => {
    const slug = entrySlug(entry);
    return buildKnowledgeStandard(locale, {
      contentId: entry.data.contentId,
      slug,
      url: `${prefix}/standards/${slug}/`,
      code: entry.data.code,
      title: entry.data.title,
      organization: entry.data.organization,
      edition: entry.data.edition,
      summary: entry.data.summary,
      officialUrl: entry.data.officialUrl ?? entry.data.url,
      amendments: entry.data.amendments ?? [],
      statusHistory: entry.data.statusHistory ?? [],
      lastReviewedAt: entry.data.lastReviewedAt,
      nextReviewAt: entry.data.nextReviewAt,
      references: normalizeReferenceList(entry.data.references),
      topicClusters: entry.data.topicClusters,
    });
  });
  return sortStandards(standards);
}

export async function getGlossaryEntries(
  locale: KnowledgeLocale,
): Promise<KnowledgeGlossaryTerm[]> {
  const entries = await getPublicCollection("glossary", locale);
  const prefix = localePrefix(locale);
  const terms = entries.map((entry) => {
    const slug = entrySlug(entry);
    return buildGlossaryTerm(locale, {
      contentId: entry.data.contentId,
      slug,
      url: `${prefix}/glossary/${slug}/`,
      term: entry.data.term,
      definition: entry.data.definition,
      relatedTerms: entry.data.relatedTerms,
      references: normalizeReferenceList(entry.data.references),
      relatedArticles: entry.data.relatedArticles,
      relatedStandards: entry.data.relatedStandards,
      topicClusters: entry.data.topicClusters,
    });
  });
  return sortGlossaryEntries(terms, locale);
}

export async function getToolSummaries(locale: KnowledgeLocale): Promise<KnowledgeTool[]> {
  const entries = await getPublicCollection("tools", locale);
  return entries
    .map((entry) =>
      buildKnowledgeTool(locale, {
        contentId: entry.data.contentId,
        title: entry.data.title,
        description: entry.data.description,
        toolType: entry.data.toolType,
        lastReviewedAt: entry.data.lastReviewedAt,
        references: normalizeReferenceList(entry.data.references),
        topicClusters: entry.data.topicClusters,
      }),
    )
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getTopicClusters(locale: KnowledgeLocale): Promise<TopicCluster[]> {
  const [articles, standards, glossary, tools] = await Promise.all([
    getArticleSummaries(locale),
    getStandardSummaries(locale),
    getGlossaryEntries(locale),
    getToolSummaries(locale),
  ]);
  return buildTopicClusters({ articles, standards, glossary, tools });
}

export type { TopicCluster } from "./knowledge";

export type ArticleDetailContext = {
  entry: CollectionEntry<"articles">;
  authorProfiles: PersonProfile[];
  reviewerProfiles: PersonProfile[];
  relatedArticles: KnowledgeArticleSummary[];
  relatedStandards: KnowledgeStandard[];
  relatedGlossary: KnowledgeGlossaryTerm[];
  relatedProducts: { title: string; url: string }[];
};
