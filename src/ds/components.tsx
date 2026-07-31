// BeanX design-system components, ported to React Native.
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  Animated,
  StyleProp,
  ViewStyle,
  TextStyle,
  GestureResponderEvent,
} from "react-native";
import { useTheme } from "./theme";
import { font, radius, space, type, tracking, withAlpha, HAIRLINE } from "./tokens";

// Inject a resolved color into an icon element if it doesn't already define one.
function tintIcon(icon: React.ReactNode, color: string): React.ReactNode {
  if (!React.isValidElement(icon)) return icon;
  const el = icon as React.ReactElement<{ color?: string }>;
  if (el.props.color) return el;
  return React.cloneElement(el, { color });
}

// ─── Button ────────────────────────────────────────────────
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  children,
  onPress,
  style,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  children: React.ReactNode;
  onPress?: (e: GestureResponderEvent) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const sizes = {
    sm: { height: 32, padH: 12, fs: 13, gap: 6, r: radius.sm },
    md: { height: 40, padH: 16, fs: 14, gap: 8, r: radius.md },
    lg: { height: 48, padH: 22, fs: 15, gap: 8, r: radius.md },
  }[size];

  const variants: Record<ButtonVariant, { bg: string; fg: string; border: string; pressedBg: string }> = {
    primary: { bg: c.accent, fg: c.accentOn, border: "transparent", pressedBg: c.accentStrong },
    secondary: { bg: c.surface, fg: c.textPrimary, border: c.border, pressedBg: c.surfaceAlt },
    ghost: { bg: "transparent", fg: c.textPrimary, border: "transparent", pressedBg: withAlpha(c.textPrimary, 0.06) },
    danger: { bg: "transparent", fg: c.danger, border: withAlpha(c.danger, 0.4), pressedBg: withAlpha(c.danger, 0.08) },
  };
  const v = variants[variant];

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: sizes.gap,
          height: sizes.height,
          paddingHorizontal: sizes.padH,
          alignSelf: fullWidth ? "stretch" : "flex-start",
          width: fullWidth ? "100%" : undefined,
          borderRadius: sizes.r,
          borderWidth: HAIRLINE,
          borderColor: v.border,
          backgroundColor: pressed && !disabled ? v.pressedBg : v.bg,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {tintIcon(leadingIcon, v.fg)}
      <Text style={{ fontFamily: font.semibold, fontSize: sizes.fs, color: v.fg }}>{children}</Text>
      {tintIcon(trailingIcon, v.fg)}
    </Pressable>
  );
}

// ─── Card ──────────────────────────────────────────────────
export function Card({
  raised = false,
  padding = 20,
  onPress,
  children,
  style,
}: {
  raised?: boolean;
  padding?: number;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const base: ViewStyle = {
    backgroundColor: c.surface,
    borderWidth: HAIRLINE,
    borderColor: c.border,
    borderRadius: radius.lg,
    padding,
    ...(raised
      ? { shadowColor: "#141416", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }
      : {}),
  };
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [base, pressed ? { borderColor: withAlpha(c.textPrimary, 0.14) } : null, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

// ─── Badge ─────────────────────────────────────────────────
type BadgeTone = "neutral" | "accent" | "success" | "danger";

export function Badge({ tone = "neutral", icon, children }: { tone?: BadgeTone; icon?: React.ReactNode; children: React.ReactNode }) {
  const { c } = useTheme();
  const tones: Record<BadgeTone, { bg: string; fg: string; bd: string }> = {
    neutral: { bg: c.surfaceAlt, fg: c.textSecondary, bd: c.border },
    accent: { bg: withAlpha(c.accent, 0.12), fg: c.accent, bd: withAlpha(c.accent, 0.3) },
    success: { bg: c.successBg, fg: c.success, bd: withAlpha(c.success, 0.3) },
    danger: { bg: withAlpha(c.danger, 0.12), fg: c.danger, bd: withAlpha(c.danger, 0.3) },
  };
  const t = tones[tone];
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        height: 22,
        paddingHorizontal: 9,
        backgroundColor: t.bg,
        borderWidth: HAIRLINE,
        borderColor: t.bd,
        borderRadius: radius.full,
        alignSelf: "flex-start",
      }}
    >
      {tintIcon(icon, t.fg)}
      <Text style={{ fontFamily: font.medium, fontSize: 12, color: t.fg }}>{children}</Text>
    </View>
  );
}

// ─── Tag ───────────────────────────────────────────────────
export function Tag({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  const { c } = useTheme();
  const dot = c.data[index % c.data.length];
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: 26,
        paddingHorizontal: 11,
        backgroundColor: c.surfaceAlt,
        borderWidth: HAIRLINE,
        borderColor: c.border,
        borderRadius: radius.full,
        alignSelf: "flex-start",
      }}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} />
      <Text style={{ fontFamily: font.medium, fontSize: 13, color: c.textPrimary }}>{children}</Text>
    </View>
  );
}

// ─── Avatar ────────────────────────────────────────────────
export function Avatar({ name = "", size = 40 }: { name?: string; size?: number }) {
  const { c } = useTheme();
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: c.surfaceAlt,
        borderWidth: HAIRLINE,
        borderColor: c.border,
      }}
    >
      <Text style={{ fontFamily: font.semibold, fontSize: size * 0.36, color: c.textSecondary }}>{initials || "?"}</Text>
    </View>
  );
}

// ─── Switch ────────────────────────────────────────────────
export function Switch({ checked = false, onChange, disabled = false, accessibilityLabel }: { checked?: boolean; onChange?: (v: boolean) => void; disabled?: boolean; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const anim = useRef(new Animated.Value(checked ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: checked ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [checked, anim]);
  const trackColor = anim.interpolate({ inputRange: [0, 1], outputRange: [withAlpha(c.textSecondary, 0.35), c.accent] });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={() => !disabled && onChange?.(!checked)}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Animated.View style={{ width: 44, height: 26, borderRadius: radius.full, backgroundColor: trackColor as unknown as string, justifyContent: "center" }}>
        <Animated.View
          style={{
            position: "absolute",
            left: 3,
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: "#FFFFFF",
            transform: [{ translateX }],
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 2,
            shadowOffset: { width: 0, height: 1 },
            elevation: 2,
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

// ─── Shared text helpers ───────────────────────────────────
export function Label({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme();
  return (
    <Text style={[{ fontFamily: font.medium, fontSize: type.label, letterSpacing: tracking.label, textTransform: "uppercase", color: c.textSecondary }, style]}>
      {children}
    </Text>
  );
}
