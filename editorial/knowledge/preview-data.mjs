// Private offline Knowledge Center preview data (PROMPT-024).
// Used only by editorial/knowledge-preview/ and the private preview scripts.
// Nothing in this file is imported by src/, public/ or the production build.
// It reads the nine existing bilingual draft article pairs from
// src/content/articles/ without modifying them. All articles remain
// status: draft and publicationApproved: false.

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { parseReferences } from "./markdown.mjs";

// Build scripts, Astro prerender chunks and verifiers all run from the project
// root. process.cwd() stays stable when Astro evaluates bundled prerender
// chunks inside the output folder.
const projectRoot = process.env.KNOWLEDGE_PREVIEW_PROJECT_ROOT || process.cwd();
const articlesRoot = path.join(projectRoot, "src/content/articles");

export const KNOWLEDGE_PREVIEW_LOCALES = ["fa", "en"];

// Combined private review mode (PROMPT-025). When enabled, the Knowledge
// preview is built under a review folder next to the product preview, and
// cross-section links use a leading /../ path that each build's relativizer
// rewrites for the file's depth. Standalone previews keep no such links.
export const REVIEW_COMBINED = process.env.REVIEW_COMBINED === "1";
export function reviewHomeHref() {
  return "/../index.html";
}
export function reviewProductSectionHref(locale) {
  return `/../products/${locale}.html`;
}
export function reviewProductDetailHref(locale, slug) {
  return `/../products/${locale}-${slug}.html`;
}

// Editorial order (ascending content ID) for the nine existing draft pairs.
export const PREVIEW_ARTICLE_IDS = [
  "A001",
  "A002",
  "A009",
  "A012",
  "A021",
  "A025",
  "A029",
  "A038",
  "A065",
];

export const DEFAULT_PREVIEW_STATUS = {
  status: "draft",
  publicationApproved: false,
  editorialStatus: "draft",
  translationReviewStatus: "not_started",
};

// Preview-only navigation labels for the two topic clusters recorded in the
// draft frontmatter. These are display labels for local navigation, not new
// scientific classifications or localized labels added to content records.
export const TOPIC_CATEGORIES = [
  {
    id: "sterilization",
    title: {
      fa: "استریلیزاسیون و پایش فرایند",
      en: "Sterilization and process monitoring",
    },
    description: {
      fa: "مقالات مبانی استریلیزاسیون، روش‌های رایج، اندیکاتورهای شیمیایی و زیستی و آزمون‌های پایش فرایند.",
      en: "Articles on sterilization foundations, established methods, chemical and biological indicators, and process-monitoring tests.",
    },
  },
  {
    id: "cleaning",
    title: {
      fa: "پاک‌سازی و تأیید تمیزی",
      en: "Cleaning and cleaning verification",
    },
    description: {
      fa: "مقالات پاک‌سازی، مرز آن با ضدعفونی و استریلیزاسیون، و اصول و محدودیت‌های تأیید تمیزی.",
      en: "Articles on cleaning, its boundaries with disinfection and sterilization, and the principles and limits of cleaning verification.",
    },
  },
];

// Unified Persian terminology used across the private Knowledge Center
// preview. The source draft product records are not changed; this preview
// uses the preferred terms for related product links and the terminology note.
export const TERMINOLOGY_TERMS = [
  {
    fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
    en: "Single-use endoscope and colonoscope cleaning brush",
  },
  {
    fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
    en: "Reusable endoscope and colonoscope cleaning brush",
  },
  { fa: "برس شست‌وشوی کانولا", en: "Cannula cleaning brush" },
];

export const TERMINOLOGY_NOTE = {
  fa: "بر پایه تأیید مالک، برس‌های آندوسکوپی و کولونوسکوپی یک خانواده‌اند و در این پیش‌نمایش با هر دو واژه نمایش داده می‌شوند: «برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف» و «برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد». «برس شست‌وشوی کانولا» خانواده جداگانه‌ای است. رکوردهای پیش‌نویس هر دو شناسه قدیمی حفظ شده‌اند و گروه‌بندی پیشنهادی کانونیک فقط در یادداشت خصوصی ثبت شده است.",
  en: "The owner confirmed that endoscope and colonoscope brushes are the same families, so this preview uses both terms: «برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف» (single-use endoscope and colonoscope cleaning brush) and «برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد» (reusable endoscope and colonoscope cleaning brush). «برس شست‌وشوی کانولا» (cannula cleaning brush) remains a separate family. Both existing draft IDs are preserved; the proposed canonical grouping is recorded privately only.",
};

// The five products in the existing private product preview (PROMPT-022/023)
// that are linked from relevant articles. Titles use the unified Persian
// terminology above; no product record or approval state is changed.
export const KNOWLEDGE_PRODUCTS = [
  {
    slug: "margal-single-use-endoscope-cleaning-brush",
    imageId: "margal-single-use-brush",
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: {
      fa: "برس‌ها و لوازم جانبی تمیزسازی",
      en: "Cleaning brushes and accessories",
    },
    title: {
      fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
      en: "Single-use endoscope and colonoscope cleaning brush",
    },
  },
  {
    slug: "margal-reusable-endoscope-cleaning-brush",
    imageId: "margal-reusable-brush",
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: {
      fa: "برس‌ها و لوازم جانبی تمیزسازی",
      en: "Cleaning brushes and accessories",
    },
    title: {
      fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
      en: "Reusable endoscope and colonoscope cleaning brush",
    },
  },
  {
    slug: "margal-surface-residual-protein-test",
    imageId: "margal-protein-test",
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: { fa: "تأیید تمیزی", en: "Cleaning verification" },
    title: {
      fa: "تست پروتئین باقیمانده سطوح",
      en: "Surface residual protein test",
    },
  },
  {
    slug: "4a-sterilization-flat-reel",
    imageId: "4a-flat-reel-product",
    brand: { fa: "4A Medical", en: "4A Medical" },
    category: { fa: "بسته‌بندی استریل", en: "Sterilization packaging" },
    title: {
      fa: "رول‌های تخت استریلیزاسیون 4A",
      en: "4A Sterilization Flat Reels",
    },
  },
  {
    slug: "4a-steam-type5-integrator",
    imageId: "4a-type5-integrator-product",
    brand: { fa: "4A Medical", en: "4A Medical" },
    category: { fa: "شاخص‌های شیمیایی", en: "Chemical indicators" },
    title: {
      fa: "انتگراتور شیمیایی بخار نوع ۵ برند 4A",
      en: "4A Type 5 Steam Chemical Integrator",
    },
  },
];

// Knowledge-preview localized alt text for the existing private product
// images. The images themselves and the shared PREVIEW_IMAGES mapping stay
// unchanged and default to unapproved.
export const PRODUCT_IMAGE_ALT_OVERRIDES = {
  "margal-single-use-brush": {
    fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
  },
  "margal-reusable-brush": {
    fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
  },
};

// Relevant product links per article. Only existing private product previews
// are linked. Articles without a mapped product intentionally show a note
// instead of implying an unsupported product match (for example, a steam
// indicator is not linked to VH₂O₂ or EO articles).
export const RELATED_PRODUCTS_BY_ARTICLE = {
  A001: ["4a-sterilization-flat-reel", "4a-steam-type5-integrator"],
  A002: [
    "margal-single-use-endoscope-cleaning-brush",
    "margal-reusable-endoscope-cleaning-brush",
  ],
  A009: ["4a-steam-type5-integrator"],
  A012: ["4a-steam-type5-integrator"],
  A021: [],
  A025: [],
  A029: [],
  A038: ["margal-surface-residual-protein-test"],
  A065: ["4a-steam-type5-integrator"],
};

export function getKnowledgeProduct(slug) {
  return KNOWLEDGE_PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export function getProductImageAlt(imageId, locale) {
  const override = PRODUCT_IMAGE_ALT_OVERRIDES[imageId]?.[locale];
  return override ?? null;
}

export function getRelatedProductSlugs(articleId) {
  return RELATED_PRODUCTS_BY_ARTICLE[articleId] ?? [];
}

export function getRelatedArticleIdsForProduct(slug) {
  return Object.entries(RELATED_PRODUCTS_BY_ARTICLE)
    .filter(([, slugs]) => slugs.includes(slug))
    .map(([articleId]) => articleId);
}

export function getTopic(topicId) {
  return TOPIC_CATEGORIES.find((topic) => topic.id === topicId) ?? null;
}

export function articleSlugFromFile(fileName) {
  return fileName
    .replace(/\.md$/i, "")
    .replace(/-(fa|en)$/i, "");
}

export function articlePageSlug(locale, article) {
  return `${locale}-${article.slug}`;
}

export function homeHref(locale) {
  return `/${locale}.html`;
}

export function topicHref(locale, topicId) {
  return `/topics/${locale}-${topicId}.html`;
}

export function articleHref(locale, article) {
  return `/articles/${articlePageSlug(locale, article)}.html`;
}

export function articleHrefById(locale, articles, articleId) {
  const article = articles.find((entry) => entry.locale === locale && entry.id === articleId);
  return article ? articleHref(locale, article) : null;
}

export function productHref(locale, slug) {
  return `/products/${locale}-${slug}.html`;
}

export function productIndexHref(locale) {
  return `/products/${locale}.html`;
}

export function readingMinutes(body, locale = "fa") {
  const text = String(body ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|]/g, " ");
  const words = text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  if (words === 0) return 1;
  const wordsPerMinute = locale === "fa" ? 180 : 200;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

function readArticleFile(locale, fileName) {
  const full = path.join(articlesRoot, locale, fileName);
  const raw = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Article is missing frontmatter: ${locale}/${fileName}`);
  const data = parseYaml(match[1]) ?? {};
  const body = match[2] ?? "";
  const { references, content } = parseReferences(body);
  const slug = articleSlugFromFile(fileName);
  return {
    id: String(data.contentId ?? ""),
    slug,
    locale,
    fileName,
    sourcePath: `src/content/articles/${locale}/${fileName}`,
    data,
    body,
    content,
    references,
    topicIds: Array.isArray(data.topicClusters) ? data.topicClusters.map(String) : [],
    readingMinutes: readingMinutes(body, locale),
  };
}

let cachedArticles = null;

/**
 * Load all nine bilingual draft pairs from src/content/articles/{fa,en}/.
 * Throws if a locale is missing a pair or if unexpected article records exist.
 */
export function loadPreviewArticles() {
  if (cachedArticles) return cachedArticles;
  const articles = [];
  for (const locale of KNOWLEDGE_PREVIEW_LOCALES) {
    const dir = path.join(articlesRoot, locale);
    const files = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith(".md"))
      .sort();
    for (const fileName of files) {
      articles.push(readArticleFile(locale, fileName));
    }
  }
  const faIds = articles.filter((entry) => entry.locale === "fa").map((entry) => entry.id).sort();
  const enIds = articles.filter((entry) => entry.locale === "en").map((entry) => entry.id).sort();
  const expected = [...PREVIEW_ARTICLE_IDS].sort();
  if (JSON.stringify(faIds) !== JSON.stringify(expected) || JSON.stringify(enIds) !== JSON.stringify(expected)) {
    throw new Error(
      `Knowledge preview expects nine bilingual draft pairs (${expected.join(", ")}); found fa=${faIds.join(",")} en=${enIds.join(",")}.`,
    );
  }
  articles.sort((a, b) => a.id.localeCompare(b.id) || a.locale.localeCompare(b.locale));
  cachedArticles = articles;
  return articles;
}

export function articleTopics(article) {
  return article.topicIds
    .map((topicId) => getTopic(topicId))
    .filter(Boolean);
}

export function getRelatedArticles(article, allArticles) {
  const sameLocale = allArticles.filter((entry) => entry.locale === article.locale);
  const explicitIds = Array.isArray(article.data.relatedArticles)
    ? article.data.relatedArticles.map(String)
    : [];
  const explicit = explicitIds
    .map((id) => sameLocale.find((entry) => entry.id === id))
    .filter((entry) => Boolean(entry) && entry.id !== article.id);
  const explicitSet = new Set(explicit.map((entry) => entry.id));
  const sameTopic = sameLocale
    .filter(
      (entry) =>
        entry.id !== article.id &&
        !explicitSet.has(entry.id) &&
        entry.topicIds.some((topicId) => article.topicIds.includes(topicId)),
    )
    .sort((a, b) => a.id.localeCompare(b.id));
  return { explicit, sameTopic };
}

export function articleSearchText(article) {
  const topics = articleTopics(article)
    .map((topic) => `${topic.title.fa} ${topic.title.en}`)
    .join(" ");
  const keywords = Array.isArray(article.data.seo?.keywords)
    ? article.data.seo.keywords.join(" ")
    : "";
  return [
    article.id,
    article.data.title ?? "",
    article.data.description ?? "",
    topics,
    keywords,
  ].join(" ");
}

export const KNOWLEDGE_COPY = {
  fa: {
    skipLink: "پرش به محتوا",
    banner:
      "پیش‌نمایش خصوصی دانشنامه — پیش‌نویس تأییدنشده. این مقالات و محصولات منتشر نشده‌اند و فقط برای بازبینی مالک آماده شده‌اند.",
    titleSuffix: "پیش‌نمایش خصوصی دانشنامه — نیکان آترین طب",
    navLabel: "ناوبری اصلی",
    navMobileLabel: "ناوبری موبایل",
    menu: "منو",
    navHome: "خانه",
    navTopics: "دسته‌بندی‌ها",
    navArticles: "مقالات",
    navProducts: "محصولات مرتبط",
    otherLanguage: "English",
    logoHome: "نیکان آترین طب — خانه پیش‌نمایش دانشنامه",
    reviewHomeLink: "بازگشت به صفحه بازبینی ۰۲۵",
    productSectionLink: "بخش محصولات",
    knowledgeSectionLink: "بخش دانشنامه",
    badgeDraft: "پیش‌نویس تأییدنشده",
    badgePrivate: "پیش‌نمایش خصوصی",
    draftNoticeTitle: "پیش‌نمایش خصوصی — پیش‌نویس تأییدنشده",
    draftNotice:
      "این صفحه‌ها فقط برای بازبینی مالک روی رایانه محلی ساخته شده‌اند. هیچ مقاله‌ای تأیید علمی، تأیید ترجمه یا تأیید انتشار ندارد؛ نویسنده، بازنگر علمی، منابع تأییدشده، تاریخ بازنگری و شکل‌های تأییدشده ثبت نشده‌اند. متن علمی بدون تغییر از پیش‌نویس نمایش داده می‌شود و موضوع‌های بازبینی باز می‌مانند.",
    readingLabel: (minutes) => `${minutes} دقیقه مطالعه`,
    referencesLabel: (count) => `${count} منبع شماره‌دار`,
    home: {
      eyebrow: "مرکز دانش · پیش‌نمایش خصوصی",
      h1: "دانشنامه علمی بازفرآوری و استریلیزاسیون",
      lead:
        "پیش‌نمایش خصوصی و آفلاین نه جفت مقاله علمی دوزبانه (فارسی و انگلیسی) برای بازبینی مالک و متخصصان. این صفحه‌ها منتشر نشده‌اند و هیچ مقاله‌ای تأیید علمی، تأیید ترجمه یا تأیید انتشار ندارد.",
      stats: {
        articles: "مقاله دوزبانه",
        languages: "زبان",
        drafts: "رکورد پیش‌نویس",
        references: "منبع شماره‌دار",
      },
      topicsEyebrow: "دسته‌بندی‌های موضوعی",
      topicsTitle: "موضوع‌ها",
      topicsDeck: "مقالات بر پایه دو دسته موضوعی ثبت‌شده در پیش‌نویس‌ها سازمان‌دهی شده‌اند.",
      topicsNote:
        "برچسب دسته‌ها فقط برای ناوبری این پیش‌نمایش است و طبقه‌بندی علمی جدیدی تعریف نمی‌کند.",
      viewTopic: "مشاهده مقالات دسته",
      articleCount: (count) => `${count} مقاله`,
      articlesEyebrow: "فهرست مقالات",
      articlesTitle: "مقالات علمی پیش‌نویس",
      articlesDeck:
        "هر مقاله در دو زبان فارسی و انگلیسی در دسترس است. شماره منابع، دسته موضوعی و زمان تقریبی مطالعه فقط برای ناوبری نمایش داده می‌شود.",
      searchLabel: "جست‌وجوی محلی در مقالات",
      searchPlaceholder: "عنوان، شناسه یا واژه علمی...",
      searchClear: "پاک‌کردن جست‌وجو",
      filterLabel: "پالایش بر اساس دسته",
      filterAll: "همه",
      statusTemplate: "نمایش {shown} از {total} مقاله",
      noResults: "مقاله‌ای با این جست‌وجو پیدا نشد.",
      searchNote:
        "جست‌وجو فقط در همین صفحه و به‌صورت محلی روی متن همین پیش‌نمایش انجام می‌شود؛ داده‌ای ارسال نمی‌شود و صفحه بدون جاوااسکریپت همه مقالات را نشان می‌دهد.",
      readArticle: "خواندن مقاله",
      productsEyebrow: "محصولات مرتبط",
      productsTitle: "محصولات مرتبط برای بازبینی",
      productsDeck:
        "پیوند به پنج پیش‌نمایش خصوصی محصول که در مقاله‌های مرتبط استفاده شده‌اند؛ همه محصولات پیش‌نویس و تأییدنشده‌اند.",
      productsNote:
        "پیوند مقاله به محصول به معنای تأیید علمی، تأیید سازگاری چرخه، ادعای عملکرد یا تأیید انتشار نیست. تصاویر محصول از پیش‌نمایش خصوصی محصولات آمده‌اند و تأیید انتشار ندارند.",
      viewProducts: "مشاهده همه محصولات مرتبط",
      terminologyTitle: "اصطلاح‌نامه یکدست فارسی",
      safeguardsEyebrow: "حفاظ‌های تحریریه",
      safeguardsTitle: "حفاظ‌های این پیش‌نمایش",
      safeguards: [
        "همه هجده رکورد مقاله (نه جفت دوزبانه) با وضعیت «پیش‌نویس»، تأیید انتشار «خیر» و بازنگری ترجمه «شروع‌نشده» باقی مانده‌اند.",
        "هیچ نویسنده، بازنگر علمی، منبع تأییدشده، تاریخ بازنگری یا تأیید انتشار ساخته یا ثبت نشده است.",
        "متن علمی، جدول‌ها، پرسش‌های متداول و محدودیت‌ها بدون تغییر نمایش داده می‌شوند. در A021، برچسب تکراری [9] حذف و [3] حفظ و [14] افزوده شد (۱۳ منبع: ۱ تا ۸ و ۱۰ تا ۱۴)؛ A002 منبع [9] همچنان موضوع بازبینی باز است.",
        "مشخصات محصولات MARGAL از اطلاعات ارائه‌شده مالک در ۲۰ دسامبر ۲۰۲۶ آمده است؛ تأییدیه مقرراتی، IFU یا تأیید انتشار نیست و اندازه‌های اعلام‌شده بدون تعیین نوع و واحد فقط در یادداشت داخلی تحریریه نگه داشته می‌شوند.",
        "هیچ شکل تأییدشده‌ای وجود ندارد؛ پیشنهاد شکل‌ها فقط یادداشت داخلی تحریریه است.",
        "این پیش‌نمایش بخشی از خروجی عمومی سایت، نقشه سایت، جست‌وجوی عمومی یا داده ساختاریافته نیست و هیچ صفحه‌ای منتشر یا تأیید نشده است.",
      ],
      footerNote: "پیش‌نمایش خصوصی آفلاین — همه مقالات پیش‌نویس و تأییدنشده‌اند و نباید منتشر شوند.",
    },
    article: {
      breadcrumbLabel: "مسیر صفحه",
      navigationLabel: "پیوندهای مقاله",
      eyebrow: "مقاله علمی · پیش‌نمایش خصوصی",
      draftNotice:
        "این مقاله پیش‌نویس تأییدنشده است و منتشر نشده است. نویسنده، بازنگر علمی، منابع تأییدشده، تاریخ بازنگری و تأیید علمی، ترجمه و انتشار ثبت نشده‌اند. هیچ شکل تأییدشده‌ای وجود ندارد؛ پیشنهاد شکل‌ها فقط یادداشت داخلی تحریریه است.",
      metaTitle: "اطلاعات مقاله",
      labels: {
        contentId: "شناسه مقاله",
        locale: "زبان",
        originalLocale: "زبان اصلی",
        status: "وضعیت انتشار",
        editorial: "وضعیت بازنگری علمی",
        approval: "تأیید انتشار",
        translation: "بازنگری ترجمه",
        author: "نویسنده",
        reviewers: "بازنگران علمی",
        sourcesChecked: "تاریخ بررسی منابع",
        reading: "زمان تقریبی مطالعه",
        references: "تعداد منابع",
        topics: "دسته موضوعی",
      },
      values: {
        draft: "پیش‌نویس",
        yes: "بله",
        no: "خیر",
        notRecorded: "ثبت نشده",
        notStarted: "شروع‌شده نیست",
        fa: "فارسی",
        en: "انگلیسی",
      },
      tocTitle: "فهرست مطالب",
      tocNavLabel: "ناوبری بخش‌های مقاله",
      tocToggle: "نمایش یا بستن فهرست مطالب",
      headingAnchor: "پیوند به این بخش",
      tableLabel: "جدول قابل پیمایش افقی",
      citationLabel: "منبع",
      referencesLabel: "فهرست منابع",
      referencesNote:
        "شماره‌ها و پیوندهای منابع همان‌گونه که در پیش‌نویس آمده حفظ شده‌اند. پیوندهای بیرونی فقط با انتخاب کاربر باز می‌شوند و در این پیش‌نمایش آفلاین بارگذاری خودکار ندارند.",
      relatedTitle: "مقالات مرتبط",
      relatedDeckExplicit: "پیوندهای ثبت‌شده در فراداده پیش‌نویس.",
      relatedDeckTopic: "مقالات دیگر همین دسته موضوعی.",
      moreInTopic: "مقالات بیشتر در همین دسته",
      relatedProductsTitle: "محصولات مرتبط برای بازبینی",
      relatedProductsNote:
        "این محصولات پیش‌نویس و تأییدنشده‌اند. پیوند مقاله به محصول به معنای تأیید علمی، تأیید سازگاری چرخه یا ادعای عملکرد نیست.",
      noRelatedProducts:
        "برای این مقاله محصولی در پیش‌نمایش خصوصی محصولات انتخاب نشده است؛ نبود پیوند به معنای نبود محصول مرتبط در آینده نیست.",
      viewProduct: "مشاهده پیش‌نمایش محصول",
      viewAllProducts: "مشاهده همه محصولات مرتبط",
      openInProductSection: "بازکردن جزئیات محصول در بخش محصولات",
      backHome: "بازگشت به خانه دانشنامه",
      backToTopic: "بازگشت به دسته موضوعی",
      otherLanguageNote: "همین مقاله به زبان دیگر",
    },
    topic: {
      eyebrow: "دسته موضوعی · پیش‌نمایش خصوصی",
      countLabel: (count) => `${count} مقاله پیش‌نویس در این دسته`,
      backHome: "همه دسته‌ها و مقالات",
      draftNotice:
        "این فهرست دسته موضوعی فقط برای ناوبری پیش‌نمایش خصوصی است. همه مقالات این دسته پیش‌نویس و تأییدنشده‌اند و منتشر نشده‌اند.",
      otherLanguageNote: "همین دسته به زبان دیگر",
    },
    productsPage: {
      eyebrow: "محصولات مرتبط · پیش‌نمایش خصوصی",
      h1: "محصولات مرتبط برای بازبینی",
      lead:
        "پنج محصول از پیش‌نمایش خصوصی محصولات که به مقاله‌های دانشنامه پیوند داده شده‌اند. این محصولات پیش‌نویس و تأییدنشده‌اند و هیچ ادعای عملکرد، تأیید یا انتشار ندارند.",
      draftNotice:
        "این صفحه‌ها پیش‌نمایش خصوصی محصولات پیش‌نویس‌اند. مشخصات 4A از صفحه‌های کاتالوگ ذکرشده و مشخصات MARGAL از اطلاعات ارائه‌شده مالک در ۲۰ دسامبر ۲۰۲۶ آمده است؛ این اطلاعات تأییدیه مقرراتی، IFU یا تأیید انتشار نیست و هیچ گواهی، تأیید یا دسترسی تجاری جدیدی ساخته نشده است.",
      viewProduct: "مشاهده پیش‌نمایش محصول",
      backHome: "بازگشت به خانه دانشنامه",
      productBreadcrumb: "محصولات مرتبط",
      productEyebrow: "پیش‌نمایش محصول پیش‌نویس · مرتبط با دانشنامه",
      idLabel: "شناسه محصول",
      statusLabel: "وضعیت انتشار",
      productDraftNotice:
        "این محصول پیش‌نویس و تأییدنشده است و منتشر نشده است. پیوند آن از مقاله به معنای تأیید علمی، تأیید سازگاری با چرخه یا ادعای عملکرد نیست. مقادیر MARGAL از اطلاعات مالک آمده و نقشه طول به مدل، تخصیص مواد به هر قطعه، واحد شمارش، دستورالعمل IFU و تأییدیه‌ها هنوز روشن نیست.",
      factsCaption: "مشخصات محصول",
      factHeaderItem: "مشخصه",
      factHeaderValue: "مقدار",
      openInProductSection: "بازکردن جزئیات محصول در بخش محصولات",
      sourceLabel: "منبع اطلاعات",
      noFacts:
        "برای این محصول در پیش‌نمایش خصوصی هیچ مشخصات فنی تأییدشده‌ای ثبت نشده است.",
      relatedArticlesTitle: "مقالات مرتبط با این محصول",
      relatedArticlesEmpty: "برای این محصول مقاله‌ای در پیش‌نمایش خصوصی دانشنامه پیوند داده نشده است.",
      backProducts: "بازگشت به محصولات مرتبط",
      imageLabel: "تصویر محصول",
      otherLanguageNote: "همین محصول به زبان دیگر",
    },
    footer: {
      navTitle: "بخش‌های دانشنامه",
      statusTitle: "وضعیت پیش‌نمایش",
      tagline:
        "تأمین ملزومات شست‌وشو، بسته‌بندی و پایش فرایند استریلیزاسیون برای بیمارستان‌ها و مراکز درمانی.",
      companyLines: ["نیکان آترین طب", "تأسیس: ۱۳۹۵ (خورشیدی)", "مرکز: تهران، ایران"],
      statusLines: [
        "پیش‌نمایش خصوصی و آفلاین",
        "همه مقالات و محصولات پیش‌نویس تأییدنشده‌اند",
        "منتشرنشده — فقط برای بازبینی مالک",
      ],
      location: "تهران، ایران",
      copyright: (year) => `© ${year} نیکان آترین طب. تمامی حقوق محفوظ است.`,
      previewNote: "این پوشه بخشی از خروجی عمومی سایت نیست و نباید منتشر یا مستقر شود.",
    },
  },
  en: {
    skipLink: "Skip to content",
    banner:
      "Private draft preview — unapproved draft. These articles and products are not published and are prepared for owner review only.",
    titleSuffix: "Private Knowledge Center preview — Nikan Atrin Teb",
    navLabel: "Main navigation",
    navMobileLabel: "Mobile navigation",
    menu: "Menu",
    navHome: "Home",
    navTopics: "Categories",
    navArticles: "Articles",
    navProducts: "Related products",
    otherLanguage: "فارسی",
    logoHome: "Nikan Atrin Teb — Knowledge Center preview home",
    reviewHomeLink: "Back to review 025 entry",
    productSectionLink: "Product preview section",
    knowledgeSectionLink: "Knowledge Center section",
    badgeDraft: "Unapproved draft",
    badgePrivate: "Private preview",
    draftNoticeTitle: "Private preview — unapproved draft",
    draftNotice:
      "These pages are built only for local owner review. No article has scientific, translation or publication approval; author, scientific reviewer, verified references, review dates and approved figures are not recorded. The scientific text is shown unchanged from the draft and open review items remain open.",
    readingLabel: (minutes) => `${minutes} min read`,
    referencesLabel: (count) => `${count} numbered references`,
    home: {
      eyebrow: "Knowledge Center · private preview",
      h1: "Scientific Knowledge Center for reprocessing and sterilization",
      lead:
        "A private offline preview of nine bilingual scientific article pairs (Persian and English) for owner and specialist review. These pages are not published and no article has scientific, translation or publication approval.",
      stats: {
        articles: "bilingual articles",
        languages: "languages",
        drafts: "draft records",
        references: "numbered references",
      },
      topicsEyebrow: "Topic categories",
      topicsTitle: "Topics",
      topicsDeck:
        "Articles are organized under the two topic clusters recorded in the draft frontmatter.",
      topicsNote:
        "Category labels are preview navigation aids only and do not define a new scientific classification.",
      viewTopic: "View category articles",
      articleCount: (count) => `${count} articles`,
      articlesEyebrow: "Article directory",
      articlesTitle: "Draft scientific articles",
      articlesDeck:
        "Each article is available in Persian and English. Reference counts, topic categories and approximate reading time are shown for navigation only.",
      searchLabel: "Local article search",
      searchPlaceholder: "Title, ID or scientific term...",
      searchClear: "Clear search",
      filterLabel: "Filter by category",
      filterAll: "All",
      statusTemplate: "Showing {shown} of {total} articles",
      noResults: "No article matches this search.",
      searchNote:
        "Search runs locally on this page over this preview only; no data is sent and all articles stay visible without JavaScript.",
      readArticle: "Read article",
      productsEyebrow: "Related products",
      productsTitle: "Related products for review",
      productsDeck:
        "Links to the five private product previews used by related articles; all products are drafts and unapproved.",
      productsNote:
        "An article-to-product link does not mean scientific approval, cycle-compatibility approval, a performance claim or publication approval. Product images come from the private product preview and are not publication-approved.",
      viewProducts: "View all related products",
      terminologyTitle: "Unified Persian terminology",
      safeguardsEyebrow: "Editorial safeguards",
      safeguardsTitle: "Safeguards in this preview",
      safeguards: [
        "All eighteen article records (nine bilingual pairs) remain drafts, are not publication-approved, and their translation review is not started.",
        "No author, scientific reviewer, verified reference record, review date or publication approval has been created or recorded.",
        "Scientific text, tables, FAQs and limitations are shown unchanged. In A021, the duplicate label [9] was removed, [3] was kept and [14] was added (13 references: 1–8 and 10–14); A002 reference [9] remains an open review item.",
        "MARGAL product facts come from owner-provided information dated 20 December 2026; they are not regulatory or IFU verification or publication approval. Unclassified size values remain in internal editorial notes only.",
        "No figure is approved; illustration suggestions remain internal editorial notes only.",
        "This preview is not part of the public site output, sitemap, public search or structured data; no page has been published or approved.",
      ],
      footerNote: "Private offline preview — all articles are drafts and unapproved and must not be published.",
    },
    article: {
      breadcrumbLabel: "Breadcrumb",
      navigationLabel: "Article links",
      eyebrow: "Scientific article · private preview",
      draftNotice:
        "This article is an unapproved draft and is not published. Author, scientific reviewer, verified reference records, review dates and scientific, translation and publication approvals are not recorded. No figure is approved; illustration suggestions remain internal editorial notes only.",
      metaTitle: "Article information",
      labels: {
        contentId: "Article ID",
        locale: "Language",
        originalLocale: "Original language",
        status: "Publication status",
        editorial: "Editorial review status",
        approval: "Publication approval",
        translation: "Translation review",
        author: "Author",
        reviewers: "Scientific reviewers",
        sourcesChecked: "Sources checked",
        reading: "Approximate reading time",
        references: "Reference count",
        topics: "Topic category",
      },
      values: {
        draft: "Draft",
        yes: "Yes",
        no: "No",
        notRecorded: "Not recorded",
        notStarted: "Not started",
        fa: "Persian",
        en: "English",
      },
      tocTitle: "Table of contents",
      tocNavLabel: "Article section navigation",
      tocToggle: "Show or hide table of contents",
      headingAnchor: "Link to this section",
      tableLabel: "Horizontally scrollable table",
      citationLabel: "Reference",
      referencesLabel: "Reference list",
      referencesNote:
        "Reference numbers and links are preserved exactly as supplied in the draft. External links open only when the user selects them and never load automatically in this offline preview.",
      relatedTitle: "Related articles",
      relatedDeckExplicit: "Links recorded in the draft frontmatter.",
      relatedDeckTopic: "Other articles in the same topic category.",
      moreInTopic: "More articles in this topic",
      relatedProductsTitle: "Related products for review",
      relatedProductsNote:
        "These products are drafts and unapproved. An article-to-product link does not mean scientific approval, cycle-compatibility approval or a performance claim.",
      noRelatedProducts:
        "No product from the private product preview is mapped to this article; the absence of a link does not mean no related product will exist later.",
      viewProduct: "View product preview",
      viewAllProducts: "View all related products",
      openInProductSection: "Open product detail in the product section",
      backHome: "Back to Knowledge Center home",
      backToTopic: "Back to topic category",
      otherLanguageNote: "Same article in the other language",
    },
    topic: {
      eyebrow: "Topic category · private preview",
      countLabel: (count) => `${count} draft articles in this category`,
      backHome: "All categories and articles",
      draftNotice:
        "This category listing is for private preview navigation only. All articles in this category are drafts, unapproved and not published.",
      otherLanguageNote: "Same category in the other language",
    },
    productsPage: {
      eyebrow: "Related products · private preview",
      h1: "Related products for review",
      lead:
        "Five products from the private product preview linked from Knowledge Center articles. These products are drafts and unapproved and make no performance, approval or publication claim.",
      draftNotice:
        "These product pages are private previews of draft records. 4A facts come from the cited catalogue pages and MARGAL facts come from owner-provided information dated 20 December 2026; these are not regulatory or IFU verification or publication approval, and no certificate, approval or commercial availability is created.",
      viewProduct: "View product preview",
      backHome: "Back to Knowledge Center home",
      productBreadcrumb: "Related products",
      productEyebrow: "Draft product preview · Knowledge Center related",
      idLabel: "Product ID",
      statusLabel: "Publication status",
      productDraftNotice:
        "This product is a draft, unapproved and not published. Linking it from an article does not mean scientific approval, cycle-compatibility approval or a performance claim. MARGAL values come from owner-provided facts; length-to-model mapping, component material allocation, counting unit, IFU instructions and approvals are not yet confirmed.",
      factsCaption: "Product details",
      factHeaderItem: "Item",
      factHeaderValue: "Value",
      openInProductSection: "Open product detail in the product section",
      sourceLabel: "Information source",
      noFacts:
        "No approved technical specification is recorded for this product in the private preview.",
      relatedArticlesTitle: "Articles related to this product",
      relatedArticlesEmpty: "No Knowledge Center preview article is linked to this product.",
      backProducts: "Back to related products",
      imageLabel: "Product image",
      otherLanguageNote: "Same product in the other language",
    },
    footer: {
      navTitle: "Knowledge Center sections",
      statusTitle: "Preview status",
      tagline:
        "Supplies for cleaning, packaging and sterilization process monitoring for hospitals and healthcare facilities.",
      companyLines: [
        "Nikan Atrin Teb",
        "Established: 1395 Solar Hijri (2016–2017)",
        "Headquarters: Tehran, Iran",
      ],
      statusLines: [
        "Private offline preview",
        "All articles and products are unapproved drafts",
        "Unpublished — owner review only",
      ],
      location: "Tehran, Iran",
      copyright: (year) => `© ${year} Nikan Atrin Teb. All rights reserved.`,
      previewNote:
        "This folder is not part of the public site output and must not be published or deployed.",
    },
  },
};

export function totalReferences(articles) {
  return articles.reduce((sum, entry) => sum + entry.references.length, 0);
}
