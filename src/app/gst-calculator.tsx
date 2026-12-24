import { Archivo_800ExtraBold } from "@expo-google-fonts/archivo/800ExtraBold";
import { IBMPlexMono_500Medium } from "@expo-google-fonts/ibm-plex-mono/500Medium";
import * as Clipboard from "expo-clipboard";
import { useFonts } from "expo-font";
import { useState } from "react";
import { fmtRate, useGst } from "@/components/gst/useGst";
import CalcScreen from "@/components/ui/CalcScreen";
import { Legend, SplitBar } from "@/components/ui/charts";
import DataTable from "@/components/ui/DataTable";
import { Button, Chips, NumberInput, ResetButton, Segmented } from "@/components/ui/inputs";
import { Card, Field, Heading, Hint, Lines, Notes, Result } from "@/components/ui/layout";
import { calcGst, GST_SLABS, inr2, type GstInputs, type GstMode } from "@/lib/gst";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { hero: { bg: "#5b21b6", ink: "#f5f0ff" }, panel: { bg: "#17122b", ink: "#efeaff" }, accent: "#6d28d9", onAccent: "#ffffff", main: "#a78bfa", other: "#a3e635" },
  dark: { hero: { bg: "#5b21b6", ink: "#f5f0ff" }, panel: { bg: "#17122b", ink: "#efeaff" }, accent: "#a78bfa", onAccent: "#1a1530", main: "#a78bfa", other: "#bef264" },
};

export default function GstScreen() {
  const [loaded] = useFonts({ Archivo_800ExtraBold, IBMPlexMono_500Medium });
  const { s, set: put, reset, dirty, res, half, slab, switchMode: swap } = useGst();
  const [copied, setCopied] = useState(false);
  const set = (patch: Partial<GstInputs>) => { put(patch); setCopied(false); };
  const add = s.mode === "add";

  const taxes = s.supply === "intra"
    ? [{ label: `CGST @ ${half}`, value: inr2(res.cgst) }, { label: `SGST @ ${half}`, value: inr2(res.sgst) }]
    : [{ label: `IGST @ ${fmtRate(s.rate)}`, value: inr2(res.igst) }];
  const lines = [{ label: "Amount before GST", value: inr2(res.base) }, ...taxes, { label: "Total GST", value: inr2(res.tax) }, { label: "Total amount", value: inr2(res.total), strong: true }];
  const copy = async () => {
    try { setCopied(await Clipboard.setStringAsync(lines.map((l) => `${l.label}: ${l.value}`).join("\n"))); } catch { setCopied(false); }
  };

  return (
    <CalcScreen href="/gst-calculator" title="GST calculator" palettes={palettes} fonts={loaded ? { heading: "Archivo_800ExtraBold", figures: "IBMPlexMono_500Medium" } : {}}
      intro="Add GST to a price, or pull the GST out of a price that already includes it. With the CGST and SGST split, or IGST for sales between states.">
      <Card>
        <Segmented<GstMode> label="Calculation" value={s.mode} onChange={(m) => { swap(m); setCopied(false); }}
          options={[{ value: "add", label: "+ Add GST", sub: "Price is before tax" }, { value: "remove", label: "− Remove GST", sub: "Price includes tax" }]} />
        <Field label={add ? "Amount before GST" : "Amount including GST"}>
          <NumberInput money label={add ? "Amount before GST in rupees" : "Amount including GST in rupees"} value={s.amt} onChange={(amt) => set({ amt })} />
        </Field>
        <Field label="GST rate">
          <Chips options={GST_SLABS.map((x) => ({ value: x.rate, label: x.label }))} value={s.rate} onChange={(rate) => set({ rate })} />
          <Hint>{slab ? slab.note : "Custom rate, for older invoices or cess."}</Hint>
        </Field>
        <Field label="Other rate">
          <NumberInput label="Other GST rate, percent" unit="%" max={100} value={s.rate} onChange={(rate) => set({ rate })} />
        </Field>
        <Field label="Where is it sold?">
          <Segmented<GstInputs["supply"]> label="Type of supply" value={s.supply} onChange={(supply) => set({ supply })}
            options={[{ value: "intra", label: "Within the state" }, { value: "inter", label: "To another state" }]} />
          <Hint>{s.supply === "intra" ? "Split equally into CGST (centre) and SGST (state)." : "Charged as one IGST, collected by the centre."}</Hint>
        </Field>
        <ResetButton dirty={dirty} onReset={() => { reset(); setCopied(false); }} />
      </Card>

      <Result label={add ? "Total with GST" : "Price before GST"} value={inr2(add ? res.total : res.base)} sub={`GST at ${fmtRate(s.rate)}: ${inr2(res.tax)}`} />
      <Card>
        <Lines items={lines} />
        <SplitBar pct={res.total ? (res.base / res.total) * 100 : 100} label={`Price ${inr2(res.base)}, GST ${inr2(res.tax)}`} />
        <Legend main={`Price ${res.total ? ((res.base / res.total) * 100).toFixed(1) : "100"}%`} other={`GST ${res.total ? ((res.tax / res.total) * 100).toFixed(1) : "0"}%`} />
        <Button solid label={copied ? "Copied ✓" : "Copy breakdown"} onPress={copy} />
      </Card>
      <Card>
        <Heading>{`${inr2(s.amt)} at every rate`}</Heading>
        <Hint>{add ? "Treating the amount as the price before GST." : "Treating the amount as the price including GST."} Tap a row to use that rate.</Hint>
        <DataTable head={["Rate", "Before GST", "GST", "Total"]} onPick={(i) => set({ rate: GST_SLABS[i].rate })}
          rows={GST_SLABS.map((x) => { const r = calcGst({ ...s, rate: x.rate }); return { key: x.label, on: s.rate === x.rate, cells: [x.label, inr2(r.base), inr2(r.tax), inr2(r.total)] }; })} />
      </Card>
      <Notes items={[
        ["Add GST:", "GST = amount × rate ÷ 100. Total = amount + GST."],
        ["Remove GST:", "price before GST = amount × 100 ÷ (100 + rate). For 18%, divide by 1.18. Don't just take 18% off; that gives the wrong answer."],
        ["CGST + SGST or IGST:", "a sale within a state splits the tax half and half between the centre and the state. A sale to another state carries the full rate as IGST."],
        ["Slabs changed in September 2025.", "The old 12% and 28% slabs were folded into 5% and 18%, with a 40% rate for luxury and sin goods. Check the current rate for your specific item or service (HSN/SAC code)."],
        ["MRP includes GST.", "Prices printed on packaged goods already include tax, so use \"Remove GST\" to see the tax in them."],
      ]} small="Figures are rounded to the paisa. Invoices may round GST to the nearest rupee. Some goods also carry a compensation cess on top of GST, which this doesn't include." />
    </CalcScreen>
  );
}
