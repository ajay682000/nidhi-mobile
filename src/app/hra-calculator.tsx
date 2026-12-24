import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { SLABS, useHra } from "@/components/hra/useHra";
import CalcScreen from "@/components/ui/CalcScreen";
import { Compare, Legend, SplitBar } from "@/components/ui/charts";
import { NumberInput, ResetButton, Segmented, Select } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { METRO_CITIES, OTHER_CITY, type Period } from "@/lib/hra";
import { inr } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#9f4622", ink: "#fff6ef" }, panel: { bg: "#43604b", ink: "#f4faf4" }, accent: "#b4532a", onAccent: "#ffffff", main: "#5f7f67", other: "#d8b9a2" },
  dark: { hero: { bg: "#5c2a14", ink: "#fff6ef" }, panel: { bg: "#2a3d32", ink: "#e4f2e7" }, accent: "#e0804f", onAccent: "#1f0f07", main: "#8fb399", other: "#7a5f50" },
};

export default function HraScreen() {
  const [loaded] = useFonts({ YoungSerif_400Regular });
  const { s, set, reset, dirty, res, per, spanText, switchPeriod, tip } = useHra();
  const share = res.hraY ? (res.exempt / res.hraY) * 100 : 0;
  const money = (k: "basic" | "da" | "hra" | "rent", label: string, hint = per) => (
    <Field label={label} hint={hint}>
      <NumberInput money label={`${label} in rupees, ${per}`} value={s[k]} onChange={(v) => set({ [k]: v })} />
    </Field>
  );

  return (
    <CalcScreen href="/hra-calculator" title="HRA calculator" palettes={palettes} fonts={loaded ? { heading: "YoungSerif_400Regular" } : {}}
      intro="Find out how much of your house rent allowance is tax-free, which rule limits it, and how much tax it saves. Updated for the FY 2026-27 city list.">
      <Card>
        <Field label="Amounts are">
          <Segmented<Period> label="Amounts are" value={s.period} onChange={switchPeriod} options={[{ value: "m", label: "Monthly" }, { value: "y", label: "Yearly" }]} />
        </Field>
        {s.period === "m" && (
          <Field label="Months renting" hint="this financial year">
            <NumberInput whole label="Months renting" unit="months" min={1} max={12} value={s.months} onChange={(months) => set({ months })} />
          </Field>
        )}
        {money("basic", "Basic salary")}
        {money("da", "Dearness allowance", `${per}, if it counts for retirement`)}
        {money("hra", "HRA received")}
        {money("rent", "Rent you pay")}
        <Field label="City you live in">
          <Select label="City you live in" value={s.city} onChange={(city) => set({ city })} options={[...METRO_CITIES.map((x) => ({ value: x, label: `${x} (50%)` })), { value: OTHER_CITY, label: "Any other city (40%)" }]} />
          <Hint>Only the city limits count, not suburbs or satellite towns like Gurugram, Noida or Thane.</Hint>
        </Field>
        <Field label="Your tax slab" hint="old regime">
          <Segmented label="Your tax slab" value={String(s.slab)} onChange={(v) => set({ slab: Number(v) })} options={SLABS.map((t) => ({ value: String(t), label: `${t}%` }))} />
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label={`Tax-free HRA ${spanText}`} value={inr(res.exempt)} sub={`Taxable HRA: ${inr(res.taxable)} of ${inr(res.hraY)} received`} />
      <Card>
        <SplitBar pct={share} label={`${share.toFixed(0)}% of your HRA is tax-free`} />
        <Legend main={`Tax-free ${share.toFixed(0)}%`} other="Taxable" />
        <Lines items={[
          { label: "Tax saved, incl. 4% cess", value: inr(res.taxSaved), strong: true, tone: "good" },
          { label: `Basic + DA ${spanText}`, value: inr(res.salary) },
        ]} />
      </Card>
      <Card>
        <Heading>The three limits</Heading>
        <Hint>The exemption is whichever of these is lowest.</Hint>
        <Compare items={res.rules.map((r) => ({ label: r.label, value: r.value, text: inr(r.value), mine: r.key === res.limiting, note: r.key === res.limiting ? "Lowest, so this is your exemption" : undefined }))} />
      </Card>
      <Notice>{tip}</Notice>
      <Notes items={[
        ["Old regime only.", "HRA exemption isn't available in the new tax regime. Use the income tax calculator to see which regime suits you."],
        ["Eight cities get 50% from FY 2026-27:", "Delhi, Mumbai, Kolkata and Chennai, now joined by Bengaluru, Hyderabad, Pune and Ahmedabad. Everywhere else is 40%. For FY 2025-26 only the first four count."],
        ["“Salary”", "here means basic pay plus DA that counts for retirement benefits (and commission as a fixed % of turnover). It's worked out only for the months you actually paid rent."],
        ["Proof:", "keep rent receipts and the rental agreement. If rent is over ₹1 lakh a year, your employer needs your landlord's PAN."],
        ["Paying rent to parents", "is allowed if they own the house and declare the rent as income. You can't claim HRA for a house you own and live in."],
        ["No HRA in your salary?", "Section 80GG allows a deduction of up to ₹5,000 a month for rent, with its own conditions."],
      ]} small="This is an estimate, not tax advice. Your employer works out the final exemption from the documents you submit." />
    </CalcScreen>
  );
}
