import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { useFonts } from "expo-font";
import { StyleSheet, View } from "react-native";
import { AMOUNTS, COMPS, PAYOUTS, PAY_WORD, SLABS, TENURES, useFd } from "@/components/fd/useFd";
import CalcScreen from "@/components/ui/CalcScreen";
import { Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import DateInput from "@/components/ui/DateInput";
import { Button, Chips, NumberInput, ResetButton, Select, SliderNumber, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import { SENIOR_EXTRA } from "@/lib/fd";
import { fmtDate, inr, iso, short } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";
import { useTextScale } from "@/theme/text";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#7a1f31", ink: "#fff6ee" }, panel: { bg: "#7a1f31", ink: "#fff6ee" }, accent: "#8a2337", onAccent: "#fff6ee", main: "#8a2337", other: "#d6a548" },
  dark: { hero: { bg: "#4a1420", ink: "#f8e6e0" }, panel: { bg: "#4a1420", ink: "#f8e6e0" }, accent: "#e0778a", onAccent: "#1d0d11", main: "#e0778a", other: "#b8892f" },
};

export default function FdScreen() {
  const { stacked } = useTextScale();
  const [loaded] = useFonts({ Fraunces_600SemiBold });
  const { s, set, reset, dirty, today, view, res, cum, pPct, tenureMatch } = useFd();
  const tds = view.tdsRows;

  return (
    <CalcScreen href="/fd-calculator" title="FD calculator" palettes={palettes} fonts={loaded ? { heading: "Fraunces_600SemiBold", figures: "Fraunces_600SemiBold" } : {}}
      intro="Lock in a sum, pick a tenure and see what comes back. Works the way Indian banks do: quarterly compounding, simple interest for short deposits, and payout options.">
      <Card>
        <Field label="Deposit amount">
          <NumberInput money label="Deposit amount in rupees" value={s.amt} onChange={(amt) => set({ amt })} />
          <Chips options={AMOUNTS.map((v) => ({ value: v, label: short(v) }))} value={s.amt} onChange={(amt) => set({ amt })} />
        </Field>
        <Field label="Interest rate" hint="a year, from your bank">
          <SliderNumber label="Interest rate" numberLabel="Interest rate, percent a year" unit="%" min={3} max={10} numberMin={0.1} numberMax={15} step={0.05} value={s.rate} onChange={(rate) => set({ rate })} />
          <Toggle label={`Senior citizen (adds ${SENIOR_EXTRA}% at most banks)`} value={s.senior} onChange={(senior) => set({ senior })} />
        </Field>
        <Field label="Tenure">
          <View style={[st.row, stacked && st.column]}>
            <View style={stacked ? st.whole : st.third}><NumberInput whole label="Tenure, years" unit="y" max={20} value={s.y} onChange={(y) => set({ y })} /></View>
            <View style={stacked ? st.whole : st.third}><NumberInput whole label="Tenure, months" unit="m" max={11} value={s.m} onChange={(m) => set({ m })} /></View>
            <View style={stacked ? st.whole : st.third}><NumberInput whole label="Tenure, days" unit="d" max={365} value={s.d} onChange={(d) => set({ d })} /></View>
          </View>
          <Chips options={TENURES.map((t) => ({ value: t.label, label: t.label }))} value={TENURES.find(tenureMatch)?.label ?? ""}
            onChange={(label) => { const t = TENURES.find((x) => x.label === label); if (t) set({ y: t.y, m: t.m, d: t.d }); }} />
        </Field>
        <Field label="Start date" hint="defaults to today">
          <View style={[st.row, stacked && st.column]}>
            <DateInput label="Start date" value={s.start || iso(today)} onChange={(start) => set({ start })} />
            <Button label="Today" disabled={!s.start} onPress={() => set({ start: "" })} />
          </View>
        </Field>
        <Field label="Interest paid">
          <Select label="Interest paid" value={s.payout} onChange={(payout) => set({ payout })}
            options={PAYOUTS.map((p) => ({ value: p.v, label: p.label + (p.v === "cum" ? " (cumulative)" : " payout") }))} />
        </Field>
        {cum && (
          <Field label="Compounding" hint="banks use quarterly">
            <Select label="Compounding" value={s.comp} onChange={(comp) => set({ comp })} options={COMPS.map((x) => ({ value: x.v, label: x.label }))} />
          </Field>
        )}
        <Field label="Your income tax slab" hint="FD interest is taxed as income">
          <Select label="Your income tax slab" value={s.tax} onChange={(tax) => set({ tax })} options={SLABS.map((t) => ({ value: t, label: t === 0 ? "Don't count tax" : `${t}%` }))} />
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label={cum ? "Maturity value" : "Total interest paid out"} value={inr(cum ? res.mat : res.interest)}
        sub={view.err || `${fmtDate(res.start)} → ${fmtDate(res.end)} · ${res.days.toLocaleString("en-IN")} days`} />
      <Card>
        <Lines items={[
          { label: "Principal", value: inr(s.amt) },
          { label: "Interest earned", value: inr(res.interest) },
          ...(s.payout !== "cum" ? [{ label: `Each ${PAY_WORD[s.payout]}`, value: inr(res.perPayout) }] : []),
          { label: "Rate applied", value: `${res.rate.toFixed(2)}%` },
          ...(cum ? [{ label: "Effective yield", value: `${(res.yieldPa * 100).toFixed(2)}% a year` }] : []),
          ...(s.tax > 0 ? [{ label: "Interest after tax", value: inr(view.afterTax) }] : []),
        ]} />
        <SplitBar pct={pPct} label={`Principal ${pPct.toFixed(0)}%, interest ${(100 - pPct).toFixed(0)}%`} />
        <Legend main={`Principal ${short(s.amt)}`} other={`Interest ${short(res.interest)}`} />
        {s.amt > 0 && <Hint>Your money grows by {((res.interest / s.amt) * 100).toFixed(1)}%.</Hint>}
        {res.simple && !view.err && <Hint>Under 6 months, so this is simple interest with no compounding.</Hint>}
      </Card>
      {tds.length > 0 && (
        <Notice>
          {`Interest in ${tds.length > 3 ? tds.slice(0, 3).join(", ") + " and more" : tds.join(", ")} is over ${inr(view.limit)}, so the bank will likely deduct 10% TDS. You can claim it back when you file your return, or submit Form ${s.senior ? "15H" : "15G"} if your total income is under the taxable limit.`}
        </Notice>
      )}
      <Card>
        <Heading>Year by year</Heading>
        <DataTable head={["Year", "Until", "Opening", cum ? "Interest added" : "Interest paid", "Closing"]}
          rows={res.rows.map((o) => ({ key: o.label, cells: [o.label, fmtDate(o.to), inr(o.open), inr(o.interest), inr(o.close)] }))} />
      </Card>
      <Notes items={[
        ["Rates differ by bank and tenure.", "Use the rate your bank quotes for the exact tenure you pick. Small finance banks usually pay more than large banks."],
        ["Compounding:", "most banks compound quarterly. Deposits under 6 months get simple interest."],
        ["Monthly payout", "is a little less than a third of the quarterly payout, because the bank discounts it for paying you earlier."],
        ["Tax:", "interest is added to your income and taxed at your slab. Banks deduct 10% TDS when a year's interest passes ₹50,000 (₹1,00,000 for senior citizens)."],
        ["Tax-saver FD:", "a 5-year lock-in FD qualifies for Section 80C deductions under the old regime. It can't be broken early."],
        ["Safety:", "DICGC insures up to ₹5 lakh per depositor per bank, interest included."],
        ["Breaking an FD early", "usually costs 0.5–1% off the rate for the period it actually ran."],
      ]} small="This is an estimate. Banks differ in how they count days, round interest and handle the final broken period, so your bank's figure can be a few rupees off." />
    </CalcScreen>
  );
}

const st = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: 10 }, third: { flex: 1 }, column: { flexDirection: "column", alignItems: "stretch" }, whole: { flexDirection: "row" } });
