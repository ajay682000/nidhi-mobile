import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fmtDate, iso, parseDate } from "@/lib/ppf";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import type { DateInputProps } from "./DateInput.types";
import { Button, s } from "./inputs";

/** Opens the phone's own calendar: a dialog on Android, a sheet on iOS. */
export default function DateInput({ label, value, onChange, placeholder = "Pick a date", openAt, disabled }: DateInputProps) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const inset = useSafeAreaInsets();
  const [draft, setDraft] = useState<Date | null>(null); // the date showing in the open iOS sheet
  const date = parseDate(value);

  const open = () => {
    const from = date ?? openAt ?? new Date();
    if (Platform.OS === "android") DateTimePickerAndroid.open({ value: from, mode: "date", onValueChange: (_, d) => onChange(iso(d)) });
    else setDraft(from);
  };

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${date ? fmtDate(date) : "not set"}`} accessibilityState={{ disabled }} disabled={disabled} onPress={open}
        style={[s.box, s.grow, { backgroundColor: disabled ? "transparent" : c.field, borderColor: c.rule }]}>
        <Text style={[s.input, s.selectText, date && s.semi, { color: date ? c.text : c.muted }]} numberOfLines={1}>{date ? fmtDate(date) : placeholder}</Text>
      </Pressable>
      {Platform.OS === "ios" && (
        <Modal visible={!!draft} transparent animationType="fade" onRequestClose={() => setDraft(null)}>
          <Pressable style={s.scrim} accessibilityLabel="Close" onPress={() => setDraft(null)} />
          <View accessibilityViewIsModal style={[s.sheet, { maxHeight: "85%", backgroundColor: c.sheet, paddingBottom: inset.bottom + 12, paddingHorizontal: 16 }]}>
            <Text accessibilityRole="header" style={[s.sheetTitle, { color: c.text, paddingHorizontal: 4 }]}>{label}</Text>
            {draft && <DateTimePicker value={draft} mode="date" display="inline" locale="en-IN" accentColor={palette.accent} themeVariant={c.dark ? "dark" : "light"} onValueChange={(_, d) => setDraft(d)} />}
            <Button solid label="Done" onPress={() => { if (draft) onChange(iso(draft)); setDraft(null); }} />
          </View>
        </Modal>
      )}
    </>
  );
}
