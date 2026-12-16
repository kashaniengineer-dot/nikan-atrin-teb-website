import {
  filterArticleSummaries,
  filterGlossaryTerms,
  filterStandards,
  type KnowledgeArticleSummary,
  type KnowledgeGlossaryTerm,
  type KnowledgeLocale,
  type KnowledgeStandard,
} from "../lib/knowledge";

const MESSAGES = {
  fa: {
    articleCount: (visible: number, total: number) => `${visible} از ${total} مقاله`,
    standardsCount: (visible: number, total: number) => `${visible} از ${total} استاندارد`,
    glossaryCount: (visible: number, total: number) => `${visible} از ${total} واژه`,
    copied: "ارجاع کپی شد.",
    copyFailed: "کپی خودکار ممکن نشد. متن را انتخاب و کپی کنید.",
  },
  en: {
    articleCount: (visible: number, total: number) => `${visible} of ${total} articles`,
    standardsCount: (visible: number, total: number) => `${visible} of ${total} standards`,
    glossaryCount: (visible: number, total: number) => `${visible} of ${total} terms`,
    copied: "Citation copied.",
    copyFailed: "Automatic copy did not work. Select and copy the text manually.",
  },
} as const;

function localeOf(element: Element | null): KnowledgeLocale {
  return element?.getAttribute("data-locale") === "en" ||
    element?.getAttribute("data-article-locale") === "en"
    ? "en"
    : "fa";
}

function readData<T>(root: Element, selector: string): T | undefined {
  const script = root.querySelector<HTMLScriptElement>(selector);
  if (!script?.textContent) return undefined;
  try {
    return JSON.parse(script.textContent) as T;
  } catch {
    return undefined;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the selection-based copy below.
  }
  try {
    const area = document.createElement("textarea");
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
}

// ---------------------------------------------------------------------------
// Article reading experience: citation copy and TOC highlight
// ---------------------------------------------------------------------------

function initCitationCopy(): void {
  document.querySelectorAll<HTMLElement>("[data-article-reader]").forEach((reader) => {
    const button = reader.querySelector<HTMLButtonElement>("[data-citation-copy]");
    const text = reader.querySelector<HTMLElement>("[data-citation-text]");
    const status = reader.querySelector<HTMLElement>("[data-citation-status]");
    if (!button || !text) return;
    const locale = localeOf(reader);
    const dict = MESSAGES[locale];
    button.addEventListener("click", async () => {
      const ok = await copyText(text.textContent ?? "");
      if (status) {
        status.textContent = ok ? dict.copied : dict.copyFailed;
        window.setTimeout(() => {
          if (status.textContent === (ok ? dict.copied : dict.copyFailed)) status.textContent = "";
        }, 4500);
      }
    });
  });
}

function initTocHighlight(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]")];
  if (links.length === 0 || typeof IntersectionObserver === "undefined") return;

  const setActive = (id: string): void => {
    links.forEach((link) => {
      const active = link.dataset.tocLink === id;
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const targets = links
    .map((link) => document.getElementById(link.dataset.tocLink ?? ""))
    .filter((target): target is HTMLElement => Boolean(target));
  if (targets.length === 0) return;

  const visible = new Map<string, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (entry.isIntersecting) visible.set(id, entry.boundingClientRect.top);
        else visible.delete(id);
      }
      if (visible.size === 0) return;
      const first = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
      if (first) setActive(first[0]);
    },
    { rootMargin: "-96px 0px -65% 0px", threshold: [0, 1] },
  );
  targets.forEach((target) => observer.observe(target));
  setActive(targets[0].id);
}

// ---------------------------------------------------------------------------
// Article directory: search and topic filter
// ---------------------------------------------------------------------------

function initArticleDirectory(root: HTMLElement): void {
  const locale = localeOf(root);
  const dict = MESSAGES[locale];
  const payload = readData<{ articles?: KnowledgeArticleSummary[] }>(root, "[data-article-data]");
  const articles = Array.isArray(payload?.articles) ? payload.articles : [];
  const form = root.querySelector<HTMLFormElement>("[data-article-filters]");
  const search = root.querySelector<HTMLInputElement>("[data-article-search]");
  const topic = root.querySelector<HTMLSelectElement>("[data-article-topic]");
  const reset = root.querySelector<HTMLButtonElement>("[data-article-reset]");
  const count = root.querySelector<HTMLElement>("[data-article-count]");
  const empty = root.querySelector<HTMLElement>("[data-article-empty]");
  const rows = [...root.querySelectorAll<HTMLElement>("[data-article-row]")];
  if (rows.length === 0) return;

  form?.addEventListener("submit", (event) => event.preventDefault());

  const apply = (): void => {
    const allowed = new Set(
      filterArticleSummaries(articles, {
        query: search?.value ?? "",
        topic: topic?.value ?? "",
      }).map((article) => article.contentId),
    );
    let visible = 0;
    rows.forEach((row) => {
      const matches = allowed.has(row.dataset.articleId ?? "");
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    if (count) count.textContent = dict.articleCount(visible, rows.length);
    if (empty) empty.hidden = visible !== 0;
    const list = root.querySelector<HTMLElement>("[data-article-list]");
    if (list) list.hidden = visible === 0;
  };

  search?.addEventListener("input", apply);
  topic?.addEventListener("change", apply);
  reset?.addEventListener("click", () => {
    if (search) search.value = "";
    if (topic) topic.value = "";
    apply();
    search?.focus();
  });

  apply();
}

// ---------------------------------------------------------------------------
// Standards library: search by number/title/organization, filters
// ---------------------------------------------------------------------------

function initStandardsBrowser(root: HTMLElement): void {
  const locale = localeOf(root);
  const dict = MESSAGES[locale];
  const payload = readData<{ standards?: KnowledgeStandard[] }>(root, "[data-standards-data]");
  const standards = Array.isArray(payload?.standards) ? payload.standards : [];
  const form = root.querySelector<HTMLFormElement>("[data-standards-filters]");
  const search = root.querySelector<HTMLInputElement>("[data-standards-search]");
  const organization = root.querySelector<HTMLSelectElement>("[data-standards-organization]");
  const topic = root.querySelector<HTMLSelectElement>("[data-standards-topic]");
  const status = root.querySelector<HTMLSelectElement>("[data-standards-status]");
  const reset = root.querySelector<HTMLButtonElement>("[data-standards-reset]");
  const count = root.querySelector<HTMLElement>("[data-standards-count]");
  const empty = root.querySelector<HTMLElement>("[data-standards-empty]");
  const list = root.querySelector<HTMLElement>("[data-standards-list]");
  const rows = [...root.querySelectorAll<HTMLElement>("[data-standard-row]")];
  if (rows.length === 0) return;

  form?.addEventListener("submit", (event) => event.preventDefault());

  const apply = (): void => {
    const allowed = new Set(
      filterStandards(standards, {
        query: search?.value ?? "",
        organization: organization?.value ?? "",
        topic: topic?.value ?? "",
        status: status?.value ?? "",
      }).map((standard) => standard.contentId),
    );
    let visible = 0;
    rows.forEach((row) => {
      const matches = allowed.has(row.dataset.standardId ?? "");
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    if (count) count.textContent = dict.standardsCount(visible, rows.length);
    if (empty) empty.hidden = visible !== 0;
    if (list) list.hidden = visible === 0;
  };

  search?.addEventListener("input", apply);
  organization?.addEventListener("change", apply);
  topic?.addEventListener("change", apply);
  status?.addEventListener("change", apply);
  reset?.addEventListener("click", () => {
    if (search) search.value = "";
    if (organization) organization.value = "";
    if (topic) topic.value = "";
    if (status) status.value = "";
    apply();
    search?.focus();
  });

  apply();
}

// ---------------------------------------------------------------------------
// Glossary: normalized search and alphabetical navigation
// ---------------------------------------------------------------------------

function initGlossaryBrowser(root: HTMLElement): void {
  const locale = localeOf(root);
  const dict = MESSAGES[locale];
  const payload = readData<{ terms?: KnowledgeGlossaryTerm[] }>(root, "[data-glossary-data]");
  const terms = Array.isArray(payload?.terms) ? payload.terms : [];
  const form = root.querySelector<HTMLFormElement>("[data-glossary-filters]");
  const search = root.querySelector<HTMLInputElement>("[data-glossary-search]");
  const reset = root.querySelector<HTMLButtonElement>("[data-glossary-reset]");
  const count = root.querySelector<HTMLElement>("[data-glossary-count]");
  const empty = root.querySelector<HTMLElement>("[data-glossary-empty]");
  const list = root.querySelector<HTMLElement>("[data-glossary-list]");
  const rows = [...root.querySelectorAll<HTMLElement>("[data-glossary-row]")];
  const letters = [...root.querySelectorAll<HTMLButtonElement>("[data-glossary-letter]")];
  if (rows.length === 0) return;

  let activeLetter = "";
  form?.addEventListener("submit", (event) => event.preventDefault());

  const setActiveLetter = (letter: string): void => {
    activeLetter = letter;
    letters.forEach((button) => {
      const active = (button.dataset.glossaryLetter ?? "") === letter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  const apply = (): void => {
    const allowed = new Set(
      filterGlossaryTerms(terms, {
        query: search?.value ?? "",
        letter: activeLetter,
      }).map((term) => term.contentId),
    );
    let visible = 0;
    rows.forEach((row) => {
      const matches = allowed.has(row.dataset.glossaryId ?? "");
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    if (count) count.textContent = dict.glossaryCount(visible, rows.length);
    if (empty) empty.hidden = visible !== 0;
    if (list) list.hidden = visible === 0;
  };

  search?.addEventListener("input", apply);
  letters.forEach((button) => {
    button.addEventListener("click", () => {
      setActiveLetter(button.dataset.glossaryLetter ?? "");
      apply();
    });
  });
  reset?.addEventListener("click", () => {
    if (search) search.value = "";
    setActiveLetter("");
    apply();
    search?.focus();
  });

  apply();
}

initCitationCopy();
initTocHighlight();
document.querySelectorAll<HTMLElement>("[data-article-directory]").forEach(initArticleDirectory);
document.querySelectorAll<HTMLElement>("[data-standards-browser]").forEach(initStandardsBrowser);
document.querySelectorAll<HTMLElement>("[data-glossary-browser]").forEach(initGlossaryBrowser);
