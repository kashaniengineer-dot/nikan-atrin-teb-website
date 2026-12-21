export type CatalogueLocale = "fa" | "en";

export type Option = { value: string; label: string };

export type LabelRef = { id: string; label: string; href?: string };

export type LabelLookup = Record<string, LabelRef>;

export type AvailabilityState = "available" | "unavailable" | "on_request" | "unknown";

export type DisplayStatus = {
  value: string;
  state: AvailabilityState;
  label: string;
};

export type RegulatoryState =
  | "verified"
  | "owner_confirmed"
  | "expired"
  | "pending"
  | "not_verified"
  | "unspecified";

export type RegulatoryDisplay = {
  state: RegulatoryState;
  label: string;
  detail: string;
  tone: "positive" | "warning" | "neutral" | "caution";
  sourceUrl?: string;
  verifiedAt?: string;
  expiresAt?: string;
};

export type SpecRow = { label: string; value: string };

export type SterilizationOption = { value: string; label: string };

export type RawRegulatoryInput = {
  status?: "pending" | "verified" | "owner_confirmed" | "expired" | "not_verified" | string;
  verifiedAt?: string;
  expiresAt?: string;
  sourceUrl?: string;
  notes?: string;
};

export type RawVariantInput = {
  ref?: string;
  gtin?: string;
  irc?: string;
  imd?: string;
  dimensions?: Record<string, string | number>;
  technicalAttributes?: { name: string; value: string; unit?: string }[];
  countryOfManufacture?: string;
  sterilizationMethods?: string[];
  commercialAvailability?: string;
  regulatoryVerification?: RawRegulatoryInput;
};

export type RawAssetInput = {
  url?: string;
  alt?: string;
  provenance?: string;
  title?: string;
  type?: string;
};

export type RawProductInput = {
  contentId: string;
  catalogueCode?: string;
  slug: string;
  title: string;
  description: string;
  brand: string;
  category: string;
  manufacturer?: string;
  subcategory?: string;
  variants?: RawVariantInput[];
  images?: RawAssetInput[];
  documents?: RawAssetInput[];
  commercialAvailability?: string;
  regulatoryVerification?: RawRegulatoryInput;
};

export type CatalogueImage = { url: string; alt: string; provenance?: string };

export type CatalogueDocument = {
  url: string;
  title: string;
  type: string;
  typeLabel: string;
};

export type CatalogueVariant = {
  index: number;
  key: string;
  label: string;
  ref?: string;
  gtin?: string;
  irc?: string;
  imd?: string;
  countryOfManufacture?: string;
  identifiers: SpecRow[];
  dimensions: SpecRow[];
  attributes: SpecRow[];
  sterilization: SterilizationOption[];
  availability: DisplayStatus;
  regulatory: RegulatoryDisplay;
  specs: SpecRow[];
};

export type CatalogueProduct = {
  contentId: string;
  catalogueCode?: string;
  slug: string;
  url: string;
  locale: CatalogueLocale;
  title: string;
  description: string;
  manufacturer?: string;
  subcategory?: string;
  brand: LabelRef;
  category: LabelRef;
  images: CatalogueImage[];
  documents: CatalogueDocument[];
  variants: CatalogueVariant[];
  hasVariants: boolean;
  refs: string[];
  identifiers: string[];
  sterilization: SterilizationOption[];
  availability: DisplayStatus;
  regulatory: RegulatoryDisplay;
  baseSpecs: SpecRow[];
  specs: SpecRow[];
  searchText: string;
};

const AVAILABILITY_LABELS: Record<
  Exclude<AvailabilityState, "unknown">,
  { fa: string; en: string }
> = {
  available: { fa: "قابل عرضه", en: "Available" },
  unavailable: { fa: "در حال حاضر قابل عرضه نیست", en: "Not currently available" },
  on_request: { fa: "استعلام شود", en: "Available on request" },
};

const DOCUMENT_TYPE_LABELS: Record<string, { fa: string; en: string }> = {
  catalogue: { fa: "کاتالوگ", en: "Catalogue" },
  ifu: { fa: "دستورالعمل استفاده", en: "Instructions for use" },
  technical: { fa: "سند فنی", en: "Technical document" },
  certificate: { fa: "گواهی‌نامه", en: "Certificate" },
  other: { fa: "سند", en: "Document" },
};

const STERILIZATION_LABELS: Record<string, { fa: string; en: string }> = {
  steam: { fa: "بخار", en: "Steam" },
  moist_heat: { fa: "گرمای مرطوب", en: "Moist heat" },
  ethylene_oxide: { fa: "اکسید اتیلن", en: "Ethylene oxide" },
  eo: { fa: "اکسید اتیلن", en: "Ethylene oxide" },
  eto: { fa: "اکسید اتیلن", en: "Ethylene oxide" },
  plasma: { fa: "پلاسما", en: "Plasma" },
  hydrogen_peroxide: { fa: "پراکسید هیدروژن", en: "Hydrogen peroxide" },
  vaporized_hydrogen_peroxide: { fa: "پراکسید هیدروژن بخارشده", en: "Vaporized hydrogen peroxide" },
  vh2o2: { fa: "پراکسید هیدروژن بخارشده", en: "Vaporized hydrogen peroxide" },
  dry_heat: { fa: "گرمای خشک", en: "Dry heat" },
  gamma: { fa: "پرتو گاما", en: "Gamma radiation" },
  gamma_radiation: { fa: "پرتو گاما", en: "Gamma radiation" },
  electron_beam: { fa: "پرتو الکترونی", en: "Electron beam" },
  e_beam: { fa: "پرتو الکترونی", en: "Electron beam" },
  radiation: { fa: "پرتوافشانی", en: "Radiation" },
  formaldehyde: { fa: "فرمالدهید", en: "Formaldehyde" },
  nitrogen_dioxide: { fa: "دی‌اکسید نیتروژن", en: "Nitrogen dioxide" },
  ozone: { fa: "ازن", en: "Ozone" },
};

const DIMENSION_LABELS: Record<string, { fa: string; en: string }> = {
  length: { fa: "طول", en: "Length" },
  width: { fa: "عرض", en: "Width" },
  height: { fa: "ارتفاع", en: "Height" },
  depth: { fa: "عمق", en: "Depth" },
  diameter: { fa: "قطر", en: "Diameter" },
  weight: { fa: "وزن", en: "Weight" },
  volume: { fa: "حجم", en: "Volume" },
  material: { fa: "جنس", en: "Material" },
  size: { fa: "اندازه", en: "Size" },
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function dateTimestamp(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(value)) return undefined;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function toTimestamp(now: string | number | Date | undefined): number {
  if (now instanceof Date) return now.getTime();
  if (typeof now === "number") return now;
  if (typeof now === "string") {
    const parsed = Date.parse(now);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }
  return Date.now();
}

/**
 * Normalize Persian/Arabic spelling and digits for search.
 * Arabic yeh/kaf, diacritics, tatweel, ZWNJ, Arabic-Indic digits and letter
 * variants are mapped to a single Persian-friendly form. Latin text is lowercased.
 */
export function normalizeSearchText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, " ")
    .replace(/[يىئ]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesSearch(query: unknown, haystack: unknown): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  const normalizedHaystack = normalizeSearchText(haystack);
  if (!normalizedHaystack) return false;
  if (normalizedHaystack.includes(normalizedQuery)) return true;
  const compactQuery = normalizedQuery.replace(/\s+/g, "");
  const compactHaystack = normalizedHaystack.replace(/\s+/g, "");
  return compactQuery.length > 0 && compactHaystack.includes(compactQuery);
}

export function localizeAvailability(
  value: unknown,
  locale: CatalogueLocale,
): DisplayStatus {
  const raw = text(value);
  const normalized = raw.toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized in AVAILABILITY_LABELS) {
    const state = normalized as Exclude<AvailabilityState, "unknown">;
    return { value: normalized, state, label: AVAILABILITY_LABELS[state][locale] };
  }
  if (raw) return { value: raw, state: "unknown", label: raw };
  return {
    value: "",
    state: "unknown",
    label: locale === "fa" ? "نامشخص" : "Not specified",
  };
}

export function regulatoryDisplay(
  input: RawRegulatoryInput | undefined,
  locale: CatalogueLocale,
  now?: string | number | Date,
): RegulatoryDisplay {
  const current = toTimestamp(now);
  const status = text(input?.status);
  const verifiedAt = text(input?.verifiedAt);
  const notes = text(input?.notes);
  const expiresAt = text(input?.expiresAt);
  const sourceUrl = isHttpUrl(input?.sourceUrl) ? input!.sourceUrl : undefined;

  const expired = (detailOverride?: string): RegulatoryDisplay => ({
    state: "expired",
    label: locale === "fa" ? "منقضی‌شده" : "Expired",
    detail:
      detailOverride ??
      (expiresAt
        ? locale === "fa"
          ? `اعتبار تأیید در تاریخ ${expiresAt} پایان یافته است؛ این تأیید فعلی نیست.`
          : `Verification expired on ${expiresAt}; this is not current verification.`
        : locale === "fa"
          ? "تأیید مقرراتی منقضی شده است و تأیید فعلی محسوب نمی‌شود."
          : "Regulatory verification is expired and is not current verification."),
    tone: "warning",
    sourceUrl,
    verifiedAt: verifiedAt || undefined,
    expiresAt: expiresAt || undefined,
  });

  if (!input || !status) {
    return {
      state: "unspecified",
      label: locale === "fa" ? "ثبت‌نشده" : "Not recorded",
      detail:
        locale === "fa"
          ? "وضعیت تأیید مقرراتی ثبت نشده است."
          : "Regulatory verification status is not recorded.",
      tone: "neutral",
    };
  }

  if (status === "expired") return expired();

  if (status === "owner_confirmed") {
    return {
      state: "owner_confirmed",
      label: locale === "fa" ? "مبتنی بر تأیید مالک" : "Owner-confirmed",
      detail:
        notes ||
        (locale === "fa"
          ? "مالک شرکت تطابق این محصول با سند نظارتی را تأیید کرده است؛ این وضعیت تأیید مستقل مقرراتی نیست."
          : "The company owner confirmed the match against the regulatory record; this is not independent regulatory verification."),
      tone: "neutral",
      sourceUrl,
      verifiedAt: verifiedAt || undefined,
      expiresAt: expiresAt || undefined,
    };
  }

  if (status === "verified") {
    const expiresTimestamp = expiresAt ? dateTimestamp(expiresAt) : undefined;
    if (expiresAt && expiresTimestamp === undefined) {
      return {
        state: "not_verified",
        label: locale === "fa" ? "تأییدنشده" : "Not verified",
        detail:
          locale === "fa"
            ? "تاریخ انقضای ثبت‌شده قابل خواندن نیست؛ این مورد تأیید فعلی محسوب نمی‌شود."
            : "The recorded expiry date cannot be read; this is not current verification.",
        tone: "caution",
        sourceUrl,
        verifiedAt: verifiedAt || undefined,
        expiresAt: expiresAt || undefined,
      };
    }
    if (expiresTimestamp !== undefined && expiresTimestamp < current) return expired();

    const parts: string[] = [];
    if (verifiedAt) {
      parts.push(locale === "fa" ? `تاریخ تأیید: ${verifiedAt}` : `Verified at: ${verifiedAt}`);
    }
    if (expiresAt) {
      parts.push(
        locale === "fa"
          ? `انقضای ثبت‌شده: ${expiresAt}`
          : `Recorded expiry: ${expiresAt}`,
      );
    } else {
      parts.push(
        locale === "fa"
          ? "تاریخ انقضا ثبت نشده است."
          : "Expiry date is not recorded.",
      );
    }
    return {
      state: "verified",
      label: locale === "fa" ? "تأییدشده" : "Verified",
      detail: parts.join(locale === "fa" ? " · " : " · "),
      tone: "positive",
      sourceUrl,
      verifiedAt: verifiedAt || undefined,
      expiresAt: expiresAt || undefined,
    };
  }

  if (status === "pending") {
    return {
      state: "pending",
      label: locale === "fa" ? "در انتظار بررسی" : "Pending verification",
      detail:
        locale === "fa"
          ? "این مورد در انتظار تأیید مقرراتی است و تأیید فعلی محسوب نمی‌شود."
          : "Regulatory verification is pending and is not current verification.",
      tone: "neutral",
      sourceUrl,
      verifiedAt: verifiedAt || undefined,
      expiresAt: expiresAt || undefined,
    };
  }

  return {
    state: "not_verified",
    label: locale === "fa" ? "تأییدنشده" : "Not verified",
    detail:
      locale === "fa"
        ? "تأیید مقرراتی این مورد تأییدنشده است."
        : "Regulatory verification is not established for this item.",
    tone: "caution",
    sourceUrl,
    verifiedAt: verifiedAt || undefined,
    expiresAt: expiresAt || undefined,
  };
}

export function documentTypeLabel(value: unknown, locale: CatalogueLocale): string {
  const key = text(value) || "other";
  return DOCUMENT_TYPE_LABELS[key]?.[locale] ?? key;
}

export function sterilizationLabel(value: unknown, locale: CatalogueLocale): string {
  const raw = text(value);
  if (!raw) return "";
  const key = normalizeSearchText(raw).replace(/[\s-]+/g, "_");
  return STERILIZATION_LABELS[key]?.[locale] ?? raw;
}

function sterilizationOption(value: unknown, locale: CatalogueLocale): SterilizationOption | undefined {
  const raw = text(value);
  if (!raw) return undefined;
  return { value: raw, label: sterilizationLabel(raw, locale) };
}

function uniqueOptions(options: (Option | SterilizationOption | undefined)[]): Option[] {
  const seen = new Map<string, string>();
  for (const option of options) {
    if (!option || !option.value) continue;
    if (!seen.has(option.value)) seen.set(option.value, option.label);
  }
  return [...seen.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "fa"));
}

function dimensionLabel(key: string, locale: CatalogueLocale): string {
  const normalized = normalizeSearchText(key).replace(/[\s-]+/g, "_");
  return DIMENSION_LABELS[normalized]?.[locale] ?? key;
}

export function buildLookup(
  entries: {
    keys: (string | undefined | null)[];
    id: string;
    label: string;
    href?: string;
  }[],
): LabelLookup {
  const lookup: LabelLookup = {};
  for (const entry of entries) {
    const value: LabelRef = { id: entry.id, label: entry.label, href: entry.href };
    for (const key of entry.keys) {
      const clean = text(key);
      if (clean && !(clean in lookup)) lookup[clean] = value;
    }
  }
  return lookup;
}

function resolveLabel(raw: string, lookup: LabelLookup): LabelRef {
  return lookup[raw] ?? { id: raw, label: raw };
}

function productUrl(locale: CatalogueLocale, slug: string): string {
  return locale === "fa" ? `/products/${slug}/` : `/en/products/${slug}/`;
}

function buildRawSpecs(input: {
  identifiers: SpecRow[];
  countryOfManufacture?: string;
  sterilization: SterilizationOption[];
  availability: DisplayStatus;
  regulatory: RegulatoryDisplay;
  dimensions: SpecRow[];
  attributes: SpecRow[];
  locale: CatalogueLocale;
}): SpecRow[] {
  const rows: SpecRow[] = [];
  rows.push(...input.identifiers);
  if (input.countryOfManufacture) {
    rows.push({
      label: input.locale === "fa" ? "کشور ساخت" : "Country of manufacture",
      value: input.countryOfManufacture,
    });
  }
  if (input.sterilization.length > 0) {
    rows.push({
      label: input.locale === "fa" ? "روش‌های استریلیزاسیون" : "Sterilization methods",
      value: input.sterilization.map((item) => item.label).join(input.locale === "fa" ? "، " : ", "),
    });
  }
  rows.push({
    label: input.locale === "fa" ? "دسترسی تجاری" : "Commercial availability",
    value: input.availability.label,
  });
  rows.push({
    label: input.locale === "fa" ? "تأیید مقرراتی" : "Regulatory verification",
    value: input.regulatory.label,
  });
  rows.push(...input.dimensions, ...input.attributes);
  return rows;
}

export function buildCatalogueProduct(
  locale: CatalogueLocale,
  input: RawProductInput,
  brandLookup: LabelLookup,
  categoryLookup: LabelLookup,
  now?: string | number | Date,
): CatalogueProduct {
  const brand = resolveLabel(input.brand, brandLookup);
  const category = resolveLabel(input.category, categoryLookup);
  const productAvailability = localizeAvailability(input.commercialAvailability, locale);
  const productRegulatory = regulatoryDisplay(input.regulatoryVerification, locale, now);

  const images: CatalogueImage[] = (input.images ?? [])
    .filter((image) => text(image.url).length > 0)
    .map((image) => ({
      url: text(image.url),
      alt: text(image.alt) || input.title,
      provenance: text(image.provenance) || undefined,
    }));

  const documents: CatalogueDocument[] = (input.documents ?? [])
    .filter((document) => text(document.url).length > 0 && text(document.title).length > 0)
    .map((document) => ({
      url: text(document.url),
      title: text(document.title),
      type: text(document.type) || "other",
      typeLabel: documentTypeLabel(document.type || "other", locale),
    }));

  const variants: CatalogueVariant[] = (input.variants ?? []).map((variant, index) => {
    const ref = text(variant.ref) || undefined;
    const gtin = text(variant.gtin) || undefined;
    const irc = text(variant.irc) || undefined;
    const imd = text(variant.imd) || undefined;
    const label = ref
      ? `REF ${ref}`
      : locale === "fa"
        ? `گونه ${index + 1}`
        : `Variant ${index + 1}`;

    const identifiers: SpecRow[] = [];
    if (ref) identifiers.push({ label: "REF", value: ref });
    if (gtin) identifiers.push({ label: "GTIN", value: gtin });
    if (irc) identifiers.push({ label: "IRC", value: irc });
    if (imd) identifiers.push({ label: "IMD", value: imd });

    const dimensions: SpecRow[] = Object.entries(variant.dimensions ?? {})
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "")
      .map(([key, value]) => ({ label: dimensionLabel(key, locale), value: String(value) }));

    const attributes: SpecRow[] = (variant.technicalAttributes ?? [])
      .filter((attribute) => attribute && text(attribute.name) && text(attribute.value))
      .map((attribute) => ({
        label: text(attribute.name),
        value: `${text(attribute.value)}${text(attribute.unit) ? ` ${text(attribute.unit)}` : ""}`,
      }));

    const sterilization = uniqueOptions(
      (variant.sterilizationMethods ?? []).map((method) => sterilizationOption(method, locale)),
    );
    const availability = localizeAvailability(
      variant.commercialAvailability ?? input.commercialAvailability,
      locale,
    );
    const regulatory = regulatoryDisplay(
      variant.regulatoryVerification ?? input.regulatoryVerification,
      locale,
      now,
    );
    const countryOfManufacture = text(variant.countryOfManufacture) || undefined;

    return {
      index,
      key: `variant-${index + 1}`,
      label,
      ref,
      gtin,
      irc,
      imd,
      countryOfManufacture,
      identifiers,
      dimensions,
      attributes,
      sterilization,
      availability,
      regulatory,
      specs: buildRawSpecs({
        identifiers,
        countryOfManufacture,
        sterilization,
        availability,
        regulatory,
        dimensions,
        attributes,
        locale,
      }),
    };
  });

  const productSterilization = uniqueOptions(
    variants.flatMap((variant) => variant.sterilization),
  );
  const baseSpecs = buildRawSpecs({
    identifiers: [],
    sterilization: productSterilization,
    availability: productAvailability,
    regulatory: productRegulatory,
    dimensions: [],
    attributes: [],
    locale,
  });

  const refs = variants.map((variant) => variant.ref).filter((value): value is string => Boolean(value));
  const identifiers = variants.flatMap((variant) =>
    variant.identifiers.map((identifier) => identifier.value),
  );

  const searchText = [
    input.title,
    input.description,
    input.catalogueCode,
    brand.label,
    category.label,
    input.manufacturer,
    input.subcategory,
    ...identifiers,
    ...refs,
  ]
    .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    .join(" ");

  return {
    contentId: input.contentId,
    catalogueCode: text(input.catalogueCode) || undefined,
    slug: input.slug,
    url: productUrl(locale, input.slug),
    locale,
    title: input.title,
    description: input.description,
    manufacturer: text(input.manufacturer) || undefined,
    subcategory: text(input.subcategory) || undefined,
    brand,
    category,
    images,
    documents,
    variants,
    hasVariants: variants.length > 0,
    refs,
    identifiers,
    sterilization: productSterilization,
    availability: productAvailability,
    regulatory: productRegulatory,
    baseSpecs,
    specs: variants[0]?.specs ?? baseSpecs,
    searchText,
  };
}

export function quotationCodes(product: Pick<CatalogueProduct, "catalogueCode" | "refs">): string[] {
  return [...new Set([product.catalogueCode, ...product.refs].map((value) => text(value)).filter(Boolean))];
}

export function catalogueFacets(products: CatalogueProduct[]): {
  brands: Option[];
  categories: Option[];
  sterilizations: Option[];
} {
  return {
    brands: uniqueOptions(products.map((product) => ({ value: product.brand.id, label: product.brand.label }))),
    categories: uniqueOptions(
      products.map((product) => ({ value: product.category.id, label: product.category.label })),
    ),
    sterilizations: uniqueOptions(products.flatMap((product) => product.sterilization)),
  };
}

export type CatalogueFilters = {
  query?: string;
  brand?: string;
  category?: string;
  sterilization?: string;
};

/** Pure filter used by the catalogue UI and unit tests. */
export function filterCatalogueProducts(
  products: CatalogueProduct[],
  filters: CatalogueFilters = {},
): CatalogueProduct[] {
  const query = filters.query ?? "";
  const brand = filters.brand ?? "";
  const category = filters.category ?? "";
  const sterilization = filters.sterilization ?? "";
  return products.filter(
    (product) =>
      matchesSearch(query, product.searchText) &&
      (!brand || product.brand.id === brand) &&
      (!category || product.category.id === category) &&
      (!sterilization || product.sterilization.some((method) => method.value === sterilization)),
  );
}

export const MAX_COMPARE_PRODUCTS = 3;

/** Select up to three unique known public products in the stored order. */
export function selectComparisonProducts(
  products: CatalogueProduct[],
  ids: unknown,
  max = MAX_COMPARE_PRODUCTS,
): CatalogueProduct[] {
  if (!Array.isArray(ids) || max <= 0) return [];
  const byId = new Map(products.map((product) => [product.contentId, product]));
  const seen = new Set<string>();
  const selected: CatalogueProduct[] = [];
  for (const id of ids) {
    if (typeof id !== "string" || seen.has(id)) continue;
    const product = byId.get(id);
    if (!product) continue;
    seen.add(id);
    selected.push(product);
    if (selected.length >= max) break;
  }
  return selected;
}

// ---------------------------------------------------------------------------
// Local quotation basket (non-personal data only)
// ---------------------------------------------------------------------------

export const MAX_BASKET_ITEMS = 30;
export const MAX_BASKET_QUANTITY = 999;

export type BasketItem = {
  productId: string;
  slug: string;
  locale: CatalogueLocale;
  title: string;
  catalogueCode?: string;
  variantRef?: string;
  variantLabel?: string;
  quantity: number;
};

export function basketItemKey(item: Pick<BasketItem, "productId" | "variantRef" | "variantLabel">): string {
  return `${item.productId}::${item.variantRef ?? ""}::${item.variantLabel ?? ""}`;
}

function safeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

function normalizeQuantity(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_BASKET_QUANTITY, Math.max(1, Math.floor(number)));
}

export function normalizeBasketItem(value: unknown): BasketItem | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const productId = safeText(record.productId, 120);
  const slug = safeText(record.slug, 200);
  const title = safeText(record.title, 240);
  const locale = record.locale === "en" ? "en" : record.locale === "fa" ? "fa" : undefined;
  if (!productId || !slug || !title || !locale) return undefined;
  const catalogueCode = safeText(record.catalogueCode, 120) || undefined;
  const variantRef = safeText(record.variantRef, 120) || undefined;
  const variantLabel = safeText(record.variantLabel, 160) || undefined;
  return {
    productId,
    slug,
    locale,
    title,
    ...(catalogueCode ? { catalogueCode } : {}),
    ...(variantRef ? { variantRef } : {}),
    ...(variantLabel ? { variantLabel } : {}),
    quantity: normalizeQuantity(record.quantity),
  };
}

export function normalizeBasket(value: unknown): BasketItem[] {
  if (!Array.isArray(value)) return [];
  const result: BasketItem[] = [];
  const seen = new Set<string>();
  for (const raw of value) {
    const item = normalizeBasketItem(raw);
    if (!item) continue;
    const key = basketItemKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
    if (result.length >= MAX_BASKET_ITEMS) break;
  }
  return result;
}

export function addBasketItem(state: BasketItem[], incoming: unknown): BasketItem[] {
  const current = normalizeBasket(state);
  const item = normalizeBasketItem(incoming);
  if (!item) return current;
  const key = basketItemKey(item);
  const existing = current.find((entry) => basketItemKey(entry) === key);
  if (existing) {
    return current.map((entry) =>
      basketItemKey(entry) === key
        ? { ...entry, quantity: Math.min(MAX_BASKET_QUANTITY, entry.quantity + item.quantity) }
        : entry,
    );
  }
  if (current.length >= MAX_BASKET_ITEMS) return current;
  return [...current, item];
}

export function setBasketQuantity(
  state: BasketItem[],
  key: string,
  quantity: number,
): BasketItem[] {
  const current = normalizeBasket(state);
  if (!Number.isFinite(quantity) || Math.floor(quantity) <= 0) {
    return removeBasketItem(current, key);
  }
  return current.map((item) =>
    basketItemKey(item) === key
      ? { ...item, quantity: Math.min(MAX_BASKET_QUANTITY, Math.max(1, Math.floor(quantity))) }
      : item,
  );
}

export function removeBasketItem(state: BasketItem[], key: string): BasketItem[] {
  return normalizeBasket(state).filter((item) => basketItemKey(item) !== key);
}

export function buildQuotationSummary(locale: CatalogueLocale, state: BasketItem[]): string {
  const items = normalizeBasket(state);
  const lines: string[] = [];
  if (locale === "fa") {
    lines.push("درخواست استعلام محصولات — نیکان آترین طب");
    lines.push("این فهرست فقط شامل اطلاعات محصول است و هیچ اطلاعات شخصی ندارد.");
    lines.push("");
    if (items.length === 0) {
      lines.push("فهرست استعلام خالی است.");
    } else {
      items.forEach((item, index) => {
        lines.push(`${index + 1}. ${item.title}`);
        if (item.catalogueCode) lines.push(`   کد: ${item.catalogueCode}`);
        if (item.variantLabel) lines.push(`   گونه: ${item.variantLabel}`);
        lines.push(`   تعداد: ${item.quantity}`);
      });
      lines.push("");
      lines.push("لطفاً این فهرست را از طریق مسیر تماس تأییدشده شرکت ارسال کنید.");
    }
  } else {
    lines.push("Product quotation request — Nikan Atrin Teb");
    lines.push("This list contains product information only and no personal information.");
    lines.push("");
    if (items.length === 0) {
      lines.push("The quotation list is empty.");
    } else {
      items.forEach((item, index) => {
        lines.push(`${index + 1}. ${item.title}`);
        if (item.catalogueCode) lines.push(`   Code: ${item.catalogueCode}`);
        if (item.variantLabel) lines.push(`   Variant: ${item.variantLabel}`);
        lines.push(`   Quantity: ${item.quantity}`);
      });
      lines.push("");
      lines.push("Please send this list through the company's approved contact channel.");
    }
  }
  return lines.join("\n");
}

export function serializeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
