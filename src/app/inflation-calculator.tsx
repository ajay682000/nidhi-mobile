import { Lora_700Bold } from "@expo-google-fonts/lora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { AMOUNT_PRESETS, YEAR_PRESETS, pct, useInflation, yrs } from "@/components/inflation/useInflation";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { RATE_PRESETS, type InflInputs, type InflMode } from "@/lib/inflation";
import { inr, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#7c2d12", ink: "#fff5ec" }, panel: { bg: "#7c2d12", ink: "#fff5ec" }, accent: "#c2410c", onAccent: "#ffffff", main: "#fdba74", other: "#c2410c" },
  dark: { hero: { bg: "#3b1408", ink: "#f8ece3" }, panel: { bg: "#3b1408", ink: "#f8ece3" }, accent: "#fb923c", onAccent: "#2b1006", main: "#fb923c", other: "#8a3514" },
};

export default function InflationScreen() {
  const [loaded] = useFonts({ Lora_700Bold });
  const { s, set: put, reset, dirty, res, head } = useInflation();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<InflInputs>) => { put(patch); setPicked(null); };
  const cost = s.mode === "cost";
  const top = Math.max(1, cost ? res.future : s.amount);
  const row = picked !== null ? res.rows[picked] : undefined;
  const power = pct(1 / res.factor);

  return (
    <CalcScreen href="/inflation-calculator" title="Inflation calculator" palettes={palettes} fonts={loaded ? { heading: "Lora_700Bold", figures: "Lora_700Bold" } : {}}
      intro="See what today's prices will grow to, or what a sum in the future is really worth in today's money, as prices rise each year.">
      <Card>
        <Field label="What do you want to know?">
          <Segmented<InflMode> label="What do you want to know" value={s.mode} onChange={(mode) => set({ mode })} options={[{ value: "cost", label: "Future cost" }, { value: "worth", label: "Today's value" }]} />
          <Hint>{cost ? "What will this cost later?" : "What is a future sum worth now?"}</Hint>
        </Field>
        <Field label={cost ? "What it costs today" : "Amount in the future"}>
          <NumberInput money label={cost ? "What it costs today in rupees" : "Amount in the future in rupees"} value={s.amount} onChange={(amount) => set({ amount })} />
          <Chips options={AMOUNT_PRESETS.map((v) => ({ value: v, label: short(v) }))} value={s.amount} onChange={(amount) => set({ amount })} />
          <Hint>{cost ? "A price, a fee, or your monthly spend." : "A maturity value, a corpus, or a salary."}</Hint>
        </Field>
        <Field label="Inflation rate" hint="a year">
          <SliderNumber label="Inflation rate" numberLabel="Inflation rate, percent a year" unit="%" min={0} max={15} numberMax={30} step={0.5} value={s.rate} onChange={(rate) => set({ rate })} />
          <Chips options={RATE_PRESETS.map((p) => ({ value: p.rate, label: `${p.label} · ${p.hint}` }))} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Years from now">
          <SliderNumber whole label="Years from now" unit="yrs" min={1} max={50} numberMin={1} numberMax={60} step={1} value={s.years} onChange={(years) => set({ years })} />
          <Chips options={YEAR_PRESETS.map((y) => ({ value: y, label: yrs(y) }))} value={s.years} onChange={(years) => set({ years })} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      {!res.valid ? <Notice>Enter an amount and the number of years to see the effect of inflation.</Notice> : (
        <>
          <Result label={head.k} value={inr(head.v)} sub={`${head.line}, at ${s.rate}% inflation a year.`} />
          <Card>
            <Lines items={[
              ...(cost ? [
                { label: "Today", value: inr(s.amount) },
                { label: `In ${yrs(s.years)}`, value: inr(res.future) },
                { label: "Extra you'll pay", value: inr(res.change), tone: "bad" as const },
                { label: "Price rise", value: pct(res.factor - 1) },
              ] : [
                { label: "Face value", value: inr(s.amount) },
                { label: "In today's money", value: inr(res.today) },
                { label: "Value lost to inflation", value: inr(res.change), tone: "bad" as const },
                { label: "Buying power lost", value: pct(res.lostPct) },
              ]),
              { label: "Prices double every", value: res.doubling ? `${res.doubling.toFixed(1)} years` : "Never, at 0%" },
            ]} />
            <Hint>
              {cost
                ? `In ${yrs(s.years)}, ${inr(s.amount)} will buy only ${power} of what it buys today. To keep up, it has to grow to ${inr(res.future)}.`
                : `${inr(s.amount)} received in ${yrs(s.years)} buys what ${inr(res.today)} buys today: ${power} of its face value.`}
            </Hint>
          </Card>
          <Card>
            <Heading>{cost ? "The price, year by year" : "Its worth today, year by year"}</Heading>
            <Hint>{cost ? `What ${inr(s.amount)} of today's spending costs at the end of each year.` : `What ${inr(s.amount)} would be worth today if you received it at the end of each year.`}</Hint>
            <Legend main={cost ? "Today's price" : "Worth in today's money"} other={cost ? "Added by inflation" : "Lost to inflation"} />
            <BarChart label={cost ? `Rises from ${inr(s.amount)} to ${inr(res.future)}` : `Falls from ${inr(s.amount)} to ${inr(res.today)}`} picked={picked} onPick={setPicked} from="Year 1" to={s.years > 1 ? `Year ${res.rows.length}` : ""}
              bars={res.rows.map((r) => ({ key: String(r.year), main: ((cost ? s.amount : r.worth) / top) * 100, other: ((cost ? r.cost - s.amount : s.amount - r.worth) / top) * 100 }))}
              tip={row ? `Year ${row.year}: ${cost ? `costs ${inr(row.cost)}` : `worth ${inr(row.worth)} today`}` : "Tap or drag on the bars to see any year."} />
            <DataTable onPick={setPicked} head={["Year", `Cost of ${short(s.amount)} today`, `Worth today of ${short(s.amount)} then`, "Buying power left"]}
              rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [String(r.year), inr(r.cost), inr(r.worth), pct(r.worth / s.amount, 1)] }))} />
          </Card>
        </>
      )}
      <Notes items={[
        ["Inflation compounds.", "At 6% a year prices don't rise 60% in ten years but about 79%, because each year's rise is on top of the last."],
        ["Your own inflation differs.", "The RBI aims for 4% retail (CPI) inflation, but school fees, health care and rents often rise 8 to 12% a year."],
        ["Real return", "is what your money earns above inflation. A 7% FD with 6% inflation grows your buying power by under 1% a year, and less after tax."],
        ["Plan in future rupees.", "For goals years away, like a child's education or retirement, grow today's cost by inflation first, then work out how much to invest."],
      ]} />
    </CalcScreen>
  );
}
