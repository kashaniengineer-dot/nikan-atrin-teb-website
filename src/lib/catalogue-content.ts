import { entrySlug, getPublicCollection, publicAssets } from "./public-content";
import {
  buildCatalogueProduct,
  buildLookup,
  catalogueFacets,
  type CatalogueLocale,
  type CatalogueProduct,
  type LabelLookup,
  type RawProductInput,
} from "./catalogue";

type ProductEntry = {
  id?: string;
  data: Record<string, any>;
};

export type CatalogueBundle = {
  locale: CatalogueLocale;
  products: CatalogueProduct[];
  brandLookup: LabelLookup;
  categoryLookup: LabelLookup;
  facets: ReturnType<typeof catalogueFacets>;
};

async function loadBrandLookup(locale: CatalogueLocale): Promise<LabelLookup> {
  const brands = await getPublicCollection("brands", locale);
  const base = locale === "fa" ? "/brands" : "/en/brands";
  return buildLookup(
    brands.map((brand) => {
      const slug = entrySlug(brand);
      return {
        keys: [brand.data.contentId, slug, brand.id, brand.data.name],
        id: brand.data.contentId,
        label: brand.data.name,
        href: `${base}/${slug}/`,
      };
    }),
  );
}

async function loadCategoryLookup(locale: CatalogueLocale): Promise<LabelLookup> {
  const categories = await getPublicCollection("categories", locale);
  const base = locale === "fa" ? "/categories" : "/en/categories";
  return buildLookup(
    categories.map((category) => {
      const slug = entrySlug(category);
      return {
        keys: [category.data.contentId, slug, category.id, category.data.name],
        id: category.data.contentId,
        label: category.data.name,
        href: `${base}/${slug}/`,
      };
    }),
  );
}

export function rawProductFromEntry(entry: ProductEntry): RawProductInput {
  const data = entry.data;
  return {
    contentId: data.contentId,
    catalogueCode: data.catalogueCode,
    slug: entrySlug(entry),
    title: data.title,
    description: data.description,
    brand: data.brand,
    category: data.category,
    manufacturer: data.manufacturer,
    subcategory: data.subcategory,
    variants: Array.isArray(data.variants) ? data.variants : [],
    images: publicAssets(data.images),
    documents: publicAssets(data.documents),
    commercialAvailability: data.commercialAvailability,
    regulatoryVerification: data.regulatoryVerification,
  };
}

export async function getCatalogue(locale: CatalogueLocale): Promise<CatalogueBundle> {
  const [entries, brandLookup, categoryLookup] = await Promise.all([
    getPublicCollection("products", locale),
    loadBrandLookup(locale),
    loadCategoryLookup(locale),
  ]);

  const products = (entries as ProductEntry[]).map((entry) =>
    buildCatalogueProduct(locale, rawProductFromEntry(entry), brandLookup, categoryLookup),
  );

  return {
    locale,
    products,
    brandLookup,
    categoryLookup,
    facets: catalogueFacets(products),
  };
}

export function findCatalogueProduct(
  products: CatalogueProduct[],
  entry: ProductEntry,
): CatalogueProduct | undefined {
  const slug = entrySlug(entry);
  return products.find(
    (product) => product.contentId === entry.data.contentId && product.slug === slug,
  );
}

export async function getCatalogueProduct(
  locale: CatalogueLocale,
  entry: ProductEntry,
): Promise<CatalogueProduct> {
  const [entries, brandLookup, categoryLookup] = await Promise.all([
    getPublicCollection("products", locale),
    loadBrandLookup(locale),
    loadCategoryLookup(locale),
  ]);
  const match = (entries as ProductEntry[]).find((item) => item.id === entry.id);
  const raw = rawProductFromEntry(match ?? entry);
  return buildCatalogueProduct(locale, raw, brandLookup, categoryLookup);
}

export function productMatchesCategory(
  product: CatalogueProduct,
  entry: { id?: string; data: { contentId?: string; name?: string } },
): boolean {
  const keys = [entry.data.contentId, entry.data.name, entry.id, entrySlug(entry)]
    .filter((value): value is string => typeof value === "string" && value.length > 0);
  return keys.includes(product.category.id);
}

export function productMatchesBrand(
  product: CatalogueProduct,
  entry: { id?: string; data: { contentId?: string; name?: string } },
): boolean {
  const keys = [entry.data.contentId, entry.data.name, entry.id, entrySlug(entry)]
    .filter((value): value is string => typeof value === "string" && value.length > 0);
  return keys.includes(product.brand.id);
}
