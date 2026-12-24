import { Outfit_700Bold } from "@expo-google-fonts/outfit/700Bold";
import { useFonts } from "expo-font";
import { useEmiMode, type EmiMode } from "@/components/emi/useEmi";
import LoanEmi from "@/components/screens/LoanEmi";
import NoCostEmi from "@/components/screens/NoCostEmi";
import CalcScreen from "@/components/ui/CalcScreen";
import { Segmented } from "@/components/ui/inputs";
import type { Palette } from "@/theme/palette";

const palettes: { light: Palette; dark: Palette } = {
  light: { panel: { bg: "#053b2b", ink: "#ecfdf5" }, accent: "#047857", onAccent: "#ffffff", main: "#047857", other: "#f2b880" },
  dark: { panel: { bg: "#0f4231", ink: "#ecfdf5" }, accent: "#34d399", onAccent: "#08130e", main: "#34d399", other: "#d9a066" },
};

export default function EmiScreen() {
  const [loaded] = useFonts({ Outfit_700Bold });
  const [mode, setMode] = useEmiMode();
  const loan = mode === "loan";
  return (
    <CalcScreen href="/emi-calculator" title="EMI calculator" palettes={palettes} fonts={loaded ? { heading: "Outfit_700Bold", figures: "Outfit_700Bold" } : {}}
      intro={loan
        ? "Your monthly loan payment, the total interest you'll pay, and how much a little extra each month saves you."
        : "“No Cost EMI” on a card purchase: the monthly amount, and the GST and fees it really costs you."}>
      <Segmented<EmiMode> label="Calculator type" value={mode} onChange={setMode} options={[{ value: "loan", label: "Loan EMI" }, { value: "nocost", label: "No Cost EMI" }]} />
      {loan ? <LoanEmi /> : <NoCostEmi />}
    </CalcScreen>
  );
}
