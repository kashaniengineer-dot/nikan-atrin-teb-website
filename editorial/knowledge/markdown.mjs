// Safe, dependency-free Markdown renderer for the private offline
// Knowledge Center preview (PROMPT-024).
//
// It is intentionally limited to the structures used by the imported draft
// articles: headings (with stable anchors and TOC entries), paragraphs,
// blockquotes, unordered/ordered lists, tables (wrapped for horizontal
// scrolling), bold/italic/code, links and numbered reference citations.
// All text is escaped first; raw HTML is never passed through.

const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

const DEFAULT_LABELS = {
  fa: {
    headingAnchor: "پیوند به این بخش",
    tableLabel: "جدول قابل پیمایش افقی",
    citationLabel: "منبع",
  },
  en: {
    headingAnchor: "Link to this section",
    tableLabel: "Horizontally scrollable table",
    citationLabel: "Reference",
  },
};

/**
 * Separate numbered reference definitions from the article body.
 * Definitions are preserved verbatim (number, URL, quoted title).
 */
export function parseReferences(markdown) {
  const rawLines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  const references = [];
  const contentLines = [];
  for (const line of rawLines) {
    const match = line.match(/^\[(\d+)\]:\s+(\S+)(?:\s+"([\s\S]*)")?\s*$/);
    if (match) {
      references.push({
        number: Number(match[1]),
        url: match[2],
        title: (match[3] ?? "").trim(),
      });
    } else {
      contentLines.push(line);
    }
  }
  references.sort((a, b) => a.number - b.number);
  return { references, content: contentLines.join("\n") };
}

/** Plain text for headings (used in the table of contents). */
export function stripInlineMarkdown(value) {
  return String(value ?? "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

function createInlineRenderer(context) {
  const { referenceNumbers, labels } = context;
  const citeLabel = escapeHtml(labels.citationLabel);

  return (text) => {
    let value = escapeHtml(text);
    value = value.replace(/`([^`]+)`/g, "<code>$1</code>");
    value = value.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\)/g,
      (_match, label, url) => {
        if (/^https?:\/\//i.test(url)) {
          return `<a class="kn-ext-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
        }
        return `<a class="kn-ext-link" href="${url}">${label}</a>`;
      },
    );
    value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    value = value.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    value = value.replace(/\[(\d[\d\s,–\-]*)\](?!\()/g, (match, inner) => {
      const numbers = [...inner.matchAll(/\d+/g)].map((item) => Number(item[0]));
      if (numbers.length === 0) return match;
      if (!numbers.every((number) => referenceNumbers.has(number))) return match;
      const linked = inner.replace(
        /\d+/g,
        (number) =>
          `<a class="kn-cite" href="#ref-${number}" aria-label="${citeLabel} ${number}">${number}</a>`,
      );
      return `[${linked}]`;
    });
    return value;
  };
}

function parseTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function renderReferences(references, inline, labels) {
  const items = references.map((reference) => {
    const title = reference.title ? inline(reference.title) : escapeHtml(reference.url);
    return `<li class="kn-reference" id="ref-${reference.number}">
  <span class="kn-ref-num">[${reference.number}]</span>
  <span class="kn-ref-body">
    <a class="kn-ref-link" href="${escapeHtml(reference.url)}" target="_blank" rel="noopener noreferrer">${title}</a>
    <span class="kn-ref-url">${escapeHtml(reference.url)}</span>
  </span>
</li>`;
  });
  return `<ol class="kn-references" aria-label="${escapeHtml(labels.referencesLabel ?? "References")}">\n${items.join("\n")}\n</ol>`;
}

/**
 * Render an article body to safe HTML and collect headings for the TOC.
 * Returns { html, headings, references }.
 */
export function renderArticleBody(markdown, { locale = "fa", labels: labelOverrides = {} } = {}) {
  const isFa = locale !== "en";
  const labels = {
    ...(isFa ? DEFAULT_LABELS.fa : DEFAULT_LABELS.en),
    referencesLabel: isFa ? "فهرست منابع" : "Reference list",
    ...labelOverrides,
  };
  const { references, content } = parseReferences(markdown);
  const referenceNumbers = new Set(references.map((reference) => reference.number));
  const inline = createInlineRenderer({ referenceNumbers, labels });

  const lines = content.split("\n");
  const out = [];
  const headings = [];
  let headingIndex = 0;
  let paragraph = [];
  let list = { type: null, items: [] };
  let table = [];
  let quote = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    let html = "";
    let previousHardBreak = false;
    for (let index = 0; index < paragraph.length; index += 1) {
      const { text, hardBreak } = paragraph[index];
      if (index > 0) html += previousHardBreak ? "<br>\n" : " ";
      html += inline(text);
      previousHardBreak = hardBreak;
    }
    out.push(`<p>${html}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list.items.length) {
      const tag = list.type === "ol" ? "ol" : "ul";
      out.push(
        `<${tag} class="kn-list">${list.items
          .map((item) => `<li>${inline(item)}</li>`)
          .join("")}</${tag}>`,
      );
    }
    list = { type: null, items: [] };
  };
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((row) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(row));
    const cells = rows.map(parseTableRow);
    if (cells.length) {
      const [head, ...body] = cells;
      out.push(
        `<div class="kn-table-wrap" role="region" aria-label="${escapeHtml(labels.tableLabel)}" tabindex="0">\n<table class="kn-table">\n<thead><tr>${head
          .map((cell) => `<th scope="col">${inline(cell)}</th>`)
          .join("")}</tr></thead>\n<tbody>${body
          .map(
            (row) =>
              `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`,
          )
          .join("\n")}</tbody>\n</table>\n</div>`,
      );
    }
    table = [];
  };
  const flushQuote = () => {
    if (!quote.length) return;
    out.push(`<blockquote class="kn-blockquote"><p>${quote.map((line) => inline(line)).join(" ")}</p></blockquote>`);
    quote = [];
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushTable();
    flushQuote();
  };

  for (const line of lines) {
    if (/^\s*$/.test(line)) {
      flushAll();
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line)) {
      flushParagraph();
      flushList();
      flushQuote();
      table.push(line);
      continue;
    }
    if (table.length) flushTable();

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const rawText = heading[2];
      if (level >= 2 && level <= 4) {
        headingIndex += 1;
        const id = `sec-${headingIndex}`;
        const text = stripInlineMarkdown(rawText);
        headings.push({ id, text, level });
        out.push(
          `<h${level} id="${id}">${inline(rawText)}<a class="kn-heading-anchor" href="#${id}" aria-label="${escapeHtml(labels.headingAnchor)}">#</a></h${level}>`,
        );
      } else {
        out.push(`<h${level}>${inline(rawText)}</h${level}>`);
      }
      continue;
    }
    if (/^\s*---+\s*$/.test(line)) {
      flushAll();
      out.push('<hr class="kn-rule">');
      continue;
    }
    const quoteLine = line.match(/^>\s?(.*)$/);
    if (quoteLine) {
      flushParagraph();
      flushList();
      flushTable();
      quote.push(quoteLine[1]);
      continue;
    }
    if (quote.length) flushQuote();
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+\.\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      flushTable();
      flushQuote();
      const nextType = bullet ? "ul" : "ol";
      if (list.type && list.type !== nextType) flushList();
      list.type = nextType;
      list.items.push((bullet ?? numbered)[1]);
      continue;
    }
    flushList();
    paragraph.push({ text: line.trim(), hardBreak: /\s{2,}$/.test(line) });
  }
  flushAll();

  if (references.length) {
    out.push(renderReferences(references, inline, labels));
  }
  return { html: out.join("\n"), headings, references };
}
