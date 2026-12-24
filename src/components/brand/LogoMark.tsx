import Svg, { Circle, G, Path, Rect } from "react-native-svg";

/** Nidhi logo: a rupee sign in a rounded tile, with a marigold coin. */
export default function LogoMark({ size = 28, color, knock }: { size?: number; color: string; knock: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x="1.5" y="3.5" width="27" height="27" rx="8" fill={color} />
      <G stroke={knock} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9.5 11h11M9.5 15h11" />
        <Path d="M9.5 11h4a4 4 0 0 1 0 8h-4l8 6.5" />
      </G>
      <Circle cx="26" cy="6" r="4.6" fill="#f2a93b" stroke={knock} strokeWidth="1.6" />
      <Path d="M24.4 6h3.2" stroke="#8a5a0c" strokeWidth="1.2" strokeLinecap="round" />
    </Svg>
  );
}
