import "expo-sqlite/localStorage/install"; // gives the shared stores localStorage on phones

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { reloadAppAsync } from "expo";
import { useEffect } from "react";
import { AppState } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { MenuProvider } from "@/components/nav/Menu";
import { useColors } from "@/theme/colors";

const openedOn = new Date().toDateString();

/** The shared code keeps "today" for as long as the app runs, so start afresh when it is reopened on another day. */
function useNewDay() {
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && new Date().toDateString() !== openedOn) reloadAppAsync("A new day");
    });
    return () => sub.remove();
  }, []);
}

export default function RootLayout() {
  useNewDay();
  const c = useColors();
  const base = c.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: c.background, text: c.text, primary: c.brand } }}>
      <KeyboardProvider>
        <MenuProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </MenuProvider>
      </KeyboardProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
