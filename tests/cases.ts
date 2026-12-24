// Runs every calculator over many inputs and returns plain, comparable results.
// scripts/golden.ts runs this on the web repo's code to record the expected answers;
// tests/parity.test.ts runs it on this app's copies and compares.

import path from "node:path";
import { pathToFileURL } from "node:url";

type Obj = Record<string, any>;

const load = async (root: string, name: string): Promise<Obj> => {
  const m = await import(pathToFileURL(path.join(root, "src/lib", `${name}.ts`)).href);
  return { ...(m.default ?? {}), ...m };
};

/** Dates as local days, odd numbers as text, and long tables as their length, ends and middle. */
export function plain(v: unknown): unknown {
  if (v instanceof Date) return `${v.getFullYear()}-${v.getMonth() + 1}-${v.getDate()}`;
  if (typeof v === "number") return Number.isFinite(v) ? v : String(v);
  if (Array.isArray(v)) {
    if (v.length <= 6) return v.map(plain);
    return { length: v.length, sample: [0, 1, v.length >> 1, v.length - 2, v.length - 1].map((i) => plain(v[i])) };
  }
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, plain(x)]));
  return v;
}

/** The defaults, then each number halved and doubled, each switch flipped, and each listed option. */
function variants(defaults: Obj, options: Record<string, unknown[]> = {}): Obj[] {
  const out: Obj[] = [defaults];
  for (const [k, v] of Object.entries(defaults)) {
    if (k in options) for (const o of options[k]) out.push({ ...defaults, [k]: o });
    else if (typeof v === "number") out.push({ ...defaults, [k]: v ? Math.round(v / 2) : 1 }, { ...defaults, [k]: v ? v * 2 : 1000 });
    else if (typeof v === "boolean") out.push({ ...defaults, [k]: !v });
  }
  return out;
}

export async function runAll(root: string) {
  const names = ["ppf", "fd", "rd", "ssy", "mis", "nsc", "sip", "pf", "nps", "cagr", "budget", "inflation",
    "interest", "rentbuy", "emi", "tax", "hra", "gst", "tds", "inhand", "salary", "notice", "gratuity"];
  const L: Record<string, Obj> = {};
  await Promise.all(names.map(async (n) => { L[n] = await load(root, n); }));

  const start = new Date(2026, 0, 31); // a month end, to exercise the date maths
  const out: Record<string, { input: unknown; result: unknown }[]> = {};
  const add = (name: string, inputs: Obj[], calc: (s: any) => unknown) => {
    (out[name] ??= []).push(...inputs.map((input) => ({ input, result: plain(calc(input)) })));
  };

  const { ppf, fd, rd, ssy, mis, nsc, sip, pf, nps, cagr, budget, inflation, interest, rentbuy, emi, tax, hra, gst, tds, inhand, salary, notice, gratuity } = L;

  const ppfInputs = variants(ppf.DEFAULTS, { mode: ["m"], yrs: [20, 30, 50], extras: [[{ id: "a", y: 3, m: 2, d: "2028-06-10", amt: 50000 }]] });
  add("ppf", ppfInputs, ppf.calcSimple);
  add("ppf-dated", ppfInputs, (s) => ppf.calcDates(s, new Date(2024, 5, 10), ppf.stdMaturity(new Date(2024, 5, 10), s.yrs)));
  add("fd", [...variants(fd.FD_DEFAULTS, { payout: ["m", "q", "h", "y"], comp: [12, 2, 1], tax: [10, 30] }), { ...fd.FD_DEFAULTS, y: 1, m: 5, d: 17 }], (s) => fd.calcFd(s, start));
  add("rd", variants(rd.RD_DEFAULTS, { tax: [10, 30] }), (s) => rd.calcRd(s, start));
  add("ssy", variants(ssy.SSY_DEFAULTS, { freq: ["monthly"], age: [0, 9], startYear: [2024, 2027] }), ssy.calcSsy);
  add("mis", variants(mis.MIS_DEFAULTS, { holder: ["joint"], slab: mis.SLABS, closeAfter: [6, 18, 48] }), mis.calcMis);
  add("nsc", variants(nsc.NSC_DEFAULTS, { slab: [0, 5, 30] }), nsc.calcNsc);
  add("sip", variants(sip.SIP_DEFAULTS), sip.calcSip);
  add("pf", variants(pf.PF_DEFAULTS, { base: ["capped"], ceiling: [15000], retire: [55, 60] }), pf.calcPf);
  add("nps", variants(nps.NPS_DEFAULTS, { sector: ["govt"], exitAge: [65, 75], lumpPct: [0, 80, 100] }), nps.calcNps);
  for (const mode of ["rate", "end", "time"]) add("cagr", variants({ ...cagr.CAGR_DEFAULTS, mode }), cagr.calcCagr);
  add("budget", variants(budget.BUDGET_DEFAULTS, { rule: budget.RULES.map((r: Obj) => r.id) }), budget.calcBudget);
  for (const mode of ["cost", "worth"]) add("inflation", variants({ ...inflation.INFL_DEFAULTS, mode }), inflation.calcInflation);
  for (const mode of ["si", "ci"]) add("interest", variants({ ...interest.INTEREST_DEFAULTS, mode }, { freq: [1, 2, 12, 365] }), interest.calcInterest);
  add("rentbuy", variants(rentbuy.RENTBUY_DEFAULTS), rentbuy.calcRentBuy);
  add("emi", variants(emi.EMI_DEFAULTS, { unit: ["m"] }), (s) => emi.calcEmi(s, start));
  add("emi-nocost", variants(emi.NOCOST_DEFAULTS, { months: emi.NOCOST_TENURES }), emi.calcNoCost);
  for (const age of ["lt60", "60to80", "80plus"])
    for (const salaryY of [400000, 1200000, 1275000, 1300000, 2500000, 6000000, 25000000, 60000000])
      add("tax", [{ ...tax.TAX_DEFAULTS, age, salary: salaryY }], (s) => ({ new: tax.calcTax(s, "new"), old: tax.calcTax(s, "old"), breakEven: tax.breakEvenDeductions(s) }));
  add("tax", variants(tax.TAX_DEFAULTS, { age: ["60to80"] }), (s) => ({ new: tax.calcTax(s, "new"), old: tax.calcTax(s, "old"), breakEven: tax.breakEvenDeductions(s) }));
  add("hra", variants(hra.HRA_DEFAULTS, { period: ["y"], months: [6], city: [hra.OTHER_CITY], slab: [5, 20] }), hra.calcHra);
  for (const mode of ["add", "remove"]) add("gst", variants({ ...gst.GST_DEFAULTS, mode }, { rate: [0, 3, 5, 40], supply: ["inter"] }), gst.calcGst);
  for (const k of tds.KINDS) {
    const base = { ...tds.TDS_DEFAULTS, kind: k.id, amount: k.example };
    add("tds", [base, { ...base, amount: k.limit }, { ...base, amount: k.limit + 1 }, { ...base, pan: false }, { ...base, payee: "other" }, { ...base, senior: true }, { ...base, form15: true }, { ...base, total: 150000 }], tds.calcTds);
  }
  for (const regime of ["new", "old"]) add("inhand", variants({ ...inhand.INHAND_DEFAULTS, regime }, { basicMode: ["m", "y"], pf: ["cap", "none"], ptPeriod: ["y"] }), inhand.calcInHand);
  for (const mode of ["pct", "amt"]) add("salary", variants({ ...salary.HIKE_DEFAULTS, mode }, { period: ["m"] }), (s) => salary.calcHike(s));
  add("notice", variants(notice.NOTICE_DEFAULTS, { unit: ["m"], n: [1, 2, 30, 90], start: ["same"], leave: [10], buyout: [15] }), (s) => notice.calcNotice(s, start, new Date(2026, 1, 10)));
  add("gratuity", variants(gratuity.GRATUITY_DEFAULTS, { type: ["fixed"], reason: ["death"] }), (s) => gratuity.calcGratuity(s, new Date(2018, 5, 1), new Date(2026, 0, 31)));
  add("gratuity", [gratuity.GRATUITY_DEFAULTS], (s) => gratuity.calcGratuity(s, new Date(2023, 5, 1), start));

  const amounts = [0, 999, 1234.56, 99999, 100000, 1234567, 12345678, 1234567890, -4500];
  add("format", amounts.map((n) => ({ n })), ({ n }) => ({ inr: ppf.inr(n), short: ppf.short(n), inr2: gst.inr2(n) }));
  add("format", [{ date: "2026-01-31" }, { date: "2028-02-29" }], ({ date }) => ({ day: ppf.fmtDate(ppf.parseDate(date)), month: emi.fmtMonth(ppf.parseDate(date)), fy: ppf.fyLabel(ppf.fyStartOf(ppf.parseDate(date))) }));
  return out;
}
