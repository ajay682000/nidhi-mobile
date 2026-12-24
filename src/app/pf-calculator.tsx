import { Bitter_700Bold } from "@expo-google-fonts/bitter/700Bold";
import { useFonts } from "expo-font";
import { useMemo, useState } from "react";
import { usePf } from "@/components/pf/usePf";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { NumberInput, ResetButton, Segmented } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { CEILINGS, TAX_FREE_CONTRIB, type PfBase, type PfInputs } from "@/lib/pf";
import { inr, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#4d5b23", ink: "#f6f6e8" }, panel: { bg: "#4d5b23", ink: "#f6f6e8" }, accent: "#4d5b23", onAccent: "#f6f6e8", main: "#4d5b23", other: "#d4a017", third: "#a9b98a" },
  dark: { hero: { bg: "#2f3816", ink: "#f6f6e8" }, panel: { bg: "#2f3816", ink: "#f6f6e8" }, accent: "#a3b65e", onAccent: "#12130d", main: "#a3b65e", other: "#e0b23a", third: "#56663c" },
};

export default function PfScreen() {
  const [loaded] = useFonts({ Bitter_700Bold });
  const { s, set: put, reset, dirty, res } = usePf();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<PfInputs>) => { put(patch); setPicked(null); };
  const f = res.first;
  const years = res.rows.length;
  const row = picked !== null ? res.rows[picked] : undefined;
  const rest = s.balance > 0 ? "Interest + starting balance" : "Interest";
  const restValue = res.corpus - res.you - res.employer;
  const bars = useMemo(() => {
    const top = res.corpus || 1;
    const out: { key: string; main: number; other: number; third: number }[] = [];
    let you = 0, emp = 0;
    for (const r of res.rows) {
      you += r.you; emp += r.employer;
      out.push({ key: String(r.age), main: (you / top) * 100, other: (emp / top) * 100, third: (Math.max(0, r.balance - you - emp) / top) * 100 });
    }
    return out;
  }, [res]);

  return (
    <CalcScreen href="/pf-calculator" title="PF calculator" palettes={palettes} fonts={loaded ? { heading: "Bitter_700Bold", figures: "Bitter_700Bold" } : {}}
      intro="See what your Employees' Provident Fund grows to by retirement, how each month's contribution is split, and the EPS pension you could get.">
      <Card>
        <Field label="Monthly basic + DA">
          <NumberInput money label="Monthly basic plus DA in rupees" value={s.basic} onChange={(basic) => set({ basic })} />
        </Field>
        <Field label="Your age">
          <NumberInput whole onDone label="Your age in years" unit="years" min={15} max={60} value={s.age} onChange={(age) => set({ age, retire: Math.max(s.retire, age + 1) })} />
        </Field>
        <Field label="Retire at">
          <NumberInput whole onDone label="Retirement age in years" unit="years" min={s.age + 1} max={Math.max(60, s.age + 1)} value={s.retire} onChange={(retire) => set({ retire })} />
        </Field>
        <Field label="Years in EPF" hint="so far">
          <NumberInput whole label="Years already in EPF" unit="years" max={40} value={s.pastService} onChange={(pastService) => set({ pastService })} />
        </Field>
        <Field label="Current EPF balance">
          <NumberInput money label="Current EPF balance in rupees" value={s.balance} onChange={(balance) => set({ balance })} />
        </Field>
        <Field label="Interest" hint="a year">
          <NumberInput label="Interest, percent a year" unit="%" max={15} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Pay rise" hint="a year">
          <NumberInput label="Pay rise, percent a year" unit="%" max={30} value={s.hike} onChange={(hike) => set({ hike })} />
        </Field>
        <Field label="VPF" hint="extra you choose to put in">
          <NumberInput label="Voluntary PF, percent of basic plus DA" unit="%" max={88} value={s.vpf} onChange={(vpf) => set({ vpf })} />
        </Field>
        <Field label="PF is worked out on">
          <Segmented<PfBase> label="PF wage base" value={s.base} onChange={(base) => set({ base })}
            options={[{ value: "full", label: "Full basic + DA" }, { value: "capped", label: `Capped at ${short(s.ceiling)}` }]} />
        </Field>
        <Field label="Wage ceiling" hint="for EPS and capped PF">
          <Segmented label="Wage ceiling" value={String(s.ceiling)} onChange={(v) => set({ ceiling: Number(v) })} options={CEILINGS.map((x) => ({ value: String(x.v), label: x.label, sub: x.note }))} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      <Result label={`Your PF at retirement, age ${s.retire}`} value={inr(res.corpus)} sub={`after ${years} ${years === 1 ? "year" : "years"}, at ${s.rate}% interest`} />
      {res.corpus > 0 && (
        <Card>
          <SplitBar pct={(res.you / res.corpus) * 100} otherPct={(res.employer / res.corpus) * 100} label={`Your contributions ${inr(res.you)}, employer ${inr(res.employer)}, ${rest.toLowerCase()} ${inr(restValue)}`} />
          <Legend main={`You ${short(res.you)}`} other={`Employer ${short(res.employer)}`} third={`${rest} ${short(restValue)}`} />
        </Card>
      )}
      <Card>
        <Heading>This month</Heading>
        <Lines items={[
          { label: "You, 12%", value: inr(f.you) },
          ...(f.vpf > 0 ? [{ label: `Your VPF, ${s.vpf}%`, value: inr(f.vpf) }] : []),
          { label: "Employer to EPF", value: inr(f.employer) },
          { label: "Into your PF account", value: inr(f.you + f.vpf + f.employer), strong: true },
          { label: "Employer to EPS (pension), 8.33%", value: inr(f.eps) },
        ]} />
      </Card>
      <Card>
        <Heading>EPS pension from age 58</Heading>
        <Lines items={[{ label: "Pension", value: res.pension > 0 ? `${inr(res.pension)}/mo` : "Needs 10 years", strong: true }]} />
        <Hint>
          {res.pension > 0
            ? `${res.service} years of service × pay capped at ${short(s.ceiling)} ÷ 70${res.service > 35 ? " (35 years max)" : ""}.`
            : `You'd have ${res.service} years of service. EPS pension needs at least 10.`}
        </Hint>
      </Card>
      {res.overTaxLimit && <Notice>{`Your contributions go over ${short(TAX_FREE_CONTRIB)} a year at some point, so interest on the extra is taxable each year.`}</Notice>}
      <Card>
        <Heading>How it builds up</Heading>
        <Legend main="You" other="Employer" third={rest} />
        <BarChart label="PF balance by age, split into your money, employer money and interest" bars={bars} picked={picked} onPick={setPicked} from={`Age ${s.age + 1}`} to={years > 1 ? `Age ${s.retire}` : ""}
          tip={row ? `At ${row.age}: balance ${inr(row.balance)}, interest that year ${inr(row.interest)}` : "Tap or drag on the bars to see any year. By the end, interest is usually the biggest part."} />
      </Card>
      <Card>
        <Heading>Year by year</Heading>
        <DataTable onPick={setPicked} head={["Age", "Basic + DA", "You", "Employer", "Interest", "Balance"]}
          rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, cells: [String(r.age), `${inr(r.basic)}/mo`, inr(r.you), inr(r.employer), inr(r.interest), inr(r.balance)] }))} />
      </Card>
      <Notes items={[
        ["Interest is 8.25%", "for FY 2025-26, the same as the year before. It's set every year, so long projections are estimates."],
        ["Where your employer's 12% goes:", "8.33% of wages up to the ceiling goes to EPS for your pension, and only the rest reaches your PF account."],
        ["Wage ceiling:", "reports say it rose from ₹15,000 to ₹25,000 from 17 September 2026, which raises EPS contributions and the maximum pension. Check your payslip or the EPFO site to confirm which applies to you."],
        ["VPF", "lets you put in more than 12% at the same interest rate. Your employer doesn't match it."],
        ["Tax:", "PF is tax-free at withdrawal after 5 years of service. Interest on your own contributions above ₹2.5 lakh a year is taxable, and employer PF, NPS and superannuation above ₹7.5 lakh a year in total is taxed as salary."],
        ["EPS pension", "starts at 58 (reduced if taken from 50) and needs 10 years of service. Service across jobs adds up if you transfer your PF."],
      ]} small="This is an estimate. Actual interest is credited once a year at the rate EPFO declares, and pay rises won't be the same every year." />
    </CalcScreen>
  );
}
