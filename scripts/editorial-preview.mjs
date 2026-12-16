import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { parse as parseYaml } from "yaml";

// Private local editorial preview for the company owner.
// It reads real draft records from src/content and writes a separate HTML
// folder (.editorial-preview/) that is never part of the public Astro build,
// the dist output, search indexes or sitemaps. It must only be served on
// localhost.

const root = process.cwd();
const outputDir = path.resolve(root, ".editorial-preview");
const contentRoot = path.resolve(root, "src/content");
const serve = process.argv.includes("--serve");
const port = Number(process.env.EDITORIAL_PREVIEW_PORT || 4174);

const COLLECTIONS = [
  { key: "products", title: "محصولات (پیش‌نویس)", singular: "محصول" },
  { key: "articles", title: "مقالات علمی (پیش‌نویس)", singular: "مقاله" },
  { key: "brands", title: "برندها (پیش‌نویس)", singular: "برند" },
  { key: "categories", title: "دسته‌بندی‌ها (پیش‌نویس)", singular: "دسته‌بندی" },
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readEntries(collectionKey) {
  const base = path.join(contentRoot, collectionKey);
  if (!fs.existsSync(base)) return [];
  const entries = [];
  const walk = (dir) => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        walk(full);
        continue;
      }
      if (!item.name.endsWith(".md")) continue;
      const raw = fs.readFileSync(full, "utf8");
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      if (!match) continue;
      let data;
      try {
        data = parseYaml(match[1]) ?? {};
      } catch (error) {
        data = { parseError: String(error) };
      }
      const relative = path.relative(contentRoot, full).replace(/\\/g, "/");
      entries.push({
        relative,
        data,
        body: match[2] ?? "",
        slug: item.name.replace(/\.md$/, ""),
      });
    }
  };
  walk(base);
  return entries.sort((a, b) => a.relative.localeCompare(b.relative));
}

// Small, safe Markdown subset renderer for local review only. All text is
// escaped first; raw HTML in content is never passed through.
function renderMarkdown(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let paragraph = [];
  let list = [];
  let table = [];

  const inline = (text) =>
    escapeHtml(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  const flushParagraph = () => {
    if (paragraph.length) {
      out.push(`<p>${inline(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
      list = [];
    }
  };
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((row) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(row));
    const cells = rows.map((row) =>
      row
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    );
    if (cells.length) {
      const [head, ...body] = cells;
      out.push(
        `<div class="table-wrap"><table><thead><tr>${head
          .map((cell) => `<th>${inline(cell)}</th>`)
          .join("")}</tr></thead><tbody>${body
          .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`,
      );
    }
    table = [];
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushTable();
  };

  for (const line of lines) {
    if (/^\s*$/.test(line)) {
      flushAll();
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line)) {
      flushParagraph();
      flushList();
      table.push(line);
      continue;
    }
    if (table.length) flushTable();
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushAll();
      const level = heading[1].length + 1;
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    const listItem = line.match(/^\s*[-*]\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      list.push(listItem[1]);
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  flushAll();
  return out.join("\n");
}

const STYLE = `
:root { color-scheme: light; --ink:#1a252c; --muted:#5b6a73; --line:#dbe2e6; --paper:#f7f9fa; --accent:#0e6b6f; --warn:#8a2c1c; --warn-bg:#fdf0ec; }
* { box-sizing: border-box; }
body { margin:0; font-family: Tahoma, "Segoe UI", sans-serif; line-height:1.8; color:var(--ink); background:var(--paper); direction:rtl; }
.banner { background:var(--warn); color:#fff; padding:10px 20px; font-size:14px; text-align:center; }
main { max-width: 960px; margin: 0 auto; padding: 28px 20px 60px; }
header.masthead { border-bottom:2px solid var(--ink); padding-bottom:16px; margin-bottom:24px; }
h1 { margin:0 0 6px; font-size:28px; letter-spacing:-0.01em; }
h2 { font-size:21px; margin:32px 0 12px; border-bottom:1px solid var(--line); padding-bottom:6px; }
h3 { font-size:18px; margin:22px 0 8px; }
a { color:var(--accent); text-decoration:none; }
a:hover { text-decoration:underline; }
.eyebrow { color:var(--muted); font-size:12px; letter-spacing:0.08em; }
.lead { color:var(--muted); max-width:70ch; }
.card { background:#fff; border:1px solid var(--line); border-radius:8px; padding:18px 20px; margin:12px 0; }
.meta { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:10px 18px; margin:14px 0; }
.meta dt { font-size:12px; color:var(--muted); margin:0; }
.meta dd { margin:2px 0 0; font-size:14px; word-break:break-word; }
.badge { display:inline-block; border:1px solid var(--line); border-radius:999px; padding:2px 10px; font-size:12px; color:var(--muted); margin-inline-end:6px; }
.badge--draft { border-color:#e2b6aa; color:var(--warn); background:var(--warn-bg); }
.notice { background:var(--warn-bg); border:1px solid #e2b6aa; color:var(--warn); padding:12px 16px; border-radius:8px; margin:18px 0; }
.article-body { background:#fff; border:1px solid var(--line); border-radius:8px; padding:24px 28px; max-width:75ch; }
.article-body h2, .article-body h3, .article-body h4 { border:0; }
.table-wrap { overflow-x:auto; }
table { border-collapse:collapse; width:100%; margin:16px 0; font-size:14px; }
th, td { border:1px solid var(--line); padding:8px 10px; text-align:start; }
th { background:var(--paper); }
code { background:var(--paper); padding:1px 5px; border-radius:4px; direction:ltr; display:inline-block; }
.ltr { direction:ltr; text-align:left; }
footer { color:var(--muted); font-size:12px; margin-top:40px; border-top:1px solid var(--line); padding-top:14px; }
`;

function page(title, body) {
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>${escapeHtml(title)} — پیش‌نمایش خصوصی تحریریه</title>
<style>${STYLE}</style>
</head>
<body>
<div class="banner">پیش‌نمایش خصوصی تحریریه — فقط روی رایانه محلی. این محتوا پیش‌نویس است و نباید منتشر یا به بیرون ارسال شود.</div>
<main>
${body}
<footer>ساخته‌شده فقط برای بازبینی محلی از پوشه <code>src/content</code>. این پوشه بخشی از خروجی عمومی سایت نیست.</footer>
</main>
</body>
</html>`;
}

function metaRows(data, fields) {
  const rows = fields
    .filter(([key]) => data[key] !== undefined && data[key] !== null && String(data[key]).length > 0)
    .map(([key, label]) => {
      const raw = data[key];
      const value =
        typeof raw === "boolean"
          ? raw
            ? "بله"
            : "خیر"
          : typeof raw === "object"
            ? JSON.stringify(raw)
            : String(raw);
      return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
    });
  return `<dl class="meta">${rows.join("")}</dl>`;
}

function productCard(entry) {
  const data = entry.data;
  const href = `products/${encodeURIComponent(entry.slug)}.html`;
  return `<article class="card">
  <span class="badge badge--draft">پیش‌نویس</span>
  <span class="badge">${escapeHtml(data.contentId ?? "")}</span>
  <span class="badge">${escapeHtml(data.locale ?? "")}</span>
  <h3><a href="${href}">${escapeHtml(data.title ?? entry.slug)}</a></h3>
  <p>${escapeHtml(data.description ?? "")}</p>
  <p class="eyebrow">برند: ${escapeHtml(data.brand ?? "—")} · دسته: ${escapeHtml(data.category ?? "—")}</p>
</article>`;
}

function articleCard(entry) {
  const data = entry.data;
  const href = `articles/${encodeURIComponent(entry.slug)}.html`;
  return `<article class="card">
  <span class="badge badge--draft">پیش‌نویس</span>
  <span class="badge">${escapeHtml(data.contentId ?? "")}</span>
  <span class="badge">${escapeHtml(data.locale ?? "")}</span>
  <h3><a href="${href}">${escapeHtml(data.title ?? entry.slug)}</a></h3>
  <p>${escapeHtml(data.description ?? "")}</p>
</article>`;
}

function simpleCard(entry) {
  const data = entry.data;
  return `<article class="card">
  <span class="badge badge--draft">پیش‌نویس</span>
  <span class="badge">${escapeHtml(data.contentId ?? "")}</span>
  <span class="badge">${escapeHtml(data.locale ?? "")}</span>
  <h3>${escapeHtml(data.title ?? data.name ?? entry.slug)}</h3>
  ${data.relationshipType ? `<p class="eyebrow">نوع رابطه: ${escapeHtml(data.relationshipType)}</p>` : ""}
</article>`;
}

function build() {
  const all = {};
  for (const collection of COLLECTIONS) {
    all[collection.key] = readEntries(collection.key);
  }

  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outputDir, "products"), { recursive: true });
  fs.mkdirSync(path.join(outputDir, "articles"), { recursive: true });

  const indexBody = `
<header class="masthead">
  <span class="eyebrow">NIKAN · بازبینی پیش از انتشار</span>
  <h1>پیش‌نمایش خصوصی محصولات و مقالات پیش‌نویس</h1>
  <p class="lead">این صفحه‌ها فقط برای بازبینی شرکت مالک روی رایانه محلی ساخته شده‌اند. هیچ‌کدام از این موارد تأیید انتشار ندارند و در سایت عمومی، نقشه سایت یا جست‌وجو دیده نمی‌شوند.</p>
</header>
<div class="notice">این فایل‌ها در پوشه‌ای جدا از خروجی سایت (<code>.editorial-preview</code>) ساخته می‌شوند و در مخزن گیت نگهداری نمی‌شوند.</div>
<h2>محصولات (${all.products.length} رکورد پیش‌نویس)</h2>
${all.products.map(productCard).join("\n") || "<p>رکوردی نیست.</p>"}
<h2>مقالات علمی (${all.articles.length} رکورد پیش‌نویس)</h2>
${all.articles.map(articleCard).join("\n") || "<p>رکوردی نیست.</p>"}
<h2>برندها (${all.brands.length})</h2>
${all.brands.map(simpleCard).join("\n") || "<p>رکوردی نیست.</p>"}
<h2>دسته‌بندی‌ها (${all.categories.length})</h2>
${all.categories.map(simpleCard).join("\n") || "<p>رکوردی نیست.</p>"}
`;
  fs.writeFileSync(path.join(outputDir, "index.html"), page("فهرست بازبینی", indexBody));

  for (const entry of all.products) {
    const data = entry.data;
    const body = `
<header class="masthead">
  <span class="eyebrow">پیش‌نمایش محصول پیش‌نویس · <a href="../index.html">بازگشت به فهرست</a></span>
  <h1>${escapeHtml(data.title ?? entry.slug)}</h1>
  <p class="lead">${escapeHtml(data.description ?? "")}</p>
  <span class="badge badge--draft">وضعیت: ${escapeHtml(data.status ?? "—")}</span>
  <span class="badge">تأیید انتشار: ${data.publicationApproved === true ? "بله" : "خیر"}</span>
</header>
<div class="notice">این محصول پیش‌نویس است. هیچ مشخصات فنی، شماره REF، GTIN، IRC، کشور ساخت، گواهی‌نامه یا ادعای عملکردی برای آن تأیید و ثبت نشده است.</div>
<div class="card">
  <h2>اطلاعات پایه</h2>
  ${metaRows(data, [
    ["contentId", "شناسه پایدار محتوا"],
    ["locale", "زبان"],
    ["brand", "برند"],
    ["category", "دسته‌بندی"],
    ["manufacturer", "سازنده"],
    ["commercialAvailability", "دسترسی تجاری"],
    ["originalLocale", "زبان اصلی"],
    ["isTranslation", "ترجمه است؟"],
    ["translationReviewStatus", "وضعیت بازنگری ترجمه"],
    ["status", "وضعیت انتشار"],
    ["publicationApproved", "تأیید صریح انتشار"],
  ])}
  <h2>گونه‌ها</h2>
  ${Array.isArray(data.variants) && data.variants.length ? `<pre class="ltr">${escapeHtml(JSON.stringify(data.variants, null, 2))}</pre>` : "<p>هنوز گونه‌ای ثبت نشده است.</p>"}
  <h2>تصاویر</h2>
  ${Array.isArray(data.images) && data.images.length ? `<pre class="ltr">${escapeHtml(JSON.stringify(data.images, null, 2))}</pre>` : "<p>هنوز تصویری ثبت نشده است.</p>"}
  <h2>اسناد</h2>
  ${Array.isArray(data.documents) && data.documents.length ? `<pre class="ltr">${escapeHtml(JSON.stringify(data.documents, null, 2))}</pre>` : "<p>هنوز سندی ثبت نشده است.</p>"}
</div>
`;
    fs.writeFileSync(path.join(outputDir, "products", `${entry.slug}.html`), page(data.title ?? entry.slug, body));
  }

  for (const entry of all.articles) {
    const data = entry.data;
    const body = `
<header class="masthead">
  <span class="eyebrow">پیش‌نمایش مقاله پیش‌نویس · <a href="../index.html">بازگشت به فهرست</a></span>
  <h1>${escapeHtml(data.title ?? entry.slug)}</h1>
  <p class="lead">${escapeHtml(data.description ?? "")}</p>
  <span class="badge badge--draft">وضعیت انتشار: ${escapeHtml(data.status ?? "—")}</span>
  <span class="badge badge--draft">وضعیت بازنگری علمی: ${escapeHtml(data.editorialStatus ?? "—")}</span>
  <span class="badge">تأیید انتشار: ${data.publicationApproved === true ? "بله" : "خیر"}</span>
</header>
<div class="notice">این مقاله پیش‌نویس است. نویسنده، بازنگر، منابع و تأیید علمی آن هنوز ثبت نشده‌اند و تا تکمیل بازنگری منتشر نمی‌شود.</div>
<div class="card">
  <h2>اطلاعات مقاله</h2>
  ${metaRows(data, [
    ["contentId", "شناسه مقاله"],
    ["locale", "زبان"],
    ["author", "نویسنده"],
    ["reviewers", "بازنگران علمی"],
    ["editorialStatus", "وضعیت بازنگری علمی"],
    ["conflictsOfInterest", "افشای تضاد منافع"],
    ["lastReviewedAt", "تاریخ آخرین بازنگری"],
    ["nextReviewAt", "تاریخ بازنگری بعدی"],
    ["originalLocale", "زبان اصلی"],
    ["isTranslation", "ترجمه است؟"],
    ["translationReviewStatus", "وضعیت بازنگری ترجمه"],
    ["status", "وضعیت انتشار"],
    ["publicationApproved", "تأیید صریح انتشار"],
  ])}
</div>
<h2>متن مقاله (رندر امن محلی)</h2>
<article class="article-body">
${renderMarkdown(entry.body) || "<p>هنوز متنی ثبت نشده است.</p>"}
</article>
`;
    fs.writeFileSync(path.join(outputDir, "articles", `${entry.slug}.html`), page(data.title ?? entry.slug, body));
  }

  console.log(`Private editorial preview built: ${path.relative(root, outputDir)}/ (${all.products.length} products, ${all.articles.length} articles).`);
  console.log("This folder is git-ignored and must never be deployed or copied into dist/.");
}

function serveDirectory() {
  const server = http.createServer((request, response) => {
    try {
      const url = new URL(request.url || "/", "http://127.0.0.1");
      let relative = decodeURIComponent(url.pathname);
      if (relative.endsWith("/")) relative += "index.html";
      const target = path.resolve(outputDir, `.${relative}`);
      if (!target.startsWith(outputDir + path.sep) && target !== outputDir) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      });
      fs.createReadStream(target).pipe(response);
    } catch {
      response.writeHead(500);
      response.end("Error");
    }
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`Private editorial preview: http://127.0.0.1:${port}/`);
    console.log("Local machine only. Press Ctrl+C to stop.");
  });
}

build();
if (serve) serveDirectory();
