import { useId, useState, type ReactNode } from "react";
import { StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import Svg, { Defs, Line, LinearGradient, Path, Stop } from "react-native-svg";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { Hint } from "./layout";

type PickProps = { count: number; picked: number | null; onPick: (i: number) => void; label: string; tip: string; height?: number };

/** Tap or drag across a chart to pick a year. Screen readers can swipe up and down instead. */
function PickArea({ count, picked, onPick, label, tip, height = 200, children }: PickProps & { children: ReactNode }) {
  const [width, setWidth] = useState(0);
  const pick = (i: number) => { const n = Math.max(0, Math.min(count - 1, i)); if (n !== picked) onPick(n); };
  const touch = (e: GestureResponderEvent) => { if (width) pick(Math.floor((e.nativeEvent.locationX / width) * count)); };
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[s.area, { height }]}
      accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: tip }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => pick(picked === null ? 0 : picked + (e.nativeEvent.actionName === "increment" ? 1 : -1))}
      onStartShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}>
      <View style={[StyleSheet.absoluteFill, s.through]}>{children}</View>
    </View>
  );
}

export function Legend({ main, other }: { main: string; other: string }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View style={s.legend}>
      {[[main, palette.main], [other, palette.other]].map(([text, color]) => (
        <View key={text} style={s.key}>
          <View style={[s.dot, { backgroundColor: color }]} />
          <Text style={[s.small, { color: c.muted }]}>{text}</Text>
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

/** Two filled lines over time. The first point is the start; picks count from the one after it. */
export function AreaChart({ points, from, to, picked, ...pick }: ChartProps & { points: { main: number; other: number }[] }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const id = "a" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const last = Math.max(1, points.length - 1);
  const top = Math.max(1, ...points.map((p) => Math.max(p.main, p.other)));
  const x = (i: number) => (i / last) * W;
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

/** Stacked bars. `main` sits at the bottom; heights are % of the chart. */
export function BarChart({ bars, from, to, picked, ...pick }: ChartProps & { bars: { key: string; main: number; other: number }[] }) {
  const { palette } = useCalcTheme();
  return (
    <Frame from={from} to={to} tip={pick.tip}>
      <PickArea count={bars.length} picked={picked} {...pick}>
        <View style={s.bars}>
          {bars.map((b, i) => (
            <View key={b.key} style={[s.bar, bars.length > 30 && s.thin, picked !== null && picked !== i && s.faded]}>
              <View style={{ height: `${b.other}%`, backgroundColor: palette.other, borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
              <View style={{ height: `${b.main}%`, backgroundColor: palette.main }} />
            </View>
          ))}
        </View>
      </PickArea>
    </Frame>
  );
}

/** How a total divides in two. */
export function SplitBar({ pct, label }: { pct: number; label: string }) {
  const { palette } = useCalcTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={[s.split, { backgroundColor: palette.other }]}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: palette.main }} />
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
  key: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 11, height: 11, borderRadius: 4 },
  bars: { flex: 1, flexDirection: "row", alignItems: "flex-end" },
  bar: { flex: 1, height: "100%", justifyContent: "flex-end", marginHorizontal: 1.5 },
  thin: { marginHorizontal: 0.75 },
  faded: { opacity: 0.45 },
  split: { height: 14, borderRadius: 7, overflow: "hidden", flexDirection: "row" },
});
