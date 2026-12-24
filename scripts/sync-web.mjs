// Copies the shared maths (src/lib) and calculator hooks (src/components/*/use*.ts)
// from the Nidhi web repo. The web repo is the source: never edit the copies here.
//
//   npm run sync          copy the latest files and record their hashes
//   npm run sync:check    fail if a copy was edited here, or the web repo has moved on
//
// The web repo is ../nidhi unless NIDHI_WEB says otherwise.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const web = path.resolve(process.env.NIDHI_WEB ?? path.join(here, "../nidhi"));
const MANIFEST = path.join(here, "sync-manifest.json");
const WEB_ONLY = new Set(["theme.ts", "theme-script.ts"]); // the web theme switcher

const check = process.argv.includes("--check");
const force = process.argv.includes("--force");

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const hash = (s) => createHash("sha256").update(s).digest("hex");
const localHash = (rel) => (fs.existsSync(path.join(here, rel)) ? hash(read(path.join(here, rel))) : null);

function webFiles() {
  const lib = fs.readdirSync(path.join(web, "src/lib"))
    .filter((f) => f.endsWith(".ts") && !WEB_ONLY.has(f)).map((f) => `src/lib/${f}`);
  const hooks = fs.readdirSync(path.join(web, "src/components"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => fs.readdirSync(path.join(web, "src/components", d.name))
      .filter((f) => /^use[A-Z]\w*\.ts$/.test(f)).map((f) => `src/components/${d.name}/${f}`));
  return [...lib, ...hooks].sort();
}

const old = fs.existsSync(MANIFEST) ? JSON.parse(read(MANIFEST)) : { files: {} };
const edited = Object.keys(old.files).filter((f) => localHash(f) !== old.files[f]);
const hasWeb = fs.existsSync(path.join(web, "src/lib"));

if (check) {
  const problems = edited.map((f) => `edited or missing here: ${f}`);
  if (!Object.keys(old.files).length) problems.push("nothing has been synced yet");
  if (hasWeb) {
    const now = webFiles();
    for (const f of now) {
      if (!(f in old.files)) problems.push(`new on the web: ${f}`);
      else if (hash(read(path.join(web, f))) !== old.files[f]) problems.push(`changed on the web: ${f}`);
    }
    for (const f of Object.keys(old.files)) if (!now.includes(f)) problems.push(`removed from the web: ${f}`);
  } else console.warn(`Web repo not found at ${web}, so only local edits were checked.`);
  if (problems.length) {
    console.error(problems.join("\n") + "\n\nFix shared code in the web repo, then run: npm run sync");
    process.exit(1);
  }
  console.log(`${Object.keys(old.files).length} shared files match${hasWeb ? " the web repo" : " the manifest"}.`);
} else {
  if (!hasWeb) { console.error(`Web repo not found at ${web}. Set NIDHI_WEB to its folder.`); process.exit(1); }
  const changedHere = edited.filter((f) => localHash(f) !== null);
  if (changedHere.length && !force) {
    console.error(`These copies were edited here and would be overwritten:\n${changedHere.join("\n")}\n\nMove the edits to the web repo, or run: npm run sync -- --force`);
    process.exit(1);
  }
  const files = {};
  for (const f of webFiles()) {
    const text = read(path.join(web, f));
    fs.mkdirSync(path.dirname(path.join(here, f)), { recursive: true });
    fs.writeFileSync(path.join(here, f), text);
    files[f] = hash(text);
  }
  for (const f of Object.keys(old.files)) if (!(f in files)) fs.rmSync(path.join(here, f), { force: true });
  const git = (...a) => execFileSync("git", ["-C", web, ...a], { encoding: "utf8" }).trim();
  const source = { commit: git("rev-parse", "HEAD"), uncommittedChanges: git("status", "--porcelain", "--", "src") !== "" };
  fs.writeFileSync(MANIFEST, JSON.stringify({ source, files }, null, 2) + "\n");
  console.log(`Synced ${Object.keys(files).length} files from ${source.commit.slice(0, 7)}${source.uncommittedChanges ? " (with uncommitted changes)" : ""}.`);
}
