export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbList(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function organizationSchema(name: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
  };
}

export function articleSchema(input: {
  headline: string;
  description?: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  author?: string;
  locale: "fa" | "en";
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: input.url,
    inLanguage: input.locale === "fa" ? "fa" : "en",
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: input.author ? { "@type": "Person", name: input.author } : undefined,
  };
}

export function productSchema(input: {
  name: string;
  description?: string;
  url: string;
  brand?: string;
  locale: "fa" | "en";
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: input.url,
    brand: input.brand ? { "@type": "Brand", name: input.brand } : undefined,
  };
}
