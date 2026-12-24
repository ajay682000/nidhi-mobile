import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useMemo, useState } from "react";
import { AMOUNTS, MAX_MONTHS, MIN_MONTHS, SLABS, TENURES, tenureText, useRd } from "@/components/rd/useRd";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import DateInput from "@/components/ui/DateInput";
import { Chips, NumberInput, ResetButton, Select, SliderNumber, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Notes, Notice, Result, Stats } from "@/components/ui/layout";
import { fmtDate, inr, iso, short } from "@/lib/ppf";
import { RD_SENIOR_EXTRA, type RdInputs } from "@/lib/rd";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#4338ca", ink: "#eef0ff" }, panel: { bg: "#4338ca", ink: "#eef0ff" }, accent: "#4338ca", onAccent: "#ffffff", main: "#4338ca", other: "#a5b4fc" },
  dark: { hero: { bg: "#312e81", ink: "#eef0ff" }, panel: { bg: "#312e81", ink: "#eef0ff" }, accent: "#818cf8", onAccent: "#0d0f1f", main: "#818cf8", other: "#4f54a8" },
};

export default function RdScreen() {
  const [loaded] = useFonts({ SpaceGrotesk_700Bold });
  const { s, set: put, reset, dirty, today, view, res, interest, depPct } = useRd();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<RdInputs>) => { put(patch); setPicked(null); };
  const row = picked !== null ? res.rows[picked] : undefined;
  const bars = useMemo(() => {
    const top = res.mat || 1;
    const out: { key: string; main: number; other: number }[] = [];
    let dep = 0;
    for (const o of res.rows) {
      dep += o.deposited;
      out.push({ key: o.label, main: (dep / top) * 100, other: ((o.close - dep) / top) * 100 });
    }
    return out;
  }, [res]);

  return (
    <CalcScreen href="/rd-calculator" title="RD calculator" palettes={palettes} fonts={loaded ? { heading: "SpaceGrotesk_700Bold", figures: "SpaceGrotesk_700Bold" } : {}}
      intro="Put away a fixed amount every month and see what it adds up to. Interest is compounded every quarter on each instalment, the way banks and the post office do it.">
      <Card>
        <Field label="Monthly instalment">
          <NumberInput money label="Monthly instalment in rupees" value={s.amt} onChange={(amt) => set({ amt })} />
          <Chips options={AMOUNTS.map((v) => ({ value: v, label: short(v) }))} value={s.amt} onChange={(amt) => set({ amt })} />
          {view.warn ? <Hint bad live>{view.warn}</Hint> : null}
        </Field>
        <Field label="Tenure" value={tenureText(s.months)}>
          <SliderNumber whole label="Tenure in months" unit="mo" min={MIN_MONTHS} max={MAX_MONTHS} numberMin={MIN_MONTHS} numberMax={MAX_MONTHS} step={3} value={s.months} onChange={(months) => set({ months })} />
          <Chips options={TENURES.map((n) => ({ value: n, label: `${n / 12} yr` }))} value={s.months} onChange={(months) => set({ months })} />
        </Field>
        <Field label="Interest rate" hint="a year, from your bank">
          <SliderNumber label="Interest rate" numberLabel="Interest rate, percent a year" unit="%" min={3} max={10} numberMin={0.1} numberMax={15} step={0.05} value={s.rate} onChange={(rate) => set({ rate })} />
          <Toggle label={`Senior citizen (+${RD_SENIOR_EXTRA}% at most banks)`} value={s.senior} onChange={(senior) => set({ senior })} />
        </Field>
        <Field label="First instalment">
          <DateInput label="First instalment date" value={s.start || iso(today)} onChange={(start) => set({ start })} />
        </Field>
        <Field label="Tax slab">
          <Select label="Tax slab" value={s.tax} onChange={(tax) => set({ tax })} options={SLABS.map((t) => ({ value: t, label: t === 0 ? "Ignore tax" : `${t}%` }))} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label="Maturity value" value={inr(res.mat)} sub={`Matures on ${fmtDate(res.end)} after ${s.months} instalments`} />
      <Stats items={[
        { label: "You deposit", value: short(res.inv) },
        { label: "Interest earned", value: short(interest) },
        { label: "Rate applied", value: `${res.rate.toFixed(2)}%` },
        s.tax ? { label: "Interest after tax", value: short(view.afterTax) } : { label: "Growth", value: res.inv ? `+${((interest / res.inv) * 100).toFixed(1)}%` : "–" },
      ]} />
      <Card>
        <Heading>Growth by year</Heading>
        <SplitBar pct={depPct} label={`Deposits ${inr(res.inv)}, interest ${inr(interest)}`} />
        <Legend main="Deposits" other="Interest" />
        <BarChart label="Balance at the end of each year" bars={bars} picked={picked} onPick={setPicked} from={res.rows[0]?.label ?? ""} to={res.rows.length > 1 ? res.rows[res.rows.length - 1].label : ""}
          tip={row ? `${row.label}: balance ${inr(row.close)}, interest that year ${inr(row.interest)}` : "Tap or drag on the bars to see any year."} />
      </Card>
      {view.tdsRows.length > 0 && (
        <Notice>
          {`Interest in ${view.tdsRows.join(", ")} is over ${inr(view.limit)}, so the bank will likely deduct 10% TDS. Submit Form ${s.senior ? "15H" : "15G"} if your total income is under the taxable limit.`}
        </Notice>
      )}
      <Card>
        <Heading>Year by year</Heading>
        <DataTable onPick={setPicked} head={["Year", "Until", "Deposited", "Interest", "Balance"]}
          rows={res.rows.map((o, i) => ({ key: o.label, on: picked === i, cells: [o.label, fmtDate(o.to), inr(o.deposited), inr(o.interest), inr(o.close)] }))} />
      </Card>
      <Notes items={[
        ["Same date every month.", "Instalments are due on the same date as your first one. Late instalments usually attract a small penalty."],
        ["Tenure:", "banks offer 6 months to 10 years, usually in multiples of 3 months. A post office RD runs for 5 years."],
        ["Rate is locked", "when you open the RD and stays the same for the whole tenure, even if rates change later."],
        ["Tax:", "interest is taxed at your slab every year it accrues, not just at maturity. Banks deduct 10% TDS above ₹50,000 of interest a year (₹1,00,000 for senior citizens)."],
        ["Safety:", "bank RDs are covered by DICGC insurance up to ₹5 lakh per depositor per bank. Post office RDs are backed by the government."],
      ]} small="This is an estimate using the standard quarterly-compounding formula. Your bank may round each quarter's interest, so its figure can be off by a few rupees." />
    </CalcScreen>
  );
}
