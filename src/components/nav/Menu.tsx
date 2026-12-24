import { router, usePathname, type Href } from "expo-router";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BackHandler, Keyboard, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ScrollViewInstance } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CATS, TOOLS } from "@/lib/tools";
import { useColors } from "@/theme/colors";

const OpenMenu = createContext<() => void>(() => {});
export const useOpenMenu = () => useContext(OpenMenu);

const MS = 220;

/** Going from one calculator to another swaps the screen, so Back always leads home. */
function go(href: string, from: string) {
  if (href === from) return;
  if (href === "/") { if (router.canDismiss()) router.dismissAll(); else router.replace("/"); }
  else if (from === "/") router.push(href as Href);
  else router.replace(href as Href);
}

/** Wraps the app's screens and slides the list of calculators in over them. */
export function MenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { setOpen(false); return true; });
    return () => sub.remove();
  }, [open]);

  return (
    <OpenMenu.Provider value={() => { Keyboard.dismiss(); setOpen(true); }}>
      <View style={s.fill} accessibilityElementsHidden={open} importantForAccessibility={open ? "no-hide-descendants" : "auto"}>{children}</View>
      {open && (
        <Animated.View entering={FadeIn.duration(MS)} exiting={FadeOut.duration(MS)} style={s.shade}>
          {/* the Close button does this for screen readers */}
          <Pressable style={s.fill} onPress={close} accessible={false} importantForAccessibility="no" testID="menu-shade" />
        </Animated.View>
      )}
      {open && <Panel onClose={close} />}
    </OpenMenu.Provider>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const c = useColors();
  const inset = useSafeAreaInsets();
  const path = usePathname();
  const { width } = useWindowDimensions();
  const list = useRef<ScrollViewInstance>(null);
  // a swipe to the right puts the panel away
  const [swipe] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dx > 14 && g.dx > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => { if (g.dx > 50) onClose(); },
  }));
  const pick = (href: string) => { onClose(); go(href, path); };

  const row = (href: string, title: string, label: string, tile?: { code: string; bg: string; fg: string }) => {
    const on = href === path;
    return (
      <Pressable key={href} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => pick(href)}
        onLayout={on ? (e) => list.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 160), animated: false }) : undefined}
        style={({ pressed }) => [s.row, on && { backgroundColor: c.brand }, pressed && s.pressed]}>
        {tile && (
          <View style={[s.tile, { backgroundColor: tile.bg }]}>
            <Text style={[s.code, { color: tile.fg, fontSize: tile.code.length > 3 ? 9 : 12 }]} numberOfLines={1} maxFontSizeMultiplier={1.1}>{tile.code}</Text>
          </View>
        )}
        <Text style={[s.rowText, { color: on ? c.onBrand : c.text }]}>{title}</Text>
      </Pressable>
    );
  };

  return (
    <Animated.View entering={SlideInRight.duration(MS)} exiting={SlideOutRight.duration(MS)} accessibilityViewIsModal {...swipe.panHandlers}
      style={[s.panel, { width: Math.min(340, width * 0.86), backgroundColor: c.sheet, borderLeftColor: c.rule, paddingTop: inset.top + 4, paddingRight: inset.right }]}>
      <View style={s.head}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.5} style={[s.title, { color: c.text }]}>Calculators</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={onClose} style={s.close}>
          <Text maxFontSizeMultiplier={1.5} style={[s.x, { color: c.text }]}>✕</Text>
        </Pressable>
      </View>
      <ScrollView ref={list} contentContainerStyle={[s.list, { paddingBottom: inset.bottom + 24 }]}>
        {row("/", "Home", "Home")}
        {CATS.flatMap((cat) => [
          <Text key={cat.id} accessibilityRole="header" style={[s.cat, { color: c.muted }]}>{cat.label}</Text>,
          ...TOOLS.filter((t) => t.cat === cat.id).map((t) => row(t.href, t.title, `${t.title} calculator`, t)),
        ])}
        <View style={[s.line, { backgroundColor: c.rule }]} />
        {row("/about", "About & privacy", "About and privacy")}
      </ScrollView>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(4,10,11,0.5)" },
  panel: { position: "absolute", top: 0, right: 0, bottom: 0, borderLeftWidth: 1, borderTopLeftRadius: 24, borderBottomLeftRadius: 24, borderCurve: "continuous", overflow: "hidden" },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 20, paddingRight: 8 },
  title: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4 },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  x: { fontSize: 18, fontWeight: "700" },
  list: { paddingHorizontal: 10, paddingTop: 4 },
  cat: { fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingTop: 18, paddingBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderCurve: "continuous" },
  pressed: { opacity: 0.6 },
  rowText: { flex: 1, fontSize: 16, fontWeight: "600" },
  tile: { width: 36, height: 36, borderRadius: 11, borderCurve: "continuous", alignItems: "center", justifyContent: "center" },
  code: { fontWeight: "800" },
  line: { height: 1, marginVertical: 12, marginHorizontal: 10 },
});
