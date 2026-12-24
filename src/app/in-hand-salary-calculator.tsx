import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { useFonts } from "expo-font";
import { BASIC_MODES, BASICS, CTCS, PF_OPTIONS, useInHand } from "@/components/inhand/useInHand";
import CalcScreen from "@/components/ui/CalcScreen";
import { Compare } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Notes, Notice, Result } from "@/components/ui/layout";
import type { BasicMode, PfMode, PtPeriod } from "@/lib/inhand";
import { inr, short } from "@/lib/ppf";
import { LIMITS, type Regime } from "@/lib/tax";
import { useColors } from "@/theme/colors";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#14532d", ink: "#f7fbf4" }, panel: { bg: "#14532d", ink: "#fef08a" }, accent: "#15803d", onAccent: "#ffffff", main: "#16a34a", other: "#a7b8ac" },
  dark: { hero: { bg: "#123a20", ink: "#eef4ef" }, panel: { bg: "#123a20", ink: "#fef08a" }, accent: "#4ade80", onAccent: "#062611", main: "#4ade80", other: "#4d6354" },
};
/** The website's colour for each slice of the CTC, by part key: [light, dark]. */
const PARTS: Record<string, [string, string]> = {
  inhand: ["#16a34a", "#4ade80"], bonus: ["#84cc16", "#bef264"], tax: ["#dc2626", "#f87171"], pf: ["#2563eb", "#60a5fa"], gratuity: ["#9333ea", "#c084fc"], pt: ["#f59e0b", "#fbbf24"],
};

export default function InHandScreen() {
  const [loaded] = useFonts({ SpaceGrotesk_700Bold });
  const { dark } = useColors();
  const { s, set, reset, dirty, res, regimeTip, parts, switchBasic, switchPt, basicShare, ptMax } = useInHand();
  const t = res.take;
  const monthly = s.basicMode === "m";
  const capped = res.basic < (monthly ? s.basicAmt * 12 : s.basicAmt) - 1;
  const money = (k: "variable" | "hra" | "c80" | "d80", label: string, hint: string, max?: number) => (
    <Field label={label} hint={hint}>
      <NumberInput money label={`${label} in rupees, a year`} max={max} value={s[k]} onChange={(v) => set({ [k]: v })} />
    </Field>
  );
  const slip = [
    { label: "Gross salary", m: res.gross / 12, sign: "" },
    { label: "Your PF", m: res.employeePf / 12, sign: "− " },
    { label: "Professional tax", m: res.pt / 12, sign: "− " },
    { label: "Income tax (TDS)", m: t.monthlyTax, sign: "− " },
    { label: "In-hand", m: t.monthly, sign: "", total: true },
  ];

  return (
    <CalcScreen href="/in-hand-salary-calculator" title="In-hand salary calculator" palettes={palettes} fonts={loaded ? { heading: "SpaceGrotesk_700Bold", figures: "SpaceGrotesk_700Bold" } : {}}
      intro="Turn a CTC into the money that actually lands in your account each month, after PF, professional tax and income tax for FY 2026-27.">
      <Card>
        <Field label="Tax regime">
          <Segmented<Regime> label="Tax regime" value={s.regime} onChange={(regime) => set({ regime })}
            options={[{ value: "new", label: "New regime", sub: "Default, lower rates" }, { value: "old", label: "Old regime", sub: "HRA, 80C, 80D count" }]} />
        </Field>
        <Field label="Yearly CTC" value={short(s.ctc)}>
          <NumberInput money label="Yearly CTC in rupees" value={s.ctc} onChange={(ctc) => set({ ctc })} />
          <Chips options={CTCS.map((x) => ({ value: x, label: short(x).replace(".00", "") }))} value={s.ctc} onChange={(ctc) => set({ ctc })} />
          <Hint>Cost to company, with variable pay.</Hint>
        </Field>
        <Field label="Basic salary" hint="enter it as">
          <Segmented<BasicMode> label="Enter basic salary as" value={s.basicMode} onChange={switchBasic} options={BASIC_MODES.map((m) => ({ value: m.id, label: m.label }))} />
          {s.basicMode === "pct" ? (
            <>
              <SliderNumber label="Basic salary" numberLabel="Basic salary, percent of CTC" unit="%" min={10} max={70} numberMax={100} step={1} value={s.basicPct} onChange={(basicPct) => set({ basicPct })} />
              <Chips options={BASICS.map((b) => ({ value: b, label: `${b}%` }))} value={s.basicPct} onChange={(basicPct) => set({ basicPct })} />
              <Hint>{`${inr(res.basic / 12)} a month, ${inr(res.basic)} a year.`}</Hint>
            </>
          ) : (
            <>
              <NumberInput money label={`Basic salary in rupees, ${monthly ? "a month" : "a year"}`} value={s.basicAmt} onChange={(basicAmt) => set({ basicAmt })} />
              <Hint>{`${basicShare.toFixed(1)}% of your CTC, ${monthly ? `${inr(res.basic)} a year` : `${inr(res.basic / 12)} a month`}. ${capped ? "Capped at your fixed pay." : "Your offer letter or pay slip shows it."}`}</Hint>
            </>
          )}
        </Field>
        {money("variable", "Variable pay in the CTC", "bonus, a year", s.ctc)}
        <Field label="Provident fund">
          <Segmented<PfMode> label="Provident fund" value={s.pf} onChange={(pf) => set({ pf })} options={PF_OPTIONS.map((o) => ({ value: o.id, label: o.label }))} />
          <Hint>{`You and your employer each put in ${inr(res.employeePf / 12)} a month.`}</Hint>
        </Field>
        <Field label="Gratuity">
          <Toggle label="Part of my CTC" value={s.gratuity} onChange={(gratuity) => set({ gratuity })} />
          <Hint>4.81% of basic, paid only when you leave after 5 years.</Hint>
        </Field>
        <Field label="Professional tax" hint="at most ₹2,500 a year">
          <Segmented<PtPeriod> label="Professional tax period" value={s.ptPeriod} onChange={switchPt} options={[{ value: "m", label: "Monthly" }, { value: "y", label: "Yearly" }]} />
          <NumberInput money label={`Professional tax in rupees, ${s.ptPeriod === "y" ? "a year" : "a month"}`} max={ptMax} value={s.pt} onChange={(pt) => set({ pt })} />
          <Hint>{s.ptPeriod === "y"
            ? "₹2,500 a year in Maharashtra and Karnataka, ₹2,400 in West Bengal; ₹0 in Delhi, UP, Haryana."
            : "₹200 in Karnataka, Maharashtra, West Bengal and most others; ₹0 in Delhi, UP, Haryana."}</Hint>
        </Field>
        {s.regime === "old" && (
          <>
            <Heading>Old regime deductions</Heading>
            {money("hra", "Tax-free HRA", "a year, from the HRA calculator")}
            {money("c80", "Other 80C", "PPF, ELSS, insurance", LIMITS.c80)}
            <Hint>{`Your PF of ${short(res.employeePf)} already counts towards 80C.`}</Hint>
            {money("d80", "80D health insurance", "a year", LIMITS.d80)}
          </>
        )}
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      {!res.valid ? <Notice>Enter your CTC to see your in-hand salary.</Notice> : (
        <>
          <Result label="In-hand every month" value={inr(t.monthly)}
            sub={`${res.variable > 0 ? `Plus ${inr(t.bonusNet)} of variable pay after tax, when it's paid. ` : ""}You keep ${Math.round(res.share * 100)}% of your CTC.`} />
          <Card>
            <Heading>Where your CTC goes</Heading>
            <Compare items={parts.map((p) => ({ label: p.label, value: p.amount, text: `${short(p.amount)} · ${Math.round((p.amount / res.ctc) * 100)}%`, color: PARTS[p.key][dark ? 1 : 0], mine: p.key === "inhand" }))} />
          </Card>
          <Card>
            <Heading>Your pay slip</Heading>
            <DataTable head={["", "Monthly", "Yearly"]} rows={slip.map((r) => ({ key: r.label, tinted: r.total, cells: [r.label, r.sign + inr(r.m), r.sign + inr(r.m * 12)] }))} />
          </Card>
          <Card>
            <Heading>New or old regime?</Heading>
            <Compare items={(s.regime === "new" ? [t, res.other] : [res.other, t]).map((r) => ({
              label: r.regime === "new" ? "New regime" : "Old regime", value: r.monthly, text: `${inr(r.monthly)} a month`, mine: r.regime === s.regime,
              note: `Tax ${short(r.tax)} a year`,
            }))} />
            <Hint>{regimeTip}</Hint>
          </Card>
        </>
      )}
      <Notes items={[
        ["CTC is not salary.", "Your employer's PF and gratuity are in the CTC but never reach your account each month; gratuity only comes when you leave after 5 years."],
        ["Tax is spread over the year.", "Your employer deducts it as TDS in equal parts. The tax on a bonus is usually taken from the month it's paid."],
        ["New regime:", "₹75,000 standard deduction and no tax up to ₹12 lakh of taxable income, thanks to the rebate. HRA, 80C and 80D don't count."],
        ["Old regime:", "₹50,000 standard deduction, plus HRA, 80C (your PF counts here), 80D and professional tax."],
        ["A higher basic", "means more PF and gratuity, so a little less in-hand today and more savings later."],
      ]} small="This is an estimate. Meal cards, insurance premiums, NPS and other items on your slip can change the final figure." />
    </CalcScreen>
  );
}
