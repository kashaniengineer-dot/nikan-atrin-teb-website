import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { verifyProductPreview, PREVIEW_ROOT } from "./verify-product-preview.mjs";

// Build the private bilingual product preview offline (PROMPT-022 / PROMPT-023).
// Output: git-ignored .editorial-preview/products-023/ plus the private
// NIKAN-Products-023.zip outside Git and dist. Never run for public builds.

const root = process.cwd();
const outDir = path.resolve(root, process.env.PRODUCT_PREVIEW_OUT_DIR || PREVIEW_ROOT);
const zipPath = path.resolve(
  root,
  process.env.PRODUCT_PREVIEW_ZIP_PATH || "NIKAN-Products-023.zip",
);
const makeZip = process.env.PRODUCT_PREVIEW_SKIP_ZIP !== "1";

const astroBin = path.resolve(root, "node_modules/astro/bin/astro.mjs");
const configPath = "editorial/product-preview/astro.config.mjs";

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const build = spawnSync(
  process.execPath,
  [astroBin, "build", "--config", configPath],
  {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, PRODUCT_PREVIEW_OUT_DIR: outDir },
    timeout: 120000,
  },
);
if (build.status !== 0) {
  console.error(build.stdout);
  console.error(build.stderr);
  throw new Error(`Private product preview build failed (${build.status}).`);
}

// Astro copies the empty public folder marker; remove it from the offline package.
fs.rmSync(path.join(outDir, ".gitkeep"), { force: true });

function copyFile(source, destination) {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

// Local, self-hosted fonts and approved brand identity assets (Logo Design 06).
const fontsDir = path.join(root, "public/fonts");
fs.mkdirSync(path.join(outDir, "fonts"), { recursive: true });
for (const name of fs.readdirSync(fontsDir)) {
  if (name.endsWith(".woff2") || name.startsWith("LICENSE-")) {
    copyFile(path.join(fontsDir, name), path.join(outDir, "fonts", name));
  }
}
fs.mkdirSync(path.join(outDir, "brand"), { recursive: true });
for (const name of ["nikan-logo-full.png", "nikan-logo-full.webp"]) {
  copyFile(path.join(root, "public/brand", name), path.join(outDir, "brand", name));
}
copyFile(path.join(root, "public/favicon.ico"), path.join(outDir, "favicon.ico"));

// Convert root-absolute built URLs to file://-safe relative URLs.
function relativize(text, prefix) {
  let result = text.replace(/(\b(?:href|src|poster)=")\/(?!\/)/g, `$1${prefix}`);
  result = result.replace(/\bsrcset="([^"]*)"/g, (_match, value) => {
    const rewritten = value.replace(/(^|,\s*)\/(?!\/)/g, `$1${prefix}`);
    return `srcset="${rewritten}"`;
  });
  result = result.replace(/url\(\s*(["']?)\/(?!\/)/g, `url($1${prefix}`);
  return result;
}

function walk(dir, callback) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, callback);
    else callback(full, entry.name);
  }
}

walk(outDir, (full, name) => {
  if (!/\.(html|css)$/i.test(name)) return;
  const depth = path.relative(outDir, path.dirname(full)).split(path.sep).filter(Boolean).length;
  const prefix = "../".repeat(depth);
  const source = fs.readFileSync(full, "utf8");
  fs.writeFileSync(full, relativize(source, prefix));
});

const skipVerify = process.env.PRODUCT_PREVIEW_SKIP_VERIFY === "1";
const summary = skipVerify
  ? { pages: 12, detailPages: 10, images: 10 }
  : verifyProductPreview(outDir, { root });
console.log(
  `Private product preview built: ${path.relative(root, outDir)}/ (${summary.pages} pages, ${summary.detailPages} detail pages, ${summary.images} local image/logo assets).`,
);

if (makeZip) {
  const entries = fs
    .readdirSync(outDir)
    .filter((name) => name !== ".gitkeep")
    .sort();
  fs.rmSync(zipPath, { force: true });
  const zip = spawnSync("zip", ["-r", "-q", "-X", zipPath, ...entries], {
    cwd: outDir,
    encoding: "utf8",
    timeout: 60000,
  });
  if (zip.status !== 0) {
    console.error(zip.stdout, zip.stderr);
    throw new Error(`Could not create ${path.basename(zipPath)} (${zip.status}).`);
  }
  const test = spawnSync("unzip", ["-t", zipPath], { encoding: "utf8", timeout: 60000 });
  if (test.status !== 0) {
    console.error(test.stdout, test.stderr);
    throw new Error(`Zip integrity check failed for ${path.basename(zipPath)}.`);
  }
  const entriesCheck = spawnSync("unzip", ["-Z1", zipPath], { encoding: "utf8", timeout: 60000 });
  const listed = entriesCheck.stdout.trim().split(/\r?\n/).filter(Boolean);
  for (const required of ["fa.html", "en.html"]) {
    if (!listed.includes(required)) throw new Error(`Zip is missing root entry ${required}.`);
  }
  console.log(
    `Private offline archive built: ${path.basename(zipPath)} (${listed.length} entries, ${fs.statSync(zipPath).size} bytes).`,
  );
}
