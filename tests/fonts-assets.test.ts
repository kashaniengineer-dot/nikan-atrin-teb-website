import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const scanScript = path.join(root, "scripts/scan-dist.mjs");

const EXPECTED_FONT_FILES = [
  "vazirmatn-arabic-400-normal.woff2",
  "vazirmatn-arabic-500-normal.woff2",
  "vazirmatn-arabic-600-normal.woff2",
  "vazirmatn-arabic-700-normal.woff2",
  "vazirmatn-latin-400-normal.woff2",
  "vazirmatn-latin-500-normal.woff2",
  "vazirmatn-latin-600-normal.woff2",
  "vazirmatn-latin-700-normal.woff2",
  "inter-latin-400-normal.woff2",
  "inter-latin-500-normal.woff2",
  "inter-latin-600-normal.woff2",
  "inter-latin-700-normal.woff2",
];

describe("self-hosted fonts", () => {
  it("ships only the required Vazirmatn and Inter woff2 weights under public/fonts", () => {
    const fontsDir = path.join(root, "public/fonts");
    const files = fs
      .readdirSync(fontsDir)
      .filter((name) => name.endsWith(".woff2"))
      .sort();
    expect(files).toEqual([...EXPECTED_FONT_FILES].sort());
    for (const name of files) {
      const full = path.join(fontsDir, name);
      expect(fs.statSync(full).size).toBeGreaterThan(1000);
    }
  });

  it("declares every font face once in global CSS with no missing local URL", () => {
    const css = fs.readFileSync(path.join(root, "src/styles/global.css"), "utf8");
    const faces = [...css.matchAll(/@font-face\s*\{([\s\S]*?)\}/g)].map((match) => match[1]);
    expect(faces).toHaveLength(12);

    const seen = new Set<string>();
    const referencedFiles = new Set<string>();
    for (const face of faces) {
      const weight = face.match(/font-weight:\s*(\d+)/)?.[1];
      const family = face.match(/font-family:\s*"([^"]+)"/)?.[1];
      const url = face.match(/url\("([^"]+)"\)/)?.[1];
      expect(weight).toBeTruthy();
      expect(family).toBeTruthy();
      expect(url).toMatch(/^\/fonts\/[a-z0-9-]+\.woff2$/);
      const key = `${family}-${weight}-${url}`;
      expect(seen.has(key), `duplicate @font-face ${key}`).toBe(false);
      seen.add(key);
      expect(face).not.toContain(".woff)");
      const fileName = path.basename(url!);
      referencedFiles.add(fileName);
      expect(
        fs.existsSync(path.join(root, "public/fonts", fileName)),
        `missing font file for ${url}`,
      ).toBe(true);
    }
    expect([...referencedFiles].sort()).toEqual([...EXPECTED_FONT_FILES].sort());
  });

  it("does not import fontsource CSS from layouts or components", () => {
    const layout = fs.readFileSync(path.join(root, "src/layouts/BaseLayout.astro"), "utf8");
    expect(layout).not.toContain("@fontsource/");
    expect(layout).not.toContain("@font-face");
  });

  it("keeps the font licenses with the self-hosted files", () => {
    expect(fs.existsSync(path.join(root, "public/fonts/LICENSE-vazirmatn.txt"))).toBe(true);
    expect(fs.existsSync(path.join(root, "public/fonts/LICENSE-inter.txt"))).toBe(true);
  });
});

describe("scan-dist asset regression detection", () => {
  let tmpBase = "";

  function makePreviewDist(name: string, options: { src?: string; srcset?: string; css?: string } = {}) {
    const dir = path.join(tmpBase, name);
    fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });
    fs.mkdirSync(path.join(dir, "css"), { recursive: true });
    fs.mkdirSync(path.join(dir, "img"), { recursive: true });
    fs.mkdirSync(path.join(dir, "en"), { recursive: true });
    fs.writeFileSync(path.join(dir, "fonts/ok.woff2"), "font");
    fs.writeFileSync(path.join(dir, "img/ok.png"), "image");
    fs.writeFileSync(path.join(dir, "css/site.css"), options.css ?? "body{background:url('/img/ok.png')}");
    const src = options.src ?? "/img/ok.png";
    const srcset = options.srcset ?? "/img/ok.png 1x";
    fs.writeFileSync(
      path.join(dir, "index.html"),
      `<!doctype html><html lang="fa" dir="rtl"><head><meta name="robots" content="noindex, nofollow"><link rel="alternate" hreflang="x-default" href="https://example.invalid/"><link rel="stylesheet" href="/css/site.css"></head><body><img src="${src}" srcset="${srcset}" alt=""></body></html>`,
    );
    fs.writeFileSync(
      path.join(dir, "en/index.html"),
      `<!doctype html><html lang="en" dir="ltr"><head><meta name="robots" content="noindex, nofollow"><link rel="alternate" hreflang="x-default" href="https://example.invalid/"></head><body></body></html>`,
    );
    fs.writeFileSync(path.join(dir, "robots.txt"), "User-agent: *\nDisallow: /\n");
    return dir;
  }

  function runScan(dir: string) {
    return spawnSync(process.execPath, [scanScript], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, BUILD_MODE: "preview", DIST_DIR: dir },
      timeout: 30000,
    });
  }

  beforeAll(() => {
    tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "nikan-scan-"));
  });

  afterAll(() => {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  });

  it("passes a valid preview output", () => {
    const result = runScan(makePreviewDist("valid"));
    expect(result.status, result.stderr).toBe(0);
  });

  it("detects a missing src asset", () => {
    const result = runScan(makePreviewDist("missing-src", { src: "/img/missing.png" }));
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Missing local asset");
    expect(result.stderr).toContain("/img/missing.png");
  });

  it("detects a missing srcset asset", () => {
    const result = runScan(makePreviewDist("missing-srcset", { srcset: "/img/missing-2x.png 2x" }));
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("srcset");
    expect(result.stderr).toContain("/img/missing-2x.png");
  });

  it("detects a missing CSS url() asset", () => {
    const result = runScan(
      makePreviewDist("missing-css", { css: "@font-face{src:url('/fonts/missing.woff2')}" }),
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CSS url()");
    expect(result.stderr).toContain("/fonts/missing.woff2");
  });
});
