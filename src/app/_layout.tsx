import "expo-sqlite/localStorage/install"; // gives the shared stores localStorage on phones

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColors } from "@/theme/colors";

export default function RootLayout() {
  const c = useColors();
  const base = c.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: c.background, text: c.text, primary: c.brand } }}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
