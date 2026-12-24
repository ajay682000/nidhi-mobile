import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { useFonts } from "expo-font";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PRESETS, useSsy } from "@/components/ssy/useSsy";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Button, Chips, NumberInput, ResetButton, Segmented, Select, SliderInput } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import { DEPOSIT_YEARS, SSY_MAX, SSY_MIN, SSY_RATE, TERM_YEARS, type SsyFreq, type SsyInputs } from "@/lib/ssy";
import { useColors } from "@/theme/colors";
import type { Palette } from "@/theme/palette";

// The light accent is a shade deeper than the web's coral, so white text on it is easy to read.
const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#ffe7dc", ink: "#2f1f1d" }, panel: { bg: "#ffd9d2", ink: "#2f1f1d" }, accent: "#c23a33", onAccent: "#ffffff", main: "#e8564f", other: "#22a38f" },
  dark: { hero: { bg: "#2a1a17", ink: "#fbece6" }, panel: { bg: "#44201d", ink: "#fbece6" }, accent: "#ff7a70", onAccent: "#17110f", main: "#ff7a70", other: "#4fd6bf" },
};

const YEARS = Array.from({ length: 16 }, (_, i) => 2016 + i).map((y) => ({ value: y, label: `FY ${y}-${String((y + 1) % 100).padStart(2, "0")}` }));

export default function SsyScreen() {
  const [loaded] = useFonts({ Fredoka_600SemiBold });
  const c = useColors();
  const { s, set: put, reset, dirty, res, fy, setFreq, steps } = useSsy();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<SsyInputs>) => { put(patch); setPicked(null); };
  const row = picked !== null ? res.rows[picked] : undefined;
  const yearly = s.freq === "yearly";
  const accent = c.dark ? palettes.dark : palettes.light;
  const bars = useMemo(() => {
    const top = res.maturity || 1;
    const out: { key: string; main: number; other: number }[] = [];
    let dep = 0;
    for (const r of res.rows) {
      dep += r.deposit;
      out.push({ key: String(r.year), main: (dep / top) * 100, other: ((r.balance - dep) / top) * 100 });
    }
    return out;
  }, [res]);

  return (
    <CalcScreen href="/sukanya-samriddhi-calculator" title="Sukanya Samriddhi calculator" palettes={palettes} fonts={loaded ? { heading: "Fredoka_600SemiBold", figures: "Fredoka_600SemiBold" } : {}}
      intro="See what a Sukanya Samriddhi account grows to for your daughter: deposits for 15 years, maturity at 21 years, and tax-free at every step.">
      <Card>
        <Field label="I'll deposit">
          <Segmented<SsyFreq> label="How often you deposit" value={s.freq} onChange={(f) => { setFreq(f); setPicked(null); }}
            options={[{ value: "yearly", label: "Once a year" }, { value: "monthly", label: "Every month" }]} />
        </Field>
        <Field label={yearly ? "Amount a year" : "Amount a month"}>
          <NumberInput money label={yearly ? "Amount a year in rupees" : "Amount a month in rupees"} value={s.amount} onChange={(amount) => set({ amount })} />
          <Chips options={PRESETS[s.freq].map((v) => ({ value: v, label: short(v) }))} value={s.amount} onChange={(amount) => set({ amount })} />
          {res.capped && <Hint bad live>The limit is {inr(SSY_MAX)} a year, so only that much is counted.</Hint>}
          {res.belowMin && <Hint bad live>The minimum is {inr(SSY_MIN)} a year.</Hint>}
        </Field>
        <Field label="Her age when the account opens" value={s.age === 0 ? "under 1" : `${s.age} ${s.age === 1 ? "year" : "years"}`}>
          <SliderInput label="Her age when the account opens, in years" min={0} max={10} step={1} value={s.age} onChange={(age) => set({ age })} />
          <View style={st.ends}><Hint>Newborn</Hint><Hint>10 years (last chance)</Hint></View>
        </Field>
        <Field label="First year">
          <Select label="First year" value={s.startYear} onChange={(startYear) => set({ startYear })} options={YEARS} />
        </Field>
        <Field label="Interest" hint="a year">
          <NumberInput label="Interest, percent a year" unit="%" max={15} value={s.rate} onChange={(rate) => set({ rate })} />
          {s.rate !== SSY_RATE && <Button label={`Use the current rate (${SSY_RATE}%)`} onPress={() => set({ rate: SSY_RATE })} />}
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label={`At maturity, when she's ${s.age + TERM_YEARS}`} value={inr(res.maturity)}
        sub={`in FY ${fy(TERM_YEARS)} · ${res.deposited > 0 ? `${(res.maturity / res.deposited).toFixed(1)}× what you put in` : "add a deposit to start"}`} />
      <Card>
        <Lines items={[
          { label: "You deposit", value: short(res.deposited) },
          { label: "Interest earned", value: short(res.interest) },
        ]} />
        {res.maturity > 0 && <SplitBar pct={(res.deposited / res.maturity) * 100} label={`Deposits ${inr(res.deposited)}, interest ${inr(res.interest)}`} />}
        <Hint>{inr(res.yearly)} a year × {DEPOSIT_YEARS} years, at {s.rate}% a year.</Hint>
        <Hint>Tax-free deposits, interest and maturity (EEE). Deposits get an 80C deduction in the old tax regime. Government-backed, with the rate reviewed every quarter.</Hint>
      </Card>

      <Card>
        <Heading>Her journey</Heading>
        {steps.map((x) => (
          <View key={x.tag} accessible style={st.step}>
            <View style={[st.age, { backgroundColor: accent.accent }]}><Text maxFontSizeMultiplier={1.3} style={[st.ageText, { color: accent.onAccent }]}>{x.age}</Text></View>
            <View style={st.grow}>
              <Text style={[st.tag, { color: c.text }]}>{x.tag}</Text>
              <Hint>age {x.age} · {x.when}</Hint>
              <Text style={[st.text, { color: c.text }]}>{x.text}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Heading>Year by year</Heading>
        <Legend main="Your deposits" other="Interest" />
        <BarChart label={`Balance grows to ${short(res.maturity)} over ${TERM_YEARS} years`} bars={bars} picked={picked} onPick={setPicked} from="Year 1" to={`Year ${TERM_YEARS}`}
          tip={row ? `Year ${row.year} (FY ${row.fy}), she's ${row.age}: balance ${inr(row.balance)}, interest that year ${inr(row.interest)}` : `Deposits run for ${DEPOSIT_YEARS} years, then it just grows. Tap or drag on the bars to see any year.`} />
        <DataTable onPick={setPicked} head={["Year", "FY", "Age at year end", "Deposit", "Interest", "Balance"]}
          rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, tinted: r.year > DEPOSIT_YEARS, cells: [String(r.year), r.fy, String(r.age), r.deposit ? inr(r.deposit) : "—", inr(r.interest), inr(r.balance)] }))} />
      </Card>
      <Notes items={[
        ["Who can open:", "a parent or guardian, for a girl under 10. One account per girl, and up to two daughters per family (three with twins or triplets)."],
        ["Deposits:", "₹250 to ₹1.5 lakh each financial year, for 15 years from opening. Miss the ₹250 minimum and the account is marked inactive until you pay ₹50 a year as a penalty."],
        ["Deposit by the 5th:", "interest is worked out on the lowest balance between the 5th and the end of each month. A yearly deposit made by 5 April earns interest for the whole year."],
        ["Interest is 8.2%", "for October–December 2026, the same since early 2024. The government reviews it every quarter, so long projections are estimates."],
        ["Withdrawals:", "once she turns 18 or passes Class 10, up to 50% of the previous year's balance can be taken for higher education. The account can also close at 18 for her marriage."],
        ["Maturity:", "21 years from opening. The money is paid to her."],
      ]} small="This is an estimate. Check the latest rate at a post office or your bank." />
    </CalcScreen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  ends: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  step: { flexDirection: "row", gap: 14 },
  age: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  ageText: { fontSize: 17, fontWeight: "700" },
  tag: { fontSize: 16, fontWeight: "700" },
  text: { fontSize: 15, lineHeight: 22 },
});
