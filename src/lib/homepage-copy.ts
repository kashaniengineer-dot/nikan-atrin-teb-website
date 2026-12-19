export type HomeLocale = "fa" | "en";
export type HomeExpertiseIcon = "cleaning" | "packaging" | "monitoring";

export type HomeExpertiseItem = {
  id: string;
  icon: HomeExpertiseIcon;
  title: string;
  description: string;
};

export const homeCopy = {
  fa: {
    metaTitle: "تجهیزات و ملزومات بخش استریل بیمارستانی",
    metaDescription:
      "نیکان آترین طب از سال ۱۳۹۵ در تهران فعالیت می‌کند. تمرکز ما بر تأمین ملزومات شست‌وشو، بسته‌بندی و پایش فرایند استریلیزاسیون برای بیمارستان‌ها و مراکز درمانی است.",
    eyebrow: "نیکان آترین طب · تهران",
    h1: "تجهیزات و ملزومات بخش استریل بیمارستانی",
    lead: "نیکان آترین طب از سال ۱۳۹۵ در تهران فعالیت می‌کند. تمرکز ما بر تأمین ملزومات شست‌وشو، بسته‌بندی و پایش فرایند استریلیزاسیون برای بیمارستان‌ها و مراکز درمانی است.",
    ctaProducts: "مشاهده محصولات",
    ctaExpertise: "حوزه‌های تخصصی",
    ctaAbout: "درباره ما",
    expertiseEyebrow: "دامنه فعالیت",
    expertiseTitle: "حوزه‌های تخصصی",
    expertiseDeck:
      "دامنه کاری نیکان آترین طب در سه حوزه شست‌وشوی ابزار، بسته‌بندی و پایش استریلیزاسیون تعریف می‌شود. این سه حوزه بیانگر محدوده فعالیت شرکت هستند.",
    expertiseNavLabel: "پیوند سریع به حوزه‌های تخصصی",
    expertise: [
      {
        id: "expertise-cleaning",
        icon: "cleaning",
        title: "شست‌وشوی ابزار",
        description: "ملزومات مرتبط با شست‌وشو و آماده‌سازی ابزار در مسیر بازفرآوری.",
      },
      {
        id: "expertise-packaging",
        icon: "packaging",
        title: "بسته‌بندی",
        description: "ملزومات بسته‌بندی برای حفظ آمادگی بار استریل تا زمان استفاده.",
      },
      {
        id: "expertise-monitoring",
        icon: "monitoring",
        title: "پایش استریلیزاسیون",
        description: "اقلام مرتبط با پایش فرایند استریلیزاسیون در چرخه‌های تعریف‌شده.",
      },
    ] satisfies HomeExpertiseItem[],
    productsEyebrow: "محصولات",
    productsTitle: "محصولات",
    productsDeck: "فهرست محصولات منتشرشده در کاتالوگ عمومی.",
    productsAll: "مشاهده همه محصولات",
    brandsEyebrow: "برندها",
    brandsTitle: "برندها",
    brandsDeck: "برندهای دارای صفحه عمومی در وب‌سایت.",
    brandsAll: "مشاهده همه برندها",
    knowledgeEyebrow: "دانش",
    knowledgeTitle: "مرکز دانش",
    knowledgeDeck: "مقالات و منابع علمی تأییدشده.",
    knowledgeAll: {
      articles: "همه مقالات",
      standards: "کتابخانه استانداردها",
      glossary: "واژه‌نامه فنی",
      tools: "ابزارهای علمی",
    },
    knowledgeTitles: {
      articles: "مقالات علمی",
      standards: "استانداردهای بین‌المللی",
      glossary: "واژه‌نامه فنی",
      tools: "ابزارهای علمی",
    },
  },
  en: {
    metaTitle: "Sterile processing supplies for hospitals",
    metaDescription:
      "Based in Tehran, Nikan Atrin Teb supplies hospitals and healthcare facilities with products for cleaning, packaging and sterilization monitoring.",
    eyebrow: "Nikan Atrin Teb · Tehran",
    h1: "Sterile processing supplies for hospitals",
    lead: "Based in Tehran, Nikan Atrin Teb supplies hospitals and healthcare facilities with products for cleaning, packaging and sterilization monitoring.",
    ctaProducts: "View products",
    ctaExpertise: "Areas of expertise",
    ctaAbout: "About us",
    expertiseEyebrow: "Company scope",
    expertiseTitle: "Areas of expertise",
    expertiseDeck:
      "Nikan Atrin Teb works across three areas: instrument cleaning, packaging and sterilization monitoring. These areas describe the company’s scope.",
    expertiseNavLabel: "Quick links to areas of expertise",
    expertise: [
      {
        id: "expertise-cleaning",
        icon: "cleaning",
        title: "Instrument cleaning",
        description: "Supplies for cleaning and preparing instruments along the reprocessing path.",
      },
      {
        id: "expertise-packaging",
        icon: "packaging",
        title: "Packaging",
        description: "Packaging supplies that protect prepared loads until use.",
      },
      {
        id: "expertise-monitoring",
        icon: "monitoring",
        title: "Sterilization monitoring",
        description: "Items for monitoring sterilization processes within defined cycles.",
      },
    ] satisfies HomeExpertiseItem[],
    productsEyebrow: "Products",
    productsTitle: "Products",
    productsDeck: "Products published in the public catalogue.",
    productsAll: "View all products",
    brandsEyebrow: "Brands",
    brandsTitle: "Brands",
    brandsDeck: "Brands with a public page on this website.",
    brandsAll: "View all brands",
    knowledgeEyebrow: "Knowledge",
    knowledgeTitle: "Knowledge Center",
    knowledgeDeck: "Approved scientific articles and resources.",
    knowledgeAll: {
      articles: "All articles",
      standards: "Standards library",
      glossary: "Technical glossary",
      tools: "Scientific tools",
    },
    knowledgeTitles: {
      articles: "Scientific articles",
      standards: "International standards",
      glossary: "Technical glossary",
      tools: "Scientific tools",
    },
  },
} as const;
