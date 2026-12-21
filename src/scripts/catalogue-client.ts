import {
  MAX_BASKET_ITEMS,
  addBasketItem,
  basketItemKey,
  buildQuotationSummary,
  filterCatalogueProducts,
  normalizeBasket,
  normalizeBasketItem,
  removeBasketItem,
  selectComparisonProducts,
  setBasketQuantity,
  type BasketItem,
  type CatalogueLocale,
  type CatalogueProduct,
  type CatalogueVariant,
  type RegulatoryDisplay,
  type SpecRow,
} from "../lib/catalogue";
import { mailtoUrl, quotationMessage, quotationSubject, whatsappUrl } from "../lib/company";

const COMPARE_KEY = "nikan.catalogue.compare.v1";
const BASKET_KEY = "nikan.catalogue.quotation.v1";
const MAX_COMPARE = 3;

const MESSAGES = {
  fa: {
    resultCount: (visible: number, total: number) => `${visible} از ${total} محصول`,
    noMatches: "هیچ محصولی با فیلترهای انتخابی پیدا نشد.",
    compareFull: "حداکثر سه محصول را می‌توان مقایسه کرد.",
    compareSelected: (count: number) => `${count} محصول برای مقایسه انتخاب شده است.`,
    compareTitle: "مقایسه محصولات",
    compareEmpty: "هنوز محصولی برای مقایسه انتخاب نشده است.",
    compareClear: "پاک کردن مقایسه",
    compareOpen: "مشاهده مقایسه",
    brand: "برند",
    category: "دسته‌بندی",
    variants: "گونه‌ها و شناسه‌ها",
    specs: "مشخصات فنی",
    sterilization: "روش‌های استریلیزاسیون",
    availability: "دسترسی تجاری",
    regulatory: "تأیید مقرراتی",
    documents: "اسناد تأییدشده",
    country: "کشور ساخت",
    none: "—",
    addedToBasket: "به فهرست استعلام اضافه شد.",
    basketFull: "ظرفیت فهرست استعلام پر است.",
    basketTitle: "فهرست درخواست استعلام",
    basketEmpty: "فهرست استعلام خالی است. از صفحه محصولات یا جزئیات محصول، محصول را اضافه کنید.",
    quantity: "تعداد",
    remove: "حذف",
    clear: "پاک کردن فهرست",
    copy: "کپی متن درخواست",
    copied: "متن درخواست کپی شد.",
    copyFailed: "کپی خودکار ممکن نشد. متن را انتخاب و کپی کنید.",
    close: "بستن",
    decrease: "کاهش تعداد",
    increase: "افزایش تعداد",
    source: "منبع تأیید",
    selectVariant: "انتخاب گونه",
  },
  en: {
    resultCount: (visible: number, total: number) => `${visible} of ${total} products`,
    noMatches: "No product matches the selected filters.",
    compareFull: "You can compare up to three products.",
    compareSelected: (count: number) => `${count} product${count === 1 ? "" : "s"} selected for comparison.`,
    compareTitle: "Compare products",
    compareEmpty: "No product has been selected for comparison yet.",
    compareClear: "Clear comparison",
    compareOpen: "Open comparison",
    brand: "Brand",
    category: "Category",
    variants: "Variants and identifiers",
    specs: "Technical data",
    sterilization: "Sterilization methods",
    availability: "Commercial availability",
    regulatory: "Regulatory verification",
    documents: "Approved documents",
    country: "Country of manufacture",
    none: "—",
    addedToBasket: "Added to the quotation list.",
    basketFull: "The quotation list is full.",
    basketTitle: "Quotation request list",
    basketEmpty: "The quotation list is empty. Add a product from the catalogue or a product page.",
    quantity: "Quantity",
    remove: "Remove",
    clear: "Clear list",
    copy: "Copy request text",
    copied: "Request text copied.",
    copyFailed: "Automatic copy did not work. Select and copy the text manually.",
    close: "Close",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    source: "Verification source",
    selectVariant: "Select variant",
  },
} as const;

function localeOf(root: Element | null): CatalogueLocale {
  return root?.getAttribute("data-locale") === "en" ? "en" : "fa";
}

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  content?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function readStorage(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private mode. The in-memory state still works.
  }
}

function openDialog(dialog: HTMLDialogElement | null): void {
  if (!dialog) return;
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog: HTMLDialogElement | null): void {
  if (!dialog) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function initDialogs(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-dialog-close]").forEach((button) => {
    button.addEventListener("click", () => {
      closeDialog(button.closest("dialog"));
    });
  });
  document.querySelectorAll<HTMLDialogElement>("dialog[data-dialog]").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}

function announce(message: string): void {
  document.querySelectorAll<HTMLElement>("[data-quote-status]").forEach((status) => {
    status.textContent = message;
  });
  window.setTimeout(() => {
    document.querySelectorAll<HTMLElement>("[data-quote-status]").forEach((status) => {
      if (status.textContent === message) status.textContent = "";
    });
  }, 4500);
}

// ---------------------------------------------------------------------------
// Product detail: variant selection
// ---------------------------------------------------------------------------

function setVariantRow(root: Element, name: string, value: string): void {
  const field = root.querySelector<HTMLElement>(`[data-variant-field="${name}"]`);
  if (field) field.textContent = value;
  const row = root.querySelector<HTMLElement>(`[data-variant-row="${name}"]`);
  if (row) row.hidden = value.length === 0;
}

function setRegulatory(root: Element, regulatory: RegulatoryDisplay, dict: typeof MESSAGES.fa | typeof MESSAGES.en): void {
  const box = root.querySelector<HTMLElement>("[data-variant-regulatory]");
  if (!box) return;
  box.dataset.tone = regulatory.tone;
  box.dataset.state = regulatory.state;
  const label = box.querySelector<HTMLElement>("[data-regulatory-label]");
  if (label) label.textContent = regulatory.label;
  const chip = box.querySelector<HTMLElement>("[data-regulatory-chip]");
  if (chip) {
    chip.dataset.tone = regulatory.tone;
    chip.dataset.state = regulatory.state;
  }
  const detail = box.querySelector<HTMLElement>("[data-regulatory-detail]");
  if (detail) detail.textContent = regulatory.detail;
  const link = box.querySelector<HTMLAnchorElement>("[data-regulatory-link]");
  if (link) {
    if (regulatory.sourceUrl) {
      link.hidden = false;
      link.href = regulatory.sourceUrl;
      link.textContent = dict.source;
    } else {
      link.hidden = true;
      link.removeAttribute("href");
    }
  }
}

function renderSpecRows(tbody: Element, rows: SpecRow[]): void {
  tbody.replaceChildren();
  for (const row of rows) {
    const tr = make("tr");
    const th = make("th", undefined, row.label);
    th.setAttribute("scope", "row");
    tr.append(th, make("td", undefined, row.value));
    tbody.append(tr);
  }
}

function initProductDetail(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-product-detail]");
  roots.forEach((root) => {
    const script = document.getElementById("product-detail-data");
    if (!script || !script.textContent) return;
    let product: CatalogueProduct;
    try {
      product = JSON.parse(script.textContent) as CatalogueProduct;
    } catch {
      return;
    }
    const locale = localeOf(root);
    const dict = MESSAGES[locale];
    const select = root.querySelector<HTMLSelectElement>("[data-variant-select]");
    const addButton = root.querySelector<HTMLButtonElement>("[data-quote-add]");
    const tbody = root.querySelector<HTMLElement>("[data-variant-specs]");
    const variantName = root.querySelector<HTMLElement>("[data-variant-name]");
    const availabilityBox = root.querySelector<HTMLElement>("[data-variant-availability]");
    const placement = root.querySelector<HTMLElement>("[data-variant-placement]");

    const applyVariant = (index: number): void => {
      const variant: CatalogueVariant | undefined = product.variants.find(
        (item) => item.index === index,
      );
      const availability = variant?.availability ?? product.availability;
      const regulatory = variant?.regulatory ?? product.regulatory;

      setVariantRow(root, "ref", variant?.ref ?? "");
      setVariantRow(root, "gtin", variant?.gtin ?? "");
      setVariantRow(root, "irc", variant?.irc ?? "");
      setVariantRow(root, "imd", variant?.imd ?? "");
      setVariantRow(root, "country", variant?.countryOfManufacture ?? "");

      if (availabilityBox) {
        availabilityBox.dataset.state = availability.state;
        const label = availabilityBox.querySelector<HTMLElement>("[data-availability-label]");
        if (label) label.textContent = availability.label;
      }
      setRegulatory(root, regulatory, dict);
      if (tbody) renderSpecRows(tbody, variant?.specs ?? product.baseSpecs);
      if (variantName) variantName.textContent = variant?.label ?? "";
      if (addButton) {
        addButton.dataset.variantRef = variant?.ref ?? "";
        addButton.dataset.variantLabel = variant?.label ?? "";
      }
    };

    if (select) {
      select.addEventListener("change", () => {
        const index = Number.parseInt(select.value, 10);
        applyVariant(Number.isFinite(index) ? index : 0);
        if (placement) placement.textContent = "";
      });
      applyVariant(Number.parseInt(select.value, 10) || 0);
    }
  });
}

// ---------------------------------------------------------------------------
// Image gallery
// ---------------------------------------------------------------------------

function initGallery(): void {
  document.querySelectorAll<HTMLElement>("[data-gallery]").forEach((gallery) => {
    const main = gallery.querySelector<HTMLImageElement>("[data-gallery-main]");
    const caption = gallery.querySelector<HTMLElement>("[data-gallery-caption]");
    const thumbs = [...gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-x]")];
    if (!main || thumbs.length === 0) return;

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => {
        const src = thumb.dataset.gallerySrc;
        if (!src) return;
        main.src = src;
        main.alt = thumb.dataset.galleryAlt ?? main.alt;
        if (caption) {
          const nextCaption = thumb.dataset.galleryCaption ?? "";
          caption.textContent = nextCaption;
          caption.hidden = nextCaption.length === 0;
        }
        thumbs.forEach((item, itemIndex) => {
          const active = itemIndex === index;
          item.classList.toggle("is-active", active);
          if (active) item.setAttribute("aria-current", "true");
          else item.removeAttribute("aria-current");
        });
      });
    });
  });
}

// ---------------------------------------------------------------------------
// Quotation basket (localStorage, non-personal data only)
// ---------------------------------------------------------------------------

function initBasket(): void {
  const dialog = document.querySelector<HTMLDialogElement>("[data-basket-dialog]");
  const locale = localeOf(document.querySelector("[data-basket-locale]") ?? dialog);
  const dict = MESSAGES[locale];
  let basket: BasketItem[] = normalizeBasket(readStorage(BASKET_KEY));

  const summaryFor = (): string => buildQuotationSummary(locale, basket);

  const copyText = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall back to the selection-based copy below.
    }
    try {
      const area = make("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const legacyDocument = document as unknown as {
        execCommand?: (commandId: string) => boolean;
      };
      const ok = legacyDocument.execCommand?.("copy") ?? false;
      area.remove();
      return ok;
    } catch {
      return false;
    }
  };

  const renderBasket = (): void => {
    const list = dialog?.querySelector<HTMLElement>("[data-basket-list]");
    const empty = dialog?.querySelector<HTMLElement>("[data-basket-empty]");
    const summary = dialog?.querySelector<HTMLElement>("[data-basket-summary]");
    const summaryWrap = dialog?.querySelector<HTMLElement>("[data-basket-summary-wrap]");
    if (!dialog || !list || !empty) return;

    list.replaceChildren();
    for (const item of basket) {
      const key = basketItemKey(item);
      const li = make("li", "basket-item");
      li.dataset.basketKey = key;

      const info = make("div", "basket-item-info");
      const prefix = item.locale === "en" ? "/en" : "";
      const href = `${prefix}/products/${item.slug
        .split("/")
        .map((part) => encodeURIComponent(part))
        .join("/")}`;
      const link = make("a", "basket-item-title", item.title);
      link.href = href;
      info.append(link);
      if (item.catalogueCode) {
        info.append(
          make("span", "basket-item-variant", item.locale === "fa" ? `کد: ${item.catalogueCode}` : `Code: ${item.catalogueCode}`),
        );
      }
      if (item.variantLabel) info.append(make("span", "basket-item-variant", item.variantLabel));

      const controls = make("div", "basket-item-controls");
      const quantityLabel = make("label", "basket-quantity");
      quantityLabel.append(make("span", "sr-only", dict.quantity));
      const dec = make("button", "qty-btn", "−");
      dec.type = "button";
      dec.setAttribute("aria-label", dict.decrease);
      const input = make("input", "qty-input");
      input.type = "number";
      input.min = "1";
      input.max = "999";
      input.inputMode = "numeric";
      input.value = String(item.quantity);
      input.setAttribute("aria-label", `${dict.quantity}: ${item.title}`);
      const inc = make("button", "qty-btn", "+");
      inc.type = "button";
      inc.setAttribute("aria-label", dict.increase);
      quantityLabel.append(dec, input, inc);

      const remove = make("button", "text-btn basket-remove", dict.remove);
      remove.type = "button";
      controls.append(quantityLabel, remove);

      dec.addEventListener("click", () => {
        basket = setBasketQuantity(basket, key, item.quantity - 1);
        persist();
      });
      inc.addEventListener("click", () => {
        basket = setBasketQuantity(basket, key, item.quantity + 1);
        persist();
      });
      input.addEventListener("change", () => {
        basket = setBasketQuantity(basket, key, Number.parseInt(input.value, 10));
        persist();
      });
      remove.addEventListener("click", () => {
        basket = removeBasketItem(basket, key);
        persist();
      });

      li.append(info, controls);
      list.append(li);
    }

    list.hidden = basket.length === 0;
    empty.hidden = basket.length > 0;
    if (summary) summary.textContent = summaryFor();
    if (summaryWrap) summaryWrap.hidden = basket.length === 0;
    const requestText = basket.length > 0 ? summaryFor() : quotationMessage(locale);
    const whatsapp = dialog.querySelector<HTMLAnchorElement>("[data-basket-whatsapp]");
    if (whatsapp) whatsapp.href = whatsappUrl(requestText);
    const email = dialog.querySelector<HTMLAnchorElement>("[data-basket-email]");
    if (email) email.href = mailtoUrl(quotationSubject(locale), requestText);
  };

  const syncBasket = (): void => {
    const totalQuantity = basket.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll<HTMLElement>("[data-basket-count]").forEach((badge) => {
      badge.textContent = String(totalQuantity);
      badge.hidden = totalQuantity === 0;
    });
    renderBasket();
  };

  const persist = (): void => {
    writeStorage(BASKET_KEY, basket);
    syncBasket();
  };

  document.querySelectorAll<HTMLButtonElement>("[data-quote-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const dataset = button.dataset;
      const incoming = normalizeBasketItem({
        productId: dataset.productId,
        slug: dataset.slug,
        locale: dataset.locale,
        title: dataset.title,
        catalogueCode: dataset.catalogueCode || undefined,
        variantRef: dataset.variantRef || undefined,
        variantLabel: dataset.variantLabel || undefined,
        quantity: 1,
      });
      if (!incoming) return;
      const key = basketItemKey(incoming);
      const existed = basket.some((item) => basketItemKey(item) === key);
      if (!existed && basket.length >= MAX_BASKET_ITEMS) {
        announce(dict.basketFull);
        return;
      }
      basket = addBasketItem(basket, incoming);
      persist();
      announce(dict.addedToBasket);
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-basket-open]").forEach((button) => {
    button.addEventListener("click", () => {
      renderBasket();
      openDialog(dialog);
      const firstLink = dialog?.querySelector<HTMLElement>("[data-basket-list] a, [data-basket-copy]");
      firstLink?.focus();
    });
  });

  dialog?.querySelector<HTMLButtonElement>("[data-basket-clear]")?.addEventListener("click", () => {
    basket = [];
    persist();
  });

  dialog?.querySelector<HTMLButtonElement>("[data-basket-copy]")?.addEventListener("click", async () => {
    const status = dialog.querySelector<HTMLElement>("[data-basket-copy-status]");
    const ok = await copyText(summaryFor());
    if (status) status.textContent = ok ? dict.copied : dict.copyFailed;
  });

  syncBasket();
}

// ---------------------------------------------------------------------------
// Catalogue listing: search, filters, comparison
// ---------------------------------------------------------------------------

function variantTechnicalRows(
  variant: CatalogueVariant,
  dict: typeof MESSAGES.fa | typeof MESSAGES.en,
): SpecRow[] {
  const rows: SpecRow[] = [];
  if (variant.countryOfManufacture) {
    rows.push({ label: dict.country, value: variant.countryOfManufacture });
  }
  rows.push(...variant.dimensions, ...variant.attributes);
  if (rows.length === 0) {
    const technicalSpecs = variant.specs.filter(
      (row) =>
        !["REF", "GTIN", "IRC", "IMD", dict.availability, dict.regulatory, dict.sterilization].includes(row.label),
    );
    rows.push(...technicalSpecs);
  }
  if (rows.length === 0 && !variant.identifiers.length) {
    return [];
  }
  return rows;
}

function renderCompare(
  browser: Element,
  products: CatalogueProduct[],
  selectedIds: string[],
): void {
  const content = browser.querySelector<HTMLElement>("[data-compare-content]");
  if (!content) return;
  const locale = localeOf(browser);
  const dict = MESSAGES[locale];
  const selected = selectComparisonProducts(products, selectedIds);
  content.replaceChildren();
  if (selected.length === 0) {
    content.append(make("p", "compare-empty", dict.compareEmpty));
    return;
  }

  const wrap = make("div", "compare-table-wrap");
  const table = make("table", "compare-table");
  const thead = make("thead");
  const headRow = make("tr");
  const corner = make("th", "compare-corner");
  corner.setAttribute("scope", "col");
  headRow.append(corner);

  selected.forEach((product) => {
    const th = make("th");
    th.setAttribute("scope", "col");
    if (product.images[0]) {
      const image = make("img", "compare-thumb");
      image.src = product.images[0].url;
      image.alt = product.images[0].alt;
      image.loading = "lazy";
      th.append(image);
    }
    const link = make("a", "compare-product-link", product.title);
    link.href = product.url;
    th.append(link);
    headRow.append(th);
  });
  thead.append(headRow);
  table.append(thead);

  const tbody = make("tbody");
  const addRow = (label: string, render: (product: CatalogueProduct, cell: HTMLElement) => void): void => {
    const tr = make("tr");
    const th = make("th");
    th.setAttribute("scope", "row");
    th.textContent = label;
    tr.append(th);
    selected.forEach((product) => {
      const td = make("td");
      render(product, td);
      tr.append(td);
    });
    tbody.append(tr);
  };

  addRow(dict.brand, (product, cell) => {
    if (product.brand.href) {
      const link = make("a", undefined, product.brand.label);
      link.href = product.brand.href;
      cell.append(link);
    } else {
      cell.textContent = product.brand.label;
    }
  });
  addRow(dict.category, (product, cell) => {
    if (product.category.href) {
      const link = make("a", undefined, product.category.label);
      link.href = product.category.href;
      cell.append(link);
    } else {
      cell.textContent = product.category.label;
    }
  });
  addRow(dict.variants, (product, cell) => {
    if (product.variants.length === 0) {
      cell.textContent = dict.none;
      return;
    }
    product.variants.forEach((variant) => {
      const block = make("div", "compare-variant");
      block.append(make("strong", undefined, variant.label));
      if (variant.identifiers.length > 0) {
        block.append(
          make(
            "span",
            undefined,
            variant.identifiers
              .map((identifier) => `${identifier.label}: ${identifier.value}`)
              .join(locale === "fa" ? " · " : " · "),
          ),
        );
      }
      cell.append(block);
    });
  });
  addRow(dict.specs, (product, cell) => {
    if (product.variants.length === 0) {
      const ignoredLabels: string[] = [dict.availability, dict.regulatory];
      const rows = product.baseSpecs.filter((row) => !ignoredLabels.includes(row.label));
      if (rows.length === 0) {
        cell.textContent = dict.none;
        return;
      }
      const list = make("dl", "compare-specs");
      rows.forEach((row) => {
        list.append(make("dt", undefined, row.label), make("dd", undefined, row.value));
      });
      cell.append(list);
      return;
    }
    let found = false;
    product.variants.forEach((variant) => {
      const rows = variantTechnicalRows(variant, dict);
      if (rows.length === 0) return;
      found = true;
      const block = make("div", "compare-variant");
      block.append(make("strong", undefined, variant.label));
      const list = make("dl", "compare-specs");
      rows.forEach((row) => {
        list.append(make("dt", undefined, row.label), make("dd", undefined, row.value));
      });
      block.append(list);
      cell.append(block);
    });
    if (!found) cell.textContent = dict.none;
  });
  addRow(dict.sterilization, (product, cell) => {
    if (product.sterilization.length === 0) {
      cell.textContent = dict.none;
      return;
    }
    cell.append(
      make(
        "span",
        undefined,
        product.sterilization.map((method) => method.label).join(locale === "fa" ? "، " : ", "),
      ),
    );
  });
  addRow(dict.availability, (product, cell) => {
    const chip = make("span", "status-chip", product.availability.label);
    chip.dataset.state = product.availability.state;
    cell.append(chip);
  });
  addRow(dict.regulatory, (product, cell) => {
    const chip = make("span", "status-chip", product.regulatory.label);
    chip.dataset.tone = product.regulatory.tone;
    chip.dataset.state = product.regulatory.state;
    cell.append(chip, make("p", "compare-reg-detail", product.regulatory.detail));
  });
  addRow(dict.documents, (product, cell) => {
    if (product.documents.length === 0) {
      cell.textContent = dict.none;
      return;
    }
    const list = make("ul", "compare-documents");
    product.documents.forEach((document) => {
      const li = make("li");
      const link = make("a", undefined, document.title);
      link.href = document.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      li.append(link, make("span", undefined, ` (${document.typeLabel})`));
      list.append(li);
    });
    cell.append(list);
  });

  table.append(tbody);
  wrap.append(table);
  content.append(wrap);
}

function initCompare(browser: Element, products: CatalogueProduct[]): void {
  const bar = browser.querySelector<HTMLElement>("[data-compare-bar]");
  const dialog = browser.querySelector<HTMLDialogElement>("[data-compare-dialog]");
  const toggles = [...browser.querySelectorAll<HTMLInputElement>("[data-compare-toggle]")];
  if (!bar || !dialog || toggles.length === 0) return;
  const locale = localeOf(browser);
  const dict = MESSAGES[locale];
  const knownIds = new Set(products.map((product) => product.contentId));

  const stored = readStorage(COMPARE_KEY);
  let selectedIds: string[] = Array.isArray(stored)
    ? [...new Set(stored.filter((value): value is string => typeof value === "string" && knownIds.has(value)))].slice(0, MAX_COMPARE)
    : [];

  const count = bar.querySelector<HTMLElement>("[data-compare-count]");
  const status = browser.querySelector<HTMLElement>("[data-compare-status]");

  const save = (): void => {
    writeStorage(COMPARE_KEY, selectedIds);
  };

  const sync = (): void => {
    toggles.forEach((toggle) => {
      toggle.checked = toggle.value ? selectedIds.includes(toggle.value) : false;
    });
    bar.hidden = selectedIds.length === 0;
    if (count) count.textContent = String(selectedIds.length);
    if (status) {
      status.textContent = selectedIds.length > 0 ? dict.compareSelected(selectedIds.length) : "";
    }
    if (dialog.open) renderCompare(browser, products, selectedIds);
  };

  toggles.forEach((toggle) => {
    toggle.addEventListener("change", () => {
      const id = toggle.value;
      if (!id || !knownIds.has(id)) return;
      if (toggle.checked) {
        if (selectedIds.includes(id)) return;
        if (selectedIds.length >= MAX_COMPARE) {
          toggle.checked = false;
          if (status) status.textContent = dict.compareFull;
          return;
        }
        selectedIds = [...selectedIds, id];
      } else {
        selectedIds = selectedIds.filter((value) => value !== id);
      }
      save();
      sync();
    });
  });

  bar.querySelector<HTMLButtonElement>("[data-compare-clear]")?.addEventListener("click", () => {
    selectedIds = [];
    save();
    sync();
  });
  bar.querySelector<HTMLButtonElement>("[data-compare-open]")?.addEventListener("click", () => {
    renderCompare(browser, products, selectedIds);
    openDialog(dialog);
  });

  sync();
}

function initBrowser(browser: HTMLElement): void {
  const locale = localeOf(browser);
  const dict = MESSAGES[locale];
  const dataScript = browser.querySelector<HTMLScriptElement>("script[data-catalogue-data]");
  let products: CatalogueProduct[] = [];
  if (dataScript?.textContent) {
    try {
      const parsed = JSON.parse(dataScript.textContent) as { products?: CatalogueProduct[] };
      if (Array.isArray(parsed.products)) products = parsed.products;
    } catch {
      products = [];
    }
  }
  initCompare(browser, products);

  const form = browser.querySelector<HTMLFormElement>("[data-catalogue-filters]");
  const search = browser.querySelector<HTMLInputElement>("[data-catalogue-search]");
  const brand = browser.querySelector<HTMLSelectElement>("[data-filter-brand]");
  const category = browser.querySelector<HTMLSelectElement>("[data-filter-category]");
  const sterilization = browser.querySelector<HTMLSelectElement>("[data-filter-sterilization]");
  const reset = browser.querySelector<HTMLButtonElement>("[data-filter-reset]");
  const count = browser.querySelector<HTMLElement>("[data-result-count]");
  const empty = browser.querySelector<HTMLElement>("[data-catalogue-empty]");
  const list = browser.querySelector<HTMLElement>("[data-product-list]");
  const rows = [...browser.querySelectorAll<HTMLElement>("[data-product-row]")];

  form?.addEventListener("submit", (event) => event.preventDefault());

  const apply = (): void => {
    const query = search?.value ?? "";
    const brandValue = brand?.value ?? "";
    const categoryValue = category?.value ?? "";
    const sterilizationValue = sterilization?.value ?? "";
    const allowed = new Set(
      filterCatalogueProducts(products, {
        query,
        brand: brandValue,
        category: categoryValue,
        sterilization: sterilizationValue,
      }).map((product) => product.contentId),
    );
    let visible = 0;
    rows.forEach((row) => {
      const matches = allowed.has(row.dataset.productId ?? "");
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    if (count) count.textContent = dict.resultCount(visible, rows.length);
    if (empty) empty.hidden = visible !== 0 || rows.length === 0;
    if (list) list.hidden = rows.length > 0 && visible === 0;
  };

  search?.addEventListener("input", apply);
  brand?.addEventListener("change", apply);
  category?.addEventListener("change", apply);
  sterilization?.addEventListener("change", apply);
  reset?.addEventListener("click", () => {
    if (search) search.value = "";
    if (brand) brand.value = "";
    if (category) category.value = "";
    if (sterilization) sterilization.value = "";
    apply();
    search?.focus();
  });

  apply();
}

initDialogs();
initBasket();
initGallery();
initProductDetail();
document.querySelectorAll<HTMLElement>("[data-catalogue-browser]").forEach((browser) => {
  initBrowser(browser);
});
