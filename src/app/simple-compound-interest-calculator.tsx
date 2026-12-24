import { Urbanist_700Bold } from "@expo-google-fonts/urbanist/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { RATE_PRESETS, pct, useInterest, yrsOf } from "@/components/interest/useInterest";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Compare, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { FREQS, fmtSpan, type InterestInputs, type InterestMode } from "@/lib/interest";
import { inr } from "@/lib/ppf";
import { useColors } from "@/theme/colors";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#831843", ink: "#fff3f8" }, panel: { bg: "#831843", ink: "#fff3f8" }, accent: "#be185d", onAccent: "#ffffff", main: "#c9b1bd", other: "#f472b6", third: "#be185d" },
  dark: { hero: { bg: "#3d0a20", ink: "#fbeaf2" }, panel: { bg: "#3d0a20", ink: "#fbeaf2" }, accent: "#f472b6", onAccent: "#3d0a20", main: "#6b4a5c", other: "#b02363", third: "#f472b6" },
};

export default function InterestScreen() {
  const [loaded] = useFonts({ Urbanist_700Bold });
  const c = useColors();
  const { s, set: put, reset, dirty, res, freq, ci, head } = useInterest();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<InterestInputs>) => { put(patch); setPicked(null); };
  const palette = c.dark ? palettes.dark : palettes.light;
  const row = picked !== null ? res.rows[picked] : undefined;
  const top = Math.max(1, s.principal + (ci ? Math.max(res.ci, res.si) : res.si));
  const when = (r: { t: number; year: number }) => (r.t % 1 ? fmtSpan(r.t) : String(r.year));

  return (
    <CalcScreen href="/simple-compound-interest-calculator" title="Simple & compound interest" palettes={palettes} fonts={loaded ? { heading: "Urbanist_700Bold", figures: "Urbanist_700Bold" } : {}}
      intro="Work out the interest on a lump sum, and see how much more you earn when interest is added back and starts earning interest of its own.">
      <Card>
        <Field label="Kind of interest">
          <Segmented<InterestMode> label="Kind of interest" value={s.mode} onChange={(mode) => set({ mode })} options={[{ value: "si", label: "Simple", sub: "on the principal only" }, { value: "ci", label: "Compound", sub: "on interest too" }]} />
        </Field>
        <Field label="Principal" hint="the amount you invest or lend">
          <NumberInput money label="Principal in rupees" value={s.principal} onChange={(principal) => set({ principal })} />
        </Field>
        <Field label="Interest rate" hint="a year">
          <SliderNumber label="Interest rate" numberLabel="Interest rate, percent a year" unit="%" min={1} max={20} numberMax={50} step={0.25} value={s.rate} onChange={(rate) => set({ rate })} />
          <Chips options={RATE_PRESETS.map((r) => ({ value: r, label: `${r}%` }))} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Time">
          <SliderNumber whole label="Time in years" unit="yrs" min={1} max={40} numberMax={50} step={1} value={s.years} onChange={(years) => set({ years })} />
          <NumberInput whole label="Extra months" unit="months" max={11} value={s.months} onChange={(months) => set({ months })} />
        </Field>
        <Field label="Compounded" hint={ci ? undefined : "for the comparison"}>
          <Chips options={FREQS.map((f) => ({ value: f.f, label: f.label }))} value={s.freq} onChange={(f) => set({ freq: f })} />
          <Hint>Banks compound FDs quarterly. Effective rate: {pct(res.eff)} a year.</Hint>
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      {!res.valid ? <Notice>Enter a principal and a time to see the interest.</Notice> : (
        <>
          <Result label={ci ? `Compound interest, ${freq.short}` : "Simple interest"} value={inr(head.interest)} sub={`Total ${inr(head.total)} after ${fmtSpan(res.t)} at ${s.rate}% a year.`} />
          <Card>
            <Compare items={[
              { label: "Simple, in total", value: res.siTotal, text: inr(res.siTotal), mine: !ci, color: palette.other },
              { label: "Compound, in total", value: res.ciTotal, text: inr(res.ciTotal), mine: ci, color: palette.third },
            ]} />
            <Lines items={[
              { label: "Principal", value: inr(s.principal) },
              { label: ci ? "Simple interest would be" : "Compound interest would be", value: inr(ci ? res.si : res.ci) },
              { label: "Compounding adds", value: inr(res.extra), tone: res.extra >= 0 ? "good" : "bad" },
              { label: "Effective yearly rate", value: pct(ci ? res.eff : s.rate / 100) },
              { label: "Money doubles in", value: yrsOf(ci ? res.doubleCi : res.doubleSi) },
            ]} />
            <Hint>{ci ? `Doubling takes ${yrsOf(res.doubleSi)} with simple interest.` : `Doubling takes ${yrsOf(res.doubleCi)} when compounded ${freq.short}.`}</Hint>
          </Card>
          <Card>
            <Heading>How the gap grows</Heading>
            <Hint>{ci ? "Your balance at the end of each year. The top slice is interest earned on interest, which only compounding gives you." : "Your balance at the end of each year. Simple interest adds the same amount every year."}</Hint>
            <Legend main="Principal" other="Simple interest" third={ci ? "Interest on interest" : undefined} />
            <BarChart label={`After ${fmtSpan(res.t)}: ${inr(res.siTotal)} with simple, ${inr(res.ciTotal)} with compound interest`} picked={picked} onPick={setPicked}
              from={`Year ${when(res.rows[0])}`} to={res.rows.length > 1 ? fmtSpan(res.t) : ""}
              bars={res.rows.map((r) => ({ key: String(r.year), main: (s.principal / top) * 100, other: ((ci ? Math.min(r.si, r.ci) : r.si) / top) * 100, third: ci ? (Math.max(0, r.ci - r.si) / top) * 100 : undefined }))}
              tip={row ? `${row.t % 1 ? fmtSpan(row.t) : `Year ${row.year}`}: balance ${inr(s.principal + (ci ? row.ci : row.si))}, interest so far ${inr(ci ? row.ci : row.si)}` : "Tap or drag on the bars to see any year."} />
            <DataTable onPick={setPicked} head={["Year", "Simple interest", "Balance (simple)", "Compound interest", "Balance (compound)", "Difference"]}
              rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [when(r), inr(r.si), inr(s.principal + r.si), inr(r.ci), inr(s.principal + r.ci), inr(r.ci - r.si)] }))} />
          </Card>
        </>
      )}
      <Notes items={[
        ["Simple interest", "is P × R × T ÷ 100. It's used for most car and personal loan quotes (flat rates), some bonds, and interest paid out to you rather than added back."],
        ["Compound interest", "is P × (1 + R ÷ n)^(n × T) − P. Fixed deposits, PPF, savings accounts and home loans all compound."],
        ["More often is better", "when you earn, worse when you borrow. Quarterly compounding turns 8% into about 8.24% a year."],
        ["Rule of 72:", "divide 72 by the rate to estimate the years to double your money with compounding. At 8%, about 9 years."],
        ["Tax", "on interest is due every year at your slab rate, even when it's added back rather than paid out."],
      ]} />
    </CalcScreen>
  );
}
