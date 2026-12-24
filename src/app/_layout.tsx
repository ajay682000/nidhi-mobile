import "expo-sqlite/localStorage/install"; // gives the shared stores localStorage on phones

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useColors } from "@/theme/colors";

export default function RootLayout() {
  const c = useColors();
  const base = c.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: c.background, text: c.text, primary: c.brand } }}>
      <KeyboardProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </KeyboardProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
