import Constants from "expo-constants";
import { router } from "expo-router";
import { useMemo } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Heading, Hint } from "@/components/ui/layout";
import { CONTACT, ESTIMATES, NOT_GOVERNMENT, PRIVACY, PRIVACY_DATE, SOURCES } from "@/content/about";
import { HOME_ACCENT } from "@/theme/accent";
import Aurora from "@/theme/Aurora";
import { useColors } from "@/theme/colors";
import { CalcContext } from "@/theme/palette";
import { TITLE_MAX } from "@/theme/text";

const open = (url: string) => { Linking.openURL(url).catch(() => {}); };

/** Who makes the app, where its rules come from, and the privacy policy. Both stores ask for these inside the app. */
export default function About() {
  const c = useColors();
  const inset = useSafeAreaInsets();
  const theme = useMemo(() => ({
    palette: { panel: { bg: c.brand, ink: c.onBrand }, accent: c.brand, onAccent: c.onBrand, main: "#f2a93b", other: c.brand },
    fonts: {},
  }), [c]);

  return (
    <CalcContext.Provider value={theme}>
      <View style={s.screen}>
        <Aurora accent={HOME_ACCENT} />
        <ScrollView contentContainerStyle={[s.content, { paddingTop: inset.top + 4, paddingBottom: inset.bottom + 32 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to all calculators" style={s.back}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
            <Text style={[s.backText, { color: c.text }]}>← Nidhi</Text>
          </Pressable>
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_MAX} style={[s.h1, { color: c.text }]}>About & privacy</Text>

          <Card>
            <Heading>About Nidhi</Heading>
            <Text style={[s.text, { color: c.text }]}>{NOT_GOVERNMENT}</Text>
            <Text style={[s.text, { color: c.text }]}>{ESTIMATES}</Text>
          </Card>

          <Card>
            <Heading>Official sources</Heading>
            <Hint>Check current rates and rules here. Links open in your browser.</Hint>
            <View>
              {SOURCES.map((x, i) => (
                <Pressable key={x.url} accessibilityRole="link" accessibilityLabel={`${x.name}, for ${x.about}`} onPress={() => open(x.url)}
                  style={[s.source, i > 0 && { borderTopWidth: 1, borderTopColor: c.rule }]}>
                  <Text style={[s.link, { color: c.brand }]}>{x.name}</Text>
                  <Hint>{x.about}</Hint>
                </Pressable>
              ))}
            </View>
          </Card>

          <Card>
            <Heading>Privacy policy</Heading>
            {PRIVACY.map(([lead, text]) => (
              <Text key={lead} style={[s.text, { color: c.text }]}><Text style={s.bold}>{lead}</Text> {text}</Text>
            ))}
            <Pressable accessibilityRole="link" onPress={() => open(CONTACT)} style={s.contact}>
              <Text style={[s.link, { color: c.brand }]}>Ask a question or report a problem</Text>
            </Pressable>
            <Hint>In force from {PRIVACY_DATE}</Hint>
          </Card>

          <Text style={[s.version, { color: c.muted }]}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
        </ScrollView>
      </View>
    </CalcContext.Provider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 16, gap: 16 },
  back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4, marginBottom: -8 },
  backText: { fontSize: 16, fontWeight: "700" },
  h1: { fontSize: 34, lineHeight: 41, letterSpacing: -0.8, fontWeight: "800", paddingHorizontal: 4 },
  text: { fontSize: 16, lineHeight: 24, marginTop: -4 },
  bold: { fontWeight: "700" },
  source: { minHeight: 48, justifyContent: "center", paddingVertical: 10 },
  contact: { minHeight: 44, justifyContent: "center" },
  link: { fontSize: 16, fontWeight: "700" },
  version: { fontSize: 13, textAlign: "center" },
});
