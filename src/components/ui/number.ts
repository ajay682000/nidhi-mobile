// Turning typed text into numbers, and numbers into tidy field text.

/** Money ignores commas (1,50,000); elsewhere a comma is some keyboards' decimal point. */
export function parseNumber(text: string, money: boolean) {
  const n = Number((money ? text.replace(/,/g, "") : text.replace(",", ".")).replace(/[₹%\s]/g, "").replace("−", "-"));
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

/** Which rows to show when there could be thousands: evenly spaced, always with the first and last. */
export function thin(count: number, most = 100) {
  const step = Math.max(1, Math.ceil((count - 1) / most));
  const out: number[] = [];
  for (let i = 0; i < count - 1; i += step) out.push(i);
  if (count > 0) out.push(count - 1);
  return { step, indexes: out };
}

export const showMoney = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
