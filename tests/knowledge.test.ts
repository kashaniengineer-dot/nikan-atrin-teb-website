import { describe, expect, it } from "vitest";
import {
  buildArticleCitation,
  buildArticleSummary,
  buildGlossaryTerm,
  buildKnowledgeStandard,
  buildKnowledgeTool,
  buildTopicClusters,
  buildToc,
  deriveStandardStatus,
  estimateReadingMinutes,
  filterArticleSummaries,
  filterGlossaryTerms,
  filterStandards,
  findGlossaryTerm,
  glossaryAlphabet,
  glossaryBucket,
  referenceClassificationLabel,
  referenceTypeLabel,
  readingTimeLabel,
  sortGlossaryEntries,
  standardFacets,
  standardStatusLabel,
  topicSlug,
} from "../src/lib/knowledge";

const reference = {
  sourceId: "SRC-1",
  title: "Example official reference",
  url: "https://example.org/reference",
  type: "standard",
  classification: "international_standard",
  verifiedAt: "2026-11-01",
};

describe("scientific reading experience helpers", () => {
  it("builds a table of contents from h2-h4 headings and keeps unique ids", () => {
    const toc = buildToc([
      { depth: 1, slug: "title", text: "Title" },
      { depth: 2, slug: "intro", text: " Introduction " },
      { depth: 3, slug: "detail", text: "Detail" },
      { depth: 2, slug: "intro", text: "Intro again" },
      { depth: 5, slug: "deep", text: "Too deep" },
    ]);
    expect(toc).toEqual([
      { id: "intro", text: "Introduction", level: 2 },
      { id: "detail", text: "Detail", level: 3 },
      { id: "intro-2", text: "Intro again", level: 2 },
    ]);
    expect(buildToc(undefined)).toEqual([]);
  });

  it("estimates reading time from Markdown text without counting code blocks", () => {
    expect(estimateReadingMinutes("", "fa")).toBe(1);
    expect(readingTimeLabel(3, "fa")).toBe("3 دقیقه مطالعه");
    expect(readingTimeLabel(3, "en")).toBe("3 min read");
    const longEn = Array.from({ length: 401 }, () => "word").join(" ");
    expect(estimateReadingMinutes(longEn, "en")).toBe(3);
    const withCode = `\`\`\`\n${Array.from({ length: 500 }, () => "code").join(" ")}\n\`\`\`\nshort text`;
    expect(estimateReadingMinutes(withCode, "en")).toBe(1);
  });

  it("builds a copyable citation from approved metadata only", () => {
    const fa = buildArticleCitation({
      authorNames: ["Fixture Author"],
      title: "مقاله آزمایشی",
      siteName: "نیکان آترین طب",
      url: "https://example.invalid/articles/demo",
      publishedAt: "2026-12-01",
      updatedAt: "2026-12-05",
      locale: "fa",
    });
    expect(fa).toContain("Fixture Author");
    expect(fa).toContain("(2026-12-01)");
    expect(fa).toContain("به‌روزرسانی: 2026-12-05");
    expect(fa).toContain("https://example.invalid/articles/demo");

    const en = buildArticleCitation({
      authorNames: ["Fixture Author", "Second Author"],
      title: "Fixture article.",
      siteName: "Nikan Atrin Teb",
      url: "https://example.invalid/en/articles/demo",
      publishedAt: "2026-12-01",
      locale: "en",
    });
    expect(en).toBe(
      "Fixture Author, Second Author (2026-12-01). Fixture article. Nikan Atrin Teb. https://example.invalid/en/articles/demo",
    );
    const noAuthor = buildArticleCitation({
      authorNames: [],
      title: "Fixture article",
      siteName: "Nikan Atrin Teb",
      url: "https://example.invalid/articles/demo",
      locale: "en",
    });
    expect(noAuthor.startsWith("Nikan Atrin Teb.")).toBe(true);
    expect(noAuthor).not.toContain("undefined");
  });
});

describe("standards library model", () => {
  const faStandard = buildKnowledgeStandard("fa", {
    contentId: "std-1",
    slug: "std-1",
    url: "/standards/std-1",
    code: "FIXTURE-STD-1",
    title: "استاندارد آزمایشی",
    organization: "Fixture Body",
    edition: "2026",
    summary: "خلاصه آزمایشی",
    officialUrl: "https://example.org/std-1",
    amendments: [{ id: "A1", title: "اصلاحیه", date: "2026-10-01" }],
    statusHistory: [
      { status: "active", date: "2026-01-01" },
      { status: "amended", date: "2026-10-01" },
    ],
    lastReviewedAt: "2026-11-20",
    references: [reference],
    topicClusters: ["sterilization"],
  });
  const faSuperseded = buildKnowledgeStandard("fa", {
    contentId: "std-2",
    slug: "std-2",
    url: "/standards/std-2",
    code: "FIXTURE-STD-2",
    title: "استاندارد جایگزین آزمایشی",
    organization: "Second Body",
    edition: "2018",
    officialUrl: "https://example.org/std-2",
    statusHistory: [{ status: "superseded", date: "2023-03-01" }],
    topicClusters: ["infection-prevention"],
  });
  const unknown = buildKnowledgeStandard("en", {
    contentId: "std-3",
    slug: "std-3",
    url: "/en/standards/std-3",
    code: "FIXTURE-STD-3",
    title: "Unknown status",
    organization: "Third Body",
    officialUrl: "https://example.org/std-3",
  });

  it("derives publication status from the latest recorded status history", () => {
    expect(deriveStandardStatus(faStandard.statusHistory)).toBe("amended");
    expect(deriveStandardStatus([{ status: "bogus" }])).toBe("unknown");
    expect(deriveStandardStatus([])).toBe("unknown");
    expect(deriveStandardStatus(undefined)).toBe("unknown");
    expect(faStandard.statusLabel).toBe("اصلاح‌شده");
    expect(faSuperseded.statusLabel).toBe("جایگزین‌شده");
    expect(unknown.statusLabel).toBe("Not recorded");
    expect(standardStatusLabel("active", "en")).toBe("Active");
  });

  it("records verification dates and topic labels without inventing values", () => {
    expect(faStandard.referenceVerificationDates).toEqual(["2026-11-01"]);
    expect(faStandard.topics).toEqual([{ slug: "sterilization", label: "sterilization" }]);
    expect(unknown.referenceVerificationDates).toEqual([]);
    expect(unknown.status).toBe("unknown");
  });

  it("searches by standard number, title and organization and applies filters", () => {
    const all = [faStandard, faSuperseded, unknown];
    expect(filterStandards(all, { query: "FIXTURE-STD-2" }).map((s) => s.contentId)).toEqual(["std-2"]);
    expect(filterStandards(all, { query: "استاندارد آزمایشی" }).map((s) => s.contentId)).toEqual(["std-1"]);
    expect(filterStandards(all, { query: "second body" }).map((s) => s.contentId)).toEqual(["std-2"]);
    expect(filterStandards(all, { organization: "Fixture Body" }).map((s) => s.contentId)).toEqual(["std-1"]);
    expect(filterStandards(all, { topic: "infection-prevention" }).map((s) => s.contentId)).toEqual(["std-2"]);
    expect(filterStandards(all, { status: "amended" }).map((s) => s.contentId)).toEqual(["std-1"]);
    expect(filterStandards(all, { query: "no-such-standard" })).toEqual([]);
    const facets = standardFacets(all);
    expect(facets.organizations).toEqual(["Fixture Body", "Second Body", "Third Body"]);
    expect(facets.topics.map((topic) => topic.slug).sort()).toEqual(["infection-prevention", "sterilization"]);
    expect(facets.statuses.map((status) => status.value)).toEqual(["amended", "superseded"]);
  });

  it("localizes reference type and classification labels", () => {
    expect(referenceTypeLabel("standard", "fa")).toBe("استاندارد");
    expect(referenceTypeLabel("study", "en")).toBe("Study");
    expect(referenceClassificationLabel("peer_reviewed_study", "en")).toBe("Peer-reviewed study");
    expect(referenceClassificationLabel("unknown-kind", "fa")).toBe("unknown-kind");
  });
});

describe("glossary search and alphabetical navigation", () => {
  const build = (term: string, definition: string, contentId: string) =>
    buildGlossaryTerm("fa", {
      contentId,
      slug: contentId,
      url: `/glossary/${contentId}`,
      term,
      definition,
      relatedTerms: ["واژه مرتبط"],
      references: [reference],
      relatedArticles: ["article-1"],
      relatedStandards: ["std-1"],
      topicClusters: ["sterilization"],
    });
  const entries = sortGlossaryEntries(
    [
      build("واژه آزمایشی", "تعریف آزمایشی", "vav"),
      build("اتوکلاو آزمایشی", "تعریف اتوکلاو", "alef"),
      build("پایش آزمایشی", "تعریف پایش", "pe"),
      build("Autoclave", "English fixture definition", "en"),
    ],
    "fa",
  );

  it("normalizes Persian/Arabic letter variants and builds alphabetical buckets", () => {
    expect(glossaryBucket("اتوکلاو آزمایشی")).toBe("ا");
    expect(glossaryBucket("پایش آزمایشی")).toBe("پ");
    expect(glossaryBucket("Autoclave")).toBe("A");
    expect(glossaryBucket("۱۲۳")).toBe("0-9");
    expect(glossaryBucket("!")).toBe("#");
    expect(glossaryAlphabet(entries, "fa")).toEqual(["ا", "پ", "و", "A"]);
    expect(entries.map((entry) => entry.contentId).slice(0, 2)).toEqual(["alef", "pe"]);
  });

  it("finds terms through normalized Persian spelling and letter filtering", () => {
    const all = entries.filter((entry) => entry.letter !== "A");
    expect(filterGlossaryTerms(all, { query: "اتوكلاو" }).map((entry) => entry.contentId)).toEqual(["alef"]);
    expect(filterGlossaryTerms(all, { query: "پايش" }).map((entry) => entry.contentId)).toEqual(["pe"]);
    expect(filterGlossaryTerms(all, { letter: "پ" }).map((entry) => entry.contentId)).toEqual(["pe"]);
    expect(filterGlossaryTerms(all, { query: "no match" })).toEqual([]);
    expect(findGlossaryTerm(all, "اتوكلاو آزمايشي")?.contentId).toBe("alef");
    expect(findGlossaryTerm(all, "ناموجود")).toBeUndefined();
  });
});

describe("topics, article directory and tools", () => {
  const articleA = buildArticleSummary({
    contentId: "article-a",
    slug: "article-a",
    url: "/articles/article-a",
    title: "مقاله آزمایشی الف",
    description: "توضیح الف",
    body: "## بخش\n\nمتن آزمایشی",
    publishedAt: "2026-12-01",
    authorNames: ["Fixture Author"],
    topicClusters: ["sterilization", "infection-prevention"],
    locale: "fa",
  });
  const articleB = buildArticleSummary({
    contentId: "article-b",
    slug: "article-b",
    url: "/en/articles/article-b",
    title: "Fixture article B",
    description: "Fixture description",
    body: "## Section\n\nFixture body",
    publishedAt: "2026-12-03",
    authorNames: ["Fixture Author"],
    topicClusters: ["sterilization"],
    locale: "en",
  });
  const standard = buildKnowledgeStandard("fa", {
    contentId: "std-1",
    slug: "std-1",
    url: "/standards/std-1",
    code: "FIXTURE-STD-1",
    title: "استاندارد آزمایشی",
    organization: "Fixture Body",
    officialUrl: "https://example.org/std-1",
    topicClusters: ["sterilization"],
  });
  const glossary = buildGlossaryTerm("fa", {
    contentId: "term-1",
    slug: "term-1",
    url: "/glossary/term-1",
    term: "واژه آزمایشی",
    definition: "تعریف آزمایشی",
    topicClusters: ["sterilization"],
  });
  const tool = buildKnowledgeTool("fa", {
    contentId: "tool-1",
    title: "ابزار آزمایشی",
    description: "توضیح ابزار",
    toolType: "educational",
    references: [reference],
    topicClusters: ["infection-prevention"],
  });

  it("builds article summaries with reading time, authors and search text", () => {
    expect(articleA.readingLabel).toBe("1 دقیقه مطالعه");
    expect(articleA.authorNames).toEqual(["Fixture Author"]);
    expect(articleA.topics.map((topic) => topic.slug)).toEqual(["sterilization", "infection-prevention"]);
    expect(articleA.searchText).toContain("مقاله ازمایشی الف");
    expect(articleB.readingLabel).toBe("1 min read");
  });

  it("filters articles by normalized query and topic", () => {
    const all = [articleA, articleB];
    expect(filterArticleSummaries(all, { query: "آزمايشي الف" }).map((a) => a.contentId)).toEqual(["article-a"]);
    expect(filterArticleSummaries(all, { topic: "sterilization" }).map((a) => a.contentId)).toEqual([
      "article-a",
      "article-b",
    ]);
    expect(filterArticleSummaries(all, { topic: "infection-prevention" }).map((a) => a.contentId)).toEqual([
      "article-a",
    ]);
    expect(filterArticleSummaries(all, { query: "fixture article b" }).map((a) => a.contentId)).toEqual([
      "article-b",
    ]);
    expect(filterArticleSummaries(all, { query: "no-match" })).toEqual([]);
  });

  it("aggregates topic clusters from public summaries", () => {
    expect(topicSlug("Infection Prevention")).toBe("infection-prevention");
    expect(topicSlug("استریلیزاسیون")).toBe("استریلیزاسیون");
    const clusters = buildTopicClusters({
      articles: [articleA, articleB],
      standards: [standard],
      glossary: [glossary],
      tools: [tool],
    });
    const sterilization = clusters.find((cluster) => cluster.slug === "sterilization");
    expect(sterilization).toMatchObject({
      articleCount: 2,
      standardCount: 1,
      glossaryCount: 1,
      toolCount: 0,
      total: 4,
    });
    const prevention = clusters.find((cluster) => cluster.slug === "infection-prevention");
    expect(prevention).toMatchObject({ articleCount: 1, toolCount: 1, total: 2 });
  });

  it("keeps unknown tool types and reference counts honest", () => {
    expect(tool.toolType).toBe("educational");
    expect(tool.referenceCount).toBe(1);
    expect(tool.topics).toEqual([{ slug: "infection-prevention", label: "infection-prevention" }]);
  });
});
