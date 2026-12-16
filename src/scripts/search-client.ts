import {
  SEARCH_TYPES,
  nextResultIndex,
  primarySynonymTerm,
  relatedSynonymGroups,
  searchIndex,
  searchTypeLabel,
  shouldFocusSearch,
  type SearchIndex,
  type SearchLocale,
  type SearchOutcome,
  type SearchType,
} from "../lib/search";
import { SYNONYM_DISCLAIMER_EN, SYNONYM_DISCLAIMER_FA, getSynonymGroup } from "../lib/search-synonyms";
import { navigationCategoryById } from "../lib/search-navigation";

const MESSAGES = {
  fa: {
    loading: "در حال بارگذاری فهرست جست‌وجو…",
    indexError: "بارگذاری فهرست جست‌وجو ممکن نشد. صفحه را دوباره بارگذاری کنید.",
    count: (visible: number, total: number) => `${visible} نتیجه از ${total} مورد تأییدشده`,
    ready: (total: number) => `${total} مورد تأییدشده آماده جست‌وجو است.`,
    noneAvailable: "هنوز محتوای تأییدشده‌ای برای جست‌وجو وجود ندارد.",
    noResults:
      "نتیجه‌ای پیدا نشد. عبارت دیگری را امتحان کنید، فیلترها را بردارید یا یک موضوع علمی را انتخاب کنید.",
    relatedTermsLabel: "واژه‌های مرتبط جست‌وجو",
    relatedConceptsLabel: "مفاهیم مرتبط (جست‌وجوی جداگانه)",
    relatedSearchAria: (label: string) => `جست‌وجوی جداگانه برای ${label}`,
    allTypes: "همه",
  },
  en: {
    loading: "Loading the search index…",
    indexError: "The search index could not be loaded. Reload the page and try again.",
    count: (visible: number, total: number) => `${visible} of ${total} approved items`,
    ready: (total: number) => `${total} approved items are ready to search.`,
    noneAvailable: "No approved content is available for search yet.",
    noResults:
      "No result matches. Try another spelling, clear the filters or choose a scientific subject area.",
    relatedTermsLabel: "Related search terms",
    relatedConceptsLabel: "Related concepts (separate search)",
    relatedSearchAria: (label: string) => `Search separately for ${label}`,
    allTypes: "All",
  },
} as const;

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function parseType(value: string): SearchType | "" {
  return SEARCH_TYPES.some((type) => type.id === value) ? (value as SearchType) : "";
}

function parseDomain(value: string): string {
  return navigationCategoryById(value) ? value : "";
}

function initSearch(root: HTMLElement): void {
  const locale: SearchLocale = root.dataset.locale === "en" ? "en" : "fa";
  const dict = MESSAGES[locale];
  const indexUrl = root.dataset.indexUrl ?? "";

  const form = root.querySelector<HTMLFormElement>("[data-search-form]");
  const input = root.querySelector<HTMLInputElement>("[data-search-input]");
  const typeButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-search-type]")];
  const domainLinks = [...root.querySelectorAll<HTMLAnchorElement>("[data-search-domain]")];
  const topicButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-search-topic-query]")];
  const synonymPanel = root.querySelector<HTMLElement>("[data-search-synonyms]");
  const status = root.querySelector<HTMLElement>("[data-search-status]");
  const initial = root.querySelector<HTMLElement>("[data-search-initial]");
  const resultsRoot = root.querySelector<HTMLElement>("[data-search-results]");
  const empty = root.querySelector<HTMLElement>("[data-search-empty]");
  const emptyText = root.querySelector<HTMLElement>("[data-search-empty-text]");
  if (!input || !resultsRoot) return;

  const params = new URLSearchParams(window.location.search);
  const state = {
    query: params.get("q") ?? "",
    type: parseType(params.get("type") ?? ""),
    domain: parseDomain(params.get("domain") ?? ""),
  };
  input.value = state.query;

  let index: SearchIndex | undefined;
  let indexError = false;

  const setStatus = (message: string): void => {
    if (status) status.textContent = message;
  };

  const syncUrl = (): void => {
    try {
      const next = new URLSearchParams();
      const query = state.query.trim();
      if (query) next.set("q", query);
      if (state.type) next.set("type", state.type);
      if (state.domain) next.set("domain", state.domain);
      const search = next.toString();
      const url = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", url);
    } catch {
      // URL sync is an enhancement only.
    }
  };

  const reflectControls = (): void => {
    typeButtons.forEach((button) => {
      const active = (button.dataset.searchType ?? "") === state.type;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    domainLinks.forEach((link) => {
      const active = (link.dataset.searchDomain ?? "") === state.domain;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const renderSynonyms = (outcome: SearchOutcome): void => {
    if (!synonymPanel) return;
    synonymPanel.replaceChildren();
    if (outcome.synonym.groupIds.length === 0) {
      synonymPanel.hidden = true;
      return;
    }

    synonymPanel.hidden = false;
    synonymPanel.append(
      make(
        "h2",
        "search-synonyms-title",
        dict.relatedTermsLabel,
      ),
    );
    const termsList = make("ul", "search-synonym-terms");
    for (const term of outcome.synonym.expandedTerms) {
      const item = make("li", "search-synonym-term", term);
      termsList.append(item);
    }
    synonymPanel.append(termsList);

    for (const groupId of outcome.synonym.groupIds) {
      const group = getSynonymGroup(groupId);
      if (!group) continue;
      const note = locale === "fa" ? group.noteFa : group.noteEn;
      if (note) synonymPanel.append(make("p", "search-synonym-note", note));
    }
    synonymPanel.append(
      make(
        "p",
        "search-synonym-note search-synonym-disclaimer",
        locale === "fa" ? SYNONYM_DISCLAIMER_FA : SYNONYM_DISCLAIMER_EN,
      ),
    );

    const related = relatedSynonymGroups(state.query);
    if (related.length > 0) {
      const wrap = make("div", "search-related-concepts");
      wrap.append(make("p", "search-related-label", dict.relatedConceptsLabel));
      const list = make("ul", "search-related-list");
      for (const group of related) {
        const item = make("li");
        const label = locale === "fa" ? group.labelFa : group.labelEn;
        const button = make("button", "search-topic-btn", label);
        button.type = "button";
        button.setAttribute("aria-label", dict.relatedSearchAria(label));
        button.addEventListener("click", () => {
          state.query = primarySynonymTerm(group, locale);
          state.type = "";
          state.domain = "";
          input.value = state.query;
          apply();
          input.focus();
        });
        item.append(button);
        list.append(item);
      }
      wrap.append(list);
      synonymPanel.append(wrap);
    }
  };

  const renderResults = (outcome: SearchOutcome): void => {
    resultsRoot.replaceChildren();
    for (const group of outcome.groups) {
      const section = make("section", "search-group");
      const headingId = `search-group-${locale}-${group.type}`;
      section.setAttribute("aria-labelledby", headingId);
      const heading = make("h2", "search-group-title");
      heading.id = headingId;
      heading.append(
        document.createTextNode(searchTypeLabel(group.type, locale)),
        make("span", "search-group-count", String(group.results.length)),
      );
      const list = make("ul", "search-result-list");
      for (const result of group.results) {
        const record = result.record;
        const item = make("li", "search-result-item");
        const link = make("a", "search-result");
        link.href = record.url;
        link.dataset.searchResult = "";
        link.dataset.resultType = record.type;
        link.append(make("span", "search-result-title", record.title));
        if (record.description) {
          link.append(make("span", "search-result-desc", record.description));
        }
        if (record.identifier) {
          const meta = make("span", "search-result-meta");
          meta.append(make("span", "mono", record.identifier));
          link.append(meta);
        }
        item.append(link);
        list.append(item);
      }
      section.append(heading, list);
      resultsRoot.append(section);
    }
  };

  const apply = (): void => {
    reflectControls();
    if (!index) {
      if (indexError) setStatus(dict.indexError);
      else setStatus(dict.loading);
      return;
    }

    const total = index.total;
    if (total === 0) {
      resultsRoot.replaceChildren();
      if (initial) initial.hidden = true;
      if (empty) empty.hidden = false;
      if (emptyText) emptyText.textContent = dict.noneAvailable;
      setStatus(dict.noneAvailable);
      renderSynonyms(searchIndex(index, state));
      syncUrl();
      return;
    }

    const outcome = searchIndex(index, state);
    const hasConstraint =
      state.query.trim().length > 0 || Boolean(state.type) || Boolean(state.domain);

    renderSynonyms(outcome);

    if (!hasConstraint) {
      resultsRoot.replaceChildren();
      if (initial) initial.hidden = false;
      if (empty) empty.hidden = true;
      setStatus(dict.ready(total));
      syncUrl();
      return;
    }

    if (initial) initial.hidden = true;
    renderResults(outcome);
    if (empty) empty.hidden = outcome.results.length !== 0;
    if (emptyText) emptyText.textContent = dict.noResults;
    setStatus(dict.count(outcome.results.length, total));
    syncUrl();
  };

  const resultLinks = (): HTMLAnchorElement[] => [
    ...resultsRoot.querySelectorAll<HTMLAnchorElement>("a[data-search-result]"),
  ];

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    state.query = input.value;
    apply();
  });

  input.addEventListener("input", () => {
    state.query = input.value;
    apply();
  });

  typeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = parseType(button.dataset.searchType ?? "");
      state.type = state.type === value ? "" : value;
      apply();
    });
  });

  domainLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const value = parseDomain(link.dataset.searchDomain ?? "");
      state.domain = state.domain === value ? "" : value;
      apply();
    });
  });

  topicButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.query = button.dataset.searchTopicQuery ?? "";
      state.type = "";
      state.domain = "";
      input.value = state.query;
      apply();
      input.focus();
    });
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null;
    if (
      shouldFocusSearch(event, target?.tagName, Boolean(target?.isContentEditable))
    ) {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && input.value.length > 0) {
      event.preventDefault();
      state.query = "";
      input.value = "";
      apply();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = resultLinks();
    if (links.length === 0) return;
    event.preventDefault();
    const next = nextResultIndex(-1, links.length, event.key);
    if (next !== undefined) links[next]?.focus();
  });

  resultsRoot.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const links = resultLinks();
    if (links.length === 0) return;
    const current =
      event.target instanceof Element
        ? links.indexOf(event.target.closest<HTMLAnchorElement>("a[data-search-result]") as HTMLAnchorElement)
        : -1;
    const next = nextResultIndex(current, links.length, event.key);
    if (next === undefined) return;
    event.preventDefault();
    links[next]?.focus();
  });

  const loadIndex = async (): Promise<void> => {
    if (!indexUrl) {
      indexError = true;
      apply();
      return;
    }
    try {
      const response = await fetch(indexUrl);
      if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
      const data = (await response.json()) as SearchIndex;
      if (!data || !Array.isArray(data.records) || typeof data.total !== "number") {
        throw new Error("Search index payload is invalid");
      }
      index = data;
      indexError = false;
      apply();
    } catch {
      indexError = true;
      apply();
    }
  };

  reflectControls();
  apply();
  void loadIndex();
}

document.querySelectorAll<HTMLElement>("[data-search-experience]").forEach((root) => {
  initSearch(root);
});
