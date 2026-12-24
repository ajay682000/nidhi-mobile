import Slider from "@react-native-community/slider";
import { Fragment, useState } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme/colors";
import { useCalcTheme } from "@/theme/palette";
import { fit, onStep, parseNumber, showMoney } from "./number";

type NumberProps = {
  label: string; // read out by screen readers
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  whole?: boolean;
  money?: boolean;
  unit?: string;
  width?: number;
  /** Wait until typing ends, for fields that reject half-typed values. */
  onDone?: boolean;
};

export function NumberInput({ label, value, onChange, min = 0, max, whole, money = false, unit, width, onDone }: NumberProps) {
  const c = useColors();
  const { palette, fonts } = useCalcTheme();
  const [focused, setFocused] = useState(false);
  // What is being typed, and the value it belongs to. If the value changes some other way, the draft is dropped.
  const [draft, setDraft] = useState<{ text: string; base: number } | null>(null);
  const live = draft && draft.base === value ? draft : null;
  // Number pads have no minus key, so fields that go below zero need a fuller keyboard.
  const signed = min < 0;
  const read = (text: string) => fit(parseNumber(text, money), { min, max, whole });

  return (
    <View style={[s.box, { backgroundColor: c.field, borderColor: focused ? palette.accent : c.rule, width }, width === undefined && s.grow]}>
      {money && <Text style={[s.affix, { color: c.muted }]}>₹</Text>}
      <TextInput accessibilityLabel={label} style={[s.input, { color: c.text }, fonts.figures ? { fontFamily: fonts.figures } : s.semi]}
        value={live ? live.text : money && !focused ? showMoney(value) : String(value)}
        keyboardType={signed ? (Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric") : whole ? "number-pad" : "decimal-pad"}
        inputMode={signed ? undefined : whole ? "numeric" : "decimal"} returnKeyType="done" selectTextOnFocus
        onFocus={() => setFocused(true)}
        onChangeText={(text) => {
          if (onDone) { setDraft({ text, base: value }); return; }
          const n = read(text);
          setDraft({ text, base: n });
          onChange(n);
        }}
        onBlur={() => { setFocused(false); if (onDone && live) onChange(read(live.text)); setDraft(null); }} />
      {unit && <Text style={[s.affix, { color: c.muted }]}>{unit}</Text>}
    </View>
  );
}

type SliderProps = { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void };

export function SliderInput({ label, value, min, max, step, onChange }: SliderProps) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <Slider accessibilityLabel={label} style={s.slider} value={fit(value, { min, max })} minimumValue={min} maximumValue={max} step={step}
      onValueChange={(v) => { const n = onStep(v, step); if (n !== value) onChange(n); }}
      minimumTrackTintColor={palette.accent} maximumTrackTintColor={c.dark ? "#4a5558" : "#b9c3c5"}
      thumbTintColor={Platform.OS === "ios" ? undefined : palette.accent} />
  );
}

type SliderNumberProps = SliderProps & { unit: string; numberLabel?: string; numberMin?: number; numberMax?: number; whole?: boolean; onDone?: boolean };

/** A slider for quick changes, with a number box beside it for exact values. The box can allow a wider range. */
export function SliderNumber({ unit, numberLabel, numberMin, numberMax, whole, onDone, ...slider }: SliderNumberProps) {
  return (
    <View style={s.sliderRow}>
      <View style={s.fill}><SliderInput {...slider} /></View>
      <NumberInput label={numberLabel ?? slider.label} unit={unit} width={104} min={numberMin} max={numberMax} whole={whole} onDone={onDone} value={slider.value} onChange={slider.onChange} />
    </View>
  );
}

type Option<T> = { value: T; label: string; sub?: string; group?: string };

export function Chips<T extends string | number>({ options, value, onChange }: { options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View style={s.chips}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
            style={({ pressed }) => [s.chip, { backgroundColor: on ? palette.accent : c.field, borderColor: on ? palette.accent : c.rule, opacity: pressed ? 0.7 : 1 }]}>
            <Text style={[s.chipText, { color: on ? palette.onAccent : c.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Two or three choices side by side, one always chosen. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[s.seg, { backgroundColor: c.field, borderColor: c.rule }]}>
      {options.map((o) => {
        const on = o.value === value;
        const ink = on ? palette.onAccent : c.text;
        return (
          <Pressable key={o.value} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(o.value)}
            style={[s.segItem, on && { backgroundColor: palette.accent }]}>
            <Text style={[s.segText, { color: ink }]}>{o.label}</Text>
            {o.sub && <Text style={[s.segSub, { color: ink }]}>{o.sub}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

/** A field that opens a sheet with a list to choose from. Options that share a `group` sit under its heading. */
export function Select<T extends string | number>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  const inset = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === value)?.label ?? "Choose";
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${chosen}`} onPress={() => setOpen(true)}
        style={[s.box, s.grow, { backgroundColor: c.field, borderColor: c.rule }]}>
        <Text style={[s.input, s.semi, s.selectText, { color: c.text }]} numberOfLines={2}>{chosen}</Text>
        <Text style={{ color: c.muted }}>▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.scrim} accessibilityLabel="Close" onPress={() => setOpen(false)} />
        <View accessibilityViewIsModal style={[s.sheet, { backgroundColor: c.sheet, paddingBottom: inset.bottom + 8 }]}>
          <Text accessibilityRole="header" style={[s.sheetTitle, { color: c.text }]}>{label}</Text>
          <ScrollView>
            {options.map((o, i) => (
              <Fragment key={o.value}>
              {o.group && o.group !== options[i - 1]?.group && <Text accessibilityRole="header" style={[s.group, { color: c.muted }]}>{o.group}</Text>}
              <Pressable accessibilityRole="radio" accessibilityState={{ checked: o.value === value }} style={s.option}
                onPress={() => { onChange(o.value); setOpen(false); }}>
                <Text style={[s.optionText, { color: o.value === value ? palette.accent : c.text }, o.value === value && s.semi]}>{o.label}</Text>
                {o.value === value && <Text style={{ color: palette.accent, fontSize: 18 }}>✓</Text>}
              </Pressable>
              </Fragment>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

export function Toggle({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <View style={[s.toggle, disabled && s.dim]}>
      <Text style={[s.toggleText, { color: c.text }]} accessibilityElementsHidden importantForAccessibility="no">{label}</Text>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: palette.accent }} />
    </View>
  );
}

export function Button({ label, onPress, disabled, solid, hint }: { label: string; onPress: () => void; disabled?: boolean; solid?: boolean; hint?: string }) {
  const c = useColors();
  const { palette } = useCalcTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityHint={hint} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, solid ? { backgroundColor: palette.accent, borderColor: palette.accent } : { backgroundColor: c.field, borderColor: c.rule }, disabled && s.dim, pressed && s.pressed]}>
      <Text style={[s.buttonText, { color: solid ? palette.onAccent : c.text }]}>{label}</Text>
    </Pressable>
  );
}

export const ResetButton = ({ onReset, dirty }: { onReset: () => void; dirty: boolean }) => (
  <Button label="Reset" onPress={onReset} disabled={!dirty} hint="Puts every value back to its default" />
);

export const s = StyleSheet.create({
  grow: { flexGrow: 1, flexShrink: 1 },
  semi: { fontWeight: "600" },
  box: { flexDirection: "row", alignItems: "center", minHeight: 50, borderRadius: 14, borderCurve: "continuous", borderWidth: 1.5, paddingHorizontal: 14, gap: 6 },
  affix: { fontSize: 17 },
  input: { flex: 1, minWidth: 0, fontSize: 18, paddingVertical: 10, outlineWidth: 0 },
  selectText: { fontSize: 17, paddingVertical: 10 },
  fill: { flex: 1 },
  sliderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  slider: { width: "100%", height: 40 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, minWidth: 52, alignItems: "center", justifyContent: "center", paddingHorizontal: 14, borderRadius: 22, borderWidth: 1 },
  chipText: { fontSize: 15, fontWeight: "600" },
  seg: { flexDirection: "row", borderRadius: 16, borderCurve: "continuous", borderWidth: 1, padding: 4, gap: 4 },
  segItem: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 12, borderCurve: "continuous", paddingHorizontal: 8, paddingVertical: 8 },
  segText: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  segSub: { fontSize: 13, textAlign: "center", opacity: 0.9 },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: { maxHeight: "65%", paddingTop: 18, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetTitle: { fontSize: 18, fontWeight: "700", paddingHorizontal: 20, paddingBottom: 8 },
  group: { fontSize: 14, fontWeight: "700", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  option: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 },
  optionText: { fontSize: 17, flexShrink: 1, paddingVertical: 8 },
  toggle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44, gap: 12 },
  toggleText: { flex: 1, fontSize: 16 },
  dim: { opacity: 0.45 },
  button: { minHeight: 48, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  buttonText: { fontSize: 16, fontWeight: "700" },
  pressed: { opacity: 0.7 },
});
