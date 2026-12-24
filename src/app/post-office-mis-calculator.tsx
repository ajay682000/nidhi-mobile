import { AlfaSlabOne_400Regular } from "@expo-google-fonts/alfa-slab-one/400Regular";
import { CourierPrime_700Bold } from "@expo-google-fonts/courier-prime/700Bold";
import { useFonts } from "expo-font";
import { StyleSheet, Text, View } from "react-native";
import { PRESETS, addMonths, useMis } from "@/components/mis/useMis";
import CalcScreen from "@/components/ui/CalcScreen";
import { Button, Chips, NumberInput, ResetButton, Segmented, Select, SliderInput, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import MonthInput from "@/components/ui/MonthInput";
import { fmtMonth, monthIso } from "@/lib/emi";
import { MIS_LIMIT, MIS_MIN, MIS_MONTHS, MIS_RATE, SLABS, type MisHolder } from "@/lib/mis";
import { inr, short } from "@/lib/ppf";
import { useColors } from "@/theme/colors";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#fffaf0", ink: "#1e1b16" }, panel: { bg: "#1d3b8b", ink: "#ffffff" }, accent: "#c8102e", onAccent: "#ffffff", main: "#1d3b8b", other: "#c8102e" },
  dark: { hero: { bg: "#191c25", ink: "#efe9dc" }, panel: { bg: "#1a2442", ink: "#efe9dc" }, accent: "#ff5a6b", onAccent: "#11131a", main: "#8aa8ff", other: "#ff5a6b" },
};

export default function MisScreen() {
  const [loaded] = useFonts({ AlfaSlabOne_400Regular, CourierPrime_700Bold });
  const c = useColors();
  const { s, set, reset, dirty, res, thisMonth, start, first, maturity } = useMis();
  const e = res.early;
  const accent = c.dark ? palettes.dark : palettes.light;

  return (
    <CalcScreen href="/post-office-mis-calculator" title="Post Office MIS calculator" palettes={palettes} fonts={loaded ? { heading: "AlfaSlabOne_400Regular", figures: "CourierPrime_700Bold" } : {}}
      intro="Put in a lump sum once and get interest in your savings account every month for 5 years, then your money back. See the monthly income, the tax on it, and what happens if you close early.">
      <Card>
        <Field label="Account">
          <Segmented<MisHolder> label="Account type" value={s.holder} onChange={(holder) => set({ holder })}
            options={[{ value: "single", label: "Single", sub: `up to ${short(MIS_LIMIT.single)}` }, { value: "joint", label: "Joint (up to 3)", sub: `up to ${short(MIS_LIMIT.joint)}` }]} />
        </Field>
        <Field label="Deposit">
          <NumberInput money label="Deposit in rupees" value={s.amount} onChange={(amount) => set({ amount })} />
          <Chips options={PRESETS.filter((v) => v <= res.limit).map((v) => ({ value: v, label: short(v) }))} value={s.amount} onChange={(amount) => set({ amount })} />
          {res.capped && <Hint bad live>A {s.holder} account takes up to {inr(res.limit)}, so that’s what’s counted.</Hint>}
          {res.belowMin && <Hint bad live>The minimum deposit is {inr(MIS_MIN)}.</Hint>}
        </Field>
        <Field label="Interest" hint="a year">
          <NumberInput label="Interest, percent a year" unit="%" max={15} value={s.rate} onChange={(rate) => set({ rate })} />
          {s.rate !== MIS_RATE && <Button label={`Use the current rate (${MIS_RATE}%)`} onPress={() => set({ rate: MIS_RATE })} />}
        </Field>
        <Field label="Opening month">
          <MonthInput label="Opening month" value={s.start || monthIso(thisMonth)} onChange={(v) => set({ start: v })} />
        </Field>
        <Field label="Your income tax slab">
          <Select label="Your income tax slab" value={s.slab} onChange={(slab) => set({ slab })} options={SLABS.map((x) => ({ value: x, label: x === 0 ? "No tax" : `${x}%` }))} />
        </Field>
        <Field label="Grow the income">
          <Toggle label="Put each payout into a Post Office RD" value={s.reinvest} onChange={(reinvest) => set({ reinvest })} />
        </Field>
        {s.reinvest && (
          <Field label="RD interest" hint="a year">
            <NumberInput label="RD interest, percent a year" unit="%" max={15} value={s.rdRate} onChange={(rdRate) => set({ rdRate })} />
          </Field>
        )}
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label="Every month you get" value={inr(res.monthly)}
        sub={`${s.slab > 0 ? `About ${inr(res.monthlyAfterTax)} after ${s.slab}% tax · ` : ""}${inr(res.yearly)} a year`} />
      <Card>
        <Lines items={[
          { label: "Deposit", value: inr(res.deposit) },
          { label: "Interest over 5 years", value: inr(res.total) },
          ...(s.slab > 0 ? [{ label: `Tax on it, at ${s.slab}% + cess`, value: `−${inr(res.taxTotal)}`, tone: "bad" as const }] : []),
          { label: "First payout", value: fmtMonth(first) },
          { label: "Deposit back on", value: fmtMonth(maturity) },
          ...(s.reinvest ? [{ label: "RD at maturity", value: inr(res.rdMaturity) }] : []),
          { label: "Received after 5 years", value: inr(res.endWealth), strong: true },
        ]} />
        <Hint>{`${inr(res.deposit)} back + ${s.reinvest ? `${inr(res.rdMaturity)} from the RD` : `${inr(res.total)} in payouts`}, before tax.`}</Hint>
        {s.reinvest && <Hint>{`${inr(res.monthly)} a month for ${MIS_MONTHS} months at ${s.rdRate}% earns ${inr(res.rdInterest)} more than taking the payouts.`}</Hint>}
      </Card>

      <Card>
        <Heading>Closing early?</Heading>
        <Field label="Close after" value={`${e.months} months (${(e.months / 12).toFixed(1)} years)`}>
          <SliderInput label="Close after, in months" min={12} max={MIS_MONTHS - 1} step={1} value={e.months} onChange={(closeAfter) => set({ closeAfter })} />
        </Field>
        <Lines items={[
          { label: "Payouts received", value: inr(e.interest) },
          { label: `Penalty, ${e.penaltyPct}% of deposit`, value: `−${inr(e.penalty)}`, tone: "bad" },
          { label: "Deposit returned", value: inr(e.back) },
          { label: "Net earned", value: inr(e.net), strong: true },
        ]} />
        <Hint>No closing in the first year. 2% is deducted before 3 years and 1% after that.</Hint>
      </Card>

      <Card>
        <Heading>{`${MIS_MONTHS} payouts`}</Heading>
        <Hint>{`${inr(res.monthly)} lands in your post office savings account each month. You can set it to move to an RD automatically.`}</Hint>
        <View accessible accessibilityLabel={`${MIS_MONTHS} monthly payouts from ${fmtMonth(first)} to ${fmtMonth(maturity)}`} style={st.years}>
          {[0, 1, 2, 3, 4].map((y) => (
            <View key={y} style={st.year}>
              <Text style={[st.yearText, { color: c.text }]}>Year {y + 1}</Text>
              <View style={st.tiles}>
                {Array.from({ length: 12 }, (_, m) => {
                  const n = y * 12 + m + 1;
                  const on = n <= e.months;
                  return (
                    <View key={n} style={[st.tile, { backgroundColor: on ? accent.accent : c.rule }]}>
                      <Text maxFontSizeMultiplier={1.2} style={[st.tileText, { color: on ? accent.onAccent : c.text }]}>{fmtMonth(addMonths(start, n)).slice(0, 3)}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
        <Hint>{`Running total after 5 years: ${inr(res.total)}. Highlighted tiles are the payouts you'd get if you closed after ${e.months} months.`}</Hint>
      </Card>
      <Notes items={[
        ["Interest is 7.4%", "a year for October–December 2026, fixed for the whole 5 years once you open the account."],
        ["Limits:", "₹1,000 minimum, then multiples of ₹1,000. Up to ₹9 lakh in a single account and ₹15 lakh in a joint account of up to 3 adults, with each holder owning an equal share."],
        ["Payouts don't compound.", "If you don't need the income, a Post Office time deposit or an RD will grow your money faster."],
        ["Tax:", "interest is taxed at your slab, with no 80C benefit. The post office doesn't deduct TDS, so declare it in your return."],
        ["After 5 years", "the deposit comes back. If the holder dies earlier, the account closes and the money goes to the nominee or legal heirs."],
      ]} small="This is an estimate. Check the current rate and rules at your post office before you invest." />
    </CalcScreen>
  );
}

const st = StyleSheet.create({
  years: { gap: 14 },
  year: { gap: 6 },
  yearText: { fontSize: 15, fontWeight: "700" },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  tile: { flexGrow: 1, flexBasis: "14%", minHeight: 32, borderRadius: 8, borderCurve: "continuous", alignItems: "center", justifyContent: "center" },
  tileText: { fontSize: 13, fontWeight: "600" },
});
