import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme/colors";
import { useOpenMenu } from "./Menu";

const MAX = 1.5; // the bar stays one line high

export function MenuButton() {
  const c = useColors();
  const open = useOpenMenu();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Calculators menu" accessibilityHint="Lists every calculator" onPress={open}
      style={({ pressed }) => [s.menu, { backgroundColor: c.card, borderColor: c.rule }, pressed && s.pressed]}>
      <View style={s.bars}>
        {[0, 1, 2].map((i) => <View key={i} style={[s.barLine, { backgroundColor: c.text }]} />)}
      </View>
      <Text maxFontSizeMultiplier={MAX} style={[s.text, { color: c.text }]}>Menu</Text>
    </Pressable>
  );
}

/** Back to home on the left, the calculators menu on the right. Stays put while the page scrolls. */
export default function TopBar() {
  const c = useColors();
  const inset = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingTop: inset.top + 4 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to home" style={s.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
        <Text maxFontSizeMultiplier={MAX} style={[s.text, { color: c.text }]}>← Nidhi</Text>
      </Pressable>
      <MenuButton />
    </View>
  );
}

const s = StyleSheet.create({
  bar: { width: "100%", maxWidth: 720, alignSelf: "center", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 6 },
  back: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  text: { fontSize: 16, fontWeight: "700" },
  menu: { flexDirection: "row", alignItems: "center", gap: 9, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1 },
  pressed: { opacity: 0.7 },
  bars: { gap: 3.5 },
  barLine: { width: 16, height: 2, borderRadius: 1 },
});
