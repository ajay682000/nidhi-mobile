import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { BASES, PRESETS, longDate, plural, useNotice } from "@/components/notice/useNotice";
import CalcScreen from "@/components/ui/CalcScreen";
import { Legend, SplitBar } from "@/components/ui/charts";
import DateInput from "@/components/ui/DateInput";
import { Chips, NumberInput, ResetButton, Segmented, SliderNumber } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Notice, Result } from "@/components/ui/layout";
import type { NoticeStart, NoticeUnit } from "@/lib/notice";
import { fmtDate, inr } from "@/lib/ppf";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#164e63", ink: "#f2fbfd" }, panel: { bg: "#164e63", ink: "#fef08a" }, accent: "#0e7490", onAccent: "#ffffff", main: "#0e7490", other: "#f59e0b", third: "#a855f7" },
  dark: { hero: { bg: "#0c3a4b", ink: "#e9f4f6" }, panel: { bg: "#0c3a4b", ink: "#fef08a" }, accent: "#22d3ee", onAccent: "#052a33", main: "#22d3ee", other: "#fbbf24", third: "#c084fc" },
};

export default function NoticeScreen() {
  const [loaded] = useFonts({ Sora_700Bold });
  const { s, set, reset, dirty, res, resignValue, switchUnit, per, status } = useNotice();
  const room = res.noticeDays - res.leave; // most days you could buy out
  const pct = (n: number) => (n / Math.max(1, res.noticeDays)) * 100;
  const weekday = res.lwd.toLocaleDateString("en-IN", { weekday: "long" });
  const days = s.unit === "d";

  return (
    <CalcScreen href="/notice-period-calculator" title="Notice period calculator" palettes={palettes} fonts={loaded ? { heading: "Sora_700Bold" } : {}}
      intro="Find your last working day from the date you resign, how leave and a buyout can bring it forward, and what leaving early would cost.">
      <Card>
        <Field label="Resignation date">
          <DateInput label="Resignation date" value={resignValue} onChange={(resign) => set({ resign })} />
          <Hint>The day your employer accepts it.</Hint>
        </Field>
        <Field label="Notice period" hint="from your offer letter">
          <Segmented<NoticeUnit> label="Notice period in" value={s.unit} onChange={switchUnit} options={[{ value: "d", label: "Days" }, { value: "m", label: "Months" }]} />
          <NumberInput whole label={`Notice period in ${days ? "days" : "months"}`} unit={days ? "days" : s.n === 1 ? "month" : "months"} max={days ? 365 : 12} value={s.n} onChange={(n) => set({ n })} />
          <Chips options={PRESETS[s.unit].map((p) => ({ value: p, label: plural(p, per) }))} value={s.n} onChange={(n) => set({ n })} />
        </Field>
        <Field label="Notice starts">
          <Segmented<NoticeStart> label="Notice starts" value={s.start} onChange={(start) => set({ start })} options={[{ value: "next", label: "The day after I resign" }, { value: "same", label: "The day I resign" }]} />
          <Hint>Your HR policy says which. It moves the last day by one.</Hint>
        </Field>
        <Field label="Leave set off against notice">
          <NumberInput whole label="Leave set off against notice, in days" unit="days" max={res.noticeDays} value={res.leave} onChange={(leave) => set({ leave })} />
          <Hint>If your company allows it.</Hint>
        </Field>
      </Card>
      <Card>
        <Heading>Notice buyout</Heading>
        <Field label="Days to buy out" hint={`up to ${plural(room, "day")}`}>
          <SliderNumber whole label="Days to buy out" unit="days" min={0} max={Math.max(room, 1)} numberMax={room} step={1} value={res.buyout} onChange={(buyout) => set({ buyout })} />
        </Field>
        <Field label="Monthly salary for the buyout">
          <NumberInput money label="Monthly salary for the buyout in rupees" value={s.salary} onChange={(salary) => set({ salary })} />
          <Hint>Basic or gross, as your policy says.</Hint>
        </Field>
        <Field label="Daily rate is salary ÷" value={`${inr(res.daily)} a day`}>
          <Chips options={BASES.map((b) => ({ value: b, label: `${b} days` }))} value={s.basis} onChange={(basis) => set({ basis })} />
        </Field>
        <ResetButton dirty={dirty} onReset={reset} />
      </Card>

      {!res.valid ? <Notice>Enter your notice period to see your last working day.</Notice> : (
        <>
          <Result label="Your last working day" value={fmtDate(res.lwd)} sub={`${weekday}. ${status}`} />
          <Card>
            <SplitBar pct={pct(res.serveDays)} otherPct={pct(res.leave)} label={`${plural(res.serveDays, "day")} to work, ${plural(res.leave, "day")} of leave, ${plural(res.buyout, "day")} bought out`} />
            <Legend main={`Work ${plural(res.serveDays, "day")}`} other={`Leave ${plural(res.leave, "day")}`} third={`Bought out ${plural(res.buyout, "day")}`} />
            <Lines items={[
              { label: "Notice starts", value: longDate(res.start) },
              { label: "Full notice ends", value: longDate(res.fullEnd) },
              { label: "Full notice", value: plural(res.noticeDays, "day") },
              { label: "Days saved", value: plural(res.leave + res.buyout, "day") },
              { label: "Buyout cost", value: inr(res.buyoutCost), strong: true, tone: res.buyoutCost > 0 ? "bad" : undefined },
              { label: "To leave the day you resign", value: inr(res.fullBuyoutCost) },
            ]} />
            <Hint>{`Leaving the day you resign means buying out ${plural(room, "day")}.`}</Hint>
          </Card>
          {res.weekend && <Notice>{`Your last day falls on a ${weekday}. Many companies move it to the Friday before, or the Monday after; check with HR.`}</Notice>}
        </>
      )}
      <Notes items={[
        ["Your contract decides.", "The notice length, whether it counts from the day you resign, and whether leave or a buyout is allowed are all set by your offer letter and HR policy."],
        ["Buyout", "is usually worked out on your basic or gross monthly pay ÷ 30, times the days you don't serve. It's taken from your full and final settlement or paid by your new employer."],
        ["Leave against notice", "is often not allowed, or only with your manager's approval. Unused leave may be paid out instead."],
        ["Early release", "without a buyout is up to your employer; ask early and get it in writing."],
        ["Full and final", "settlement usually follows within 30 to 45 days of your last day, with your relieving and experience letters."],
      ]} />
    </CalcScreen>
  );
}
