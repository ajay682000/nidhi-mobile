// The Modern theme's surfaces, matching modern.css on the web.
import { useColorScheme } from "react-native";

const light = {
  dark: false,
  background: "#f4f6f6",
  sheet: "#ffffff",
  text: "#0f1c1d",
  muted: "#526163",
  bad: "#b3261e",
  good: "#2e7d4f",
  card: "rgba(255,255,255,0.72)",
  field: "rgba(255,255,255,0.88)",
  rule: "rgba(15,28,29,0.09)",
  brand: "#0b5d63",
  onBrand: "#ffffff",
};
const dark: Colors = {
  dark: true,
  background: "#06090b",
  sheet: "#151c1f",
  text: "#eef3f3",
  muted: "#a3b1b3",
  bad: "#ff8a80",
  good: "#7fd6a0",
  card: "rgba(255,255,255,0.06)",
  field: "rgba(0,0,0,0.28)",
  rule: "rgba(255,255,255,0.1)",
  brand: "#5fc4c9",
  onBrand: "#06201f",
};

export type Colors = typeof light;
export const useColors = (): Colors => (useColorScheme() === "dark" ? dark : light);
