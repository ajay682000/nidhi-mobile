// Turning typed text into numbers, and numbers into tidy field text.

/** Money ignores commas (1,50,000); elsewhere a comma is some keyboards' decimal point. */
export function parseNumber(text: string, money: boolean) {
  const n = Number((money ? text.replace(/,/g, "") : text.replace(",", ".")).replace(/[₹%\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function fit(n: number, { min = 0, max = Infinity, whole = false }: { min?: number; max?: number; whole?: boolean }) {
  return Math.max(min, Math.min(max, whole ? Math.round(n) : n));
}

/** Sliders can report 7.1000003 for 7.1: bring the value back onto the step. */
export function onStep(v: number, step: number) {
  const places = (String(step).split(".")[1] ?? "").length;
  return Number((Math.round(v / step) * step).toFixed(places));
}

export const showMoney = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
