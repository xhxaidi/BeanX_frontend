// Lucide-style line icons (stroke 2) + BeanX mark and wordmark.
import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Circle, Rect, Ellipse, G } from "react-native-svg";
import { font } from "./tokens";

type IcoProps = { color?: string; size?: number };

function Ico({ color = "currentColor", size = 22, children }: IcoProps & { children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </Svg>
  );
}

export const IcoHome = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M3 9.5 12 3l9 6.5" />
    <Path d="M5 10v10h14V10" />
  </Ico>
);
export const IcoChart = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M3 3v18h18" />
    <Rect x={7} y={11} width={3} height={6} />
    <Rect x={13} y={7} width={3} height={10} />
  </Ico>
);
export const IcoCamera = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <Circle cx={12} cy={13} r={3.2} />
  </Ico>
);
export const IcoBean = (p: IcoProps) => (
  <Ico {...p}>
    <Ellipse cx={12} cy={12} rx={7} ry={9} />
    <Path d="M9 4c3 4-3 12 3 16" />
  </Ico>
);
export const IcoClock = (p: IcoProps) => (
  <Ico {...p}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 7v5l3 2" />
  </Ico>
);
export const IcoChevron = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="m9 6 6 6-6 6" />
  </Ico>
);
export const IcoChevronLeft = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="m15 6-6 6 6 6" />
  </Ico>
);
export const IcoCheck = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M20 6 9 17l-5-5" />
  </Ico>
);
export const IcoSparkle = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8" />
  </Ico>
);
export const IcoDroplet = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M12 3c4 5 6 7.5 6 10.5A6 6 0 0 1 6 13.5C6 10.5 8 8 12 3z" />
  </Ico>
);
export const IcoThermo = (p: IcoProps) => (
  <Ico {...p}>
    <Path d="M10 13.5V5a2 2 0 1 1 4 0v8.5a4 4 0 1 1-4 0z" />
  </Ico>
);

// BeanX mark — two coffee-bean shapes rotated ±45° forming an X.
const BEAN = "M0,-21 C4.8,-21 7.6,-13 7.6,0 C7.6,13 4.8,21 0,21 C-4.8,21 -7.6,13 -7.6,0 C-7.6,-13 -4.8,-21 0,-21 Z";
const SEAM = "M0,-16 C3.6,-9 -3.6,9 0,16";

export function BeanXMark({ size = 28, color, seam = "#FFFFFF" }: { size?: number; color: string; seam?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <G transform="translate(32 32)">
        <G transform="rotate(45)">
          <Path d={BEAN} fill={color} />
          <Path d={SEAM} stroke={seam} strokeWidth={2.1} strokeLinecap="round" fill="none" />
        </G>
        <G transform="rotate(-45)">
          <Path d={BEAN} fill={color} />
          <Path d={SEAM} stroke={seam} strokeWidth={2.1} strokeLinecap="round" fill="none" />
        </G>
      </G>
    </Svg>
  );
}

// BeanX wordmark — mark + "bean" (primary) + "x" (accent).
export function BeanXLogo({
  height = 26,
  textPrimary,
  accent,
  markSeam,
}: {
  height?: number;
  textPrimary: string;
  accent: string;
  markSeam: string;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: height * 0.18 }}>
      <BeanXMark size={height} color={accent} seam={markSeam} />
      <Text style={{ fontFamily: font.semibold, fontSize: height * 0.86, letterSpacing: -0.5, color: textPrimary }}>
        bean<Text style={{ color: accent }}>x</Text>
      </Text>
    </View>
  );
}
