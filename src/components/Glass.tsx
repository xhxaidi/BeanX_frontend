// GlassSurface — one wrapper for every Liquid Glass site in the app.
//
// On iOS 26+ it renders a real `GlassView` (expo-glass-effect). Everywhere else
// (Android, iOS < 26) it falls back to the app's existing flat surface so nothing
// breaks and the layout is identical. Gate once via isLiquidGlassAvailable().
import React from "react";
import { View, type ViewStyle, type StyleProp } from "react-native";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { useTheme } from "../ds/theme";
import { radius as RADIUS, HAIRLINE } from "../ds/tokens";

const LIQUID_GLASS = isLiquidGlassAvailable();

export function GlassSurface({
  children,
  style,
  radius = RADIUS.lg,
  interactive = false,
  clear = true,
  tint,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  interactive?: boolean;
  clear?: boolean;
  tint?: string;
}) {
  const { c, dark } = useTheme();

  if (LIQUID_GLASS) {
    return (
      <GlassView
        glassEffectStyle={clear ? "clear" : "regular"}
        isInteractive={interactive}
        colorScheme={dark ? "dark" : "light"}
        tintColor={tint}
        style={[{ borderRadius: radius, overflow: "hidden" }, style]}
      >
        {children}
      </GlassView>
    );
  }

  // Fallback: today's flat surface.
  return (
    <View style={[{ backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius }, style]}>
      {children}
    </View>
  );
}

// True when real Liquid Glass is active — lets call sites drop their own bg/border.
export const liquidGlassActive = LIQUID_GLASS;
