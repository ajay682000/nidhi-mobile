import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { AGES, useTax } from "@/components/tax/useTax";
import CalcScreen from "@/components/ui/CalcScreen";
import { Compare } from "@/components/ui/charts";
import { NumberInput, ResetButton, Segmented } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import { LIMITS, STD_DED, type Age, type Regime, type RegimeResult, type TaxInputs } from "@/lib/tax";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#1e293b", ink: "#f1f5f9" }, panel: { bg: "#1e293b", ink: "#fde047" }, accent: "#1e293b", onAccent: "#fde047", main: "#eab308", other: "#94a3b8" },
  dark: { hero: { bg: "#1a2436", ink: "#e7ecf3" }, panel: { bg: "#1a2436", ink: "#fde047" }, accent: "#facc15", onAccent: "#1f1a00", main: "#facc15", other: "#64748b" },
};

const slabLabel = (from: number, to: number | null) => (to === null ? `Above ${short(from)}` : from === 0 ? `Up to ${short(to)}` : `${short(from)} – ${short(to)}`);

function Breakdown({ r }: { r: RegimeResult }) {
  return (
    <>
      <Lines items={[
        { label: "Gross income", value: inr(r.gross) },
        ...r.deductions.map((d) => ({ label: d.label, value: `− ${inr(d.amount)}`, tone: "good" as const })),
        { label: "Taxable income", value: inr(r.taxable), strong: true },
      ]} />
      <Field label="Tax on each slab">
        <Lines items={r.slabs.map((l) => ({ label: `${slabLabel(l.from, l.to)} at ${l.rate}%`, value: inr(l.tax) }))} />
      </Field>
      <Lines items={[
        { label: "Tax on slabs", value: inr(r.slabTax) },
        ...(r.rebate > 0 ? [{ label: "Rebate (sec 87A / 157)", value: `− ${inr(r.rebate)}`, tone: "good" as const }] : []),
        ...(r.surcharge > 0 ? [{ label: "Surcharge", value: `+ ${inr(r.surcharge)}` }] : []),
        { label: "Health & education cess 4%", value: `+ ${inr(r.cess)}` },
        { label: "Total tax", value: inr(r.total), strong: true },
      ]} />
    </>
  );
}

export default function TaxScreen() {
  const [loaded] = useFonts({ DMSerifDisplay_400Regular });
  const { s, set, reset, dirty, view, oldDedNow } = useTax();
  const [shown, setShown] = useState<Regime | null>(null); // which breakdown to show; the cheaper one until chosen
  const { nw, old } = view;
  const even = view.diff < 1;
  const detail = shown ?? view.best;

  const money = (k: Exclude<keyof TaxInputs, "age">, label: string, hint: string) => (
    <Field label={label} hint={hint}>
      <NumberInput money label={`${label} in rupees, for the year`} value={s[k]} onChange={(v) => set({ [k]: v })} />
    </Field>
  );
  const summary = (r: RegimeResult, name: string) => (
    <Card>
      <Heading>{name}</Heading>
      {!even && view.best === r.regime && <Hint>✓ Lower tax</Hint>}
      <Lines items={[
        { label: "Tax for the year", value: inr(r.total), strong: true },
        { label: "Each month", value: inr(r.total / 12) },
        { label: "Taxable income", value: inr(r.taxable) },
        { label: "Effective rate", value: `${r.effRate.toFixed(2)}%` },
        { label: "Income after tax", value: `${inr((r.gross - r.total) / 12)}/mo` },
      ]} />
    </Card>
  );

  return (
    <CalcScreen href="/income-tax-calculator" title="Income tax calculator" palettes={palettes} fonts={loaded ? { heading: "DMSerifDisplay_400Regular" } : {}}
      intro="FY 2026-27 (tax year 2026-27). Work out your income tax under both the new and old regimes, and see which one leaves you with more.">
      <Card>
        <Heading>Income</Heading>
        {money("salary", "Salary or pension", "gross, for the year")}
        {s.salary > 0 && <Hint>{short(s.salary)} a year · {inr(s.salary / 12)} a month</Hint>}
        {money("other", "Other income", "interest, rent after 30%")}
        <Field label="Your age">
          <Segmented<Age> label="Your age" value={s.age} onChange={(age) => set({ age })} options={AGES.map((a) => ({ value: a.v, label: a.label }))} />
        </Field>
        {money("empNps", "Employer's NPS contribution", "80CCD(2), both regimes")}
        <Hint>{`Standard deduction of ${short(STD_DED.new)} (new) or ${short(STD_DED.old)} (old) is applied to salary automatically.`}</Hint>
      </Card>
      <Card>
        <Heading>Deductions</Heading>
        <Hint>These count in the old regime only.</Hint>
        {money("hra", "HRA exemption", "the exempt part")}
        {money("c80", "80C", `PF, PPF, ELSS, insurance · max ${short(LIMITS.c80)}`)}
        {money("d80", "80D health insurance", "₹25K, ₹50K for parents 60+")}
        {money("nps1b", "NPS, 80CCD(1B)", `max ${short(LIMITS.nps1b)}`)}
        {money("homeInt", "Home loan interest", `self-occupied, max ${short(LIMITS.homeInt).replace(" ", "\u00a0")}`)}
        {money("otherDed", "Other deductions", "80E, 80G, 80TTA, professional tax")}
        <ResetButton dirty={dirty} onReset={() => { reset(); setShown(null); }} />
      </Card>

      <Result label={even ? "Which regime?" : `The ${view.best} regime saves you`} value={even ? "Same tax" : inr(view.diff)}
        sub={even ? "Both regimes cost the same at this income." : `a year, or ${inr(view.diff / 12)} a month`} />
      <Card>
        <Compare items={[nw, old].map((r) => ({ label: r.regime === "new" ? "New regime" : "Old regime", value: r.total, text: inr(r.total), mine: !even && view.best === r.regime }))} />
        {view.be !== null && view.be > 0 && <Hint>{`The old regime only wins if your deductions (beyond the standard deduction) reach about ${inr(view.be)}. You've entered ${inr(oldDedNow)}.`}</Hint>}
        {view.be === 0 && <Hint>The old regime costs no more than the new one at this income, even without deductions.</Hint>}
      </Card>
      {summary(nw, "New regime")}
      {summary(old, "Old regime")}
      <Card>
        <Heading>How it’s worked out</Heading>
        <Segmented<Regime> label="Show the working for" value={detail} onChange={setShown} options={[{ value: "new", label: "New regime" }, { value: "old", label: "Old regime" }]} />
        <Breakdown r={detail === "new" ? nw : old} />
      </Card>
      <Notes items={[
        ["New regime is the default.", "Salaried people can pick either regime every year when filing. People with business income can switch back to the new regime only once."],
        ["No tax up to ₹12 lakh", "of taxable income in the new regime, thanks to a rebate of up to ₹60,000. For salaried people that's ₹12.75 lakh of salary after the standard deduction. Just above ₹12 lakh, marginal relief caps your tax at the income over ₹12 lakh."],
        ["Old regime slabs", "start at ₹2.5 lakh (₹3 lakh for 60–79, ₹5 lakh for 80+), with a ₹12,500 rebate up to ₹5 lakh taxable."],
        ["Surcharge", "is 10% above ₹50 lakh, 15% above ₹1 crore and 25% above ₹2 crore (plus 37% above ₹5 crore in the old regime), with marginal relief at each step."],
        ["New Income-tax Act:", "from April 2026 the 1961 Act is replaced. “Previous year” and “assessment year” become “tax year”, and section numbers change (for example 87A is now 157), but the rates stay the same."],
        ["Not covered:", "capital gains, lottery and other special-rate income, which the rebate doesn't apply to. HRA exemption needs your rent and salary details, so enter the exempt amount from your payslip or Form 16."],
      ]} small="This is an estimate for resident individuals, not tax advice. Check incometax.gov.in or a tax professional before filing." />
    </CalcScreen>
  );
}
