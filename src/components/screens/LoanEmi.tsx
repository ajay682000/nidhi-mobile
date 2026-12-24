import { useState } from "react";
import { monthsText, plural, useEmi } from "@/components/emi/useEmi";
import { BarChart, Legend, SplitBar } from "@/components/ui/charts";
import DataTable, { type TableRow } from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderInput, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import MonthInput from "@/components/ui/MonthInput";
import { LOAN_PRESETS, fmtMonth, monthIso, type EmiInputs, type TenureUnit } from "@/lib/emi";
import { inr, short } from "@/lib/ppf";

/** The loan half of the EMI screen. */
export default function LoanEmi() {
  const { s, set: put, reset, dirty, thisMonth, view } = useEmi();
  const [picked, setPicked] = useState<number | null>(null); // the year chosen on the chart
  const [open, setOpen] = useState<number | null>(null); // the year unfolded in the schedule
  const clear = () => { setPicked(null); setOpen(null); };
  const set = (patch: Partial<EmiInputs>) => { put(patch); clear(); };
  const { res, base } = view;

  const yearly = s.unit === "y";
  const maxTenure = yearly ? 30 : 360;
  const switchUnit = (unit: TenureUnit) => {
    if (unit !== s.unit) set({ unit, tenure: unit === "m" ? s.tenure * 12 : Math.max(1, Math.round(s.tenure / 12)) });
  };
  const preset = LOAN_PRESETS.find((p) => p.amt === s.amt && p.rate === s.rate && p.tenure === s.tenure && yearly)?.label ?? "";
  const pPct = res.total ? (s.amt / res.total) * 100 : 100;
  const top = Math.max(1, ...res.years.map((y) => y.paid));
  const year = picked !== null ? res.years[picked] : undefined;

  // The schedule: a row for each year, with the open year's months under it.
  const rows: TableRow[] = [];
  const yearOf: (number | null)[] = [];
  res.years.forEach((y, i) => {
    rows.push({ key: String(y.year), on: open === i, open: open === i, cells: [`${open === i ? "▾" : "▸"} ${y.year}`, inr(y.principal), inr(y.interest), inr(y.paid), inr(y.bal), `${y.paidPct.toFixed(0)}%`] });
    yearOf.push(i);
    if (open !== i) return;
    for (const m of res.months) {
      if (m.date.getFullYear() !== y.year) continue;
      rows.push({ key: monthIso(m.date), tinted: true, cells: [fmtMonth(m.date).slice(0, 3), inr(m.principal), inr(m.interest), inr(m.emi), inr(m.bal), ""] });
      yearOf.push(null);
    }
  });

  return (
    <>
      <Card>
        <Field label="Start from" hint="example figures">
          <Chips options={LOAN_PRESETS.map((p) => ({ value: p.label, label: p.label }))} value={preset}
            onChange={(label) => { const p = LOAN_PRESETS.find((x) => x.label === label); if (p) set({ amt: p.amt, rate: p.rate, tenure: p.tenure, unit: "y" }); }} />
        </Field>
        <Field label="Loan amount" value={short(s.amt)}>
          <NumberInput money label="Loan amount in rupees" value={s.amt} onChange={(amt) => set({ amt })} />
          <SliderInput say={inr(s.amt)} label="Loan amount" min={50000} max={20000000} step={50000} value={s.amt} onChange={(amt) => set({ amt })} />
        </Field>
        <Field label="Interest rate" hint="a year">
          <SliderNumber label="Interest rate" numberLabel="Interest rate, percent a year" unit="%" min={5} max={24} numberMax={36} step={0.05} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Tenure" value={monthsText(res.n)}>
          <Segmented<TenureUnit> label="Tenure in" value={s.unit} onChange={switchUnit} options={[{ value: "y", label: "Years" }, { value: "m", label: "Months" }]} />
          <SliderNumber whole label={yearly ? "Tenure in years" : "Tenure in months"} unit={yearly ? "yrs" : "mo"} min={1} max={maxTenure} numberMin={1} numberMax={maxTenure} step={1} value={s.tenure} onChange={(tenure) => set({ tenure })} />
        </Field>
        <Field label="First EMI">
          <MonthInput label="First EMI" value={s.start || monthIso(thisMonth)} onChange={(start) => set({ start })} />
        </Field>
        <Field label="Extra each month" hint="optional prepayment">
          <NumberInput money label="Extra payment each month in rupees" value={s.extra} onChange={(extra) => set({ extra })} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); clear(); }} />
      </Card>

      <Result label="Monthly EMI" value={inr(res.emi)} sub={s.extra > 0 ? `+ ${inr(s.extra)} extra = ${inr(res.emi + s.extra)} a month` : `for ${plural(res.n, "month")}`} />
      <Card>
        <Lines items={[
          { label: "Principal", value: inr(s.amt) },
          { label: "Total interest", value: inr(res.interest) },
          { label: "Total you pay", value: inr(res.total), strong: true },
          { label: "Last EMI", value: fmtMonth(res.end) },
        ]} />
        <SplitBar pct={pPct} label={`Principal ${pPct.toFixed(0)}%, interest ${(100 - pPct).toFixed(0)}%`} />
        <Legend main={`Principal ${pPct.toFixed(0)}%`} other={`Interest ${(100 - pPct).toFixed(0)}%`} />
      </Card>
      {s.extra > 0 && res.emi > 0 && (
        <Notice>{`Paying ${inr(s.extra)} extra a month saves ${inr(view.saved)} in interest and finishes the loan ${monthsText(view.cut)} early (${fmtMonth(res.end)} instead of ${fmtMonth(base.end)}).`}</Notice>
      )}
      {res.years.length > 0 && (
        <>
          <Card>
            <Heading>What you pay each year</Heading>
            <Legend main="Principal" other="Interest" />
            <BarChart label="Principal and interest paid in each calendar year" picked={picked} onPick={setPicked} from={String(res.years[0].year)} to={res.years.length > 1 ? String(res.years[res.years.length - 1].year) : ""}
              bars={res.years.map((y) => ({ key: String(y.year), main: (y.principal / top) * 100, other: (y.interest / top) * 100 }))}
              tip={year ? `${year.year}: principal ${inr(year.principal)}, interest ${inr(year.interest)}, balance left ${inr(year.bal)}` : "Tap or drag on the bars to see any year. Early on, most of each EMI goes to interest."} />
          </Card>
          <Card>
            <Heading>Repayment schedule</Heading>
            <Hint>Tap a year to see its months.</Hint>
            <DataTable head={["Year", "Principal", "Interest", "Total paid", "Balance", "Repaid"]} rows={rows}
              onPick={(r) => { const i = yearOf[r]; if (i !== null) setOpen(open === i ? null : i); }} />
          </Card>
        </>
      )}
      <Notes items={[
        ["EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1),", "where r is the yearly rate ÷ 12 and n is the number of months."],
        ["Interest comes first.", "Each EMI pays the month's interest on what you still owe, and the rest goes to the principal. That's why early EMIs are mostly interest."],
        ["Prepay early.", "Extra payments in the first few years save far more interest than the same amount near the end."],
        ["Floating-rate loans:", "there are no prepayment charges on floating-rate loans taken by individuals. When the rate changes, banks usually change the tenure, not the EMI."],
        ["Tax (old regime):", "home loan interest up to ₹2 lakh a year is deductible under Section 24(b), and principal under 80C. Education loan interest is deductible under 80E."],
        ["Loan type buttons", "fill in example figures only. Use the rate your lender actually offers you."],
      ]} small="This is an estimate. Lenders may charge broken-period interest before the first EMI, round the EMI, or add processing fees and insurance, so the actual figures can differ slightly." />
    </>
  );
}
