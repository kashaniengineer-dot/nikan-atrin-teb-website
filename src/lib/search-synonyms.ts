/**
 * Configurable scientific search terms.
 *
 * Each group contains only language variants, spelling variants and accepted
 * abbreviations of one concept. Distinct technologies are never merged into a
 * group; they are linked through `related` and shown in the UI as separate
 * searches with a non-equivalence notice.
 *
 * To add a term, edit the relevant `terms` array. To add a concept, add a new
 * group and reference it from `related` where useful. Keep every group narrow.
 */
export type SynonymGroup = {
  id: string;
  labelFa: string;
  labelEn: string;
  terms: string[];
  noteFa?: string;
  noteEn?: string;
  /** Other concept groups shown as separate related searches, never expanded. */
  related?: string[];
};

export const SYNONYM_DISCLAIMER_FA =
  "واژه‌های مرتبط فقط دامنه جست‌وجو را گسترده می‌کنند و هم‌ارزی علمی فناوری‌ها یا مفاهیم متفاوت را ادعا نمی‌کنند.";

export const SYNONYM_DISCLAIMER_EN =
  "Related terms only broaden the search. They do not claim scientific equivalence between different technologies or concepts.";

export const SCIENTIFIC_SYNONYMS: readonly SynonymGroup[] = [
  {
    id: "steam",
    labelFa: "بخار",
    labelEn: "Steam",
    terms: ["steam", "steam sterilization", "بخار", "استریلیزاسیون با بخار"],
  },
  {
    id: "chemical-indicator",
    labelFa: "اندیکاتور شیمیایی",
    labelEn: "Chemical indicator",
    terms: [
      "chemical indicator",
      "chemical indicators",
      "اندیکاتور شیمیایی",
      "اندیکاتورهای شیمیایی",
      "شاخص شیمیایی",
      "شاخص‌های شیمیایی",
      "شاخصهای شیمیایی",
    ],
    related: ["biological-indicator"],
  },
  {
    id: "biological-indicator",
    labelFa: "اندیکاتور بیولوژیک",
    labelEn: "Biological indicator",
    terms: [
      "biological indicator",
      "biological indicators",
      "اندیکاتور بیولوژیک",
      "اندیکاتورهای بیولوژیک",
      "شاخص بیولوژیک",
      "شاخص‌های بیولوژیک",
      "شاخص بیولوژیکی",
    ],
    noteFa:
      "اندیکاتور شیمیایی و اندیکاتور بیولوژیک دو نوع پایش متفاوت‌اند؛ هر کدام جست‌وجوی جداگانه دارد.",
    noteEn:
      "Chemical indicators and biological indicators are different monitoring methods; each has a separate search.",
    related: ["chemical-indicator"],
  },
  {
    id: "hydrogen-peroxide",
    labelFa: "پراکسید هیدروژن",
    labelEn: "Hydrogen peroxide",
    terms: ["hydrogen peroxide", "پراکسید هیدروژن", "H2O2"],
    noteFa:
      "پراکسید هیدروژن ماده شیمیایی است؛ فرآیند بخارشده (VH2O2/VHP) و پلاسمای گازی مفاهیم مرتبط و جداگانه‌اند.",
    noteEn:
      "Hydrogen peroxide is a chemical agent; vaporized hydrogen peroxide (VH2O2/VHP) and gas plasma are related but separate concepts.",
    related: ["vh2o2", "hydrogen-peroxide-gas-plasma"],
  },
  {
    id: "vh2o2",
    labelFa: "پراکسید هیدروژن بخارشده (VH2O2/VHP)",
    labelEn: "Vaporized hydrogen peroxide (VH2O2/VHP)",
    terms: [
      "VH2O2",
      "VHP",
      "vaporized hydrogen peroxide",
      "vaporised hydrogen peroxide",
      "vapourized hydrogen peroxide",
      "vapourised hydrogen peroxide",
      "پراکسید هیدروژن بخارشده",
      "پراکسید هیدروژن بخار شده",
    ],
    noteFa:
      "VH2O2 و VHP صورت‌های اختصاری پراکسید هیدروژن بخارشده هستند. پلاسمای گازی فناوری جداگانه‌ای است و در این گروه ادغام نمی‌شود.",
    noteEn:
      "VH2O2 and VHP are abbreviations for vaporized hydrogen peroxide. Hydrogen peroxide gas plasma is a separate technology and is not merged into this group.",
    related: ["hydrogen-peroxide-gas-plasma", "hydrogen-peroxide"],
  },
  {
    id: "hydrogen-peroxide-gas-plasma",
    labelFa: "پلاسمای گازی پراکسید هیدروژن",
    labelEn: "Hydrogen peroxide gas plasma",
    terms: [
      "hydrogen peroxide gas plasma",
      "gas plasma",
      "plasma",
      "پلاسما",
      "پلاسمای گازی",
      "پلاسمای پراکسید هیدروژن",
    ],
    noteFa:
      "«پلاسما» در این گروه به پلاسمای گازی اشاره دارد. پراکسید هیدروژن بخارشده (VH2O2/VHP) فناوری جداگانه‌ای است و در این گروه ادغام نمی‌شود.",
    noteEn:
      "“Plasma” in this group refers to gas plasma. Vaporized hydrogen peroxide (VH2O2/VHP) is a separate technology and is not merged into this group.",
    related: ["vh2o2", "hydrogen-peroxide"],
  },
  {
    id: "ethylene-oxide",
    labelFa: "اکسید اتیلن",
    labelEn: "Ethylene oxide",
    terms: [
      "ethylene oxide",
      "EO",
      "EtO",
      "اکسید اتیلن",
      "اتیلن اکساید",
      "اتیلن اکسید",
    ],
  },
  {
    id: "formaldehyde",
    labelFa: "فرمالدهید و LTSF",
    labelEn: "Formaldehyde and LTSF",
    terms: [
      "formaldehyde",
      "فرمالدهید",
      "فرمالدئید",
      "LTSF",
      "low temperature steam and formaldehyde",
      "بخار با دمای پایین و فرمالدهید",
    ],
    noteFa:
      "LTSF نام فرآیند بخار با دمای پایین و فرمالدهید است. این دو برای گسترش جست‌وجو در یک گروه آمده‌اند اما هم‌ارزی شیمیایی یا یکسان‌بودن فرآیند ادعا نمی‌شود.",
    noteEn:
      "LTSF is the low-temperature steam and formaldehyde process. The terms broaden each other's search only; no chemical or process equivalence is claimed.",
  },
  {
    id: "bowie-dick",
    labelFa: "آزمون Bowie-Dick",
    labelEn: "Bowie-Dick test",
    terms: [
      "Bowie-Dick",
      "Bowie Dick",
      "Bowie–Dick",
      "Bowie-Dick test",
      "بوی دیک",
      "بوی-دیک",
      "آزمون بوی دیک",
      "تست بوی دیک",
    ],
    noteFa:
      "آزمون Bowie-Dick، دستگاه چالش فرآیند (PCD) و آزمون هلیکس مفاهیم مرتبط اما متمایزند؛ هر کدام جست‌وجوی جداگانه دارد.",
    noteEn:
      "Bowie-Dick testing, process challenge devices (PCDs) and helix tests are related but distinct concepts; each has a separate search.",
    related: ["pcd", "helix"],
  },
  {
    id: "pcd",
    labelFa: "دستگاه چالش فرآیند (PCD)",
    labelEn: "Process challenge device (PCD)",
    terms: [
      "PCD",
      "PCDs",
      "process challenge device",
      "process challenge devices",
      "دستگاه چالش فرآیند",
      "چالش فرآیند",
    ],
    noteFa:
      "PCD اصطلاح عمومی دستگاه چالش فرآیند است و با آزمون Bowie-Dick یا آزمون هلیکس یکسان نیست؛ هر کدام جست‌وجوی جداگانه دارد.",
    noteEn:
      "PCD is the general term for a process challenge device and is not equivalent to a Bowie-Dick or helix test; each has a separate search.",
    related: ["bowie-dick", "helix"],
  },
  {
    id: "helix",
    labelFa: "آزمون هلیکس",
    labelEn: "Helix test",
    terms: ["helix", "helix test", "Helix test", "هلیکس", "تست هلیکس", "آزمون هلیکس"],
    noteFa:
      "آزمون هلیکس با آزمون Bowie-Dick و PCD عمومی یکسان نیست؛ مفاهیم مرتبط در جست‌وجوی جداگانه نمایش داده می‌شوند.",
    noteEn:
      "A helix test is not equivalent to Bowie-Dick testing or to PCDs in general; related concepts appear as separate searches.",
    related: ["bowie-dick", "pcd"],
  },
];

export function getSynonymGroup(id: string): SynonymGroup | undefined {
  return SCIENTIFIC_SYNONYMS.find((group) => group.id === id);
}

/**
 * Primary localized query term for a concept group, used by separate related
 * searches. Falls back to the first configured term.
 */
export function primarySynonymTerm(group: SynonymGroup, locale: "fa" | "en"): string {
  const persian = /[\u0600-\u06FF]/;
  const latin = /[A-Za-z]/;
  const preferred = group.terms.find((term) =>
    locale === "fa" ? persian.test(term) : latin.test(term) && !persian.test(term),
  );
  return preferred ?? group.terms[0] ?? group.labelEn;
}
