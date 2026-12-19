// Private product-preview mapping (PROMPT-022).
// Used only by the offline owner preview under editorial/product-preview/.
// Nothing in this file is imported by src/, public/ or the production build.
//
// The three MARGAL WEBPs under editorial/products/MARGAL-022/ are kept
// byte-for-byte as supplied. Their filenames are owner-described candidate
// associations only, pending confirmation of exact model, rights and final
// approval. No cannula or colonoscope substitutions are made.
// The two 4A images are the existing private media/products/4a files used with
// their existing draft evidence (official 4A Medical catalogue p. 8 and p. 21).

import singleUseBrushImage from "./MARGAL-022/margal-single-use-endoscope-cleaning-brush.webp?url";
import reusableBrushImage from "./MARGAL-022/margal-reusable-endoscope-cleaning-brush.webp?url";
import proteinTestImage from "./MARGAL-022/margal-surface-residual-protein-test.webp?url";
import flatReelImage from "../../media/products/4a/4a-sterilization-flat-reel.webp?url";
import type5IntegratorImage from "../../media/products/4a/4a-steam-type5-integrator.webp?url";

export const PREVIEW_LOCALES = ["fa", "en"];

export function homeFile(locale) {
  return `${locale}.html`;
}

export function detailFile(locale, slug) {
  return `${locale}-${slug}.html`;
}

const MARGAL_CANDIDATE_NOTE =
  "Owner-supplied candidate photo; exact model, rights and final approval are not confirmed.";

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
      fa: "برس شوینده آندوسکوپ یک‌بارمصرف",
      en: "Single-use endoscope cleaning brush",
    },
    image: {
      src: singleUseBrushImage,
      width: 447,
      height: 447,
      alt: {
        fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپ یک‌بارمصرف",
        en: "Owner-supplied photo for the single-use endoscope cleaning brush",
      },
    },
    privateNote: MARGAL_CANDIDATE_NOTE,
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
      fa: "برس شوینده آندوسکوپ قابل استفاده مجدد",
      en: "Reusable endoscope cleaning brush",
    },
    image: {
      src: reusableBrushImage,
      width: 554,
      height: 554,
      alt: {
        fa: "تصویر ارسالی مالک برای برس شست‌وشوی آندوسکوپ قابل استفاده مجدد",
        en: "Owner-supplied photo for the reusable endoscope cleaning brush",
      },
    },
    privateNote: MARGAL_CANDIDATE_NOTE,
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
    image: {
      src: proteinTestImage,
      width: 554,
      height: 554,
      alt: {
        fa: "تصویر ارسالی مالک برای تست پروتئین باقیمانده سطوح",
        en: "Owner-supplied photo for the surface residual protein test",
      },
    },
    privateNote: MARGAL_CANDIDATE_NOTE,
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
    image: {
      src: flatReelImage,
      width: 459,
      height: 453,
      alt: {
        fa: "سه رول تخت استریلیزاسیون 4A با فیلم سبز و کاغذ پزشکی",
        en: "Three 4A sterilization flat reels with green film and medical paper",
      },
    },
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
    image: {
      src: type5IntegratorImage,
      width: 459,
      height: 454,
      alt: {
        fa: "بسته آبی و نوارهای انتگراتور شیمیایی بخار نوع ۵ برند 4A در کاتالوگ رسمی",
        en: "Blue packet and strips of the 4A Type 5 steam chemical integrator from the official catalogue",
      },
    },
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
  },
};
