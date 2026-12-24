// Records the website's answers in tests/golden.json. Run after `npm run sync`.
import fs from "node:fs";
import path from "node:path";
import { runAll } from "../tests/run-all";

async function main() {
  const web = path.resolve(process.env.NIDHI_WEB ?? path.join(__dirname, "../../nidhi"));
  const out = await runAll(web);
  fs.writeFileSync(path.join(__dirname, "../tests/golden.json"), JSON.stringify(out) + "\n");
  console.log(`Recorded ${Object.values(out).flat().length} cases for ${Object.keys(out).length} groups from ${web}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
