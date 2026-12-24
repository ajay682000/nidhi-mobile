import { PlayfairDisplay_700Bold } from "@expo-google-fonts/playfair-display/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { RETURNS, useNps } from "@/components/nps/useNps";
import CalcScreen from "@/components/ui/CalcScreen";
import { AreaChart, Legend } from "@/components/ui/charts";
import { Chips, NumberInput, ResetButton, Segmented, SliderInput } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { MAX_LUMP, SMALL_CORPUS, TAX_FREE_PCT, type NpsInputs, type Sector } from "@/lib/nps";
import { inr, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#2a1a12", ink: "#fbeee2" }, panel: { bg: "#2a1a12", ink: "#fbeee2" }, accent: "#b4532a", onAccent: "#ffffff", main: "#b4532a", other: "#a98a6b" },
  dark: { hero: { bg: "#2b1a11", ink: "#fbeee2" }, panel: { bg: "#3d2216", ink: "#fbeee2" }, accent: "#e8875a", onAccent: "#15100c", main: "#e8875a", other: "#a08a75" },
};

export default function NpsScreen() {
  const [loaded] = useFonts({ PlayfairDisplay_700Bold });
  const { s, set: put, res, reset, dirty } = useNps();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<NpsInputs>) => { put(patch); setPicked(null); };
  const row = picked !== null ? res.rows[picked] : undefined;

  return (
    <CalcScreen href="/nps-calculator" title="NPS calculator" palettes={palettes} fonts={loaded ? { heading: "PlayfairDisplay_700Bold" } : {}}
      intro="Project your National Pension System corpus, then decide how much to take as a lump sum and how much becomes a monthly pension. Updated for the 80% lump-sum rule for non-government subscribers.">
      <Card>
        <Field label="Monthly contribution">
          <NumberInput money label="Monthly contribution in rupees" value={s.monthly} onChange={(monthly) => set({ monthly })} />
        </Field>
        <Field label="Your age">
          <NumberInput whole onDone label="Your age in years" unit="years" min={18} max={74} value={s.age} onChange={(age) => set({ age, exitAge: Math.max(s.exitAge, age + 1) })} />
        </Field>
        <Field label="Exit at" hint="usually 60">
          <NumberInput whole onDone label="Exit age in years" unit="years" min={s.age + 1} max={85} value={s.exitAge} onChange={(exitAge) => set({ exitAge })} />
        </Field>
        <Field label="NPS balance so far">
          <NumberInput money label="NPS balance so far in rupees" value={s.current} onChange={(current) => set({ current })} />
        </Field>
        <Field label="Expected return" hint="a year">
          <NumberInput label="Expected return, percent a year" unit="%" max={20} value={s.ret} onChange={(ret) => set({ ret })} />
          <Chips options={RETURNS.map((r) => ({ value: r, label: `${r}%` }))} value={s.ret} onChange={(ret) => set({ ret })} />
          <Hint>Roughly 8% for a debt-heavy mix, 10% for balanced, 12% for mostly equity.</Hint>
        </Field>
        <Field label="Raise it by" hint="a year">
          <NumberInput label="Raise the contribution by, percent a year" unit="%" max={30} value={s.stepUp} onChange={(stepUp) => set({ stepUp })} />
        </Field>
        <Field label="Inflation" hint="a year">
          <NumberInput label="Inflation, percent a year" unit="%" max={15} value={s.inflation} onChange={(inflation) => set({ inflation })} />
        </Field>
        <Field label="You are">
          <Segmented<Sector> label="Subscriber type" value={s.sector} onChange={(sector) => set({ sector, lumpPct: Math.min(s.lumpPct, MAX_LUMP[sector]) })}
            options={[{ value: "private", label: "Private / all citizen", sub: `up to ${MAX_LUMP.private}% lump sum` }, { value: "govt", label: "Government employee", sub: `up to ${MAX_LUMP.govt}% lump sum` }]} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label={`Corpus at ${s.exitAge}`} value={inr(res.corpus)}
        sub={`You put in ${short(res.invested)}, growth adds ${short(res.gains)}${res.invested > 0 ? ` (${(res.corpus / res.invested).toFixed(1)}×)` : ""}`} />
      <Card>
        <Heading>Lump sum or pension?</Heading>
        <Field label="Take as lump sum" value={`${res.lumpPct}%`}>
          <SliderInput label="Percent taken as a lump sum" min={0} max={res.maxLump} step={5} value={res.lumpPct} onChange={(lumpPct) => put({ lumpPct })} />
          <Hint>{res.smallCorpus && res.corpus > 0 ? `Corpus is ${short(SMALL_CORPUS)} or less, so you can take all of it as a lump sum.` : `You can take up to ${res.maxLump}%.${res.maxLump > TAX_FREE_PCT ? ` ${TAX_FREE_PCT}% is tax-free.` : ""}`}</Hint>
        </Field>
        <Lines items={[
          { label: "Lump sum", value: inr(res.lump), strong: true },
          ...(res.lumpTaxable > 0 ? [{ label: "Tax-free part", value: inr(res.lumpTaxFree), tone: "good" as const }, { label: "Taxable part", value: inr(res.lumpTaxable), tone: "bad" as const }] : []),
          { label: "Monthly pension", value: inr(res.pension), strong: true },
          { label: "In today's money", value: `${inr(res.pensionToday)}/mo` },
        ]} />
        {res.lumpTaxable <= 0 && res.lump > 0 && <Hint>The lump sum is all tax-free.</Hint>}
        <Hint>{`The pension comes from a ${short(res.annuity)} annuity at ${s.annuityRate}%. Today's money assumes ${s.inflation}% inflation.`}</Hint>
        <Field label="Annuity rate" hint="a year">
          <NumberInput label="Annuity rate, percent a year" unit="%" max={12} value={s.annuityRate} onChange={(annuityRate) => put({ annuityRate })} />
        </Field>
      </Card>
      <Card>
        <Heading>{`Road to ${s.exitAge}`}</Heading>
        <Legend main="Corpus" other="Money you put in" />
        <AreaChart label={`Corpus grows to ${short(res.corpus)} by age ${s.exitAge}, from ${short(res.invested)} invested`} picked={picked} onPick={setPicked} from={`Age ${s.age}`} to={`Age ${s.exitAge}`}
          points={[{ main: s.current, other: s.current }, ...res.rows.map((r) => ({ main: r.value, other: r.invested }))]}
          tip={row ? `At ${row.age}: put in ${inr(row.invested)}, worth ${inr(row.value)}` : "Tap or drag on the chart to see any year."} />
      </Card>
      <Notes items={[
        ["New exit rule:", "from December 2025, non-government subscribers can take up to 80% as a lump sum at 60, and at least 20% must buy an annuity. Government employees stay at 60% lump sum and 40% annuity."],
        ["Small corpus:", "if the total is ₹8 lakh or less, you can withdraw all of it."],
        ["Tax on exit:", "60% of the corpus is tax-free as a lump sum. The tax treatment of the extra 20% isn't settled yet, so this calculator shows it as taxable. Annuity income is taxed at your slab every year."],
        ["Tax while saving:", "in the old regime you can claim up to ₹50,000 under 80CCD(1B), on top of ₹1.5 lakh under 80C. In the new regime, only your employer's contribution (up to 14% of basic) is deductible, under 80CCD(2)."],
        ["You can wait:", "you can defer the lump sum or annuity and stay invested beyond 60. Leaving before 60 means at least 80% must buy an annuity."],
        ["Annuity rates", "are around 6–7% today and are fixed when you buy. Returns are not guaranteed: NPS is market-linked."],
      ]} small="This is an estimate, not financial advice. Check the latest PFRDA rules and your annuity quotes before you exit." />
    </CalcScreen>
  );
}
