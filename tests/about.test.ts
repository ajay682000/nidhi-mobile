import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { CONTACT, ESTIMATES, NOT_GOVERNMENT, PRIVACY, PRIVACY_DATE, SOURCES } from "@/content/about";

const read = (name: string) => fs.readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

test("PRIVACY.md says what the app says", () => {
  const md = read("PRIVACY.md");
  for (const [lead, text] of PRIVACY) assert.ok(md.includes(`**${lead}** ${text}`), lead);
  assert.ok(md.includes(PRIVACY_DATE) && md.includes(CONTACT));
});

const page = path.resolve(process.env.NIDHI_WEB ?? fileURLToPath(new URL("../../nidhi", import.meta.url)), "src/app/privacy/page.tsx");

test("the website's privacy page says what the app says", { skip: !fs.existsSync(page) && "the web repo isn't here" }, () => {
  const web = fs.readFileSync(page, "utf8");
  for (const words of [...PRIVACY.flat(), PRIVACY_DATE, CONTACT]) assert.ok(web.includes(JSON.stringify(words)), words);
});

test("the store listing names every source and fits the stores' limits", () => {
  const md = read("store/listing.md");
  for (const x of SOURCES) assert.ok(md.includes(x.url), x.name);
  assert.ok(md.includes(NOT_GOVERNMENT) && md.includes(ESTIMATES));
  const limits = [...md.matchAll(/^## .*\(max (\d+)\)\s+```\n([\s\S]*?)\n```/gm)];
  assert.equal(limits.length, 7);
  for (const [, max, text] of limits) assert.ok(text.length <= Number(max), `${text.length} > ${max}: ${text.slice(0, 40)}`);
});
