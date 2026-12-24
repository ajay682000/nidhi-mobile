import { InstrumentSerif_400Regular } from "@expo-google-fonts/instrument-serif/400Regular";
import { useFonts } from "expo-font";
import { plural, useGratuity } from "@/components/gratuity/useGratuity";
import CalcScreen from "@/components/ui/CalcScreen";
import { Compare } from "@/components/ui/charts";
import DateInput from "@/components/ui/DateInput";
import { NumberInput, ResetButton, Segmented, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { GRATUITY_CAP, type EmpType, type Reason } from "@/lib/gratuity";
import { fmtDate, inr, iso, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#26201f", ink: "#fbeff2" }, panel: { bg: "#26201f", ink: "#f9a8c4" }, accent: "#be185d", onAccent: "#ffffff", main: "#be185d", other: "#f9a8c4" },
  dark: { hero: { bg: "#33202a", ink: "#fbeff2" }, panel: { bg: "#33202a", ink: "#f9a8c4" }, accent: "#f472b6", onAccent: "#2a0a1a", main: "#f472b6", other: "#9d2a5c" },
};

export default function GratuityScreen() {
  const [loaded] = useFonts({ InstrumentSerif_400Regular });
  const { s, set, reset, dirty, today, join, leave, view } = useGratuity();
  const { res } = view;
  const fixed = s.type === "fixed";
  const years = fixed ? res.countedYears.toFixed(2) : String(res.countedYears);

  return (
    <CalcScreen href="/gratuity-calculator" title="Gratuity calculator" palettes={palettes} fonts={loaded ? { heading: "InstrumentSerif_400Regular" } : {}}
      intro="The lump sum your employer owes you for long service. Updated for the new labour codes: the 50% wage rule, and gratuity after one year for fixed-term staff.">
      <Card>
        <Field label="Last monthly basic + DA">
          <NumberInput money label="Last monthly basic plus DA in rupees" value={s.basic} onChange={(basic) => set({ basic })} />
        </Field>
        <Field label="Total monthly pay" hint="optional">
          <NumberInput money label="Total monthly pay in rupees" value={s.gross} onChange={(gross) => set({ gross })} />
          <Hint>{res.wageBumped
            ? `Basic + DA is under half your pay, so ${inr(res.wages)} (50% of pay) is used as wages.`
            : "If basic + DA is less than half of your total pay, half your pay counts as wages."}</Hint>
        </Field>
        <Field label="Joined on">
          <DateInput label="Joined on" value={s.join} onChange={(v) => set({ join: v })} />
        </Field>
        <Field label="Leaving on" hint="or today">
          <DateInput label="Leaving on" value={s.leave || iso(today)} onChange={(v) => set({ leave: v })} />
          {view.bad && <Hint bad>The leaving date must be after the joining date.</Hint>}
        </Field>
        <Field label="Type of job">
          <Segmented<EmpType> label="Type of job" value={s.type} onChange={(type) => set({ type })} options={[{ value: "permanent", label: "Permanent" }, { value: "fixed", label: "Fixed-term contract" }]} />
        </Field>
        <Field label="Reason for leaving">
          <Segmented<Reason> label="Reason for leaving" value={s.reason} onChange={(reason) => set({ reason })} options={[{ value: "leave", label: "Resign or retire" }, { value: "death", label: "Death or disablement" }]} />
        </Field>
        <Field label="About the employer">
          <Toggle label="Has 10 or more employees" value={s.covered} onChange={(covered) => set({ covered })} />
          <Hint>Then the law covers it.</Hint>
          <Toggle label="Government job (fully tax-free)" value={s.govt} onChange={(govt) => set({ govt })} />
        </Field>
        <Field label="Amount you actually got" hint="optional">
          <NumberInput money label="Amount you actually got in rupees" value={s.received} onChange={(received) => set({ received })} />
          <Hint>Only for the tax, if it was different. Leave it at 0 otherwise.</Hint>
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label={view.bad ? "Check your dates" : res.eligible ? "Your gratuity" : "Not eligible yet"} value={inr(res.amount)}
        sub={view.bad ? "The leaving date must be after the joining date." : res.why} />
      <Card>
        <Lines items={[
          { label: "Service", value: `${plural(res.service.y, "year")}, ${plural(res.service.m, "month")}, ${plural(res.service.d, "day")}` },
          { label: "Years counted", value: years },
          { label: "Wages used", value: `${inr(res.wages)} a month` },
          { label: "Tax-free", value: inr(res.exempt) },
          { label: "Taxable", value: inr(res.taxable), tone: res.taxable > 0 ? "bad" : undefined },
        ]} />
        <Field label="How it’s worked out">
          <Hint>{`${res.formula}\n${inr(res.wages)} × ${s.covered || fixed ? "15 ÷ 26" : "15 ÷ 30"} × ${years} = ${inr((res.wages * 15 * res.countedYears) / (s.covered || fixed ? 26 : 30))}`}</Hint>
          {!res.eligible && !view.bad && <Hint>None of this is due until you qualify.</Hint>}
          {res.capped && <Hint>{`Capped at the legal maximum of ${short(GRATUITY_CAP)}. Employers may pay more.`}</Hint>}
        </Field>
      </Card>
      <Card>
        <Heading>If you stay longer</Heading>
        <Hint>{`Gratuity at ${inr(res.wages)} a month of wages${fixed ? "" : ", for whole years of service"}. A pay rise increases it for every past year too.`}</Hint>
        <Compare items={view.miles.map((m) => ({ label: `${m.y} years`, value: m.amt, text: `${short(m.amt)}${m.capped ? " (cap)" : ""}`, mine: res.countedYears >= m.y && res.countedYears < m.y + 5 }))} />
        {!view.bad && <Hint>{`Counting from ${fmtDate(join)} to ${fmtDate(leave)}.`}</Hint>}
      </Card>
      <Notes items={[
        ["Formula:", "last monthly basic + DA × 15 ÷ 26 × years of service. 15 days' wages for each year, with a month counted as 26 working days."],
        ["Rounding:", "more than 6 months in your last year counts as a full year. 8 years 7 months is 9 years; 8 years 6 months is 8."],
        ["Five years, mostly:", "you need 5 years of continuous service. Courts have generally accepted 4 years and 240 days. There's no minimum on death or disablement."],
        ["New labour codes (from 21 November 2025):", "fixed-term employees get gratuity after 1 year, pro rata. And if allowances are more than half your pay, wages for gratuity are raised to 50% of pay."],
        ["Tax:", "fully tax-free for government employees. For others, up to ₹20 lakh in your lifetime is tax-free, and anything above is taxed as salary."],
        ["Not covered by the law?", "Employers with fewer than 10 employees don't have to pay. If they do, the tax-free part is worked out at 15 ÷ 30 of average salary for each completed year."],
      ]} small="This is an estimate, not legal or tax advice. Your employer's policy, state rules and the notified Social Security Rules decide the final amount." />
    </CalcScreen>
  );
}
