// Share-preview screen — presents the on-brand ShareCard for one coffee + brew method,
// and sends a formatted recipe + a BeanX deep link via the OS share sheet. The card is
// the artifact you admire; the payload is "a note across the bar" (text, no new deps).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, Share, Animated, Easing, AccessibilityInfo } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, tracking, withAlpha } from "../../ds/tokens";
import { Button, Switch } from "../../ds/components";
import { Icon } from "../../components/coffeeIcons";
import { ShareCard } from "../../components/ShareCard";
import { useStore } from "../../state/store";
import { Entry, BrewConfig, ROAST_LABEL, brewsOf, brewRatio, grindLabel, formatDuration } from "../../data";

// Build the shared "note": a compact, readable recipe + a deep link back into BeanX.
function buildShareText(entry: Entry, b: BrewConfig, includeNote: boolean, link: string): string {
  const roast = entry.roastProfile ? ROAST_LABEL[entry.roastProfile] : null;
  const place = entry.type === "origin" ? entry.origin : entry.cafe;
  const stars = "★".repeat(entry.rating) + "☆".repeat(Math.max(0, 5 - entry.rating));
  const ratio = brewRatio(b);
  const title = `${entry.bean}${roast ? ` · ${roast}` : ""}${place ? ` — ${place}` : ""}  ${stars}`;
  const methodLine = `${b.method}${b.technique ? ` · ${b.technique.toLowerCase()}` : ""}`;
  const specs = [
    b.inBeanWeight ? `${b.inBeanWeight}g${b.outBeanWeight ? ` → ${b.outBeanWeight}g` : ""}` : null,
    b.waterVolume ? `${b.waterVolume}g water${ratio ? ` (${ratio})` : ""}` : null,
    b.waterTemp ? `${b.waterTemp}°C` : null,
    b.grindSize != null ? `grind ${grindLabel(b)}` : null,
    b.brewTime ? formatDuration(b.brewTime) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const lines = [title, "", methodLine, specs];
  if (includeNote && entry.notes?.trim()) lines.push("", `"${entry.notes.trim()}"`);
  lines.push("", `Dialed in with BeanX → ${link}`);
  return lines.join("\n");
}

export default function ShareScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const entry = state.entries.find((e) => e.id === id);

  const brewList = useMemo(() => (entry ? brewsOf(entry) : []), [entry]);
  const [selected, setSelected] = useState(0);
  const [includeNote, setIncludeNote] = useState(true);
  const hasNote = !!entry?.notes?.trim();

  // Reduced-motion: gate the card's entrance reveal behind the OS setting.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => on && setReduceMotion(v));
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => setReduceMotion(v));
    return () => {
      on = false;
      sub.remove();
    };
  }, []);

  const reveal = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      reveal.setValue(1);
      return;
    }
    Animated.timing(reveal, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [reduceMotion, reveal]);

  if (!entry) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Text style={{ fontFamily: font.display, fontSize: 20, color: c.textPrimary }}>Coffee not found</Text>
          <Button variant="secondary" onPress={() => router.back()}>
            Close
          </Button>
        </SafeAreaView>
      </View>
    );
  }

  const activeBrew = brewList[Math.min(selected, brewList.length - 1)];

  const onShare = async () => {
    const link = Linking.createURL(`/coffee/${entry.id}`);
    const message = buildShareText(entry, activeBrew, includeNote, link);
    try {
      await Share.share({ message }, { subject: `${entry.bean} — a BeanX recipe`, dialogTitle: "Share this recipe" });
    } catch {
      // User dismissed or the sheet failed to open — nothing to recover, stay on screen.
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 }}>
          <Text style={{ fontFamily: font.semibold, fontSize: 16, color: c.textPrimary }}>Share recipe</Text>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: radius.md,
              borderWidth: HAIRLINE,
              borderColor: c.border,
              backgroundColor: pressed ? c.surfaceAlt : c.surface,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <View style={{ transform: [{ rotate: "45deg" }] }}>
              <Icon.plus size={16} color={c.textSecondary} />
            </View>
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 24, gap: 18 }} showsVerticalScrollIndicator={false}>
          {/* Method selector — only when the coffee has more than one dialed-in method */}
          {brewList.length > 1 ? (
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase" }}>Method on the card</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {brewList.map((b, i) => {
                  const on = i === Math.min(selected, brewList.length - 1);
                  return (
                    <Pressable
                      key={`${b.method}-${i}`}
                      onPress={() => setSelected(i)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      style={{
                        height: 34,
                        paddingHorizontal: 14,
                        borderRadius: radius.full,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: on ? withAlpha(c.accent, 0.12) : c.surface,
                        borderWidth: HAIRLINE,
                        borderColor: on ? withAlpha(c.accent, 0.45) : c.border,
                      }}
                    >
                      <Text style={{ fontSize: 13, fontFamily: font.semibold, color: on ? c.accent : c.textPrimary }}>{b.method}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* The card */}
          <Animated.View
            style={{
              opacity: reveal,
              transform: [
                { scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
                { translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
              ],
            }}
          >
            <ShareCard entry={entry} brew={activeBrew} includeNote={includeNote} />
          </Animated.View>

          {/* Include-my-note toggle — the brewer controls whether their voice travels */}
          {hasNote ? (
            <Pressable
              onPress={() => setIncludeNote((v) => !v)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                backgroundColor: c.surface,
                borderRadius: radius.lg,
                borderWidth: HAIRLINE,
                borderColor: c.border,
              }}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 14, fontFamily: font.semibold, color: c.textPrimary }}>Include my note</Text>
                <Text style={{ fontSize: 12, fontFamily: font.regular, color: c.textSecondary }} numberOfLines={1}>
                  Send your tasting note along with the recipe
                </Text>
              </View>
              <Switch checked={includeNote} onChange={setIncludeNote} accessibilityLabel="Include my tasting note" />
            </Pressable>
          ) : null}
        </ScrollView>

        {/* Sticky share action */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, borderTopWidth: HAIRLINE, borderTopColor: c.border, backgroundColor: c.bg }}>
          <Button variant="primary" size="lg" fullWidth leadingIcon={<Icon.share size={16} />} onPress={onShare}>
            Share recipe
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}
