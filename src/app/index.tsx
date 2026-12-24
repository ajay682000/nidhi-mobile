import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LogoMark from "@/components/brand/LogoMark";
import LiveSip from "@/components/home/LiveSip";
import ToolCard from "@/components/home/ToolCard";
import { MenuButton } from "@/components/nav/TopBar";
import { CATS, TOOLS, type Cat } from "@/lib/tools";
import { HOME_ACCENT } from "@/theme/accent";
import Aurora from "@/theme/Aurora";
import { useColors } from "@/theme/colors";
import { BIG_MAX } from "@/theme/text";

const TABS: { id: Cat | "all"; label: string }[] = [{ id: "all", label: "All" }, ...CATS];

export default function Home() {
  const c = useColors();
  const inset = useSafeAreaInsets();
  const [cat, setCat] = useState<Cat | "all">("all");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return TOOLS.filter((t) => (cat === "all" || t.cat === cat) && (!n || `${t.title} ${t.code} ${t.blurb}`.toLowerCase().includes(n)));
  }, [cat, q]);

  return (
    <View style={s.screen}>
      <Aurora accent={HOME_ACCENT} />
      <FlatList
        data={list}
        keyExtractor={(t) => t.href}
        renderItem={({ item }) => <ToolCard tool={item} />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[s.content, { paddingTop: inset.top + 12, paddingBottom: inset.bottom + 24 }]}
        ListHeaderComponent={
          <View style={s.head}>
            <View style={s.brand}>
              <LogoMark size={30} color={c.brand} knock={c.onBrand} />
              <Text style={[s.brandName, { color: c.text }]}>Nidhi</Text>
              <MenuButton />
            </View>
            <Text maxFontSizeMultiplier={BIG_MAX} style={[s.h1, { color: c.text }]} accessibilityRole="header">Know your numbers before you sign.</Text>
            <Text style={[s.lede, { color: c.muted }]}>
              {TOOLS.length} calculators for deposits, loans, investments, tax and your salary. Nothing you type leaves your phone.
            </Text>
            <TextInput value={q} onChangeText={setQ} placeholder="Search: tax, loan, pension…" placeholderTextColor={c.muted}
              accessibilityLabel="Find a calculator" returnKeyType="search" autoCorrect={false} clearButtonMode="while-editing"
              style={[s.search, { color: c.text, backgroundColor: c.field, borderColor: c.rule }]} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={s.tabs} contentContainerStyle={s.tabsRow}>
              {TABS.map((t) => {
                const on = cat === t.id;
                return (
                  <Pressable key={t.id} onPress={() => setCat(t.id)} accessibilityRole="button" accessibilityState={{ selected: on }}
                    style={[s.tab, { backgroundColor: on ? c.brand : c.card, borderColor: on ? c.brand : c.rule }]}>
                    <Text style={[s.tabText, { color: on ? c.onBrand : c.text }]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {cat === "all" && !q.trim() && <View style={s.live}><LiveSip /></View>}
          </View>
        }
        ListEmptyComponent={<Text style={[s.empty, { color: c.muted }]}>No calculator matches “{q}”. Try “tax”, “loan” or “pension”.</Text>}
        ListFooterComponent={
          <View style={s.end}>
            <Text style={[s.foot, { color: c.muted }]}>Estimates to help you plan, not financial or tax advice. Rules change, so check before you act.</Text>
            <Link href="/about" asChild>
              <Pressable accessibilityRole="link" style={s.about}><Text style={[s.aboutText, { color: c.brand }]}>About, sources & privacy</Text></Pressable>
            </Link>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: "100%", maxWidth: 720, alignSelf: "center" },
  head: { paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandName: { flex: 1, fontSize: 20, fontWeight: "800", letterSpacing: -0.4 },
  h1: { fontSize: 38, lineHeight: 42, fontWeight: "800", letterSpacing: -1.4, marginTop: 16 },
  lede: { fontSize: 16, lineHeight: 23 },
  search: { minHeight: 50, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginTop: 6 },
  tabs: { marginHorizontal: -20 },
  tabsRow: { gap: 8, paddingHorizontal: 20 },
  tab: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 22, borderWidth: 1 },
  tabText: { fontSize: 15, fontWeight: "600" },
  live: { marginHorizontal: -4 },
  empty: { paddingHorizontal: 20, paddingVertical: 24, fontSize: 16, lineHeight: 23 },
  end: { paddingHorizontal: 20, paddingTop: 12, gap: 4 },
  about: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  aboutText: { fontSize: 15, fontWeight: "700" },
  foot: { fontSize: 13, lineHeight: 19 },
});
