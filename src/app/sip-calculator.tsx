import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { AMOUNTS, RETURNS, useSip } from "@/components/sip/useSip";
import CalcScreen from "@/components/ui/CalcScreen";
import { AreaChart, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, SliderInput } from "@/components/ui/inputs";
import { Card, Disclosure, Field, Heading, Hint, Notes, Result, Stats } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import type { SipInputs } from "@/lib/sip";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#0c2a4d", ink: "#e8f3ff" }, panel: { bg: "#0c2a4d", ink: "#e8f3ff" }, accent: "#0369a1", onAccent: "#ffffff", main: "#0ea5e9", other: "#94a3b8" },
  dark: { hero: { bg: "#0a2340", ink: "#e4f1ff" }, panel: { bg: "#0a2340", ink: "#e4f1ff" }, accent: "#7dd3fc", onAccent: "#06101c", main: "#38bdf8", other: "#7d8ea5" },
};

const yrs = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

export default function SipScreen() {
  const [loaded] = useFonts({ Sora_700Bold });
  const { s, set: put, reset, dirty, res, level } = useSip();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<SipInputs>) => { put(patch); setPicked(null); };
  const row = picked !== null ? res.rows[picked] : undefined;
  const gainPct = res.invested ? (res.gains / res.invested) * 100 : 0;
  const step = s.stepUp > 0;

  return (
    <CalcScreen href="/sip-calculator" title="SIP calculator" palettes={palettes} fonts={loaded ? { heading: "Sora_700Bold", figures: "Sora_700Bold" } : {}}
      intro="See what a monthly investment in mutual funds could grow to, with an optional yearly step-up, a starting lump sum, and the value in today's money.">
      <Card>
        <Field label="Monthly SIP">
          <NumberInput money label="Monthly SIP in rupees" value={s.amt} onChange={(amt) => set({ amt })} />
          <Chips options={AMOUNTS.map((v) => ({ value: v, label: short(v) }))} value={s.amt} onChange={(amt) => set({ amt })} />
        </Field>
        <Field label="Expected return" hint="a year">
          <View style={st.row}>
            <View style={st.grow}><SliderInput label="Expected return" min={1} max={30} step={0.5} value={s.rate} onChange={(rate) => set({ rate })} /></View>
            <NumberInput label="Expected return, percent a year" unit="%" width={104} max={50} value={s.rate} onChange={(rate) => set({ rate })} />
          </View>
          <Chips options={RETURNS.map((r) => ({ value: r.v, label: r.label }))} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Time period">
          <View style={st.row}>
            <View style={st.grow}><SliderInput label="Time period in years" min={1} max={40} step={1} value={s.years} onChange={(years) => set({ years })} /></View>
            <NumberInput whole label="Time period in years" unit="yrs" width={104} min={1} max={50} value={s.years} onChange={(years) => set({ years })} />
          </View>
        </Field>
        <Disclosure title="Step-up, lump sum and inflation" startOpen={s.stepUp > 0 || s.lump > 0}>
          <Field label="Increase SIP every year by" hint="step-up">
            <NumberInput label="Yearly step-up, percent" unit="%" max={50} value={s.stepUp} onChange={(stepUp) => set({ stepUp })} />
          </Field>
          <Field label="Starting lump sum" hint="optional">
            <NumberInput money label="Starting lump sum in rupees" value={s.lump} onChange={(lump) => set({ lump })} />
          </Field>
          <Field label="Inflation" hint="for today's value">
            <NumberInput label="Inflation, percent a year" unit="%" max={20} value={s.inflation} onChange={(inflation) => set({ inflation })} />
          </Field>
        </Disclosure>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label={`Estimated value after ${yrs(s.years)}`} value={inr(res.value)}
        sub={`${res.invested ? (res.value / res.invested).toFixed(2) + "× your money. " : ""}About ${inr(res.real)} in today's money at ${s.inflation}% inflation.`} />
      <Stats items={[
        { label: "You invest", value: short(res.invested) },
        { label: "Estimated returns", value: short(res.gains) },
        { label: "Gain on investment", value: `+${gainPct.toFixed(0)}%` },
        ...(step ? [{ label: "Last year's SIP", value: `${inr(res.rows[res.rows.length - 1].sip)}/mo` }] : []),
      ]} />
      <Card>
        {level && <Hint>Stepping up by {s.stepUp}% a year adds {inr(res.value - level.value)} compared to a flat {inr(s.amt)} SIP ({short(level.value)}).</Hint>}
        <Legend main="Value" other="Invested" />
        <AreaChart label="Invested amount and estimated value over time" from="Start" to={`Year ${res.rows.length}`} picked={picked} onPick={setPicked}
          points={[{ main: s.lump, other: s.lump }, ...res.rows.map((r) => ({ main: r.value, other: r.invested }))]}
          tip={row ? `Year ${row.year}: invested ${inr(row.invested)}, worth ${inr(row.value)}` : "Tap or drag on the chart to see any year."} />
      </Card>
      <Card>
        <Heading>Year by year</Heading>
        <DataTable onPick={setPicked} head={["Year", ...(step ? ["Monthly SIP"] : []), "Invested", "Returns", "Value", "In today's money"]}
          rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [String(r.year), ...(step ? [inr(r.sip)] : []), inr(r.invested), inr(r.gains), inr(r.value), inr(r.real)] }))} />
      </Card>
      <Notes items={[
        ["Returns aren't guaranteed.", "Mutual fund returns go up and down with the market. The rate here is a steady average for planning, not a promise."],
        ["Formula:", "FV = P × ((1 + i)ⁿ − 1) ÷ i × (1 + i), with i the yearly return ÷ 12 and n the number of months. Each instalment is counted at the start of the month."],
        ["Step-up", "raises your SIP each year, often in line with salary hikes. It has a big effect over long periods."],
        ["Tax on equity funds:", "gains held over a year are long-term and taxed at 12.5% above ₹1.25 lakh a year. Gains within a year are taxed at 20%. Debt fund gains are taxed at your slab."],
        ["Inflation", "eats into what money can buy. The \"today's money\" figure shows the final value in current rupees."],
      ]} small="This is an illustration, not investment advice. Mutual fund investments are subject to market risks; past returns don't guarantee future ones." />
    </CalcScreen>
  );
}

const st = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: 12 }, grow: { flex: 1 } });
