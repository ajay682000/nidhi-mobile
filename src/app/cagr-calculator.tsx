import { Chivo_800ExtraBold } from "@expo-google-fonts/chivo/800ExtraBold";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { MODES, pct, useCagr } from "@/components/cagr/useCagr";
import CalcScreen from "@/components/ui/CalcScreen";
import { AreaChart, Compare, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { NumberInput, ResetButton, Segmented } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { thin } from "@/components/ui/number";
import { fmtYears, type CagrInputs, type CagrMode } from "@/lib/cagr";
import { inr, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#0a0e0b", ink: "#d8f5e3" }, panel: { bg: "#0a0e0b", ink: "#3ddc84" }, accent: "#0b7a43", onAccent: "#ffffff", main: "#0b8a4a", other: "#8a9b90" },
  dark: { hero: { bg: "#0a0e0b", ink: "#d8f5e3" }, panel: { bg: "#000000", ink: "#3ddc84" }, accent: "#3ddc84", onAccent: "#06140c", main: "#3ddc84", other: "#6f8076" },
};
// Falling values turn the result and chart red, as on the web.
const falling: typeof palettes = {
  light: { ...palettes.light, panel: { bg: "#0a0e0b", ink: "#ff8a8a" }, main: "#c62828" },
  dark: { ...palettes.dark, panel: { bg: "#000000", ink: "#ff8a8a" }, main: "#ff6b6b" },
};

const tone = (n: number) => (n >= 0 ? "good" : "bad");

export default function CagrScreen() {
  const [loaded] = useFonts({ Chivo_800ExtraBold, JetBrainsMono_700Bold });
  const { s, set: put, res, reset, dirty } = useCagr();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<CagrInputs>) => { put(patch); setPicked(null); };
  const up = res.rate >= 0;
  const beats = res.rate > s.inflation / 100;
  // A tiny growth rate can take thousands of years to reach a target, so long paths show evenly spaced years.
  const { step, indexes } = thin(res.path.length);
  const at = picked !== null ? res.path[indexes[picked + 1]] : undefined;
  const when = (t: number) => (Number.isInteger(t) ? `Year ${t}` : fmtYears(t));

  return (
    <CalcScreen href="/cagr-calculator" title="CAGR calculator" palettes={up ? palettes : falling} fonts={loaded ? { heading: "Chivo_800ExtraBold", figures: "JetBrainsMono_700Bold" } : {}}
      intro="The steady yearly growth rate that takes an investment from where it started to where it ended. Or work backwards to a final value, or to the time it takes.">
      <Card>
        <Field label="What to work out">
          <Segmented<CagrMode> label="What to work out" value={s.mode} onChange={(mode) => set({ mode })} options={MODES.map(([value, label]) => ({ value, label }))} />
          <Hint>{MODES.find(([v]) => v === s.mode)?.[2]}</Hint>
        </Field>
        <Field label="Starting value">
          <NumberInput money label="Starting value in rupees" value={s.start} onChange={(start) => set({ start })} />
        </Field>
        {s.mode !== "end" && (
          <Field label={s.mode === "time" ? "Target value" : "Final value"}>
            <NumberInput money label={s.mode === "time" ? "Target value in rupees" : "Final value in rupees"} value={s.end} onChange={(end) => set({ end })} />
          </Field>
        )}
        {s.mode !== "rate" && (
          <Field label="Growth rate" hint="CAGR, a year">
            <NumberInput label="Growth rate, percent a year" unit="%" min={-99} max={100} value={s.rate} onChange={(rate) => set({ rate })} />
          </Field>
        )}
        {s.mode !== "time" && (
          <Field label="Period">
            <NumberInput whole label="Period, years" unit="years" max={100} value={s.years} onChange={(years) => set({ years })} />
            <NumberInput whole label="Period, months" unit="months" max={11} value={s.months} onChange={(months) => set({ months })} />
          </Field>
        )}
        <Field label="FD rate" hint="to compare with">
          <NumberInput label="FD rate, percent a year" unit="%" max={20} value={s.fd} onChange={(fd) => set({ fd })} />
        </Field>
        <Field label="Inflation" hint="to compare with">
          <NumberInput label="Inflation, percent a year" unit="%" max={20} value={s.inflation} onChange={(inflation) => set({ inflation })} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      {!res.ok ? <Notice>{res.error}</Notice> : (
        <>
          <Result label={s.mode === "rate" ? `CAGR over ${fmtYears(res.years)}` : s.mode === "end" ? `Final value after ${fmtYears(res.years)}` : "Time needed"}
            value={s.mode === "rate" ? `${up ? "▲" : "▼"} ${Math.abs(res.rate * 100).toFixed(2)}%` : s.mode === "end" ? inr(res.end) : fmtYears(res.years)}
            sub={`${inr(res.start)} → ${inr(res.end)}${s.mode !== "rate" ? ` at ${pct(res.rate)} a year` : ""}`} />
          <Card>
            <Lines items={[
              { label: "Total return", value: pct(res.absolute, 1), tone: tone(res.absolute) },
              { label: "Money multiplied", value: `${res.multiple.toFixed(2)}×` },
              { label: `Real CAGR, after ${s.inflation}% inflation`, value: pct(res.real), tone: tone(res.real) },
              { label: "Doubles every", value: res.doubling ? fmtYears(res.doubling) : "Never" },
            ]} />
          </Card>
          <Card>
            <Heading>{`${inr(res.start)} after ${fmtYears(res.years)}`}</Heading>
            <Compare items={[
              { label: "Your investment", value: res.end, text: short(res.end), mine: true },
              { label: `FD at ${s.fd}%`, value: res.fdEnd, text: short(res.fdEnd) },
              { label: `Inflation at ${s.inflation}%`, value: res.inflEnd, text: short(res.inflEnd) },
            ]} />
            <Hint>
              {beats
                ? `It beat inflation by ${((res.rate - s.inflation / 100) * 100).toFixed(2)} points a year${res.rate > s.fd / 100 ? ", and did better than an FD." : ", but an FD would have done better."}`
                : "It didn't keep up with inflation, so you lost buying power."}
            </Hint>
          </Card>
          {res.path.length > 1 && (
            <Card>
              <Heading>Growth path</Heading>
              <Hint>What a steady {pct(res.rate)} a year looks like. Real investments wobble around this line.</Hint>
              <Legend main="Value" other="Starting amount" />
              <AreaChart label={`Value goes from ${short(res.start)} to ${short(res.end)} over ${fmtYears(res.years)}`} picked={picked} onPick={setPicked} from="Start" to={fmtYears(res.years)}
                points={indexes.map((i) => ({ main: res.path[i].v, other: res.start, at: res.path[i].t }))}
                tip={at ? `${when(at.t)}: worth ${inr(at.v)}, ${pct(at.v / res.start - 1, 1)} in total` : "Tap or drag on the chart to see any year."} />
              {step > 1 && <Hint>{`This runs for so long that only every ${step} years are shown.`}</Hint>}
              <DataTable onPick={setPicked} head={["Year", "Value", "Gain that year", "Total return"]}
                rows={indexes.slice(1).map((i, k) => {
                  const p = res.path[i], gain = p.v - res.path[i - 1].v;
                  return { key: String(p.t), on: picked === k, cells: [Number.isInteger(p.t) ? String(p.t) : fmtYears(p.t), inr(p.v), `${gain >= 0 ? "+" : "−"}${inr(Math.abs(gain))}`, pct(p.v / res.start - 1, 1)] };
                })} />
            </Card>
          )}
        </>
      )}
      <Notes items={[
        ["CAGR = (final ÷ start)^(1 ÷ years) − 1.", "It's the one steady rate that gives the same result as the real, bumpy ride."],
        ["Total return vs CAGR:", "doubling your money is a 100% total return, but over 10 years that's only about 7.2% a year."],
        ["One lump sum only.", "CAGR assumes you put money in once. For SIPs or several deposits and withdrawals, use XIRR, or the SIP calculator."],
        ["It hides the ups and downs.", "Two funds with the same CAGR can have very different risk. Look at the worst year too."],
        ["Rule of 72:", "72 ÷ the yearly rate is roughly how many years it takes to double. At 12%, about 6 years."],
        ["Real return", "is what's left after inflation. That's the growth in what your money can actually buy."],
      ]} small="This is an illustration, not investment advice." />
    </CalcScreen>
  );
}
