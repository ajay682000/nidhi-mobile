// The phone's text size setting.
import { useWindowDimensions } from "react-native";

/** Headings and headline figures are already big, so they grow less than body text. */
export const BIG_MAX = 1.5;
/** Screen titles, so "calculator" still fits on one line of a small phone. */
export const TITLE_MAX = 1.25;
/** Typed amounts: larger than this and ₹1,00,000 no longer fits its box. */
export const INPUT_MAX = 1.8;

/** How much larger than usual the reader wants text, and whether side-by-side controls should stack to make room. */
export function useTextScale() {
  const { fontScale, width } = useWindowDimensions();
  return { scale: fontScale, width, stacked: fontScale >= 1.3 };
}
