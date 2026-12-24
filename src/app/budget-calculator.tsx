import { Gabarito_700Bold } from "@expo-google-fonts/gabarito/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GOAL_PRESETS, INCOME_PRESETS, pct, useBudget, versus, yrs } from "@/components/budget/useBudget";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Compare, Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { EMERGENCY_MONTHS, NEEDS, RULES, WANTS, type BudgetInputs, type ItemKey, type RuleId } from "@/lib/budget";
import { inr, short } from "@/lib/ppf";
import { useColors } from "@/theme/colors";
import { CalcContext, type Palette } from "@/theme/palette";
import { useTextScale } from "@/theme/text";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#3b3054", ink: "#f6f3ff" }, panel: { bg: "#3b3054", ink: "#a7f3d0" }, accent: "#5b4694", onAccent: "#ffffff", main: "#5b4694", other: "#f0a04b", third: "#10b981" },
  dark: { hero: { bg: "#2a213f", ink: "#f6f3ff" }, panel: { bg: "#2a213f", ink: "#a7f3d0" }, accent: "#b8a5f0", onAccent: "#1d1531", main: "#9d86e0", other: "#f0a04b", third: "#34d399" },
};
const overspent: typeof palettes = {
  light: { ...palettes.light, panel: { bg: "#3b3054", ink: "#fecaca" } },
  dark: { ...palettes.dark, panel: { bg: "#2a213f", ink: "#fecaca" } },
};

export default function BudgetScreen() {
  const [loaded] = useFonts({ Gabarito_700Bold });
  const c = useColors();
  const { s, set: put, reset, dirty, res, over, head, emergencyText, goalText, coveredText } = useBudget();
  const { stacked } = useTextScale();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<BudgetInputs>) => { put(patch); setPicked(null); };
  const fonts = loaded ? { heading: "Gabarito_700Bold", figures: "Gabarito_700Bold" } : {};
  const palette = (over ? overspent : palettes)[c.dark ? "dark" : "light"];
  const whole = Math.max(1, s.income, res.spend);
  const top = Math.max(1, res.value);
  const row = picked !== null ? res.rows[picked] : undefined;
  const fill = { needs: palette.main, wants: palette.other, save: palette.third };

  const items = (list: readonly { k: ItemKey; label: string }[]) => (
    <View style={st.items}>
      {list.map((x) => (
        <View key={x.k} style={[st.item, stacked && st.itemWide]}>
          <Text style={[st.itemText, { color: c.text }]}>{x.label}</Text>
          <View style={st.itemBox}><NumberInput money label={`${x.label}, rupees a month`} value={s[x.k]} onChange={(v) => set({ [x.k]: v })} /></View>
        </View>
      ))}
    </View>
  );

  return (
    <CalcScreen href="/budget-calculator" title="Budget & savings calculator" palettes={over ? overspent : palettes} fonts={fonts}
      intro="Split your monthly income into needs, wants and savings, compare it with a simple target, and see what the money you keep grows to.">
      <Card>
        <Field label="Monthly income" hint="take-home, from every source">
          <NumberInput money label="Monthly income in rupees" value={s.income} onChange={(income) => set({ income })} />
          <Chips options={INCOME_PRESETS.map((v) => ({ value: v, label: short(v) }))} value={s.income} onChange={(income) => set({ income })} />
        </Field>
        <Field label="Target split" hint="needs / wants / savings">
          <Segmented<RuleId> label="Target split of needs, wants and savings" value={s.rule} onChange={(rule) => set({ rule })} options={RULES.map((r) => ({ value: r.id, label: r.id, sub: r.hint }))} />
        </Field>
      </Card>
      <Card>
        <Field label="Needs" value={inr(res.needs)}>{items(NEEDS)}</Field>
        <Field label="Wants" value={inr(res.wants)}>{items(WANTS)}</Field>
        <Hint>Enter monthly amounts, and a twelfth of anything you pay once a year. Leave out SIPs, RDs and other investments: they count as savings.</Hint>
      </Card>
      <Card>
        <Heading>Your savings</Heading>
        <Field label="Already saved">
          <NumberInput money label="Already saved in rupees" value={s.saved} onChange={(saved) => set({ saved })} />
        </Field>
        <Field label="Savings goal">
          <NumberInput money label="Savings goal in rupees" value={s.goal} onChange={(goal) => set({ goal })} />
          <Chips options={GOAL_PRESETS.map((v) => ({ value: v, label: short(v) }))} value={s.goal} onChange={(goal) => set({ goal })} />
        </Field>
        <Field label="Return on savings" hint="a year">
          <SliderNumber label="Return on savings" numberLabel="Return on savings, percent a year" unit="%" min={0} max={15} numberMax={30} step={0.5} value={s.ret} onChange={(ret) => set({ ret })} />
        </Field>
        <Field label="Look ahead">
          <SliderNumber whole label="Years to look ahead" unit="yrs" min={1} max={40} numberMin={1} numberMax={40} step={1} value={s.years} onChange={(years) => set({ years })} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      {!res.valid ? <Notice>Enter your monthly income to see your budget.</Notice> : (
        <>
          <Result label={head.k} value={inr(head.v)} sub={head.line} />
          <Card>
            <SplitBar pct={(res.needs / whole) * 100} otherPct={(res.wants / whole) * 100} label={res.buckets.map((b) => `${b.label} ${pct(b.share)}`).join(", ")} />
            <Compare items={res.buckets.map((b) => ({
              label: `${b.label} · ${pct(b.share)}`, value: b.share * 100, mark: b.targetShare * 100, text: `${b.amount < 0 ? "−" : ""}${inr(Math.abs(b.amount))}`,
              color: fill[b.id], note: `Target ${pct(b.targetShare)}, ${inr(b.target)}: ${versus(b)}`, bad: !b.ok,
            }))} />
          </Card>
          <Card>
            <Lines items={[
              ...(!over ? [{ label: "Saved in a year", value: inr(res.save * 12) }, { label: `Savings after ${yrs(s.years)}`, value: inr(res.value) }] : []),
              { label: `Emergency fund, ${EMERGENCY_MONTHS} months of needs`, value: inr(res.emergency) },
              ...(res.needs > 0 ? [{ label: "Emergency fund full", value: emergencyText }] : []),
              { label: `Goal of ${short(s.goal)}`, value: goalText },
            ]} />
            <Hint>{`Emergency fund: ${coveredText}.`}</Hint>
          </Card>
          {!over && res.value > 0 && (
            <Card>
              <Heading>Your savings, year by year</Heading>
              <Hint>{`${inr(s.saved)} to start, plus ${inr(res.save)} at the end of each month, growing at ${s.ret}% a year.`}</Hint>
              {/* green for savings, as in the bars above */}
              <CalcContext.Provider value={{ palette: { ...palette, main: palette.third ?? palette.main }, fonts }}>
                <Legend main="What you put in" other="Growth" />
                <BarChart label={`Grows from ${inr(s.saved)} to ${inr(res.value)} in ${yrs(s.years)}`} picked={picked} onPick={setPicked} from="Year 1" to={s.years > 1 ? `Year ${res.rows.length}` : ""}
                  bars={res.rows.map((r) => ({ key: String(r.year), main: (r.put / top) * 100, other: (r.growth / top) * 100 }))}
                  tip={row ? `Year ${row.year}: put in ${inr(row.put)}, savings ${inr(row.value)}` : "Tap or drag on the bars to see any year."} />
              </CalcContext.Provider>
              <DataTable onPick={setPicked} head={["Year", "Put in so far", "Growth so far", "Savings"]}
                rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [String(r.year), inr(r.put), inr(r.growth), inr(r.value)] }))} />
            </Card>
          )}
        </>
      )}
      <Notes items={[
        ["50/30/20 is a guide, not a law.", "In a city with high rent, needs can pass 50%. Pick the split you can keep to."],
        ["Pay yourself first.", "Move your savings out on salary day, with an auto-debit to an RD or SIP, and spend what is left."],
        ["Emergency fund before anything else.", `Keep about ${EMERGENCY_MONTHS} months of needs where you can reach it quickly, like a savings account or a liquid fund.`],
        ["Costly debt comes first.", "Credit card dues often cost over 36% a year, far more than any savings earn, so clear them before you invest."],
        ["What this leaves out.", "Your income, spending and return stay the same throughout, and tax on the return isn't counted."],
      ]} />
    </CalcScreen>
  );
}

const st = StyleSheet.create({
  items: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  item: { flexGrow: 1, flexBasis: "44%", minWidth: 130, justifyContent: "flex-end", gap: 6 },
  itemWide: { flexBasis: "100%" },
  itemBox: { flexDirection: "row" },
  itemText: { fontSize: 14, lineHeight: 19 },
});
