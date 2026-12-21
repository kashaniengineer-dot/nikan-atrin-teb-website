import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import {
  REVIEW_ROOT,
  verifyReview025,
} from "../scripts/verify-review-025.mjs";

const root = process.cwd();
const tmpRoot = path.join(root, "tests/.tmp-review-025");
const outDir = path.join(tmpRoot, "review-025");
const zipPath = path.join(tmpRoot, "NIKAN-Review-025.zip");
const archiveRoot = path.join(root, "editorial/knowledge/MANUS-010");
const margalNotesRoot = path.join(root, "editorial/products/MARGAL-025");

function sha256(file: string) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readFrontMatter(rel: string) {
  const raw = fs.readFileSync(path.join(root, rel), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Missing front matter in ${rel}`);
  return { raw, data: parseYaml(match[1]) as Record<string, any>, body: raw.slice(match[0].length) };
}

function walk(dir: string, callback: (full: string, rel: string) => void) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, callback);
    else callback(full, path.relative(dir, full).replace(/\\/g, "/"));
  }
}

describe("PROMPT-025 revisions, private archives and combined offline review", () => {
  beforeAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    const result = spawnSync(process.execPath, [path.join(root, "scripts/review-025.mjs")], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        REVIEW_COMBINED: "1",
        REVIEW_025_OUT_DIR: outDir,
        REVIEW_025_ZIP_PATH: zipPath,
      },
      timeout: 240000,
    });
    if (result.status !== 0) {
      throw new Error(
        `Combined review build failed (${result.status}).\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`,
      );
    }
  }, 260000);

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("archives MANUS-010 originals and extracts A021 illustration notes privately", () => {
    const sums = fs.readFileSync(path.join(archiveRoot, "SHA256SUMS.txt"), "utf8").trim().split(/\r?\n/);
    expect(sums).toHaveLength(7);
    for (const line of sums) {
      const [expectedHash, relative] = line.trim().split(/\s+/, 2);
      const file = path.join(archiveRoot, relative);
      expect(fs.existsSync(file), `${relative} archived`).toBe(true);
      expect(sha256(file), `${relative} matches supplied SHA256SUMS`).toBe(expectedHash);
    }
    for (const name of ["A021-fa-illustration-notes.md", "A021-en-illustration-notes.md"]) {
      const notes = fs.readFileSync(path.join(archiveRoot, "editorial-notes", name), "utf8");
      expect(notes.length).toBeGreaterThan(100);
      expect(notes).toMatch(/DRAFT|پیش‌نویس|unapproved|تأییدنشده/i);
    }
    // Originals stay private and outside public output.
    for (const relative of [
      "editorial/knowledge/MANUS-010/PROMPT-025.md",
      "editorial/knowledge/MANUS-010/owner-facts.md",
      "editorial/knowledge/MANUS-010/MANUS-010/articles/A021-en.md",
      "editorial/knowledge/MANUS-010/editorial-notes/A021-fa-illustration-notes.md",
      "editorial/products/MARGAL-025/README.md",
      "editorial/products/MARGAL-025/canonical-grouping.json",
    ]) {
      expect(fs.existsSync(path.join(root, relative))).toBe(true);
      expect(fs.existsSync(path.join(root, "public", relative))).toBe(false);
    }
    const publicDirs = ["public", "dist"].map((name) => path.join(root, name)).filter((dir) => fs.existsSync(dir));
    for (const dir of publicDirs) {
      walk(dir, (_full, relative) => {
        expect(relative).not.toMatch(/MANUS-010|MARGAL-025|canonical-grouping/i);
      });
    }
  });

  it("derives A021 drafts with 13 references and preserves draft flags and A002 [9]", () => {
    for (const locale of ["fa", "en"]) {
      const filename = `src/content/articles/${locale}/A021-vaporized-hydrogen-peroxide-sterilization-${locale}.md`;
      const { raw, data, body } = readFrontMatter(filename);
      expect(data.contentId).toBe("A021");
      expect(data.status).toBe("draft");
      expect(data.publicationApproved).toBe(false);
      expect(data.editorialStatus).toBe("draft");
      expect(data.translationReviewStatus).toBe("not_started");
      expect(data.editorialApproval).toBeUndefined();
      expect(data.translationApproval).toBeUndefined();
      const checkedRaw = raw.match(/sourcesCheckedAt: "([^"]+)"/)?.[1] ?? "";
      expect(checkedRaw).toContain(locale === "fa" ? "۲۰ دسامبر ۲۰۲۶" : "20 December 2026");
      const labels = [...body.matchAll(/^\[(\d+)\]: (https?:\/\/\S+)/gm)].map((match) => Number(match[1]));
      expect(labels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14]);
      expect(body).not.toMatch(/^\[9\]:/m);
      expect(body).toContain("[3]: https://www.iso.org/standard/88921.html");
      expect(body).toContain("[14]: https://www.iso.org/standard/44954.html");
      expect(body).not.toMatch(/^# /m);
      expect(body).not.toContain("Suggested original scientific");
      expect(body).not.toContain("پیشنهاد شکل‌های علمی اصیل");
      expect(body.trimStart().startsWith(">")).toBe(true);
      // Diagnosis-specific values and approvals must not appear.
      expect(raw).not.toMatch(/publicationApproved:\s*true|translationApproval:|editorialApproval:/);
    }
    const a002Fa = readFrontMatter("src/content/articles/fa/A002-cleaning-disinfection-sterilization-fa.md");
    expect(a002Fa.body).toContain("[9]:");
    expect(a002Fa.data.publicationApproved).toBe(false);
  });

  it("records owner facts, canonical grouping and comparison-only notes privately", () => {
    const grouping = JSON.parse(fs.readFileSync(path.join(margalNotesRoot, "canonical-grouping.json"), "utf8"));
    expect(grouping.status).toBe("proposed-private-only");
    expect(grouping.approved).toBe(false);
    expect(grouping.families).toHaveLength(2);
    expect(grouping.families.map((family: any) => family.proposedCanonicalId)).toEqual([
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
    ]);
    expect(grouping.families.map((family: any) => family.preservedAliasIds)).toEqual([
      ["margal-single-use-colonoscope-cleaning-brush"],
      ["margal-reusable-colonoscope-cleaning-brush"],
    ]);
    for (const family of grouping.families) expect(family.publicationApproved).toBe(false);
    expect(grouping.separateFamilies).toContain("margal-cannula-cleaning-brush");
    for (const id of [
      "margal-single-use-endoscope-cleaning-brush",
      "margal-reusable-endoscope-cleaning-brush",
    ]) {
      expect(fs.existsSync(path.join(root, `src/content/products/fa/${id}-fa.md`))).toBe(true);
      expect(fs.existsSync(path.join(root, `src/content/products/en/${id}-en.md`))).toBe(true);
    }
    for (const id of [
      "margal-single-use-colonoscope-cleaning-brush",
      "margal-reusable-colonoscope-cleaning-brush",
    ]) {
      expect(fs.existsSync(path.join(root, `src/content/products/fa/${id}-fa.md`))).toBe(false);
      expect(fs.existsSync(path.join(root, `src/content/products/en/${id}-en.md`))).toBe(false);
    }

    const notes = fs.readFileSync(path.join(margalNotesRoot, "README.md"), "utf8");
    for (const privateValue of [
      "2300, 2500 and 2800 mm",
      "double-ended",
      "2.3",
      "2.5",
      "2.8",
      "30 s",
      "20 µg",
      "150 µg",
      "not MARGAL claims",
    ]) {
      expect(notes).toContain(privateValue);
    }
    // Product source records and public output never render private/comparison values.
    const productDir = path.join(root, "src/content/products");
    for (const locale of ["fa", "en"]) {
      for (const entry of fs.readdirSync(path.join(productDir, locale))) {
        if (!entry.startsWith("margal-")) continue;
        const raw = fs.readFileSync(path.join(productDir, locale, entry), "utf8");
        expect(raw).not.toMatch(/2\.3|2\.5|2\.8|۲٫۳|۲٫۵|۲٫۸|30 s|30 seconds|>20|>150|20 µg|150 µg|sterilgut/i);
        expect(raw).not.toContain("ProCheck-C (Hücker");
        if (/margal-(?:single-use|reusable)-(?:endoscope|colonoscope)-cleaning-brush/.test(entry)) {
          expect(raw).toContain(locale === "fa" ? "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر" : "2300, 2500 and 2800 mm");
          expect(raw).toContain(locale === "fa" ? "دوطرفه" : "Double-ended");
        }
      }
    }
    const publicDirs = ["public", "dist"].map((name) => path.join(root, name)).filter((dir) => fs.existsSync(dir));
    for (const dir of publicDirs) {
      walk(dir, (full) => {
        if (!/\.(?:html|js|css|xml|txt|json)$/i.test(full)) return;
        const text = fs.readFileSync(full, "utf8");
        expect(text).not.toContain("sterilgutkreislauf");
        expect(text).not.toContain("canonical-grouping");
      });
    }
  });

  it("builds and verifies the combined offline review with cross-section routes and no private leaks", () => {
    const summary = verifyReview025(outDir, { root });
    expect(summary.pages).toBe(50);
    expect(summary.productPages).toBe(12);
    expect(summary.knowledgePages).toBe(37);
    expect(REVIEW_ROOT).toBe(".editorial-preview/review-025");

    const read = (rel: string) => fs.readFileSync(path.join(outDir, rel), "utf8");
    for (const locale of ["fa", "en"]) {
      expect(read(`products/${locale}.html`)).toContain(`href="../knowledge/${locale}.html"`);
      expect(read(`products/${locale}.html`)).toContain('href="../index.html"');
      expect(read(`knowledge/${locale}.html`)).toContain(`href="../products/${locale}.html"`);
      expect(read(`knowledge/${locale}.html`)).toContain('href="../index.html"');
      for (const slug of [
        "margal-single-use-endoscope-cleaning-brush",
        "margal-reusable-endoscope-cleaning-brush",
      ]) {
        const productHtml = read(`products/${locale}-${slug}.html`);
        expect(productHtml).toContain(`../knowledge/articles/${locale}-A002-cleaning-disinfection-sterilization.html`);
        expect(read(`knowledge/articles/${locale}-A002-cleaning-disinfection-sterilization.html`)).toContain(
          `../../products/${locale}-${slug}.html`,
        );
        expect(read(`knowledge/products/${locale}-${slug}.html`)).toContain(
          `../../products/${locale}-${slug}.html`,
        );
        expect(productHtml).toContain('<th scope="col">');
        expect(productHtml).toContain(locale === "fa" ? "۱٫۹ تا ۲ میلی‌متر" : "1.9–2 mm");
        expect(productHtml).toContain(locale === "fa" ? "۵ میلی‌متر" : "5 mm");
        expect(productHtml).toContain(locale === "fa" ? "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر" : "2300, 2500 and 2800 mm");
        expect(productHtml).toContain(locale === "fa" ? "دوطرفه" : "Double-ended");
        expect(productHtml).toContain(locale === "fa" ? "آندوسکوپی و کولونوسکوپی" : "endoscope and colonoscope");
        const knowledgeProductHtml = read(`knowledge/products/${locale}-${slug}.html`);
        expect(knowledgeProductHtml).toContain(locale === "fa" ? "۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر" : "2300, 2500 and 2800 mm");
        expect(knowledgeProductHtml).toContain(locale === "fa" ? "دوطرفه" : "Double-ended");
      }
      const proteinHtml = read(`products/${locale}-margal-surface-residual-protein-test.html`);
      expect(proteinHtml).toContain(`../knowledge/articles/${locale}-A038-protein-residue-testing.html`);
      expect(proteinHtml).toContain("ProCheck-C");
      expect(proteinHtml).toContain(locale === "fa" ? "نه یکسان" : "not identical");
      expect(read(`knowledge/articles/${locale}-A038-protein-residue-testing.html`)).toContain(
        `../../products/${locale}-margal-surface-residual-protein-test.html`,
      );
      const a021Html = read(`knowledge/articles/${locale}-A021-vaporized-hydrogen-peroxide-sterilization.html`);
      expect(a021Html).toContain('id="ref-14"');
      expect(a021Html).not.toContain('id="ref-9"');
      expect((a021Html.match(/class="kn-reference"/g) ?? []).length).toBe(13);
    }

    // Root entry page routes to both sections, both languages and key revised pages.
    const entry = read("index.html");
    for (const href of [
      "products/fa.html",
      "products/en.html",
      "knowledge/fa.html",
      "knowledge/en.html",
      "knowledge/index.html",
      "knowledge/articles/fa-A021-vaporized-hydrogen-peroxide-sterilization.html",
      "knowledge/articles/en-A021-vaporized-hydrogen-peroxide-sterilization.html",
      "knowledge/products/fa-margal-surface-residual-protein-test.html",
      "products/en-margal-surface-residual-protein-test.html",
    ]) {
      expect(entry).toContain(`href="${href}"`);
    }
    expect(entry).toContain("noindex, nofollow, noarchive");
    expect(entry).not.toMatch(/<script\b|https?:\/\//i);

    // ZIP exists, is valid and includes the complete offline tree.
    expect(fs.existsSync(zipPath)).toBe(true);
    const listed = spawnSync("unzip", ["-Z1", zipPath], { encoding: "utf8" }).stdout
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    for (const required of [
      "index.html",
      "README.txt",
      "products/fa.html",
      "products/en.html",
      "knowledge/index.html",
      "knowledge/fa.html",
      "knowledge/en.html",
      "knowledge/knowledge-preview.js",
      "knowledge/articles/fa-A021-vaporized-hydrogen-peroxide-sterilization.html",
      "knowledge/products/fa-margal-surface-residual-protein-test.html",
    ]) {
      expect(listed).toContain(required);
    }
    for (const name of listed) {
      expect(name).not.toMatch(/MANUS-010|PROMPT-025|owner-facts|MARGAL-025|canonical-grouping|\.pdf$|\.md$|\.json$/i);
    }
    const test = spawnSync("unzip", ["-t", zipPath], { encoding: "utf8" });
    expect(test.status).toBe(0);
  });
});
