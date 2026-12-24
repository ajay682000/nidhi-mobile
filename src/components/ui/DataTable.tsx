import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { BIG_MAX, useTextScale } from "@/theme/text";
import { spoken } from "./spoken";

export type TableRow = { key: string; cells: string[]; on?: boolean; tinted?: boolean; open?: boolean };

/** The first column stays put; the rest scroll sideways. `open` rows can be unfolded, so screen readers say whether they are. */
export default function DataTable({ head, rows, onPick }: { head: string[]; rows: TableRow[]; onPick?: (i: number) => void }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const { scale: wanted, width } = useTextScale();
  const scale = Math.min(BIG_MAX, wanted);
  const height = Math.round(44 * scale);
  const widths = head.map((h, i) => Math.ceil((Math.max(h.length, ...rows.map((r) => r.cells[i].length)) * 8.6 + 22) * scale));
  widths[0] = Math.min(widths[0], Math.round(width * 0.4)); // long names wrap, leaving room for the figures

  const cell = (text: string, i: number, bold: boolean, color: string) => (
    <Text key={i} numberOfLines={i ? 1 : 2} maxFontSizeMultiplier={BIG_MAX} style={[s.cell, { width: widths[i], color, textAlign: i ? "right" : "left" }, bold && s.bold]}>{text}</Text>
  );
  const paint = (r: TableRow) => ({ height, borderTopColor: c.rule, backgroundColor: r.on ? palette.accent : r.tinted ? c.rule : undefined });

  return (
    <View style={s.table}>
      <View>
        <View style={[s.row, { height }]}>{cell(head[0], 0, true, c.muted)}</View>
        {rows.map((r, i) => (
          <Pressable key={r.key} disabled={!onPick} onPress={() => onPick?.(i)} accessible accessibilityRole={onPick ? "button" : "text"} accessibilityState={r.open === undefined ? { selected: !!r.on } : { expanded: r.open }}
            accessibilityLabel={spoken(r.cells.map((x, k) => (x ? `${head[k]} ${x}`.trim() : "")).filter(Boolean).join(", ")).replace(/[▸▾] /, "")} style={[s.row, s.line, paint(r)]}>
            {cell(r.cells[0], 0, true, r.on ? palette.onAccent : c.text)}
          </Pressable>
        ))}
      </View>
      {/* read out by the first column's labels */}
      <ScrollView horizontal style={s.rest} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View>
          <View style={[s.row, { height }]}>{head.slice(1).map((h, i) => cell(h, i + 1, true, c.muted))}</View>
          {rows.map((r, i) => (
            <Pressable key={r.key} disabled={!onPick} onPress={() => onPick?.(i)} style={[s.row, s.line, paint(r)]}>
              {r.cells.slice(1).map((x, k) => cell(x, k + 1, false, r.on ? palette.onAccent : c.text))}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  table: { flexDirection: "row", marginHorizontal: -6 },
  rest: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  line: { borderTopWidth: 1 },
  cell: { fontSize: 15, paddingHorizontal: 7, fontVariant: ["tabular-nums"] },
  bold: { fontWeight: "600" },
});
