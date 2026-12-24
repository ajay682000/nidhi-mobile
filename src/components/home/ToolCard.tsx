import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CATS, type Tool } from "@/lib/tools";
import { useColors } from "@/theme/colors";
import { useTextScale } from "@/theme/text";

export default function ToolCard({ tool }: { tool: Tool }) {
  const c = useColors();
  const { scale } = useTextScale();
  const cat = CATS.find((x) => x.id === tool.cat)!;
  return (
    <Link href={tool.href as Href} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`${tool.title} calculator. ${tool.blurb}`}
        style={StyleSheet.flatten([s.card, scale >= 1.6 && s.tall, { backgroundColor: c.card, borderColor: c.rule }])}>
        <View style={[s.tile, { backgroundColor: tool.bg }]}>
          <Text style={[s.code, { color: tool.fg, fontSize: tool.code.length > 3 ? 13 : 17 }]} numberOfLines={1} maxFontSizeMultiplier={1.1}>{tool.code}</Text>
        </View>
        <View style={scale < 1.6 ? s.body : s.wide}>
          <Text style={[s.cat, { color: c.muted }]}>{cat.label}</Text>
          <Text style={[s.title, { color: c.text }]}>{tool.title}</Text>
          <Text style={[s.blurb, { color: c.muted }]}>{tool.blurb}</Text>
        </View>
      </Pressable>
    </Link>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: "row", gap: 14, padding: 16, borderRadius: 24, borderCurve: "continuous", borderWidth: 1, marginHorizontal: 16, marginBottom: 12 },
  tall: { flexDirection: "column" },
  wide: { gap: 2 },
  tile: { width: 54, height: 54, borderRadius: 16, borderCurve: "continuous", alignItems: "center", justifyContent: "center" },
  code: { fontWeight: "800" },
  body: { flex: 1, gap: 2 },
  cat: { fontSize: 12, fontWeight: "600" },
  title: { fontSize: 18, fontWeight: "700", letterSpacing: -0.3 },
  blurb: { fontSize: 14, lineHeight: 20 },
});
