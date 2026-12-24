import { router } from "expo-router";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView, KeyboardToolbar } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TOOLS } from "@/lib/tools";
import Aurora from "@/theme/Aurora";
import { useColors } from "@/theme/colors";
import { CalcContext, type Fonts, type Palette } from "@/theme/palette";
import { TITLE_MAX } from "@/theme/text";

const IOS = Platform.OS === "ios";

type Props = { href: string; title: string; intro: string; palettes: { light: Palette; dark: Palette }; fonts?: Fonts; children: ReactNode };

/** The frame every calculator sits in: aurora, back link, header card and scrolling content. */
export default function CalcScreen({ href, title, intro, palettes, fonts = {}, children }: Props) {
  const c = useColors();
  const inset = useSafeAreaInsets();
  const palette = c.dark ? palettes.dark : palettes.light;
  const tool = TOOLS.find((t) => t.href === href)!;
  const ink = palette.hero?.ink ?? c.text;

  return (
    <CalcContext.Provider value={{ palette, fonts }}>
      <View style={s.screen}>
        <Aurora accent={tool} />
        {/* keeps the field being typed in above the keyboard (and above the iOS toolbar) */}
        <KeyboardAwareScrollView style={s.screen} bottomOffset={IOS ? 76 : 28} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          contentContainerStyle={[s.content, { paddingTop: inset.top + 4, paddingBottom: inset.bottom + 32 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to all calculators" style={s.back}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
            <Text style={[s.backText, { color: c.text }]}>← Nidhi</Text>
          </Pressable>
          <View style={[s.hero, palette.hero ? { backgroundColor: palette.hero.bg, borderColor: "transparent" } : { backgroundColor: c.card, borderColor: c.rule }]}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_MAX} style={[s.h1, { color: ink }, fonts.heading ? { fontFamily: fonts.heading } : s.bold]}>{title}</Text>
            <Text style={[s.intro, { color: ink }]}>{intro}</Text>
          </View>
          {children}
        </KeyboardAwareScrollView>
        {/* iPhone number keypads have no Done key of their own */}
        {IOS && <KeyboardToolbar />}
      </View>
    </CalcContext.Provider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 16, gap: 16 },
  back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4, marginBottom: -8 },
  backText: { fontSize: 16, fontWeight: "700" },
  hero: { borderRadius: 28, borderCurve: "continuous", borderWidth: 1, padding: 24, gap: 10 },
  h1: { fontSize: 34, lineHeight: 41, letterSpacing: -0.8 },
  bold: { fontWeight: "800" },
  intro: { fontSize: 16, lineHeight: 23, opacity: 0.88 },
});
