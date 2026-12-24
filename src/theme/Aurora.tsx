import { useEffect, useId } from "react";
import { StyleSheet, useWindowDimensions, View, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { blend, glowOf, type Accent } from "./accent";
import { useColors } from "./colors";

type BlobProps = { color: string; opacity: number; size: number; at: ViewStyle; dx: number; dy: number; scale: number; seconds: number };

/** One soft light. A radial gradient gives the blurred look without a costly live blur. */
function Blob({ color, opacity, size, at, dx, dy, scale, seconds }: BlobProps) {
  const id = "g" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const calm = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (calm) { t.set(0); return; }
    t.set(withRepeat(withTiming(1, { duration: seconds * 1000, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => cancelAnimation(t);
  }, [calm, seconds, t]);

  const drift = useAnimatedStyle(() => {
    const k = t.get();
    return { transform: [{ translateX: dx * k }, { translateY: dy * k }, { scale: 1 + (scale - 1) * k }] };
  });

  return (
    <Animated.View style={[{ position: "absolute", width: size, height: size }, at, drift]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="0.5" stopColor={color} stopOpacity={opacity * 0.5} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** The Modern theme's living backdrop, tinted with the page's colours. */
export default function Aurora({ accent }: { accent: Accent }) {
  const c = useColors();
  const { width: w, height: h } = useWindowDimensions();
  const m = Math.max(w, h);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: c.background, overflow: "hidden", pointerEvents: "none" }]}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Blob color={glowOf(accent)} opacity={c.dark ? 0.42 : 0.36} size={m * 0.8} at={{ left: w * 0.7 - m * 0.4, top: h * 0.2 - m * 0.48 }} dx={-w * 0.06} dy={h * 0.08} scale={1.12} seconds={22} />
      <Blob color={accent.bg} opacity={c.dark ? 0.45 : 0.24} size={m * 0.7} at={{ left: -m * 0.24, bottom: -m * 0.3 }} dx={w * 0.1} dy={-h * 0.06} scale={0.92} seconds={28} />
      <Blob color={blend(accent.bg, accent.fg)} opacity={c.dark ? 0.3 : 0.22} size={m * 0.5} at={{ left: w * 0.08 - m * 0.08, top: -m * 0.18 }} dx={w * 0.14} dy={h * 0.1} scale={1.2} seconds={26} />
    </View>
  );
}
