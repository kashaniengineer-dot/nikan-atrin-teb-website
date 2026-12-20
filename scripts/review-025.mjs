import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { verifyReview025, REVIEW_ROOT } from "./verify-review-025.mjs";

// Build the combined private offline review preview (PROMPT-025).
// Output: git-ignored .editorial-preview/review-025/ plus the private
// NIKAN-Review-025.zip outside Git and dist. Never run for public builds.

const root = process.cwd();
const outDir = path.resolve(root, process.env.REVIEW_025_OUT_DIR || REVIEW_ROOT);
const zipPath = path.resolve(root, process.env.REVIEW_025_ZIP_PATH || "NIKAN-Review-025.zip");
const makeZip = process.env.REVIEW_025_SKIP_ZIP !== "1";
const productsOut = path.join(outDir, "products");
const knowledgeOut = path.join(outDir, "knowledge");

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

function runBuild(label, script, env) {
  const result = spawnSync(process.execPath, [path.resolve(root, script)], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
    timeout: 240000,
  });
  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    throw new Error(`${label} failed (${result.status}).`);
  }
  process.stdout.write(result.stdout);
}

runBuild("Product preview build", "scripts/product-preview.mjs", {
  REVIEW_COMBINED: "1",
  PRODUCT_PREVIEW_OUT_DIR: productsOut,
  PRODUCT_PREVIEW_SKIP_ZIP: "1",
  PRODUCT_PREVIEW_SKIP_VERIFY: "1",
});

runBuild("Knowledge Center preview build", "scripts/knowledge-preview.mjs", {
  REVIEW_COMBINED: "1",
  KNOWLEDGE_PREVIEW_OUT_DIR: knowledgeOut,
  KNOWLEDGE_PREVIEW_SKIP_ZIP: "1",
  KNOWLEDGE_PREVIEW_SKIP_VERIFY: "1",
});

for (const name of ["index.html", "README.txt"]) {
  fs.copyFileSync(path.join(root, "editorial/review-preview", name), path.join(outDir, name));
}

const summary = verifyReview025(outDir, { root });
console.log(
  `Combined private review built: ${path.relative(root, outDir)}/ (${summary.pages} pages: ${summary.productPages} product + ${summary.knowledgePages} knowledge, ${summary.files} files).`,
);

if (makeZip) {
  const entries = ["index.html", "README.txt", "products", "knowledge"];
  fs.rmSync(zipPath, { force: true });
  const zip = spawnSync("zip", ["-r", "-q", "-X", zipPath, ...entries], {
    cwd: outDir,
    encoding: "utf8",
    timeout: 90000,
  });
  if (zip.status !== 0) {
    console.error(zip.stdout, zip.stderr);
    throw new Error(`Could not create ${path.basename(zipPath)} (${zip.status}).`);
  }
  const test = spawnSync("unzip", ["-t", zipPath], { encoding: "utf8", timeout: 90000 });
  if (test.status !== 0) {
    console.error(test.stdout, test.stderr);
    throw new Error(`Zip integrity check failed for ${path.basename(zipPath)}.`);
  }
  const listed = spawnSync("unzip", ["-Z1", zipPath], { encoding: "utf8", timeout: 90000 }).stdout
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
    "knowledge/articles/en-A021-vaporized-hydrogen-peroxide-sterilization.html",
  ]) {
    if (!listed.includes(required)) throw new Error(`Zip is missing required entry ${required}.`);
  }
  console.log(
    `Private review archive built: ${path.basename(zipPath)} (${listed.length} entries, ${fs.statSync(zipPath).size} bytes).`,
  );
}
