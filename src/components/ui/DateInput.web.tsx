import { createElement } from "react";
import { View } from "react-native";
import { useColors } from "@/theme/colors";
import type { DateInputProps } from "./DateInput.types";
import { s } from "./inputs";

/** The browser preview uses the browser's own date field. */
export default function DateInput({ label, value, onChange, disabled }: DateInputProps) {
  const c = useColors();
  return (
    <View style={[s.box, s.grow, { backgroundColor: disabled ? "transparent" : c.field, borderColor: c.rule }]}>
      {createElement("input", {
        type: "date", "aria-label": label, value, disabled,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        style: { flex: 1, minWidth: 0, border: 0, outline: 0, background: "transparent", font: "600 17px system-ui", color: c.text, colorScheme: c.dark ? "dark" : "light" },
      })}
    </View>
  );
}
