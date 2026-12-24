import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { BIG_MAX, useTextScale } from "@/theme/text";
import { spoken } from "./spoken";

export function Card({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={[s.card, { backgroundColor: c.card, borderColor: c.rule }]}>{children}</View>;
}

export function Heading({ children }: { children: ReactNode }) {
  const c = useColors();
  const { fonts } = useCalcTheme();
  return <Text accessibilityRole="header" maxFontSizeMultiplier={BIG_MAX} style={[s.h2, { color: c.text }, fonts.heading ? { fontFamily: fonts.heading } : s.bold]}>{children}</Text>;
}

/** A labelled input group. */
export function Field({ label, hint, value, children }: { label: string; hint?: string; value?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={s.field}>
      <View style={s.labelRow}>
        <Text style={[s.label, { color: c.text }]}>{label}{hint ? <Text style={[s.hint, { color: c.muted }]}>  {hint}</Text> : null}</Text>
        {value ? <Text accessibilityLabel={spoken(value)} style={[s.label, s.value, { color: c.text }]}>{value}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export function Hint({ children, bad, live }: { children: ReactNode; bad?: boolean; live?: boolean }) {
  const c = useColors();
  return <Text accessibilityLiveRegion={live ? "polite" : "none"} style={[s.hint, { color: bad ? c.bad : c.muted }]}>{children}</Text>;
}

/** The headline result, in the calculator's own colours. */
export function Result({ label, value, sub, children }: { label: string; value: string; sub?: ReactNode; children?: ReactNode }) {
  const { palette: { panel }, fonts } = useCalcTheme();
  return (
    <View style={[s.panel, { backgroundColor: panel.bg }]}>
      <View accessible accessibilityLiveRegion="polite">
        <Text style={[s.panelText, { color: panel.ink }]}>{label}</Text>
        <Text accessibilityLabel={spoken(value)} maxFontSizeMultiplier={BIG_MAX} style={[s.big, { color: panel.ink }, fonts.figures ? { fontFamily: fonts.figures } : s.bold]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>{value}</Text>
        {sub ? <Text style={[s.panelText, { color: panel.ink }]}>{sub}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export type Stat = { label: string; value: string; strong?: boolean; tone?: "bad" | "good" };

export function Stats({ items }: { items: Stat[] }) {
  const { stacked } = useTextScale();
  const c = useColors();
  return (
    <View style={s.stats}>
      {items.map((x) => (
        <View key={x.label} accessible accessibilityLabel={spoken(`${x.label}, ${x.value}`)} style={[s.stat, stacked && s.statWide, { backgroundColor: c.card, borderColor: c.rule }]}>
          <Text style={[s.hint, { color: c.muted }]}>{x.label}</Text>
          <Text style={[s.statValue, { color: c.text }]}>{x.value}</Text>
        </View>
      ))}
    </View>
  );
}

/** Label and amount pairs, like a bill. */
export function Lines({ items }: { items: Stat[] }) {
  const c = useColors();
  const { fonts } = useCalcTheme();
  return (
    <View>
      {items.map((x, i) => (
        <View key={x.label} accessible accessibilityLabel={spoken(`${x.label}, ${x.value}`)} style={[s.line, i > 0 && { borderTopWidth: 1, borderTopColor: c.rule }]}>
          <Text style={[s.lineText, { color: x.strong ? c.text : c.muted }, x.strong && s.bold]}>{x.label}</Text>
          <Text style={[s.lineText, s.lineValue, { color: x.tone ? c[x.tone] : c.text }, x.strong && s.lineStrong, fonts.figures ? { fontFamily: fonts.figures } : s.bold]}>{x.value}</Text>
        </View>
      ))}
    </View>
  );
}

/** "Good to know": bold lead-ins with a line of detail each, then the small print. */
export function Notes({ items, small }: { items: [lead: string, text: string][]; small?: string }) {
  const c = useColors();
  return (
    <Card>
      <Heading>Good to know</Heading>
      {items.map(([lead, text]) => (
        <Text key={lead} style={[s.note, { color: c.text }]}><Text style={s.bold}>{lead}</Text> {text}</Text>
      ))}
      {small ? <Text style={[s.small, { color: c.muted }]}>{small}</Text> : null}
    </Card>
  );
}

/** A heads-up that depends on the inputs, such as likely TDS. */
export function Notice({ children }: { children: ReactNode }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View style={[s.notice, { backgroundColor: c.card, borderColor: c.rule, borderLeftColor: palette.accent }]}>
      <Text accessibilityLiveRegion="polite" style={[s.noticeText, { color: c.text }]}>{children}</Text>
    </View>
  );
}

export function Disclosure({ title, startOpen, children }: { title: string; startOpen?: boolean; children: ReactNode }) {
  const c = useColors();
  const [open, setOpen] = useState(!!startOpen);
  return (
    <View style={[s.disclosure, { borderColor: c.rule }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={s.summary}>
        <Text style={[s.label, s.grow, { color: c.text }]}>{title}</Text>
        <Text style={[s.label, { color: c.muted }]} accessibilityElementsHidden importantForAccessibility="no">{open ? "−" : "+"}</Text>
      </Pressable>
      {open && <View style={s.inner}>{children}</View>}
    </View>
  );
}

const s = StyleSheet.create({
  bold: { fontWeight: "700" },
  grow: { flex: 1 },
  card: { borderRadius: 24, borderCurve: "continuous", borderWidth: 1, padding: 18, gap: 20 },
  h2: { fontSize: 23, lineHeight: 30, letterSpacing: -0.4 },
  field: { gap: 10 },
  labelRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: 12 },
  label: { fontSize: 16, fontWeight: "600", flexShrink: 1 },
  value: { maxWidth: "100%", fontVariant: ["tabular-nums"] },
  hint: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  panel: { borderRadius: 28, borderCurve: "continuous", padding: 22, gap: 16 },
  panelText: { fontSize: 15, lineHeight: 22, opacity: 0.9 },
  big: { fontSize: 40, lineHeight: 52, letterSpacing: -0.8 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  stat: { flexGrow: 1, flexBasis: "46%", borderRadius: 20, borderCurve: "continuous", borderWidth: 1, padding: 14, gap: 2 },
  statWide: { flexBasis: "100%" },
  statValue: { fontSize: 19, fontWeight: "700", fontVariant: ["tabular-nums"] },
  line: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12, paddingVertical: 11 },
  lineText: { fontSize: 16 },
  lineValue: { marginLeft: "auto", maxWidth: "100%" },
  lineStrong: { fontSize: 19 },
  note: { fontSize: 16, lineHeight: 24, marginTop: -4 },
  small: { fontSize: 13, lineHeight: 19 },
  notice: { borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderLeftWidth: 4, padding: 16 },
  noticeText: { fontSize: 15, lineHeight: 22 },
  disclosure: { borderWidth: 1, borderRadius: 16, borderCurve: "continuous" },
  summary: { flexDirection: "row", alignItems: "center", minHeight: 48, paddingHorizontal: 14, gap: 10 },
  inner: { gap: 18, padding: 14, paddingTop: 4 },
});
