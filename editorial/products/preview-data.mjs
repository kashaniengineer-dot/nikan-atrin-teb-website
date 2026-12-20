// Private product-preview mapping (PROMPT-022 / PROMPT-023).
// Used only by the offline owner preview under editorial/product-preview/.
// Nothing in this file is imported by src/, public/ or the production build.
//
// All preview images are declared once in PREVIEW_IMAGES with asset, localized
// alt text, kind, source and approval status. The default approval status is
// "unapproved": replacing an asset file or mapping entry never approves it.
//
// The three MARGAL WEBPs under editorial/products/MARGAL-022/ are kept
// byte-for-byte as supplied. Their filenames are owner-described candidate
// associations only, pending confirmation of exact model, rights and final
// approval. No cannula or colonoscope substitutions are made.
// The supplied 4A-Flat-Reels.png (editorial/products/visuals-023/) is the
// authentic page 8 catalogue image used in both private preview heroes. The
// existing card/detail WebP was compared with it and is the same genuine photo
// at lower resolution, so it remains unchanged for the product card/detail.
// MARGAL-Concept.png is a packaging design study only, never a real product
// photo, and is shown once below the private collection.

import singleUseBrushAsset from "./MARGAL-022/margal-single-use-endoscope-cleaning-brush.webp?url";
import reusableBrushAsset from "./MARGAL-022/margal-reusable-endoscope-cleaning-brush.webp?url";
import proteinTestAsset from "./MARGAL-022/margal-surface-residual-protein-test.webp?url";
import flatReelsHeroAsset from "./visuals-023/4A-Flat-Reels.png?url";
import margalConceptAsset from "./visuals-023/MARGAL-Concept.png?url";
import flatReelProductAsset from "../../media/products/4a/4a-sterilization-flat-reel.webp?url";
import type5IntegratorAsset from "../../media/products/4a/4a-steam-type5-integrator.webp?url";

export const PREVIEW_LOCALES = ["fa", "en"];

// Combined private review mode (PROMPT-025). When enabled, the product and
// Knowledge Center previews are built as sibling sections under one review
// folder, so cross-section links use a leading /../ path that each build's
// relativizer rewrites for the file's depth. Standalone previews keep no such links.
export const REVIEW_COMBINED = process.env.REVIEW_COMBINED === "1";
export const REVIEW_EDUCATIONAL_ARTICLES = {
  A002: { slug: "A002-cleaning-disinfection-sterilization" },
  A038: { slug: "A038-protein-residue-testing" },
};
export function reviewHomeHref() {
  return "/../index.html";
}
export function reviewKnowledgeHref(locale) {
  return `/../knowledge/${locale}.html`;
}
export function reviewKnowledgeArticleHref(locale, articleId) {
  const entry = REVIEW_EDUCATIONAL_ARTICLES[articleId];
  if (!entry) return null;
  return `/../knowledge/articles/${locale}-${entry.slug}.html`;
}

export const DEFAULT_IMAGE_APPROVAL_STATUS = "unapproved";

function definePreviewImage({
  asset,
  width,
  height,
  alt,
  kind,
  source,
  approvalStatus = DEFAULT_IMAGE_APPROVAL_STATUS,
}) {
  return Object.freeze({
    asset,
    width,
    height,
    alt: Object.freeze({ fa: alt.fa, en: alt.en }),
    kind,
    source,
    approvalStatus,
  });
}

export const PREVIEW_IMAGES = Object.freeze({
  "margal-single-use-brush": definePreviewImage({
    asset: singleUseBrushAsset,
    width: 447,
    height: 447,
    alt: {
      fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپ یک‌بارمصرف",
      en: "Owner-supplied photo for the single-use endoscope cleaning brush",
    },
    kind: "product-candidate-photo",
    source:
      "Owner-supplied candidate WEBP in NIKAN-022, archived under editorial/products/MARGAL-022/; exact model, rights and approval are not confirmed.",
  }),
  "margal-reusable-brush": definePreviewImage({
    asset: reusableBrushAsset,
    width: 554,
    height: 554,
    alt: {
      fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپ قابل استفاده مجدد",
      en: "Owner-supplied photo for the reusable endoscope cleaning brush",
    },
    kind: "product-candidate-photo",
    source:
      "Owner-supplied candidate WEBP in NIKAN-022, archived under editorial/products/MARGAL-022/; exact model, rights and approval are not confirmed.",
  }),
  "margal-protein-test": definePreviewImage({
    asset: proteinTestAsset,
    width: 554,
    height: 554,
    alt: {
      fa: "تصویر ارسالی مالک برای تست پروتئین باقیمانده سطوح",
      en: "Owner-supplied photo for the surface residual protein test",
    },
    kind: "product-candidate-photo",
    source:
      "Owner-supplied candidate WEBP in NIKAN-022, archived under editorial/products/MARGAL-022/; exact model, rights and approval are not confirmed.",
  }),
  "4a-flat-reels-hero": definePreviewImage({
    asset: flatReelsHeroAsset,
    width: 1055,
    height: 1028,
    alt: {
      fa: "سه رول تخت استریلیزاسیون 4A با فیلم سبز، کاغذ پزشکی، چاپ مشخصات و هسته مقوایی روی زمینه روشن",
      en: "Three 4A sterilization flat reels with green film, medical paper, printed markings and brown cores on a light background",
    },
    kind: "hero-photo",
    source:
      "Owner-supplied authentic 4A-Flat-Reels.png, actual page 8 image of the official 4A Medical Product Catalogue (flat sterilization reels family 4AFR), archived under editorial/products/visuals-023/ for NIKAN-023.",
  }),
  "margal-packaging-concept": definePreviewImage({
    asset: margalConceptAsset,
    width: 1536,
    height: 1024,
    alt: {
      fa: "طرح مفهومی سه جعبه بسته‌بندی مارگال برای دو برس شست‌وشو و تست پروتئین باقیمانده",
      en: "Concept artwork of three MARGAL boxes for two cleaning brushes and a surface protein test",
    },
    kind: "packaging-concept",
    source:
      "Owner-supplied MARGAL conceptual packaging artwork MARGAL-Concept.png from NIKAN-023, archived under editorial/products/visuals-023/; design study only, not a real product photo, with no product claims, certification, dimensions or availability.",
  }),
  "4a-flat-reel-product": definePreviewImage({
    asset: flatReelProductAsset,
    width: 459,
    height: 453,
    alt: {
      fa: "سه رول تخت استریلیزاسیون 4A با فیلم سبز و کاغذ پزشکی",
      en: "Three 4A sterilization flat reels with green film and medical paper",
    },
    kind: "product-catalogue-photo",
    source:
      "Existing private catalogue image media/products/4a/4a-sterilization-flat-reel.webp (printed page 8); compared with the supplied 4A-Flat-Reels.png and confirmed as the same genuine photo at lower resolution, so kept for card/detail.",
  }),
  "4a-type5-integrator-product": definePreviewImage({
    asset: type5IntegratorAsset,
    width: 459,
    height: 454,
    alt: {
      fa: "بسته آبی و نوارهای انتگراتور شیمیایی بخار نوع ۵ برند 4A در کاتالوگ رسمی",
      en: "Blue packet and strips of the 4A Type 5 steam chemical integrator from the official catalogue",
    },
    kind: "product-catalogue-photo",
    source:
      "Existing private catalogue image media/products/4a/4a-steam-type5-integrator.webp (printed page 21), from the official 4A Medical Product Catalogue.",
  }),
});

export const PREVIEW_HERO_IMAGE_ID = "4a-flat-reels-hero";
export const PREVIEW_CONCEPT_IMAGE_ID = "margal-packaging-concept";

export function getPreviewImage(imageId) {
  return PREVIEW_IMAGES[imageId] ?? null;
}

export function homeFile(locale) {
  return `${locale}.html`;
}

export function detailFile(locale, slug) {
  return `${locale}-${slug}.html`;
}

export const PREVIEW_PRODUCTS = [
  {
    contentId: "margal-single-use-endoscope-cleaning-brush",
    slug: "margal-single-use-endoscope-cleaning-brush",
    featured: true,
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: {
      fa: "برس‌ها و لوازم جانبی تمیزسازی",
      en: "Cleaning brushes and accessories",
    },
    title: {
      fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی یک‌بارمصرف",
      en: "Single-use endoscope and colonoscope cleaning brush",
    },
    summary: {
      fa: "پیش‌نویس خانواده برس یک‌بارمصرف برای شست‌وشوی آندوسکوپ و کولونوسکوپ. مالک تأیید کرده است که برس‌های آندوسکوپی و کولونوسکوپی یک خانواده‌اند. مقادیر زیر از اطلاعات ارائه‌شده مالک در ۲۰ دسامبر ۲۰۲۶ آمده و تأییدیه مقرراتی، IFU یا تأیید انتشار نیست.",
      en: "Draft single-use cleaning brush family for endoscope and colonoscope use. The owner confirmed that endoscope and colonoscope brushes are the same family. The values below come from owner-provided facts dated 20 December 2026 and are not regulatory or IFU verification or publication approval.",
    },
    facts: [
      {
        label: { fa: "قطر شفت", en: "Shaft diameter" },
        value: {
          fa: "۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)",
          en: "1.9–2 mm (as reported by owner)",
        },
      },
      {
        label: { fa: "قطر سر برس", en: "Brush head diameter" },
        value: { fa: "۵ میلی‌متر", en: "5 mm" },
      },
      {
        label: { fa: "طول برس", en: "Brush lengths" },
        value: {
          fa: "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر (تأیید مالک)",
          en: "2300, 2500 and 2800 mm (owner confirmation)",
        },
      },
      {
        label: { fa: "طراحی", en: "Design" },
        value: { fa: "دوطرفه (تأیید مالک)", en: "Double-ended (owner confirmation)" },
      },
      {
        label: { fa: "جنس موها", en: "Bristles" },
        value: { fa: "نایلون", en: "Nylon" },
      },
      {
        label: { fa: "جنس (یک‌بارمصرف)", en: "Material (single-use)" },
        value: {
          fa: "پلی‌پروپیلن و پلی‌آمید (تخصیص به هر قطعه هنوز تأیید نشده است)",
          en: "Polypropylene and polyamide (component allocation not yet confirmed)",
        },
      },
      {
        label: { fa: "بسته‌بندی", en: "Packaging" },
        value: {
          fa: "یک برس در هر جعبه (بر پایه اعلام پیشین مالک)",
          en: "One brush per box (earlier owner statement)",
        },
      },
    ],
    sourceNote: {
      fa: "منبع اطلاعات: اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶ (ورودی تحریریه خصوصی؛ تأییدیه مقرراتی، IFU یا تأیید انتشار نیست). تخصیص مواد به هر قطعه، نقشه طول به مدل و IFU هنوز تأیید نشده است.",
      en: "Information source: owner-provided product facts, 20 December 2026 (private editorial input; not regulatory or IFU verification or publication approval). Component material allocation, length-to-model mapping and IFU are not yet confirmed.",
    },
    educationalArticleId: "A002",
    imageId: "margal-single-use-brush",
  },
  {
    contentId: "margal-reusable-endoscope-cleaning-brush",
    slug: "margal-reusable-endoscope-cleaning-brush",
    featured: false,
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: {
      fa: "برس‌ها و لوازم جانبی تمیزسازی",
      en: "Cleaning brushes and accessories",
    },
    title: {
      fa: "برس شست‌وشوی آندوسکوپی و کولونوسکوپی قابل استفاده مجدد",
      en: "Reusable endoscope and colonoscope cleaning brush",
    },
    summary: {
      fa: "پیش‌نویس خانواده برس قابل استفاده مجدد برای شست‌وشوی آندوسکوپ و کولونوسکوپ. مالک تأیید کرده است که برس‌های آندوسکوپی و کولونوسکوپی یک خانواده‌اند. مقادیر زیر از اطلاعات ارائه‌شده مالک در ۲۰ دسامبر ۲۰۲۶ آمده و تأییدیه مقرراتی، IFU یا تأیید انتشار نیست.",
      en: "Draft reusable cleaning brush family for endoscope and colonoscope use. The owner confirmed that endoscope and colonoscope brushes are the same family. The values below come from owner-provided facts dated 20 December 2026 and are not regulatory or IFU verification or publication approval.",
    },
    facts: [
      {
        label: { fa: "قطر شفت", en: "Shaft diameter" },
        value: {
          fa: "۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)",
          en: "1.9–2 mm (as reported by owner)",
        },
      },
      {
        label: { fa: "قطر سر برس", en: "Brush head diameter" },
        value: { fa: "۵ میلی‌متر", en: "5 mm" },
      },
      {
        label: { fa: "طول برس", en: "Brush lengths" },
        value: {
          fa: "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر (تأیید مالک)",
          en: "2300, 2500 and 2800 mm (owner confirmation)",
        },
      },
      {
        label: { fa: "طراحی", en: "Design" },
        value: { fa: "دوطرفه (تأیید مالک)", en: "Double-ended (owner confirmation)" },
      },
      {
        label: { fa: "جنس موها", en: "Bristles" },
        value: { fa: "نایلون", en: "Nylon" },
      },
      {
        label: { fa: "جنس (قابل استفاده مجدد)", en: "Material (reusable)" },
        value: {
          fa: "فولاد ضد زنگ (قطعه مربوطه هنوز تأیید نشده است؛ ادعای فولادی‌بودن کل برس تأیید نشده است)",
          en: "Stainless steel (component to be confirmed; the whole brush is not confirmed as steel)",
        },
      },
      {
        label: { fa: "بسته‌بندی", en: "Packaging" },
        value: {
          fa: "یک برس در هر جعبه (بر پایه اعلام پیشین مالک)",
          en: "One brush per box (earlier owner statement)",
        },
      },
    ],
    sourceNote: {
      fa: "منبع اطلاعات: اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶ (ورودی تحریریه خصوصی؛ تأییدیه مقرراتی، IFU یا تأیید انتشار نیست). تخصیص مواد به هر قطعه، نقشه طول به مدل، دستورالعمل استفاده مجدد، حد چرخه و IFU هنوز تأیید نشده است.",
      en: "Information source: owner-provided product facts, 20 December 2026 (private editorial input; not regulatory or IFU verification or publication approval). Component material allocation, length-to-model mapping, reuse instructions, cycle limit and IFU are not yet confirmed.",
    },
    educationalArticleId: "A002",
    imageId: "margal-reusable-brush",
  },
  {
    contentId: "margal-surface-residual-protein-test",
    slug: "margal-surface-residual-protein-test",
    featured: false,
    brand: { fa: "MARGAL", en: "MARGAL" },
    category: {
      fa: "تأیید تمیزی",
      en: "Cleaning verification",
    },
    title: {
      fa: "تست پروتئین باقیمانده سطوح",
      en: "Surface residual protein test",
    },
    summary: {
      fa: "پیش‌نویس تست پروتئین باقیمانده سطوح برای پایش کیفیت پاک‌سازی از نظر پروتئین باقیمانده سطحی. مالک شباهت این محصول را با ProCheck-C تأیید کرده است، نه یکسان‌بودن با آن. مقادیر زیر از اطلاعات ارائه‌شده مالک در ۲۰ دسامبر ۲۰۲۶ آمده و تأییدیه مقرراتی، IFU یا تأیید انتشار نیست.",
      en: "Draft surface residual protein test for cleaning-quality monitoring of residual surface protein. The owner confirmed similarity to ProCheck-C, not identity. The values below come from owner-provided facts dated 20 December 2026 and are not regulatory or IFU verification or publication approval.",
    },
    facts: [
      {
        label: { fa: "کاربرد موردنظر", en: "Intended use" },
        value: {
          fa: "پایش کیفیت پاک‌سازی از نظر پروتئین باقیمانده سطحی",
          en: "Cleaning-quality monitoring of residual surface protein",
        },
      },
      {
        label: { fa: "شباهت محصول", en: "Product similarity" },
        value: {
          fa: "شبیه ProCheck-C؛ نه یکسان با آن (تأیید مالک)",
          en: "Similar to ProCheck-C, not identical (owner confirmation)",
        },
      },
      {
        label: { fa: "بسته‌بندی", en: "Packaging" },
        value: {
          fa: "۵۰ و ۱۰۰ واحد (بر پایه اعلام پیشین مالک؛ واحد شمارش هنوز تأیید نشده است)",
          en: "50 and 100 units (earlier owner statement; counting unit not yet confirmed)",
        },
      },
    ],
    sourceNote: {
      fa: "منبع اطلاعات: اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶ (ورودی تحریریه خصوصی؛ تأییدیه مقرراتی، IFU یا تأیید انتشار نیست). زمان پاسخ، رنگ، شیمی، حساسیت، آستانه‌ها و IFU هنوز تأیید نشده‌اند.",
      en: "Information source: owner-provided product facts, 20 December 2026 (private editorial input; not regulatory or IFU verification or publication approval). Response time, colour, chemistry, sensitivity, thresholds and IFU are not yet confirmed.",
    },
    educationalArticleId: "A038",
    imageId: "margal-protein-test",
  },
  {
    contentId: "4a-sterilization-flat-reel",
    slug: "4a-sterilization-flat-reel",
    featured: true,
    brand: { fa: "4A Medical", en: "4A Medical" },
    category: {
      fa: "بسته‌بندی استریل",
      en: "Sterilization packaging",
    },
    title: {
      fa: "رول‌های تخت استریلیزاسیون 4A",
      en: "4A Sterilization Flat Reels",
    },
    summary: {
      fa: "رول تخت استریلیزاسیون با کاغذ پزشکی ۶۰ یا ۷۰ گرم بر مترمربع و فیلم سبز ۵۲ میکرون PP+PET؛ عرض سفارشی ۵ تا ۶۰ سانتی‌متر و طول ۱۰۰ متر بنا به درخواست.",
      en: "Sterilization flat reel with 60 or 70 g/m² medical paper and 52 micron green PP+PET film; custom width 5–60 cm and 100 m length on request.",
    },
    facts: [
      {
        label: { fa: "کاغذ پزشکی", en: "Medical paper" },
        value: { fa: "۶۰ یا ۷۰ گرم بر مترمربع", en: "60 or 70 g/m²" },
      },
      {
        label: { fa: "فیلم", en: "Film" },
        value: { fa: "۵۲ میکرون PP+PET، سبز", en: "52 micron PP+PET, green" },
      },
      {
        label: { fa: "عرض", en: "Width" },
        value: {
          fa: "۵ تا ۶۰ سانتی‌متر (سفارشی در این بازه)",
          en: "5–60 cm (custom-made within this range)",
        },
      },
      {
        label: { fa: "طول", en: "Length" },
        value: {
          fa: "۱۰۰ متر بنا به درخواست",
          en: "100 m on request",
        },
      },
      {
        label: { fa: "نشانگر فرایند", en: "Process indicator" },
        value: {
          fa: "نشانگر پایه آب چاپ‌شده در کنار محصول",
          en: "Water-based indicator printed on the side",
        },
      },
      {
        label: { fa: "روش‌های استریلیزاسیون", en: "Sterilization methods" },
        value: {
          fa: "بخار، اکسید اتیلن، فرمالدهید",
          en: "Steam, ethylene oxide, formaldehyde",
        },
      },
    ],
    sourceNote: {
      fa: "منبع اطلاعات: کاتالوگ رسمی 4A Medical، صفحه چاپی ۸.",
      en: "Information source: official 4A Medical Product Catalogue, printed page 8.",
    },
    imageId: "4a-flat-reel-product",
  },
  {
    contentId: "4a-steam-type5-integrator",
    slug: "4a-steam-type5-integrator",
    featured: true,
    brand: { fa: "4A Medical", en: "4A Medical" },
    category: {
      fa: "شاخص‌های شیمیایی",
      en: "Chemical indicators",
    },
    title: {
      fa: "انتگراتور شیمیایی بخار نوع ۵ برند 4A",
      en: "4A Type 5 Steam Chemical Integrator",
    },
    summary: {
      fa: "انتگراتور شیمیایی بخار نوع ۵ برای استفاده درون بسته در استریلیزاسیون بخار. تفسیر نتیجه بر پایه ناحیه مخلوط شیمیایی در پنجره انجام می‌شود و رنگ مرجع ندارد.",
      en: "Type 5 steam chemical integrator for use inside a package during steam sterilization. Results are read from the zone of the chemical mixture in the window; no reference colour.",
    },
    facts: [
      {
        label: { fa: "نوع شاخص", en: "Indicator type" },
        value: {
          fa: "انتگراتور شیمیایی بخار نوع ۵",
          en: "Type 5 steam chemical integrator",
        },
      },
      {
        label: { fa: "کاربرد", en: "Intended use" },
        value: {
          fa: "استفاده درون بسته در استریلیزاسیون بخار",
          en: "Used inside a package during steam sterilization",
        },
      },
      {
        label: { fa: "تفسیر نتیجه", en: "Result reading" },
        value: {
          fa: "بر پایه ناحیه مخلوط شیمیایی دیده‌شده در پنجره؛ بدون رنگ مرجع",
          en: "Interpreted by the zone of the chemical mixture seen through the window; no reference colour",
        },
      },
      {
        label: { fa: "روش استریلیزاسیون", en: "Sterilization method" },
        value: { fa: "بخار", en: "Steam" },
      },
    ],
    sourceNote: {
      fa: "منبع اطلاعات: کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۱.",
      en: "Information source: official 4A Medical Product Catalogue, printed page 21.",
    },
    imageId: "4a-type5-integrator-product",
  },
];

export const FEATURED_PRODUCTS = PREVIEW_PRODUCTS.filter((product) => product.featured);

export const PREVIEW_COPY = {
  fa: {
    skipLink: "پرش به محتوا",
    banner: "پیش‌نمایش خصوصی پیش‌نویس — این محصولات منتشر نشده‌اند و فقط برای بازبینی مالک آماده شده‌اند.",
    titleSuffix: "پیش‌نمایش خصوصی محصولات — نیکان آترین طب",
    navLabel: "ناوبری پیش‌نمایش",
    navExpertise: "حوزه‌های تخصصی",
    navCollection: "مجموعه محصولات",
    heroPrimary: "مشاهده محصولات",
    heroSecondary: "مجموعه محصولات",
    collectionLink: "مشاهده مجموعه ۵ محصولی",
    collectionEyebrow: "مجموعه محصولات",
    collectionTitle: "پنج محصول برای بازبینی",
    collectionDeck: "این مجموعه شامل سه محصول برجسته بالا و دو محصول دیگر است.",
    collectionCount: "۵ محصول",
    featuredCardLabel: "محصول برجسته",
    viewDetails: "مشاهده جزئیات",
    backToCollection: "بازگشت به مجموعه محصولات",
    homeCrumb: "خانه",
    collectionCrumb: "مجموعه محصولات",
    brandLabel: "برند",
    categoryLabel: "دسته‌بندی",
    factsCaption: "مشخصات محصول",
    missingImage: "تصویر خصوصی این محصول در دسترس نیست.",
    productImageLabel: "تصویر محصول",
    conceptCaption: "طرح پیشنهادی بسته‌بندی مارگال — بسته‌بندی نهایی ممکن است متفاوت باشد.",
    otherLanguage: "English",
    otherLocale: "en",
    footerNavTitle: "پیوندهای پیش‌نمایش",
    footerTagline:
      "تأمین ملزومات شست‌وشو، بسته‌بندی و پایش فرایند استریلیزاسیون برای بیمارستان‌ها و مراکز درمانی.",
    companyLines: ["نیکان آترین طب", "تأسیس: ۱۳۹۵ (خورشیدی)", "مرکز: تهران، ایران"],
    location: "تهران، ایران",
    copyright: (year) => `© ${year} نیکان آترین طب. تمامی حقوق محفوظ است.`,
    logoHome: "نیکان آترین طب — خانه",
    detailDraftNote: "این صفحه پیش‌نمایش است و محصول منتشر نشده است.",
    factHeaderItem: "مشخصه",
    factHeaderValue: "مقدار",
    reviewHomeLink: "بازگشت به صفحه بازبینی ۰۲۵",
    knowledgeSectionLink: "بخش دانشنامه علمی",
    educationTitle: "پیوند آموزشی در دانشنامه",
    educationNote:
      "این پیوند فقط برای زمینه آموزشی است و تأیید علمی، تأیید سازگاری چرخه، ادعای عملکرد یا تأیید انتشار نیست.",
    educationLink: "مشاهده مقاله پیش‌نویس در دانشنامه",
  },
  en: {
    skipLink: "Skip to content",
    banner: "Private draft preview — these products are not published and are prepared for owner review only.",
    titleSuffix: "Private product preview — Nikan Atrin Teb",
    navLabel: "Preview navigation",
    navExpertise: "Expertise",
    navCollection: "Product collection",
    heroPrimary: "View products",
    heroSecondary: "Product collection",
    collectionLink: "View the five-product collection",
    collectionEyebrow: "Product collection",
    collectionTitle: "Five products for review",
    collectionDeck: "This collection includes the three featured products above and two more products.",
    collectionCount: "5 products",
    featuredCardLabel: "Featured product",
    viewDetails: "View details",
    backToCollection: "Back to product collection",
    homeCrumb: "Home",
    collectionCrumb: "Product collection",
    brandLabel: "Brand",
    categoryLabel: "Category",
    factsCaption: "Product details",
    missingImage: "The private image for this product is not available.",
    productImageLabel: "Product image",
    conceptCaption: "MARGAL packaging concept — final packaging may differ.",
    otherLanguage: "فارسی",
    otherLocale: "fa",
    footerNavTitle: "Preview links",
    footerTagline:
      "Supplies for cleaning, packaging and sterilization process monitoring for hospitals and healthcare facilities.",
    companyLines: [
      "Nikan Atrin Teb",
      "Established: 1395 Solar Hijri (2016–2017)",
      "Headquarters: Tehran, Iran",
    ],
    location: "Tehran, Iran",
    copyright: (year) => `© ${year} Nikan Atrin Teb. All rights reserved.`,
    logoHome: "Nikan Atrin Teb — Home",
    detailDraftNote: "This is a preview page; the product is not published.",
    factHeaderItem: "Item",
    factHeaderValue: "Value",
    reviewHomeLink: "Back to review 025 entry",
    knowledgeSectionLink: "Knowledge Center section",
    educationTitle: "Educational link in the Knowledge Center",
    educationNote:
      "This link is educational context only and is not scientific approval, cycle-compatibility approval, a performance claim or publication approval.",
    educationLink: "Open draft article in the Knowledge Center",
  },
};
