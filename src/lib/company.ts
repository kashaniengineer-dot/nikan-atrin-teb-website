export const company = {
  nameFa: "نیکان آترین طب",
  nameEn: "NIKAN ATRIN TEB",
  establishedFa: "۱۳۹۵",
  establishedEn: "1395 Solar Hijri",
  domain: "https://nikanatrinteb.ir",
  phone: "+982188888235",
  phoneDisplayFa: "۰۲۱ ۸۸۸۸۸۲۳۵",
  phoneDisplayEn: "+98 21 8888 8235",
  email: "info@nikanatrinteb.ir",
  whatsapp: "+989122864678",
  whatsappDisplayFa: "۰۹۱۲ ۲۸۶ ۴۶۷۸",
  whatsappDisplayEn: "+98 912 286 4678",
  addressFa: "تهران، شهرک غرب، بلوار مهستان، کوچه هوافضا، پژوهشگاه هوافضا",
  addressEn: "Aerospace Research Institute, Aerospace Alley, Mahestan Boulevard, Shahrak-e Gharb, Tehran, Iran",
  salesModelFa: "فروش بر اساس استعلام قیمت",
  salesModelEn: "Request for quotation",
  hostingProvider: "NetAfraz",
} as const;

export const telHref = `tel:${company.phone}`;

export function whatsappUrl(message: string): string {
  const digits = company.whatsapp.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function mailtoUrl(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString();
  return `mailto:${company.email}${query ? `?${query}` : ""}`;
}

export interface QuotationTarget {
  title: string;
  codes?: string[];
}

export function quotationMessage(locale: "fa" | "en", target?: QuotationTarget): string {
  if (!target) {
    return locale === "fa"
      ? `سلام، از ${company.nameFa} درباره محصولات بخش استریل بیمارستانی درخواست قیمت دارم.`
      : `Hello, I would like a quotation from ${company.nameEn} for sterile processing supplies.`;
  }
  const codes = (target.codes ?? []).map((code) => code.trim()).filter(Boolean);
  if (locale === "fa") {
    const codePart = codes.length > 0 ? ` (کد: ${codes.join("، ")})` : "";
    return `سلام، از ${company.nameFa} برای محصول «${target.title}»${codePart} درخواست قیمت دارم.`;
  }
  const codePart = codes.length > 0 ? ` (code: ${codes.join(", ")})` : "";
  return `Hello, I would like a quotation from ${company.nameEn} for "${target.title}"${codePart}.`;
}

export function quotationSubject(locale: "fa" | "en", target?: QuotationTarget): string {
  if (!target) {
    return locale === "fa" ? "درخواست قیمت محصولات" : "Quotation request";
  }
  const codes = (target.codes ?? []).map((code) => code.trim()).filter(Boolean);
  return locale === "fa"
    ? `درخواست قیمت: ${target.title}${codes.length > 0 ? ` (${codes.join("، ")})` : ""}`
    : `Quotation request: ${target.title}${codes.length > 0 ? ` (${codes.join(", ")})` : ""}`;
}
