// Each page glows in its own two colours, as on the web (see ThemeFrame there).
export type Accent = { bg: string; fg: string };
export const HOME_ACCENT: Accent = { bg: "#0b5d63", fg: "#f2a93b" };

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

/** HSL saturation × a lightness bell: how "colourful" a hex colour reads. */
function vivid(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return s * (1 - Math.abs(l - 0.55));
}

/** Whichever of the page's colours is more vivid, for glows. */
export const glowOf = (a: Accent) => (vivid(a.fg) > vivid(a.bg) ? a.fg : a.bg);

/** An even blend of two hex colours. */
export function blend(a: string, b: string) {
  const x = rgb(a), y = rgb(b);
  return "#" + x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, "0")).join("");
}
