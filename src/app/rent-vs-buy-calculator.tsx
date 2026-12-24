import { JosefinSans_700Bold } from "@expo-google-fonts/josefin-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { useRentBuy, yrs } from "@/components/rentbuy/useRentBuy";
import CalcScreen from "@/components/ui/CalcScreen";
import { AreaChart, Compare, Legend } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { NumberInput, ResetButton, SliderNumber } from "@/components/ui/inputs";
import { Card, Disclosure, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { inr, short } from "@/lib/ppf";
import type { RentBuyInputs } from "@/lib/rentbuy";
import { useColors } from "@/theme/colors";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#1d4ed8", ink: "#f5f8ff" }, panel: { bg: "#1d4ed8", ink: "#f5f8ff" }, accent: "#1d4ed8", onAccent: "#ffffff", main: "#1d4ed8", other: "#eab308" },
  dark: { hero: { bg: "#0c2266", ink: "#e9eefc" }, panel: { bg: "#0c2266", ink: "#e9eefc" }, accent: "#7aa2ff", onAccent: "#071233", main: "#7aa2ff", other: "#facc15" },
};

export default function RentBuyScreen() {
  const [loaded] = useFonts({ JosefinSans_700Bold });
  const c = useColors();
  const { s, set: put, reset, dirty, res, verdict, breakLine } = useRentBuy();
  const [picked, setPicked] = useState<number | null>(null);
  const set = (patch: Partial<RentBuyInputs>) => { put(patch); setPicked(null); };
  const palette = c.dark ? palettes.dark : palettes.light;
  const row = picked !== null ? res.rows[picked] : undefined;
  const last = res.rows[res.rows.length - 1];
  // On day one the buyer has the home less the loan and selling costs; the renter has the up-front money.
  const dayOne = { main: Math.max(0, s.price * (1 - s.sellCost / 100) - res.loan), other: res.upfront };

  const percent = (label: string, hint: string | undefined, k: "loanRate" | "growth" | "rentHike" | "ret" | "buyCost" | "upkeep" | "sellCost", max: number) => (
    <Field label={label} hint={hint}>
      <NumberInput label={`${label}, percent${hint ? ` ${hint}` : ""}`} unit="%" max={max} value={s[k]} onChange={(v) => set({ [k]: v })} />
    </Field>
  );

  return (
    <CalcScreen href="/rent-vs-buy-calculator" title="Rent vs buy calculator" palettes={palettes} fonts={loaded ? { heading: "JosefinSans_700Bold" } : {}}
      intro="Compare buying a home with a loan against renting it and investing the difference, and see which leaves you with more after the years you plan to stay.">
      <Card>
        <Heading>Buying</Heading>
        <Field label="Home price" value={short(s.price)}>
          <NumberInput money label="Home price in rupees" value={s.price} onChange={(price) => set({ price })} />
        </Field>
        <Field label="Down payment" value={inr((s.price * s.down) / 100)}>
          <SliderNumber label="Down payment" numberLabel="Down payment, percent of price" unit="%" min={10} max={100} numberMax={100} step={5} value={s.down} onChange={(down) => set({ down })} />
        </Field>
        {percent("Loan rate", "a year", "loanRate", 20)}
        <Field label="Loan tenure">
          <NumberInput whole label="Loan tenure in years" unit="years" min={1} max={30} value={s.tenure} onChange={(tenure) => set({ tenure })} />
        </Field>
        {percent("Home price growth", "a year", "growth", 15)}
        <Disclosure title="Other costs of owning">
          {percent("Stamp duty & registration", "of price", "buyCost", 15)}
          {percent("Maintenance & property tax", "of home value, a year", "upkeep", 5)}
          {percent("Selling costs", "of value, when you sell", "sellCost", 10)}
        </Disclosure>
      </Card>
      <Card>
        <Heading>Renting</Heading>
        <Field label="Monthly rent" hint="for a similar home">
          <NumberInput money label="Monthly rent in rupees" value={s.rent} onChange={(rent) => set({ rent })} />
          <Hint>{`That's ${res.rentToPrice.toFixed(1)}% of the price a year. Indian cities are usually 2 to 4%.`}</Hint>
        </Field>
        {percent("Rent rise", "a year", "rentHike", 15)}
        {percent("Investment return", "a year", "ret", 20)}
        <Field label="How long you'll stay">
          <SliderNumber whole label="Years you'll stay" unit="yrs" min={1} max={30} numberMin={1} numberMax={40} step={1} value={s.years} onChange={(years) => set({ years })} />
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setPicked(null); }} />
      </Card>

      {!res.valid ? <Notice>Enter a home price and the rent for a similar home to compare.</Notice> : (
        <>
          <Result label={verdict.k} value={res.winner === "tie" ? "≈ Even" : short(Math.abs(res.gap))} sub={`${verdict.line} ${breakLine}`} />
          <Card>
            <Compare items={[
              { label: "Buy: net worth", value: res.buyNet, text: short(res.buyNet), mine: res.winner === "buy", color: palette.main },
              { label: "Rent: net worth", value: res.rentNet, text: short(res.rentNet), mine: res.winner === "rent", color: palette.other },
            ]} />
            <Lines items={[
              { label: "Monthly EMI", value: inr(res.emi) },
              { label: "Rent today", value: inr(s.rent) },
              { label: "Paid up front to buy", value: inr(res.upfront) },
              { label: `Owning in month 1, ${res.firstGap > 0 ? "more" : "less"} than rent`, value: inr(Math.abs(res.firstGap)), tone: res.firstGap > 0 ? "bad" : "good" },
              { label: `Interest paid in ${yrs(s.years)}`, value: inr(res.interestPaid) },
              { label: `Rent paid in ${yrs(s.years)}`, value: inr(res.rentPaid) },
              { label: `Home value after ${yrs(s.years)}`, value: inr(last.value) },
              { label: "Loan still owed then", value: inr(last.balance) },
            ]} />
            <Hint>If you rent, the money you’d have paid up front is invested instead.</Hint>
          </Card>
          <Card>
            <Heading>Your net worth, year by year</Heading>
            <Hint>If you bought: the home less the loan and selling costs, plus anything invested. If you rented: your investments.</Hint>
            <Legend main="Buy" other="Rent and invest" />
            <AreaChart label={`Net worth over time. ${breakLine}`} picked={picked} onPick={setPicked} from="Start" to={`Year ${res.rows.length}`}
              points={[dayOne, ...res.rows.map((r) => ({ main: Math.max(0, r.buyNet), other: Math.max(0, r.rentNet) }))]}
              tip={row ? `Year ${row.year}: buy ${inr(row.buyNet)}, rent ${inr(row.rentNet)}` : "Tap or drag on the chart to see any year."} />
            <DataTable onPick={setPicked} head={["Year", "Home value", "Loan left", "EMI + upkeep", "Rent", "Buy: net worth", "Rent: net worth"]}
              rows={res.rows.map((r, i) => ({ key: String(r.year), on: picked === i, tinted: r.year === res.breakEven, cells: [String(r.year), inr(r.value), inr(r.balance), inr(r.ownYear), inr(r.rentYear), inr(r.buyNet), inr(r.rentNet)] }))} />
          </Card>
        </>
      )}
      <Notes items={[
        ["A fair race.", "Both sides spend the same each month. Whoever pays less that month invests the difference at your investment return."],
        ["Tax is left out.", "Home loan interest (up to ₹2 lakh) and principal (in 80C) cut tax only in the old regime. Gains on a sold home and on investments are taxed too."],
        ["Rent is usually cheap in India.", "Rents are often 2 to 4% of the price a year, against loan rates of 8 to 9%, so buying tends to win only over long stays or with strong price growth."],
        ["Not just money.", "Owning brings security and freedom to change the home; renting brings flexibility to move for work and no big loan."],
        ["Returns are not certain.", "Try lower home growth or investment returns to see how sensitive the answer is."],
      ]} />
    </CalcScreen>
  );
}
