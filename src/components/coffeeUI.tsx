// Original BeanX composites, re-skinned on the design system (colors + fonts + DS components).
import React, { useEffect, useRef } from "react";
import { View, Text, Pressable, TextInput, Animated, Easing, Image } from "react-native";
import { useTheme } from "../ds/theme";
import { font, radius, withAlpha, HAIRLINE, tracking } from "../ds/tokens";
import { Badge, Tag, Avatar, Switch, Button } from "../ds/components";
import { BeanXLogo, BeanXMark } from "../ds/icons";
import { Icon } from "./coffeeIcons";
import { GlassSurface } from "./Glass";
import { Entry, ROAST_LABEL } from "../data";

// ─── Header (logo + theme switch + avatar) ─────────────────
export function AppHeader() {
  const { c, dark, toggle } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        backgroundColor: c.bg,
        borderBottomWidth: HAIRLINE,
        borderBottomColor: c.border,
      }}
    >
      <View>
        <BeanXLogo height={22} textPrimary={c.textPrimary} accent={c.accent} markSeam={c.accentOn} />
        <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 3, letterSpacing: 0.2 }}>
          Your AI coffee guide
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Switch checked={dark} onChange={(v) => toggle(v)} accessibilityLabel="Dark theme" />
        <Avatar name="Sam K" size={34} />
      </View>
    </View>
  );
}

// ─── Screen header (eyebrow + display title with italic accent) ─
export function ScreenHeader({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, borderBottomWidth: HAIRLINE, borderBottomColor: c.border }}>
      <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase", marginBottom: 4 }}>
        {eyebrow}
      </Text>
      <Text style={{ fontSize: 28, color: c.textPrimary, fontFamily: font.display, lineHeight: 30 }}>{children}</Text>
    </View>
  );
}

// ─── MoodChip ──────────────────────────────────────────────
export function MoodChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: radius.full,
        backgroundColor: active ? withAlpha(c.accent, 0.12) : c.surface,
        borderWidth: HAIRLINE,
        borderColor: active ? withAlpha(c.accent, 0.4) : c.border,
      }}
    >
      <Text style={{ color: active ? c.accent : c.textPrimary, fontSize: 13, fontFamily: font.medium }}>{label}</Text>
    </Pressable>
  );
}

// ─── Chat bubbles ──────────────────────────────────────────
export function UserBubble({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        alignSelf: "flex-end",
        maxWidth: "80%",
        paddingVertical: 9,
        paddingHorizontal: 13,
        backgroundColor: withAlpha(c.accent, 0.12),
        borderWidth: HAIRLINE,
        borderColor: withAlpha(c.accent, 0.35),
        borderRadius: 16,
        borderBottomRightRadius: 4,
      }}
    >
      <Text style={{ color: c.textPrimary, fontSize: 14, fontFamily: font.regular, lineHeight: 20 }}>{children}</Text>
    </View>
  );
}

export function AIBubble({ children, typing = false }: { children?: React.ReactNode; typing?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 8, alignSelf: "flex-start", maxWidth: "88%" }}>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: c.surfaceAlt,
          borderWidth: HAIRLINE,
          borderColor: withAlpha(c.accent, 0.4),
          alignItems: "center",
          justifyContent: "center",
          marginTop: 2,
        }}
      >
        <BeanXMark size={15} color={c.accent} seam={c.accentOn} />
      </View>
      <View
        style={{
          paddingVertical: 9,
          paddingHorizontal: 13,
          backgroundColor: c.surface,
          borderWidth: HAIRLINE,
          borderColor: c.border,
          borderRadius: 16,
          borderTopLeftRadius: 4,
          flexShrink: 1,
        }}
      >
        {typing ? <TypingDots /> : <Text style={{ color: c.textPrimary, fontSize: 14, fontFamily: font.regular, lineHeight: 21 }}>{children}</Text>}
      </View>
    </View>
  );
}

export function TypingDots() {
  const { c } = useTheme();
  const dots = [useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current];
  useEffect(() => {
    const anims = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(d, { toValue: 1, duration: 350, useNativeDriver: true, easing: Easing.ease }),
          Animated.timing(d, { toValue: 0.3, duration: 350, useNativeDriver: true, easing: Easing.ease }),
          Animated.delay((2 - i) * 150),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ flexDirection: "row", gap: 3, alignItems: "center", paddingVertical: 2 }}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.textSecondary, opacity: d }} />
      ))}
    </View>
  );
}

// ─── FlavorBar ─────────────────────────────────────────────
export function FlavorBar({ label, value, max = 5 }: { label: string; value: number; max?: number }) {
  const { c } = useTheme();
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.regular, width: 56, letterSpacing: 0.2, textTransform: "uppercase" }}>{label}</Text>
      <View style={{ flex: 1, height: 6, backgroundColor: c.surfaceAlt, borderRadius: 3, overflow: "hidden" }}>
        <View style={{ height: "100%", width: `${pct}%`, backgroundColor: c.accent, borderRadius: 3 }} />
      </View>
      <Text style={{ fontSize: 11, color: c.textPrimary, fontFamily: font.medium, width: 24, textAlign: "right", fontVariant: ["tabular-nums"] }}>{value.toFixed(1)}</Text>
    </View>
  );
}

// ─── BeanScanCard ──────────────────────────────────────────
export function BeanScanCard({ bean, origin, roast, flavors }: { bean: string; origin: string; roast: string; flavors: string[] }) {
  const { c } = useTheme();
  return (
    <View style={{ alignSelf: "flex-start", width: "92%" }}>
      <GlassSurface radius={radius.lg} style={{ overflow: "hidden" }}>
        <View style={{ height: 120, backgroundColor: c.surfaceAlt, borderBottomWidth: HAIRLINE, borderBottomColor: c.border, justifyContent: "center", alignItems: "center" }}>
          {[
            { top: 10, left: 10, t: true, l: true },
            { top: 10, right: 10, t: true, l: false },
            { bottom: 10, left: 10, t: false, l: true },
            { bottom: 10, right: 10, t: false, l: false },
          ].map((p, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                top: p.top,
                left: p.left,
                right: p.right,
                bottom: p.bottom,
                width: 18,
                height: 18,
                borderTopWidth: p.t ? 1.5 : 0,
                borderBottomWidth: !p.t ? 1.5 : 0,
                borderLeftWidth: p.l ? 1.5 : 0,
                borderRightWidth: !p.l ? 1.5 : 0,
                borderColor: c.accent,
              }}
            />
          ))}
          <View style={{ width: 56, height: 72, borderRadius: 6, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center", gap: 4 }}>
            <BeanXMark size={16} color={c.accent} seam={c.accentOn} />
            <View style={{ width: 30, height: 2, backgroundColor: c.accent, opacity: 0.7, borderRadius: 1 }} />
            <View style={{ width: 22, height: 2, backgroundColor: c.textSecondary, opacity: 0.5, borderRadius: 1 }} />
          </View>
          <View style={{ position: "absolute", top: 12, right: 12 }}>
            <Badge tone="success" icon={<Icon.check size={11} />}>
              Scanned
            </Badge>
          </View>
        </View>

        <View style={{ padding: 14 }}>
          <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>Detected</Text>
          <Text style={{ fontSize: 18, color: c.textPrimary, fontFamily: font.display, marginBottom: 4 }}>{bean}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 11 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon.location color={c.textSecondary} size={11} />
              <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular }}>{origin}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon.flame color={c.textSecondary} size={11} />
              <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular }}>{roast} roast</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            {flavors.map((f, i) => (
              <Tag key={f} index={i}>
                {f}
              </Tag>
            ))}
          </View>
        </View>
      </GlassSurface>
    </View>
  );
}

// ─── RecipeCard ────────────────────────────────────────────
type Cell = { label: string; value: string; sub?: string; icon: keyof typeof Icon };

export function RecipeCard({
  name,
  blurb,
  cells,
  saved = false,
  onSave,
  onBrew,
}: {
  name: string;
  blurb: string;
  cells: readonly Cell[];
  saved?: boolean;
  onSave?: () => void;
  onBrew?: () => void;
}) {
  const { c } = useTheme();
  return (
    <View style={{ alignSelf: "flex-start", width: "92%" }}>
      <GlassSurface radius={radius.lg} style={{ padding: 14 }}>
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
          <Badge tone="accent" icon={<Icon.sparkle size={10} />}>
            AI generated
          </Badge>
          <Badge tone="neutral">From your beans</Badge>
        </View>
        <Text style={{ fontSize: 19, color: c.textPrimary, fontFamily: font.display, marginBottom: 6 }}>{name}</Text>
        <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, lineHeight: 19, marginBottom: 14 }}>{blurb}</Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", borderRadius: radius.md, overflow: "hidden", borderWidth: HAIRLINE, borderColor: c.border, marginBottom: 14 }}>
          {cells.map((cell, i) => {
            const IconComp = Icon[cell.icon] as (p: { color?: string; size?: number }) => React.ReactElement;
            return (
              <View
                key={i}
                style={{
                  width: "33.333%",
                  backgroundColor: c.surfaceAlt,
                  paddingHorizontal: 10,
                  paddingTop: 10,
                  paddingBottom: 9,
                  borderColor: c.border,
                  borderRightWidth: (i + 1) % 3 === 0 ? 0 : HAIRLINE,
                  borderBottomWidth: i < 3 ? HAIRLINE : 0,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 5 }}>
                  <IconComp color={c.accent} size={13} />
                  <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6 }}>{cell.label}</Text>
                </View>
                <Text style={{ fontSize: 15, color: c.textPrimary, fontFamily: font.semibold }}>{cell.value}</Text>
                {cell.sub ? <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.regular, marginTop: 2, fontVariant: ["tabular-nums"] }}>{cell.sub}</Text> : null}
              </View>
            );
          })}
        </View>

        {onBrew ? (
          <Button variant="primary" fullWidth leadingIcon={<Icon.method size={14} />} onPress={onBrew} style={{ marginBottom: 8 }}>
            Brew this now
          </Button>
        ) : null}
        <Button
          variant={onBrew ? "secondary" : saved ? "secondary" : "primary"}
          fullWidth
          leadingIcon={saved ? <Icon.check size={14} /> : <Icon.plus size={14} />}
          onPress={onSave}
        >
          {saved ? "Saved to passport" : "Save to my passport"}
        </Button>
      </GlassSurface>
    </View>
  );
}

// Placeholder packet shot until entries carry their own scanned photo.
const COFFEE_BAG = require("../../assets/images/coffeeBag.jpg");

// ─── BrewEntryCard (passport) ──────────────────────────────
// Styled like the bean scan card: bracketed preview header, "logged" eyebrow,
// bean name, origin/roast, and flavor-dot tags. Tap → full detail.
export function BrewEntryCard({ entry, onPress }: { entry: Entry; onPress?: () => void }) {
  const { c } = useTheme();
  const Container: typeof Pressable | typeof View = onPress ? Pressable : View;
  const location = entry.type === "origin" ? entry.origin : entry.cafe;
  const altitude = entry.altitude && entry.altitude !== "—" ? entry.altitude : undefined;
  const roast = entry.roastProfile ? ROAST_LABEL[entry.roastProfile] : undefined;

  return (
    <Container
      {...(onPress ? { onPress } : {})}
      style={{ flexDirection: "row", gap: 12, padding: 10, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "stretch" }}
    >
      {/* Left: bracketed packet preview */}
      <View style={{ width: 104, borderRadius: radius.md, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <Image source={COFFEE_BAG} resizeMode="cover" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }} />
        {[
          { top: 8, left: 8, t: true, l: true },
          { top: 8, right: 8, t: true, l: false },
          { bottom: 8, left: 8, t: false, l: true },
          { bottom: 8, right: 8, t: false, l: false },
        ].map((p, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              top: p.top,
              left: p.left,
              right: p.right,
              bottom: p.bottom,
              width: 14,
              height: 14,
              borderTopWidth: p.t ? 1.5 : 0,
              borderBottomWidth: !p.t ? 1.5 : 0,
              borderLeftWidth: p.l ? 1.5 : 0,
              borderRightWidth: !p.l ? 1.5 : 0,
              borderColor: c.accent,
            }}
          />
        ))}
      </View>

      {/* Right: details */}
      <View style={{ flex: 1, justifyContent: "center", paddingVertical: 2 }}>
        <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }} numberOfLines={1}>
          {entry.date} · {[entry.method, ...(entry.brews ?? []).map((b) => b.method)].filter(Boolean).join(" · ")}
        </Text>
        <Text style={{ fontSize: 17, color: c.textPrimary, fontFamily: font.display, marginBottom: 5 }} numberOfLines={1}>
          {entry.bean}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 6 }}>
          <Icon.location color={c.textSecondary} size={11} />
          <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular }} numberOfLines={1}>
            {location}
            {roast ? ` · ${roast} roast` : ""}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <View style={{ flexDirection: "row", gap: 2 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Icon.star key={n} color={n <= entry.rating ? c.accent : c.border} size={12} filled />
            ))}
          </View>
          {altitude ? <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginLeft: 2 }}>{altitude}</Text> : null}
        </View>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {entry.tags.slice(0, 3).map((t, i) => (
            <Tag key={t} index={i}>
              {t}
            </Tag>
          ))}
        </View>
      </View>
    </Container>
  );
}

// ─── ChatInput ─────────────────────────────────────────────
export function ChatInput({
  value,
  onChange,
  onSend,
  onScan,
  scanHinted = false,
  bottomInset = 14,
  floating = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onScan: () => void;
  scanHinted?: boolean;
  bottomInset?: number;
  floating?: boolean;
}) {
  const { c } = useTheme();
  const hasText = value.trim().length > 0;
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingTop: 10,
        paddingBottom: Math.max(14, bottomInset),
        backgroundColor: floating ? "transparent" : c.bg,
        borderTopWidth: floating ? 0 : HAIRLINE,
        borderTopColor: c.border,
      }}
    >
      <GlassSurface
        interactive
        radius={radius.full}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          padding: 4,
          borderWidth: scanHinted ? HAIRLINE : undefined,
          borderColor: scanHinted ? withAlpha(c.accent, 0.45) : undefined,
        }}
      >
        <Pressable onPress={onScan} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: withAlpha(c.accent, 0.12), borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.4), alignItems: "center", justifyContent: "center" }}>
          <Icon.camera color={c.accent} size={18} />
        </Pressable>
        <TextInput
          value={value}
          onChangeText={onChange}
          onSubmitEditing={() => hasText && onSend()}
          placeholder="Ask BeanX anything about your brew…"
          placeholderTextColor={c.textSecondary}
          style={{ flex: 1, color: c.textPrimary, fontSize: 14, fontFamily: font.regular, paddingHorizontal: 4, paddingVertical: 0 }}
        />
        <Pressable onPress={() => hasText && onSend()} disabled={!hasText} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: hasText ? c.accent : c.surfaceAlt, alignItems: "center", justifyContent: "center" }}>
          <Icon.send color={hasText ? c.accentOn : c.textSecondary} size={16} />
        </Pressable>
      </GlassSurface>
    </View>
  );
}

// Italic display accent word helper.
export function ItalicAccent({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <Text style={{ fontFamily: font.displayItalic, color: c.accent }}>{children}</Text>;
}
