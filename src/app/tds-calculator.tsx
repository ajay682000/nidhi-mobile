import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold";
import { useFonts } from "expo-font";
import { GROUPED, fmtPct, useTds } from "@/components/tds/useTds";
import CalcScreen from "@/components/ui/CalcScreen";
import { Legend, SplitBar } from "@/components/ui/charts";
import { NumberInput, ResetButton, Segmented, Select, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { inr } from "@/lib/ppf";
import { CONTRACT_YEAR_LIMIT, NO_PAN_RATE, type Payee } from "@/lib/tds";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#ca8a04", ink: "#1c1917" }, panel: { bg: "#3a2a05", ink: "#fdeebb" }, accent: "#946005", onAccent: "#ffffff", main: "#15803d", other: "#ca8a04" },
  dark: { hero: { bg: "#3a2a05", ink: "#f7f0de" }, panel: { bg: "#3a2a05", ink: "#fdeebb" }, accent: "#facc15", onAccent: "#1c1917", main: "#4ade80", other: "#facc15" },
};

const KIND_OPTIONS = GROUPED.flatMap((g) => g.kinds.map((k) => ({ value: k.id, label: `${k.label} (${k.sec})`, group: g.label })));

export default function TdsScreen() {
  const [loaded] = useFonts({ BarlowCondensed_700Bold });
  const { s, set, reset, dirty, res, kind, pick, lab } = useTds();
  const rent = kind.basis === "month";
  const property = kind.basis === "property";
  const fd = kind.id === "fd";

  return (
    <CalcScreen href="/tds-calculator" title="TDS calculator" palettes={palettes} fonts={loaded ? { heading: "BarlowCondensed_700Bold", figures: "BarlowCondensed_700Bold" } : {}}
      intro="How much tax is deducted at source on interest, rent, fees, commission, winnings and property, at FY 2026-27 rates and limits.">
      <Card>
        <Field label="Who is being paid?">
          <Segmented<Payee> label="Who is being paid" value={s.payee} onChange={(payee) => set({ payee })} options={[{ value: "ind", label: "A person", sub: "Individual or HUF" }, { value: "other", label: "A business", sub: "Firm, company or others" }]} />
        </Field>
        <Field label="What is the payment for?">
          <Select label="What is the payment for?" value={s.kind} onChange={pick} options={KIND_OPTIONS} />
          <Hint>{`Section ${kind.sec}. ${kind.note}`}</Hint>
        </Field>
        <Field label={lab.label} hint={lab.hint}>
          <NumberInput money label={`${lab.label} in rupees`} value={s.amount} onChange={(amount) => set({ amount })} />
        </Field>
        {rent && (
          <Field label="Months of rent" hint="in this financial year">
            <NumberInput whole label="Months of rent" unit="months" min={1} max={12} value={s.months} onChange={(months) => set({ months })} />
          </Field>
        )}
        {kind.basis === "contract" && (
          <Field label="Total paid to them this year">
            <NumberInput money label="Total paid to them this year in rupees" value={s.total} onChange={(total) => set({ total })} />
            <Hint>{`Include this bill, or leave it at 0 if this is the only one. Over ${inr(CONTRACT_YEAR_LIMIT)} in the year and every bill has TDS.`}</Hint>
          </Field>
        )}
        {property && (
          <Field label="Stamp duty value" hint="optional">
            <NumberInput money label="Stamp duty value in rupees" value={s.total} onChange={(total) => set({ total })} />
            <Hint>Enter it if it’s higher than the price. Otherwise leave it at 0.</Hint>
          </Field>
        )}
        <Field label="About the payee">
          <Toggle label="Has given their PAN" value={s.pan} onChange={(pan) => set({ pan })} />
          {!s.pan && <Hint>Without it, TDS is at least {NO_PAN_RATE}%.</Hint>}
          {fd && <Toggle label="Senior citizen (60 or older)" value={s.senior} onChange={(senior) => set({ senior })} />}
          {kind.form15 && (
            <>
              <Toggle label={`Has given Form ${s.senior && fd ? "15H" : "15G / 15H"}`} value={s.form15} onChange={(form15) => set({ form15 })} />
              <Hint>Allowed when the tax on your total income for the year is nil.</Hint>
            </>
          )}
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      {!res.valid ? <Notice>Enter the amount to see the TDS.</Notice> : (
        <>
          <Result label={`TDS under ${kind.sec}`} value={inr(res.tds)} sub={`${res.applies ? `${fmtPct(res.rate)} of ${inr(res.base)}.` : "No TDS on this."} ${res.reason}`} />
          <Card>
            <Heading>Where the money goes</Heading>
            <SplitBar pct={res.gross ? (res.net / res.gross) * 100 : 100} label={`${inr(res.net)} paid out, ${inr(res.tds)} deducted`} />
            <Legend main={`Paid to ${s.payee === "ind" ? "the person" : "the business"}`} other="Deducted for the government" />
            <Lines items={[
              { label: rent ? `Rent for ${s.months} ${s.months === 1 ? "month" : "months"}` : property ? "Price" : "Amount due", value: inr(res.gross) },
              { label: "TDS", value: inr(res.tds), tone: res.tds > 0 ? "bad" : undefined },
              { label: property ? "Paid to the seller" : "Paid out after TDS", value: inr(res.net), strong: true },
              { label: "Usual rate", value: fmtPct(res.baseRate) },
              { label: "Limit", value: inr(res.limit) },
              ...(rent && res.applies ? [{ label: "TDS for each month", value: inr(res.perMonth) }] : []),
            ]} />
            {rent && res.applies && <Hint>{kind.id === "rentind" ? "Deducted in one go, from the year's last rent or when you move out." : "Deducted from each month's rent."}</Hint>}
            {res.applies && <Hint>TDS isn’t an extra tax. The payee sees it in Form 26AS and claims it against the tax on their income when they file their return, or gets it refunded.</Hint>}
          </Card>
        </>
      )}
      <Notes items={[
        ["New law, same rates.", "From 1 April 2026 the Income-tax Act, 2025 lists all TDS in one section (393). The rates and limits here carry over; the familiar 1961 section numbers are shown."],
        ["When it's paid.", "The payer deposits TDS by the 7th of the next month (30 April for March) and files a quarterly return. The payee gets Form 16A."],
        ["Check Form 26AS or your AIS", "to see every rupee deducted against your PAN, and claim it when you file your return."],
        ["Form 15G / 15H", "stop TDS on interest and dividends when your total income is under the taxable limit. 15H is for those 60 and older."],
        ["Lower deduction certificate.", "If TDS would be more than your actual tax, you can ask the tax department for a certificate for a lower rate."],
      ]} />
    </CalcScreen>
  );
}
