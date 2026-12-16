import { textContainsKeyword, tokenizeSearchText } from "./search-text";

/**
 * Extensible scientific navigation taxonomy for the unified search.
 *
 * Each category groups a subject area for browsing. `keywords` are transparent
 * navigation aids used to place public records into subject areas; they are not
 * scientific classifications or claims. `children` are quick searches inside
 * the category. Adding a new category or child requires only a new entry here;
 * the search page, filtering and domain assignment are data-driven.
 */
export type SearchNavigationChild = {
  id: string;
  labelFa: string;
  labelEn: string;
  queryFa: string;
  queryEn: string;
};

export type SearchNavigationCategory = {
  id: string;
  labelFa: string;
  labelEn: string;
  descriptionFa: string;
  descriptionEn: string;
  keywords: string[];
  children: SearchNavigationChild[];
};

export const SCIENTIFIC_NAVIGATION: readonly SearchNavigationCategory[] = [
  {
    id: "sterilization-methods",
    labelFa: "روش‌های استریلیزاسیون",
    labelEn: "Sterilization methods",
    descriptionFa:
      "بخار، اکسید اتیلن، پراکسید هیدروژن بخارشده، پلاسمای گازی، فرمالدهید و سایر روش‌های استریلیزاسیون.",
    descriptionEn:
      "Steam, ethylene oxide, vaporized hydrogen peroxide, gas plasma, formaldehyde and other sterilization methods.",
    keywords: [
      "steam",
      "بخار",
      "ethylene oxide",
      "اکسید اتیلن",
      "اتیلن اکساید",
      "اتیلن اکسید",
      "eo",
      "eto",
      "hydrogen peroxide",
      "پراکسید هیدروژن",
      "h2o2",
      "vh2o2",
      "vhp",
      "vaporized hydrogen peroxide",
      "پراکسید هیدروژن بخارشده",
      "plasma",
      "پلاسما",
      "پلاسمای گازی",
      "gas plasma",
      "formaldehyde",
      "فرمالدهید",
      "فرمالدئید",
      "ltsf",
      "dry heat",
      "گرمای خشک",
      "moist heat",
      "گرمای مرطوب",
      "radiation",
      "پرتو",
      "gamma",
      "گاما",
      "electron beam",
      "پرتو الکترونی",
      "nitrogen dioxide",
      "دی‌اکسید نیتروژن",
      "ozone",
      "ازن",
    ],
    children: [
      {
        id: "steam",
        labelFa: "بخار",
        labelEn: "Steam",
        queryFa: "بخار",
        queryEn: "steam",
      },
      {
        id: "ethylene-oxide",
        labelFa: "اکسید اتیلن",
        labelEn: "Ethylene oxide",
        queryFa: "اکسید اتیلن",
        queryEn: "ethylene oxide",
      },
      {
        id: "vh2o2",
        labelFa: "پراکسید هیدروژن بخارشده",
        labelEn: "Vaporized hydrogen peroxide",
        queryFa: "پراکسید هیدروژن بخارشده",
        queryEn: "VH2O2",
      },
      {
        id: "plasma",
        labelFa: "پلاسمای گازی",
        labelEn: "Gas plasma",
        queryFa: "پلاسما",
        queryEn: "plasma",
      },
      {
        id: "formaldehyde",
        labelFa: "فرمالدهید",
        labelEn: "Formaldehyde",
        queryFa: "فرمالدهید",
        queryEn: "formaldehyde",
      },
    ],
  },
  {
    id: "monitoring-methods",
    labelFa: "روش‌های پایش",
    labelEn: "Monitoring methods",
    descriptionFa:
      "اندیکاتورهای شیمیایی و بیولوژیک، آزمون Bowie-Dick، دستگاه‌های چالش فرآیند (PCD) و آزمون هلیکس.",
    descriptionEn:
      "Chemical and biological indicators, Bowie-Dick testing, process challenge devices (PCDs) and helix tests.",
    keywords: [
      "chemical indicator",
      "chemical indicators",
      "اندیکاتور شیمیایی",
      "اندیکاتورهای شیمیایی",
      "شاخص شیمیایی",
      "شاخص‌های شیمیایی",
      "biological indicator",
      "biological indicators",
      "اندیکاتور بیولوژیک",
      "اندیکاتورهای بیولوژیک",
      "شاخص بیولوژیک",
      "bowie dick",
      "bowie-dick",
      "بوی دیک",
      "pcd",
      "process challenge device",
      "دستگاه چالش فرآیند",
      "helix",
      "هلیکس",
      "monitoring",
      "پایش",
      "اندیکاتور",
      "شاخص",
      "indicator",
      "indicators",
    ],
    children: [
      {
        id: "chemical-indicator",
        labelFa: "اندیکاتور شیمیایی",
        labelEn: "Chemical indicator",
        queryFa: "اندیکاتور شیمیایی",
        queryEn: "chemical indicator",
      },
      {
        id: "biological-indicator",
        labelFa: "اندیکاتور بیولوژیک",
        labelEn: "Biological indicator",
        queryFa: "اندیکاتور بیولوژیک",
        queryEn: "biological indicator",
      },
      {
        id: "bowie-dick",
        labelFa: "آزمون Bowie-Dick",
        labelEn: "Bowie-Dick test",
        queryFa: "بوی دیک",
        queryEn: "Bowie-Dick",
      },
      {
        id: "pcd",
        labelFa: "دستگاه چالش فرآیند (PCD)",
        labelEn: "Process challenge device (PCD)",
        queryFa: "دستگاه چالش فرآیند",
        queryEn: "PCD",
      },
      {
        id: "helix",
        labelFa: "آزمون هلیکس",
        labelEn: "Helix test",
        queryFa: "هلیکس",
        queryEn: "helix test",
      },
    ],
  },
  {
    id: "cleaning",
    labelFa: "تمیزسازی",
    labelEn: "Cleaning",
    descriptionFa: "برس‌های تمیزکاری، تأیید تمیزی و آزمون باقیمانده پروتئین سطوح و ابزار.",
    descriptionEn:
      "Cleaning brushes, cleaning verification and residual protein testing for surfaces and instruments.",
    keywords: [
      "cleaning",
      "clean",
      "تمیزسازی",
      "تمیز کاری",
      "شستشو",
      "washing",
      "brush",
      "brushes",
      "برس",
      "برس شوینده",
      "residual protein",
      "protein",
      "پروتئین باقیمانده",
      "پروتئین",
      "cleaning verification",
      "تأیید تمیزی",
      "تأیید نظافت",
      "rust",
      "زنگ",
      "silicate",
      "سیلیکات",
      "رسوب‌شور",
      "decontamination",
      "رفع آلودگی",
    ],
    children: [
      {
        id: "cleaning-brushes",
        labelFa: "برس‌های تمیزکاری",
        labelEn: "Cleaning brushes",
        queryFa: "برس",
        queryEn: "brush",
      },
      {
        id: "residual-protein",
        labelFa: "تست باقیمانده پروتئین",
        labelEn: "Residual protein test",
        queryFa: "پروتئین باقیمانده",
        queryEn: "residual protein",
      },
      {
        id: "cleaning-verification",
        labelFa: "تأیید تمیزی",
        labelEn: "Cleaning verification",
        queryFa: "تأیید تمیزی",
        queryEn: "cleaning verification",
      },
    ],
  },
  {
    id: "packaging",
    labelFa: "بسته‌بندی استریل",
    labelEn: "Sterile packaging",
    descriptionFa: "بسته‌بندی استریل، پاکت‌ها، ظروف استریل و پوشش‌های محافظ.",
    descriptionEn: "Sterile packaging, pouches, sterile containers and protective wraps.",
    keywords: [
      "packaging",
      "بسته‌بندی",
      "بسته بندی",
      "sterile packaging",
      "بسته‌بندی استریل",
      "بسته بندی استریل",
      "pouch",
      "pouches",
      "پاکت",
      "container",
      "containers",
      "ظرف استریل",
      "ظروف استریل",
      "wrap",
      "wraps",
      "پوشش",
      "سلف",
      "sterilization packaging",
      "بسته‌بندی استریلیزاسیون",
    ],
    children: [
      {
        id: "sterile-packaging",
        labelFa: "بسته‌بندی استریل",
        labelEn: "Sterile packaging",
        queryFa: "بسته‌بندی استریل",
        queryEn: "sterile packaging",
      },
      {
        id: "sterile-containers",
        labelFa: "ظروف استریل",
        labelEn: "Sterile containers",
        queryFa: "ظرف استریل",
        queryEn: "sterile container",
      },
    ],
  },
  {
    id: "device-reprocessing",
    labelFa: "بازفرآوری تجهیزات",
    labelEn: "Device reprocessing",
    descriptionFa:
      "تمیزسازی، ضدعفونی و بازفرآوری ابزار جراحی، آندوسکوپ، کولونوسکوپ و کانولا.",
    descriptionEn:
      "Cleaning, disinfection and reprocessing of surgical instruments, endoscopes, colonoscopes and cannulas.",
    keywords: [
      "reprocessing",
      "بازفرآوری",
      "باز فرآوری",
      "decontamination",
      "رفع آلودگی",
      "disinfection",
      "ضدعفونی",
      "high level disinfection",
      "ضدعفونی سطح بالا",
      "endoscope",
      "endoscopes",
      "آندوسکوپ",
      "colonoscope",
      "colonoscopes",
      "کولونوسکوپ",
      "cannula",
      "cannulas",
      "کانولا",
      "surgical instrument",
      "surgical instruments",
      "ابزار جراحی",
    ],
    children: [
      {
        id: "endoscopes",
        labelFa: "آندوسکوپ",
        labelEn: "Endoscopes",
        queryFa: "آندوسکوپ",
        queryEn: "endoscope",
      },
      {
        id: "colonoscopes",
        labelFa: "کولونوسکوپ",
        labelEn: "Colonoscopes",
        queryFa: "کولونوسکوپ",
        queryEn: "colonoscope",
      },
      {
        id: "surgical-instruments",
        labelFa: "ابزار جراحی",
        labelEn: "Surgical instruments",
        queryFa: "ابزار جراحی",
        queryEn: "surgical instrument",
      },
      {
        id: "cannula",
        labelFa: "کانولا",
        labelEn: "Cannula",
        queryFa: "کانولا",
        queryEn: "cannula",
      },
    ],
  },
  {
    id: "standards",
    labelFa: "استانداردها",
    labelEn: "Standards",
    descriptionFa: "استانداردهای ISO، EN و AAMI، شماره استاندارد، نسخه و اصلاحیه‌ها.",
    descriptionEn: "ISO, EN and AAMI standards, standard numbers, editions and amendments.",
    keywords: [
      "iso",
      "aami",
      "standard",
      "standards",
      "استاندارد",
      "استانداردها",
      "استاندارد بین‌المللی",
      "edition",
      "نسخه",
      "amendment",
      "amendments",
      "اصلاحیه",
      "اصلاحیه‌ها",
      "اصلاحیه ها",
    ],
    children: [
      {
        id: "iso",
        labelFa: "ISO",
        labelEn: "ISO",
        queryFa: "ISO",
        queryEn: "ISO",
      },
      {
        id: "en",
        labelFa: "EN",
        labelEn: "EN",
        queryFa: "EN",
        queryEn: "EN",
      },
      {
        id: "aami",
        labelFa: "AAMI",
        labelEn: "AAMI",
        queryFa: "AAMI",
        queryEn: "AAMI",
      },
      {
        id: "amendments",
        labelFa: "اصلاحیه‌ها",
        labelEn: "Amendments",
        queryFa: "اصلاحیه",
        queryEn: "amendment",
      },
    ],
  },
];

export function navigationCategoryById(id: string): SearchNavigationCategory | undefined {
  return SCIENTIFIC_NAVIGATION.find((category) => category.id === id);
}

/**
 * Assign subject-area domains to a public record from its viewable text.
 * Records in the standards collection always belong to the standards domain.
 * Unknown subject areas stay empty; navigation does not invent a category.
 */
export function classifyNavigationDomains(
  type: string,
  parts: readonly (string | undefined | null)[],
): string[] {
  const tokens = tokenizeSearchText(parts.filter(Boolean).join(" "));
  const compact = tokens.join("");
  const domains: string[] = [];
  if (type === "standard") domains.push("standards");
  for (const category of SCIENTIFIC_NAVIGATION) {
    if (domains.includes(category.id)) continue;
    if (category.keywords.some((keyword) => textContainsKeyword(tokens, compact, keyword))) {
      domains.push(category.id);
    }
  }
  return domains;
}
