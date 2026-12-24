import { useId, useState, type ReactNode } from "react";
import { StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import Svg, { Defs, Line, LinearGradient, Path, Stop } from "react-native-svg";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { Hint } from "./layout";
import { spoken } from "./spoken";

type PickProps = { count: number; picked: number | null; onPick: (i: number) => void; label: string; tip: string; height?: number };

/** Tap or drag across a chart to pick a year. Screen readers can swipe up and down instead. */
function PickArea({ count, picked, onPick, label, tip, height = 200, children }: PickProps & { children: ReactNode }) {
  const [width, setWidth] = useState(0);
  const pick = (i: number) => { const n = Math.max(0, Math.min(count - 1, i)); if (n !== picked) onPick(n); };
  const touch = (e: GestureResponderEvent) => { if (width) pick(Math.floor((e.nativeEvent.locationX / width) * count)); };
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[s.area, { height }]}
      accessible accessibilityRole="adjustable" accessibilityLabel={spoken(label)} accessibilityValue={{ text: spoken(tip) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => pick(picked === null ? 0 : picked + (e.nativeEvent.actionName === "increment" ? 1 : -1))}
      onStartShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}>
      <View style={[StyleSheet.absoluteFill, s.through]}>{children}</View>
    </View>
  );
}

export function Legend({ main, other, third }: { main: string; other: string; third?: string }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View style={s.legend}>
      {[[main, palette.main], [other, palette.other], ...(third ? [[third, palette.third]] : [])].map(([text, color]) => (
        <View key={text} style={s.key}>
          <View style={[s.dot, { backgroundColor: color }]} />
          <Text style={[s.small, s.shrink, { color: c.muted }]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

function Frame({ from, to, tip, children }: { from: string; to: string; tip: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={s.frame}>
      {children}
      <View style={s.axis}>
        <Text style={[s.small, { color: c.muted }]}>{from}</Text>
        <Text style={[s.small, { color: c.muted }]}>{to}</Text>
      </View>
      <Hint live>{tip}</Hint>
    </View>
  );
}

const W = 600, H = 240;
type ChartProps = Omit<PickProps, "count"> & { from: string; to: string };

/** Two filled lines over time. The first point is the start; picks count from the one after it. Points are evenly spaced unless each says when it is with `at`. */
export function AreaChart({ points, from, to, picked, ...pick }: ChartProps & { points: { main: number; other: number; at?: number }[] }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const id = "a" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const last = Math.max(1, points.length - 1);
  const top = Math.max(1, ...points.map((p) => Math.max(p.main, p.other)));
  const end = points[points.length - 1]?.at;
  const x = (i: number) => (end ? (points[i].at ?? 0) / end : i / last) * W;
  const y = (v: number) => H - (v / top) * (H - 8);
  const line = (k: "main" | "other") => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(" ");
  const area = (k: "main" | "other") => `${line(k)} L${W} ${H} L0 ${H} Z`;

  return (
    <Frame from={from} to={to} tip={pick.tip}>
      <PickArea count={points.length - 1} picked={picked} {...pick}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={palette.main} stopOpacity={0.55} />
              <Stop offset="1" stopColor={palette.main} stopOpacity={0.05} />
            </LinearGradient>
          </Defs>
          {[0.25, 0.5, 0.75].map((g) => <Line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke={c.rule} strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
          <Path d={area("main")} fill={`url(#${id})`} />
          <Path d={area("other")} fill={palette.other} fillOpacity={0.3} />
          <Path d={line("main")} fill="none" stroke={palette.main} strokeWidth={3} vectorEffect="non-scaling-stroke" />
          <Path d={line("other")} fill="none" stroke={palette.other} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          {picked !== null && <Line x1={x(picked + 1)} x2={x(picked + 1)} y1={0} y2={H} stroke={c.text} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
        </Svg>
      </PickArea>
    </Frame>
  );
}

/** Stacked bars. `main` sits at the bottom, then `other`, then `third`; heights are % of the chart. */
export function BarChart({ bars, from, to, picked, ...pick }: ChartProps & { bars: { key: string; main: number; other: number; third?: number }[] }) {
  const { palette } = useCalcTheme();
  return (
    <Frame from={from} to={to} tip={pick.tip}>
      <PickArea count={bars.length} picked={picked} {...pick}>
        <View style={s.bars}>
          {bars.map((b, i) => (
            <View key={b.key} style={[s.bar, bars.length > 30 && s.thin, picked !== null && picked !== i && s.faded]}>
              {b.third !== undefined && <View style={[s.cap, { height: `${b.third}%`, backgroundColor: palette.third }]} />}
              <View style={[b.third === undefined && s.cap, { height: `${b.other}%`, backgroundColor: palette.other }]} />
              <View style={{ height: `${b.main}%`, backgroundColor: palette.main }} />
            </View>
          ))}
        </View>
      </PickArea>
    </Frame>
  );
}

/** How a total divides, in two or three parts. `pct` and `otherPct` are % of the bar; the last part fills the rest. */
export function SplitBar({ pct, otherPct, label }: { pct: number; otherPct?: number; label: string }) {
  const { palette } = useCalcTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={spoken(label)} style={[s.split, { backgroundColor: otherPct === undefined ? palette.other : palette.third }]}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: palette.main }} />
      {otherPct !== undefined && <View style={{ width: `${Math.max(0, Math.min(100, otherPct))}%`, backgroundColor: palette.other }} />}
    </View>
  );
}

/** Amounts side by side as bars. `mine` picks one out in bold; `mark` puts a target line on the bar. */
export function Compare({ items }: { items: { label: string; value: number; text: string; mine?: boolean; color?: string; mark?: number; note?: string; bad?: boolean }[] }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const top = Math.max(1, ...items.map((x) => Math.max(x.value, x.mark ?? 0)));
  return (
    <View style={s.compare}>
      {items.map((x) => (
        <View key={x.label} accessible accessibilityLabel={spoken([x.label, x.text, x.note].filter(Boolean).join(", "))} style={s.compareRow}>
          <View style={s.compareHead}>
            <Text style={[s.compareText, { color: c.text }, x.mine && s.mine]}>{x.label}</Text>
            <Text style={[s.compareText, s.mine, { color: c.text }]}>{x.text}</Text>
          </View>
          <View style={[s.track, { backgroundColor: c.rule }]}>
            <View style={[s.fill, { width: `${(Math.max(0, x.value) / top) * 100}%`, backgroundColor: x.color ?? (x.mine ? palette.main : palette.other) }]} />
            {x.mark !== undefined && <View style={[s.mark, { left: `${Math.min(99, (x.mark / top) * 100)}%`, backgroundColor: c.text }]} />}
          </View>
          {x.note && <Hint bad={x.bad}>{x.note}</Hint>}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  area: { width: "100%" },
  through: { pointerEvents: "none" },
  frame: { gap: 8 },
  axis: { flexDirection: "row", justifyContent: "space-between" },
  small: { fontSize: 14 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 6 },
  key: { flexDirection: "row", alignItems: "center", gap: 7, maxWidth: "100%" },
  shrink: { flexShrink: 1 },
  dot: { width: 11, height: 11, borderRadius: 4 },
  bars: { flex: 1, flexDirection: "row", alignItems: "flex-end" },
  bar: { flex: 1, height: "100%", justifyContent: "flex-end", marginHorizontal: 1.5 },
  thin: { marginHorizontal: 0.75 },
  faded: { opacity: 0.45 },
  cap: { borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  compare: { gap: 14 },
  compareRow: { gap: 6 },
  compareHead: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 },
  compareText: { fontSize: 15, flexShrink: 1 },
  mine: { fontWeight: "700" },
  track: { height: 12, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  mark: { position: "absolute", top: 0, bottom: 0, width: 3 },
  split: { height: 14, gap: 2, borderRadius: 7, overflow: "hidden", flexDirection: "row" },
});
