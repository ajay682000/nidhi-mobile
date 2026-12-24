import { LibreCaslonText_400Regular } from "@expo-google-fonts/libre-caslon-text/400Regular";
import { useFonts } from "expo-font";
import { StyleSheet, View } from "react-native";
import { PRESETS, usePpf } from "@/components/ppf/usePpf";
import CalcScreen from "@/components/ui/CalcScreen";
import { BarChart, Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import DateInput from "@/components/ui/DateInput";
import { Button, Chips, NumberInput, ResetButton, Segmented, Select, SliderInput, Toggle } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Notes, Result, Stats } from "@/components/ui/layout";
import { inr, iso, MONTHS, short, type MatMode, type Mode } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { panel: { bg: "#0b5d63", ink: "#ffffff" }, accent: "#0b5d63", onAccent: "#ffffff", main: "#0b5d63", other: "#9ccdd0" },
  dark: { panel: { bg: "#14262a", ink: "#e8eef0" }, accent: "#4fb3ba", onAccent: "#06201f", main: "#4fb3ba", other: "#2b6f75" },
};

export default function PpfScreen() {
  const [loaded] = useFonts({ LibreCaslonText_400Regular });
  const {
    s, set, reset, dirty, setExtra, od, dated, view, rows, inv, mat, bars, picked, setPicked, pickedRow,
    switchMode, setOpen, setMatMode, setYrs, setRate, addExtra, removeExtra,
  } = usePpf();
  const tenure = s.matMode === "tenure";

  return (
    <CalcScreen href="/ppf-calculator" title="PPF calculator" palettes={palettes} fonts={loaded ? { heading: "LibreCaslonText_400Regular" } : {}}
      intro="See what your Public Provident Fund grows to. Interest is worked out monthly on the balance and credited once a year, the way the scheme actually does it.">
      <Card>
        <Field label="How often you deposit">
          <Segmented<Mode> label="Deposit frequency" value={s.mode} onChange={switchMode} options={[{ value: "y", label: "Once a year" }, { value: "m", label: "Every month" }]} />
        </Field>
        <Field label={s.mode === "y" ? "Yearly deposit" : "Monthly deposit"} hint={s.mode === "y" ? "₹500 to ₹1,50,000" : "up to ₹12,500"}>
          <NumberInput money label={s.mode === "y" ? "Yearly deposit in rupees" : "Monthly deposit in rupees"} value={s.amt} onChange={(amt) => set({ amt })} />
          <Chips options={PRESETS[s.mode].map((v) => ({ value: v, label: short(v) + (s.mode === "m" ? "/mo" : "/yr") }))} value={s.amt} onChange={(amt) => set({ amt })} />
          {view.warn ? <Hint bad live>{view.warn}</Hint> : null}
        </Field>

        <Field label="Extra deposits">
          <Hint>One-time top-ups on top of the regular amount.</Hint>
          {s.extras.map((e, i) => {
            const status = view.exStatus[e.id];
            return (
              <View key={e.id} style={st.extra}>
                <View style={st.row}>
                  {dated ? (
                    <DateInput label={`Date of extra deposit ${i + 1}`} value={e.d || ""} openAt={od ?? undefined} onChange={(d) => setExtra(e.id, { d })} />
                  ) : (
                    <>
                      <NumberInput whole label={`Extra deposit ${i + 1}: year number`} unit="yr" width={92} min={1} max={50} value={+e.y || 1} onChange={(y) => setExtra(e.id, { y })} />
                      <Select label="Month" value={+e.m || 0} onChange={(m) => setExtra(e.id, { m })} options={MONTHS.map((label, value) => ({ label, value }))} />
                    </>
                  )}
                </View>
                <View style={st.row}>
                  <NumberInput money label={`Extra deposit ${i + 1}: amount in rupees`} value={+e.amt || 0} onChange={(amt) => setExtra(e.id, { amt })} />
                  <Button label="Remove" onPress={() => removeExtra(e.id)} />
                </View>
                <Hint bad={status?.bad}>{status?.t || (dated ? "" : `Year ${+e.y || 1}`)}</Hint>
              </View>
            );
          })}
          <Button label="+ Add extra deposit" onPress={addExtra} />
        </Field>

        <Field label="Interest rate" hint="a year">
          <View style={st.row}>
            <View style={st.grow}><SliderInput label="Interest rate" min={5} max={10} step={0.05} value={s.rate} onChange={setRate} /></View>
            <NumberInput onDone label="Interest rate, percent a year" unit="%" width={104} value={s.rate} onChange={setRate} />
          </View>
        </Field>
        <Field label="Opening date" hint="optional">
          <View style={st.row}>
            <DateInput label="Opening date" value={s.open} placeholder="Not set" onChange={setOpen} />
            <Button label="Clear" disabled={!s.open} onPress={() => setOpen("")} />
          </View>
        </Field>
        <Field label="Set maturity">
          <Segmented<MatMode> label="How maturity is set" value={s.matMode} onChange={setMatMode} options={[{ value: "tenure", label: "From tenure" }, { value: "manual", label: "Enter date" }]} />
        </Field>
        {tenure && (
          <Field label="Tenure" hint="15 years, then 5-year blocks">
            <View style={st.row}>
              <View style={st.grow}><SliderInput label="Tenure in years" min={15} max={50} step={5} value={s.yrs} onChange={setYrs} /></View>
              <NumberInput whole onDone label="Tenure in years" unit="yrs" width={104} value={s.yrs} onChange={setYrs} />
            </View>
          </Field>
        )}
        <Field label="Maturity date">
          <DateInput label="Maturity date" disabled={tenure} placeholder="Add an opening date" openAt={od ?? undefined}
            value={tenure ? (view.md ? iso(view.md) : "") : s.mat} onChange={(mat) => set({ mat })} />
          <Hint bad={view.bad} live>{view.hint}</Hint>
          <Toggle label="Keep depositing during extensions" value={s.ext} disabled={!view.extOn} onChange={(ext) => set({ ext })} />
        </Field>
        <Hint>Deposits are assumed to be made by the 5th, so they earn interest for that month.</Hint>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      <Result label={view.head} value={inr(mat)} />
      <Stats items={[
        { label: "You invest", value: short(inv) },
        { label: "Interest earned", value: short(mat - inv) },
        { label: "Money multiplied", value: inv ? (mat / inv).toFixed(2) + "×" : "–" },
      ]} />
      <Card>
        <SplitBar pct={mat ? (inv / mat) * 100 : 0} label={`Deposits ${inr(inv)}, interest ${inr(mat - inv)}`} />
        <Legend main="Your deposits" other="Interest (tax-free)" />
        <BarChart label="Balance at the end of each year" picked={picked} onPick={setPicked}
          bars={bars.map((b) => ({ key: b.label, main: b.dep, other: b.int }))} from={rows[0]?.label ?? ""} to={rows[rows.length - 1]?.label ?? ""}
          tip={pickedRow ? `${pickedRow.label}: balance ${inr(pickedRow.bal)}, interest that year ${inr(pickedRow.interest)}` : "Tap or drag on the bars to see any year."} />
      </Card>
      <Card>
        <Heading>Year by year</Heading>
        <DataTable onPick={setPicked} head={["Year", "Opening", "Deposited", "Interest", "Closing"]}
          rows={rows.map((o, i) => ({ key: o.label, on: picked === i, tinted: o.ext, cells: [o.label, inr(o.open), inr(o.yd), inr(o.interest), inr(o.bal)] }))} />
      </Card>
      <Notes items={[
        ["Current rate is 7.1%", "for October–December 2026. It has stayed at 7.1% since April 2020. The rate for January–March 2027 is due around 31 December."],
        ["Limits:", "at least ₹500 and at most ₹1,50,000 in a financial year, in up to 12 deposits."],
        ["Deposit by the 5th.", "Interest for a month is paid on the lowest balance between the 5th and the month's end, so a lump sum by 5 April earns the most."],
        ["Tax:", "deposits qualify for Section 80C under the old regime, and interest and maturity amount are tax-free (EEE)."],
        ["Extensions:", "after 15 years you can extend in 5-year blocks, with or without fresh deposits."],
      ]} small="This is an estimate. The government reviews the rate every quarter, so the real maturity amount can differ. Without an opening date it counts one deposit a year for each year of tenure. With an opening date it works month by month: the account matures on 1 April after 15 full financial years following the year you open it, a deposit made after the 5th earns nothing for that month, and interest is credited every 31 March and on the maturity date." />
    </CalcScreen>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  grow: { flex: 1 },
  extra: { gap: 10 },
});
