import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), "dist");
if (!fs.existsSync(root)) {
  console.error("dist directory is missing");
  process.exit(1);
}

const forbidden = ["PRIVATE_DRAFT_MARKER", "SECRET_TOKEN", "draft-leak"];
let failed = false;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(html|json|xml|txt|js|css)$/i.test(entry.name)) continue;
    const text = fs.readFileSync(full, "utf8");
    for (const token of forbidden) {
      if (text.includes(token)) {
        console.error(`Forbidden token "${token}" found in ${full}`);
        failed = true;
      }
    }
  }
}

walk(root);

const required = ["index.html", "en/index.html"];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) {
    console.error(`Required output missing: ${rel}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log("dist scan passed");
