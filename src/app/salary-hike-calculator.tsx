import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { PCTS, signed, signedInr, useSalary } from "@/components/salary/useSalary";
import CalcScreen from "@/components/ui/CalcScreen";
import { Compare } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import type { HikeMode, Period } from "@/lib/salary";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#1c1917", ink: "#faf7f2" }, panel: { bg: "#1c1917", ink: "#fdba74" }, accent: "#c2410c", onAccent: "#ffffff", main: "#ea580c", other: "#b8aea5" },
  dark: { hero: { bg: "#2b211a", ink: "#f5f0ea" }, panel: { bg: "#2b211a", ink: "#fdba74" }, accent: "#fb8a3c", onAccent: "#1c1006", main: "#fb8a3c", other: "#6b5f56" },
};

export default function SalaryHikeScreen() {
  const [loaded] = useFonts({ BricolageGrotesque_800ExtraBold });
  const { s, set, reset, dirty, res, per, switchMode, switchPeriod, down } = useSalary();
  const byPct = s.mode === "pct";
  const extra = res.yearlyNext - res.yearlyCur;

  return (
    <CalcScreen href="/salary-hike-calculator" title="Salary hike calculator" palettes={palettes} fonts={loaded ? { heading: "BricolageGrotesque_800ExtraBold", figures: "BricolageGrotesque_800ExtraBold" } : {}}
      intro="Know your hike percentage and want the new salary, or got an offer and want to know the hike? Work it out either way.">
      <Card>
        <Field label="What do you know?">
          <Segmented<HikeMode> label="What do you know?" value={s.mode} onChange={switchMode}
            options={[{ value: "pct", label: "The hike %", sub: "Find my new salary" }, { value: "amt", label: "The new salary", sub: "Find my hike %" }]} />
        </Field>
        <Field label="Salary entered as">
          <Segmented<Period> label="Salary entered as" value={s.period} onChange={switchPeriod} options={[{ value: "y", label: "Yearly (CTC)" }, { value: "m", label: "Monthly" }]} />
        </Field>
        <Field label="Current salary" hint={per} value={short(s.cur)}>
          <NumberInput money label={`Current salary in rupees, ${per}`} value={s.cur} onChange={(cur) => set({ cur })} />
        </Field>
        {byPct ? (
          <Field label="Hike">
            <SliderNumber label="Hike" numberLabel="Hike, percent" unit="%" min={0} max={100} numberMin={-100} numberMax={1000} step={0.5} value={s.pct} onChange={(pct) => set({ pct })} />
            <Chips options={PCTS.map((p) => ({ value: p, label: `${p}%` }))} value={s.pct} onChange={(pct) => set({ pct })} />
          </Field>
        ) : (
          <Field label="New salary" hint={per} value={short(s.next)}>
            <NumberInput money label={`New salary in rupees, ${per}`} value={s.next} onChange={(next) => set({ next })} />
          </Field>
        )}
        <Field label="Inflation" hint="a year, to see your real hike">
          <NumberInput label="Inflation, percent a year" unit="%" max={30} value={s.inflation} onChange={(inflation) => set({ inflation })} />
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      {!res.valid ? <Notice>Enter your current salary to see the result.</Notice> : (
        <>
          <Result label={byPct ? "Your new salary" : "Your hike"} value={byPct ? inr(res.next) : signed(res.pct)}
            sub={byPct ? `${down ? "Down" : "Up"} ${inr(Math.abs(res.inc))} ${per} from ${inr(res.cur)}` : `${signedInr(res.inc)} ${per}, from ${inr(res.cur)} to ${inr(res.next)}`} />
          <Card>
            <Compare items={[{ label: "Now", value: res.cur, text: short(res.cur) }, { label: `After ${signed(res.pct, 1)}`, value: res.next, text: short(res.next), mine: true }]} />
            <Lines items={[
              { label: "New yearly", value: inr(res.yearlyNext) },
              { label: "New monthly", value: inr(res.yearlyNext / 12) },
              { label: "Extra a year", value: signedInr(extra) },
              { label: "Extra a month", value: signedInr(extra / 12) },
              { label: `Real hike after ${s.inflation}% inflation`, value: signed(res.realPct), tone: res.realPct < 0 ? "bad" : "good" },
            ]} />
          </Card>
          {res.realPct < 0 && <Notice>{`This hike is below inflation, so your buying power goes down. You'd need at least ${s.inflation}% just to stay even.`}</Notice>}
          {res.pct > -100 && (
            <Card>
              <Heading>If you get {signed(res.pct, 1).replace("+", "")} every year</Heading>
              <DataTable head={["After", "Yearly", "Monthly", "vs today"]} rows={[
                { key: "0", cells: ["Today", inr(res.yearlyCur), inr(res.yearlyCur / 12), "–"] },
                ...res.projection.map((p) => ({ key: String(p.year), cells: [`${p.year} ${p.year === 1 ? "year" : "years"}`, inr(p.salary), inr(p.monthly), `${(p.salary / res.yearlyCur).toFixed(2)}×`] })),
              ]} />
            </Card>
          )}
        </>
      )}
      <Notes items={[
        ["Hike % = (new − current) ÷ current × 100.", "A raise from ₹10 L to ₹12 L is a 20% hike."],
        ["Compare like with like.", "Use CTC against CTC, or in-hand against in-hand. A CTC hike doesn't raise your in-hand pay by the same %, because PF, tax and variable pay change too."],
        ["Fixed vs variable:", "if part of the new offer is a bonus or variable pay, the guaranteed hike may be smaller than it looks."],
        ["Real hike", "takes inflation off the top. A 6% raise with 5% inflation means you can buy about 1% more than before."],
      ]} />
    </CalcScreen>
  );
}
