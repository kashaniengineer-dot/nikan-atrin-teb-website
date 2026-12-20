import { defineConfig } from "astro/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Private, offline Knowledge Center preview configuration (PROMPT-024).
// Kept outside src/ and public/, with its own source folder and output folder
// under git-ignored .editorial-preview/. Never used by the public site build.
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export default defineConfig({
  root: projectRoot,
  site: "https://preview.invalid",
  output: "static",
  srcDir: "./editorial/knowledge-preview",
  publicDir: "./editorial/knowledge-preview/empty-public",
  outDir: process.env.KNOWLEDGE_PREVIEW_OUT_DIR || ".editorial-preview/knowledge-024",
  build: {
    format: "file",
    inlineStylesheets: "never",
  },
  vite: {
    build: {
      cssTarget: ["chrome83", "safari13"],
      assetsInlineLimit: 0,
    },
  },
});
