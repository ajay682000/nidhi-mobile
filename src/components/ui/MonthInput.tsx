import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fmtMonth, monthIso, parseMonth } from "@/lib/emi";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { s } from "./inputs";

type Props = { label: string; value: string; onChange: (v: string) => void }; // "YYYY-MM"

const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Phones have no month-only picker, so this is a small sheet: step the year, tap the month. */
export default function MonthInput({ label, value, onChange }: Props) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const inset = useSafeAreaInsets();
  const date = parseMonth(value);
  const [year, setYear] = useState<number | null>(null); // the year on show while the sheet is open
  const close = () => setYear(null);

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${date ? fmtMonth(date) : "not set"}`} onPress={() => setYear((date ?? new Date()).getFullYear())}
        style={[s.box, s.grow, { backgroundColor: c.field, borderColor: c.rule }]}>
        <Text style={[s.input, s.selectText, s.semi, { color: date ? c.text : c.muted }]} numberOfLines={1}>{date ? fmtMonth(date) : "Pick a month"}</Text>
        <Text style={{ color: c.muted }}>▾</Text>
      </Pressable>
      <Modal visible={year !== null} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={s.scrim} accessibilityLabel="Close" onPress={close} />
        <View accessibilityViewIsModal style={[s.sheet, { backgroundColor: c.sheet, paddingBottom: inset.bottom + 16 }]}>
          <Text accessibilityRole="header" style={[s.sheetTitle, { color: c.text }]}>{label}</Text>
          {year !== null && (
            <ScrollView>
              <View style={st.years}>
                <Pressable accessibilityRole="button" accessibilityLabel="Previous year" style={st.arrow} onPress={() => setYear(year - 1)}><Text style={[st.arrowText, { color: c.text }]}>‹</Text></Pressable>
                <Text accessibilityLiveRegion="polite" style={[st.year, { color: c.text }]}>{year}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Next year" style={st.arrow} onPress={() => setYear(year + 1)}><Text style={[st.arrowText, { color: c.text }]}>›</Text></Pressable>
              </View>
              <View style={st.grid}>
                {NAMES.map((name, m) => {
                  const on = !!date && date.getFullYear() === year && date.getMonth() === m;
                  return (
                    <Pressable key={name} accessibilityRole="button" accessibilityLabel={`${name} ${year}`} accessibilityState={{ selected: on }}
                      onPress={() => { onChange(monthIso(new Date(year, m, 1))); close(); }}
                      style={[st.month, { backgroundColor: on ? palette.accent : c.rule }]}>
                      <Text style={[st.monthText, { color: on ? palette.onAccent : c.text }]}>{name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </>
  );
}

const st = StyleSheet.create({
  years: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 20 },
  arrow: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  arrowText: { fontSize: 30, lineHeight: 34 },
  year: { fontSize: 22, fontWeight: "700", minWidth: 70, textAlign: "center", fontVariant: ["tabular-nums"] },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, padding: 16 },
  month: { width: "30%", minHeight: 48, borderRadius: 14, borderCurve: "continuous", alignItems: "center", justifyContent: "center" },
  monthText: { fontSize: 16, fontWeight: "600" },
});
