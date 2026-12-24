import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { calcEmi, EMI_DEFAULTS } from "@/lib/emi";
import { calcFd, FD_DEFAULTS } from "@/lib/fd";
import { calcGst, GST_DEFAULTS } from "@/lib/gst";
import { calcNsc, NSC_DEFAULTS } from "@/lib/nsc";
import { calcSimple, DEFAULTS, inr } from "@/lib/ppf";
import { calcTax, TAX_DEFAULTS } from "@/lib/tax";
import { TOOLS } from "@/lib/tools";
import { runAll } from "./run-all";

const root = path.join(__dirname, "..");
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, "golden.json"), "utf8"));

/** Same shape and text; numbers within a hair, as engines may round the last digit differently. */
function same(a: unknown, b: unknown, at: string) {
  if (typeof a === "number" && typeof b === "number") {
    assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)), `${at}: got ${a}, website gives ${b}`);
  } else if (a && b && typeof a === "object" && typeof b === "object") {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), at);
    for (const k of Object.keys(b)) same((a as never)[k], (b as never)[k], `${at}.${k}`);
  } else assert.equal(a, b, at);
}

test("every calculator matches the website", async (t) => {
  const mine = await runAll(root);
  assert.deepEqual(Object.keys(mine).sort(), Object.keys(golden).sort());
  for (const [name, cases] of Object.entries(mine)) {
    await t.test(`${name} (${cases.length} cases)`, () => {
      assert.equal(cases.length, golden[name].length);
      // JSON round trip, so both sides went through the same encoding
      same(JSON.parse(JSON.stringify(cases)), golden[name], name);
    });
  }
});

test("well-known answers", () => {
  // checked by formula or published figures, not by running the website
  assert.equal(Math.round(calcEmi({ ...EMI_DEFAULTS, extra: 0 }, new Date(2026, 0, 1)).emi), 43391); // ₹50 L, 8.5%, 20 years
  assert.equal(Math.round(calcSimple(DEFAULTS).mat), 4068208); // PPF ₹1.5 L a year, 7.1%, 15 years, each year's interest rounded to the rupee
  assert.equal(calcGst(GST_DEFAULTS).total, 11800);
  assert.equal(Math.round(calcNsc(NSC_DEFAULTS).maturity), 144903); // ₹1 L, 7.7%, 5 years: 1.077^5
  assert.equal(Math.round(calcFd(FD_DEFAULTS, new Date(2026, 0, 1)).mat), 141478); // ₹1 L, 7%, 5 years: 1.0175^20
  assert.equal(calcTax({ ...TAX_DEFAULTS, salary: 1275000, other: 0, empNps: 0 }, "new").total, 0); // nil up to ₹12.75 L salary
  assert.equal(inr(1234567), "₹12,34,567");
});

test("all 23 calculators are listed, each at its own address", () => {
  assert.equal(TOOLS.length, 23);
  assert.equal(new Set(TOOLS.map((t) => t.href)).size, 23);
});
