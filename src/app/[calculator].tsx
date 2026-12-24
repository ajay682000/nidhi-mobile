import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TOOLS } from "@/lib/tools";
import Aurora from "@/theme/Aurora";
import { useColors } from "@/theme/colors";

/**
 * Stands in for calculators that have no screen yet. Give one a screen by adding
 * src/app/<name>-calculator.tsx: a named route wins over this one.
 */
export default function CalculatorPlaceholder() {
  const { calculator } = useLocalSearchParams<{ calculator: string }>();
  const c = useColors();
  const inset = useSafeAreaInsets();
  const tool = TOOLS.find((t) => t.href === `/${calculator}`);
  if (!tool) return <Redirect href="/" />;

  return (
    <View style={s.screen}>
      <Aurora accent={tool} />
      <ScrollView contentContainerStyle={[s.content, { paddingTop: inset.top + 8, paddingBottom: inset.bottom + 24 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to all calculators" style={s.back}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
          <Text style={[s.backText, { color: c.text }]}>← Nidhi</Text>
        </Pressable>
        <View style={[s.hero, { backgroundColor: tool.bg }]}>
          <Text style={[s.h1, { color: tool.fg }]} accessibilityRole="header">{tool.title} calculator</Text>
          <Text style={[s.blurb, { color: tool.fg }]}>{tool.blurb}</Text>
        </View>
        <View style={[s.card, { backgroundColor: c.card, borderColor: c.rule }]}>
          <Text style={[s.soon, { color: c.text }]}>This screen isn’t built yet</Text>
          <Text style={[s.note, { color: c.muted }]}>The calculations are already in the app. The inputs, charts and tables come next.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 16, gap: 14 },
  back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4 },
  backText: { fontSize: 16, fontWeight: "700" },
  hero: { borderRadius: 28, borderCurve: "continuous", padding: 24, gap: 10 },
  h1: { fontSize: 32, lineHeight: 37, fontWeight: "800", letterSpacing: -1 },
  blurb: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 24, borderCurve: "continuous", borderWidth: 1, padding: 20, gap: 6 },
  soon: { fontSize: 18, fontWeight: "700" },
  note: { fontSize: 15, lineHeight: 22 },
});
