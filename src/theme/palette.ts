// Each calculator keeps its own colours and fonts from the web, on the Modern theme's glass surfaces.
import { createContext, useContext } from "react";

export type Palette = {
  /** The page header card. Leave out for a plain glass header. */
  hero?: { bg: string; ink: string };
  /** The headline result card. */
  panel: { bg: string; ink: string };
  accent: string;
  onAccent: string;
  /** Chart and split colours: `main` for the first series, `other` for the second. */
  main: string;
  other: string;
  /** For charts that divide three ways. */
  third?: string;
};
export type Fonts = { heading?: string; figures?: string };

export type CalcTheme = { palette: Palette; fonts: Fonts };
export const CalcContext = createContext<CalcTheme | null>(null);

export function useCalcTheme() {
  const t = useContext(CalcContext);
  if (!t) throw new Error("Calculator controls must be inside a CalcScreen");
  return t;
}
