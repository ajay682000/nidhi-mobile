import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AreaChart, Legend } from "@/components/ui/charts";
import { SliderInput } from "@/components/ui/inputs";
import { Card, Field } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import { calcSip } from "@/lib/sip";
import { useColors } from "@/theme/colors";
import { CalcContext } from "@/theme/palette";
import { BIG_MAX } from "@/theme/text";

/** A SIP you can play with, as on the website's home page. */
export default function LiveSip() {
  const c = useColors();
  const [amt, setAmt] = useState(10000);
  const [years, setYears] = useState(15);
  const [picked, setPicked] = useState<number | null>(null);
  const res = useMemo(() => calcSip({ amt, rate: 12, years, stepUp: 0, lump: 0, inflation: 6 }), [amt, years]);
  const theme = useMemo(() => ({
    palette: { panel: { bg: c.brand, ink: c.onBrand }, accent: c.brand, onAccent: c.onBrand, main: "#f2a93b", other: c.brand },
    fonts: {},
  }), [c]);
  const row = picked !== null ? res.rows[picked] : undefined;

  return (
    <CalcContext.Provider value={theme}>
      <Card>
        <View style={s.top}>
          <Text style={[s.tag, { color: c.muted }]}>Live · SIP at 12%</Text>
          <Link href="/sip-calculator" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Open the SIP calculator" hitSlop={12}><Text style={[s.open, { color: c.brand }]}>Open →</Text></Pressable>
          </Link>
        </View>
        <View accessible>
          <Text style={[s.text, { color: c.text }]}>In {years} {years === 1 ? "year" : "years"}, {short(amt)} a month becomes</Text>
          <Text maxFontSizeMultiplier={BIG_MAX} style={[s.big, { color: c.text }]} numberOfLines={1} adjustsFontSizeToFit>{inr(res.value)}</Text>
          <Text style={[s.text, { color: c.muted }]}>You put in {inr(res.invested)}. The market adds the rest.</Text>
        </View>
        <Legend main="Value" other="Your money" />
        <AreaChart height={110} label="Value and money put in over time" from="Start" to={`Year ${years}`} picked={picked} onPick={setPicked}
          points={[{ main: 0, other: 0 }, ...res.rows.map((r) => ({ main: r.value, other: r.invested }))]}
          tip={row ? `Year ${row.year}: put in ${inr(row.invested)}, worth ${inr(row.value)}` : `Growth is ${res.value ? ((res.gains / res.value) * 100).toFixed(0) : 0}% of the total.`} />
        <Field label="Monthly" value={inr(amt)}><SliderInput say={inr(amt)} label="Monthly amount" min={500} max={100000} step={500} value={amt} onChange={(v) => { setAmt(v); setPicked(null); }} /></Field>
        <Field label="Years" value={String(years)}><SliderInput label="Years" min={1} max={40} step={1} value={years} onChange={(v) => { setYears(v); setPicked(null); }} /></Field>
      </Card>
    </CalcContext.Provider>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tag: { fontSize: 14, fontWeight: "600" },
  open: { fontSize: 15, fontWeight: "700" },
  text: { fontSize: 15, lineHeight: 22 },
  big: { fontSize: 34, lineHeight: 42, fontWeight: "800", letterSpacing: -0.8 },
});
