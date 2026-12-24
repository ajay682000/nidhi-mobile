import { Cinzel_700Bold } from "@expo-google-fonts/cinzel/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { PRESETS, SLABS, useNsc } from "@/components/nsc/useNsc";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import DateInput from "@/components/ui/DateInput";
import { Button, Chips, NumberInput, ResetButton, Select } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { LIMIT_80C, NSC_MIN, NSC_RATE, type NscInputs } from "@/lib/nsc";
import { fmtDate, inr, iso, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#5b2a6e", ink: "#f7ecd2" }, panel: { bg: "#5b2a6e", ink: "#f7ecd2" }, accent: "#5b2a6e", onAccent: "#ffffff", main: "#5b2a6e", other: "#d9b45a" },
  dark: { hero: { bg: "#3a1748", ink: "#f7ecd2" }, panel: { bg: "#3a1748", ink: "#f7ecd2" }, accent: "#c79ad8", onAccent: "#140f17", main: "#c79ad8", other: "#e0bd62" },
};

export default function NscScreen() {
  const [loaded] = useFonts({ Cinzel_700Bold });
  const { s, set: put, reset, dirty, res, today, bought, matures, better } = useNsc();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<NscInputs>) => { put(patch); setPicked(null); };
  const row = picked !== null ? res.rows[picked] : undefined;
  const top = res.maturity || 1;
  const best = (r: "old" | "new") => (s.slab > 0 && better === r ? <Hint>✓ Better for you</Hint> : null);

  return (
    <CalcScreen href="/nsc-calculator" title="NSC calculator" palettes={palettes} fonts={loaded ? { heading: "Cinzel_700Bold", figures: "Cinzel_700Bold" } : {}}
      intro="A 5-year post office certificate. Interest compounds every year and is paid with your money at the end. See what it grows to, and what it's worth after tax in each regime.">
      <Card>
        <Field label="Amount invested">
          <NumberInput money label="Amount invested in rupees" value={s.amount} onChange={(amount) => set({ amount })} />
          <Chips options={PRESETS.map((v) => ({ value: v, label: short(v) }))} value={s.amount} onChange={(amount) => set({ amount })} />
          {s.amount > 0 && s.amount < NSC_MIN && <Hint bad live>The minimum is {inr(NSC_MIN)}, in multiples of ₹100.</Hint>}
        </Field>
        <Field label="Bought on">
          <DateInput label="Bought on" value={s.purchase || iso(today)} onChange={(purchase) => set({ purchase })} />
        </Field>
        <Field label="Interest" hint="a year">
          <NumberInput label="Interest, percent a year" unit="%" max={15} value={s.rate} onChange={(rate) => set({ rate })} />
          {s.rate !== NSC_RATE && <Button label={`Use the current rate (${NSC_RATE}%)`} onPress={() => set({ rate: NSC_RATE })} />}
        </Field>
        <Field label="Your slab" hint="for the tax picture">
          <Select label="Your tax slab" value={s.slab} onChange={(slab) => set({ slab })} options={SLABS.map((x) => ({ value: x, label: x === 0 ? "No tax" : `${x}%` }))} />
        </Field>
        <Field label="80C room left">
          <NumberInput money label="80C room left in rupees" max={LIMIT_80C} value={s.room80c} onChange={(room80c) => set({ room80c })} />
          <Hint>₹1.5 lakh minus what you’ve already put in PPF, ELSS, insurance and so on this year.</Hint>
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label="Maturity value" value={inr(res.maturity)}
        sub={`Interest ${inr(res.interest)} · your money grows ${res.multiple ? res.multiple.toFixed(3) : 0}×`} />
      <Card>
        <Lines items={[
          { label: "Face value", value: inr(s.amount) },
          { label: "Rate, compounded yearly", value: `${s.rate}%` },
          { label: "Bought", value: fmtDate(bought) },
          { label: "Matures", value: fmtDate(matures) },
        ]} />
      </Card>
      <Card>
        <Heading>Five steps up</Heading>
        <Hint>Each year’s interest is added to the certificate, so the next year earns on a bigger amount.</Hint>
        <Legend main="Opening amount" other="Interest that year" />
        <BarChart label="Value at the end of each year" picked={picked} onPick={setPicked} from="Year 1" to={`Year ${res.rows.length}`}
          bars={res.rows.map((r) => ({ key: String(r.year), main: (r.opening / top) * 100, other: (r.interest / top) * 100 }))}
          tip={row ? `Year ${row.year}: +${inr(row.interest)} interest, worth ${inr(row.closing)}` : "Tap or drag on the bars to see any year."} />
        <DataTable onPick={setPicked} head={["Year", "Opening", "Interest", "Closing", "Interest under 80C?"]}
          rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [String(r.year), inr(r.opening), inr(r.interest), inr(r.closing), r.claim80c ? "Yes, as reinvested" : "No, paid out"] }))} />
      </Card>
      <Card>
        <Heading>After tax: new regime</Heading>
        {best("new")}
        <Lines items={[
          { label: "Tax on interest, all 5 years", value: `−${inr(res.newRegime.tax)}`, tone: "bad" },
          { label: "80C saving", value: "None" },
          { label: "What you keep", value: inr(res.newRegime.net), strong: true },
        ]} />
        <Hint>Works out to {res.newRegime.yieldPct.toFixed(2)}% a year after tax.</Hint>
      </Card>
      <Card>
        <Heading>After tax: old regime</Heading>
        {best("old")}
        <Lines items={[
          { label: "Tax saved on the deposit", value: `+${inr(res.oldRegime.saving)}`, tone: "good" },
          { label: "Tax on year 5 interest", value: `−${inr(res.oldRegime.tax)}`, tone: "bad" },
          { label: "What you keep", value: inr(res.oldRegime.net), strong: true },
        ]} />
        <Hint>Works out to {res.oldRegime.yieldPct.toFixed(2)}% a year, counting the tax saved, with 80C room each year.</Hint>
        <Hint>
          {s.slab === 0
            ? "With no tax to pay, both regimes give you the full maturity value."
            : `In the old regime, interest for years 1 to 4 is taxable but can be claimed under 80C as reinvested, so it cancels out if you have 80C room in those years. The deposit counts for ${inr(res.depositDeduction)} of 80C this year.`}
        </Hint>
      </Card>
      <Notes items={[
        ["Interest is 7.7%", "for October–December 2026, unchanged since April 2023. The rate when you buy stays fixed for all 5 years."],
        ["Buying:", "at any post office, or online through India Post's internet banking. ₹1,000 minimum in multiples of ₹100, with no upper limit. Certificates are now issued electronically."],
        ["Locked for 5 years.", "You can only cash it early if the holder dies, or on a court order or if a pledge is enforced."],
        ["Use as security:", "you can pledge an NSC to a bank for a loan."],
        ["Tax:", "there's no TDS, but the interest is taxable. Declare it every year as accrued, or all at maturity. In the old regime, years 1–4 interest qualifies for 80C again."],
      ]} small="This is an estimate, not tax advice. Check the current rate with your post office." />
    </CalcScreen>
  );
}
