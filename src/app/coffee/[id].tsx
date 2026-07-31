import React, { useState, useReducer, useCallback } from "react";
import { View, Text, Pressable, ScrollView, Alert, type LayoutChangeEvent, type NativeSyntheticEvent, type NativeScrollEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, tracking, withAlpha } from "../../ds/tokens";
import { Badge, Tag, Button } from "../../ds/components";
import { Icon } from "../../components/coffeeIcons";
import { FlavorBar } from "../../components/coffeeUI";
import { useStore } from "../../state/store";
import { Entry, BrewConfig, ROAST_LABEL, formatDuration } from "../../data";

function SectionLabel({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>{children}</Text>;
}

function DetailRow({ label, value, last }: { label: string; value?: string | null; last?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 9, borderBottomWidth: last ? 0 : HAIRLINE, borderBottomColor: c.border }}>
      <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular }}>{label}</Text>
      <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.medium, flexShrink: 1, textAlign: "right" }}>{value ?? "—"}</Text>
    </View>
  );
}

function Readout({ icon, label, value, sub }: { icon: keyof typeof Icon; label: string; value: string; sub?: string }) {
  const { c } = useTheme();
  const IconComp = Icon[icon] as (p: { color?: string; size?: number }) => React.ReactElement;
  return (
    <View style={{ width: "33.333%", backgroundColor: c.surfaceAlt, paddingHorizontal: 10, paddingTop: 10, paddingBottom: 9, borderColor: c.border }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 5 }}>
        <IconComp color={c.accent} size={13} />
        <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6 }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 15, color: c.textPrimary, fontFamily: font.semibold }}>{value}</Text>
      {sub ? <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.regular, marginTop: 2, fontVariant: ["tabular-nums"] }}>{sub}</Text> : null}
    </View>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>{children}</View>;
}

// One brew method's readout grid + difficulty row (used inside the carousel).
function BrewReadouts({ b }: { b: BrewConfig }) {
  const { c } = useTheme();
  const ratio = b.inBeanWeight && b.waterVolume ? `1:${(b.waterVolume / b.inBeanWeight).toFixed(1)}` : undefined;
  const grind = b.grindSize != null ? `${b.grindSize}${b.grindSizeUnit === "MICRONS" ? " µm" : ""}` : "—";
  const grindSub = b.grindSizeUnit === "CLICKS" ? "clicks" : b.grindSizeUnit === "MICRONS" ? "microns" : undefined;
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", borderRadius: radius.md, overflow: "hidden", borderWidth: HAIRLINE, borderColor: c.border }}>
        <Readout icon="method" label="Method" value={b.method} sub={b.technique?.toLowerCase()} />
        <Readout icon="scale" label="Dose" value={b.inBeanWeight ? `${b.inBeanWeight}g` : "—"} sub={b.outBeanWeight ? `→ ${b.outBeanWeight}g` : undefined} />
        <Readout icon="drop" label="Water" value={b.waterVolume ? `${b.waterVolume}g` : "—"} sub={ratio} />
        <Readout icon="flame" label="Temp" value={b.waterTemp ? `${b.waterTemp}°C` : "—"} />
        <Readout icon="grind" label="Grind" value={grind} sub={grindSub} />
        <Readout icon="clock" label="Brew time" value={formatDuration(b.brewTime)} sub={b.bloomTime ? `bloom ${formatDuration(b.bloomTime)}` : undefined} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 }}>
        <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase" }}>Difficulty</Text>
        <View style={{ flexDirection: "row", gap: 4 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <View key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: n <= (b.difficultyLevel ?? 0) ? c.accent : c.border }} />
          ))}
        </View>
        {b.brewingTool ? <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginLeft: "auto" }}>{b.brewingTool}</Text> : null}
      </View>
    </View>
  );
}

export default function CoffeeDetail() {
  const { c } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, actions } = useStore();
  const entry: Entry | undefined = state.entries.find((e) => e.id === id);
  const [pagerW, setPagerW] = useState(0);
  const [brewPage, setBrewPage] = useState(0);
  // Force a fresh read of the store when this screen regains focus (e.g. returning
  // from an edit screen) in case the background screen was frozen and didn't re-render.
  const [, refresh] = useReducer((x) => x + 1, 0);
  useFocusEffect(useCallback(() => refresh(), []));

  if (!entry) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Text style={{ fontFamily: font.display, fontSize: 20, color: c.textPrimary }}>Coffee not found</Text>
          <Button variant="secondary" onPress={() => router.back()}>
            Go back
          </Button>
        </SafeAreaView>
      </View>
    );
  }

  const roast = entry.roastProfile ? ROAST_LABEL[entry.roastProfile] : undefined;

  // The primary brew (from the entry's flat fields) + any extra methods → carousel.
  const primaryBrew: BrewConfig = {
    method: entry.brewMethod ?? entry.method,
    technique: entry.technique,
    inBeanWeight: entry.inBeanWeight,
    outBeanWeight: entry.outBeanWeight,
    waterVolume: entry.waterVolume,
    waterTemp: entry.waterTemp,
    grindSize: entry.grindSize,
    grindSizeUnit: entry.grindSizeUnit,
    bloomTime: entry.bloomTime,
    brewTime: entry.brewTime,
    brewingTool: entry.brewingTool,
    difficultyLevel: entry.difficultyLevel,
  };
  const brewList: BrewConfig[] = [primaryBrew, ...(entry.brews ?? [])];
  const activeBrew = Math.min(brewPage, brewList.length - 1);
  const addBrew = () => router.push(`/brew-edit/${entry.id}?new=1`);
  // Brew this method now → step-by-step guide (tuned to the entry + active brew).
  const brewNow = (methodIndex: number) => router.push(`/brew-guide?id=${entry.id}&brew=${methodIndex}`);
  const confirmDelete = () =>
    Alert.alert("Delete entry?", `"${entry.bean}" will be removed from your passport.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          actions.removeEntry(entry.id);
          router.back();
        },
      },
    ]);
  const onBrewScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pagerW > 0) setBrewPage(Math.round(e.nativeEvent.contentOffset.x / pagerW));
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
            <Icon.chevL size={18} color={c.textPrimary} />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Badge tone={entry.source === "AI" ? "accent" : "neutral"} icon={entry.source === "AI" ? <Icon.sparkle size={10} /> : undefined}>
              {entry.source === "AI" ? "AI recipe" : "Your brew"}
            </Badge>
            <Pressable
              onPress={() => router.push(`/share/${entry.id}`)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Share this recipe"
              style={({ pressed }) => ({ width: 32, height: 32, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, backgroundColor: pressed ? c.surfaceAlt : c.surface, alignItems: "center", justifyContent: "center" })}
            >
              <Icon.share size={16} color={c.textPrimary} />
            </Pressable>
            <Pressable onPress={() => router.push(`/coffee-edit/${entry.id}`)} hitSlop={8} style={{ height: 32, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.semibold }}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={confirmDelete}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Delete this entry"
              style={({ pressed }) => ({ width: 32, height: 32, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, backgroundColor: pressed ? c.surfaceAlt : c.surface, alignItems: "center", justifyContent: "center" })}
            >
              <Icon.trash size={16} color={c.danger} />
            </Pressable>
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28, gap: 16 }} showsVerticalScrollIndicator={false}>
          {/* Title */}
          <View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <Text style={{ fontSize: 28, color: c.textPrimary, fontFamily: font.display }}>{entry.bean}</Text>
              {roast ? <Badge tone="neutral">{roast} roast</Badge> : null}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
              <Icon.location color={c.textSecondary} size={12} />
              <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular }}>
                {entry.type === "origin" ? entry.origin : entry.cafe}
                {entry.estateFarm ? ` · ${entry.estateFarm}` : ""}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 2, marginTop: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon.star key={n} color={n <= entry.rating ? c.accent : c.border} size={14} filled />
              ))}
            </View>
          </View>

          {/* Flavor profile */}
          <Card>
            <SectionLabel>Flavor profile</SectionLabel>
            <View style={{ gap: 8 }}>
              <FlavorBar label="Acidity" value={entry.flavors.acidity} />
              <FlavorBar label="Body" value={entry.flavors.body} />
              <FlavorBar label="Sweetness" value={entry.flavors.sweetness} />
            </View>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
              {entry.tags.map((t, i) => (
                <Tag key={t} index={i}>
                  {t}
                </Tag>
              ))}
            </View>
          </Card>

          {/* The bean */}
          <Card>
            <SectionLabel>The bean</SectionLabel>
            <DetailRow label="Origin" value={entry.origin} />
            <DetailRow label="Estate / farm" value={entry.estateFarm} />
            <DetailRow label="Altitude" value={entry.altitude} />
            <DetailRow label="Variety" value={entry.variety} />
            <DetailRow label="Grading" value={entry.coffeeCategory} />
            <DetailRow label="Process" value={entry.processMethod} />
            <DetailRow label="Roast" value={roast} last />
          </Card>

          {/* The brew — swipeable carousel, one card per method */}
          <View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, paddingHorizontal: 2 }}>
              <SectionLabel>The brew</SectionLabel>
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium }}>
                {activeBrew + 1} / {brewList.length} · {brewList[activeBrew]?.method}
              </Text>
            </View>
            <View onLayout={(e: LayoutChangeEvent) => setPagerW(e.nativeEvent.layout.width)}>
              {pagerW > 0 ? (
                <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onBrewScroll}>
                  {brewList.map((b, i) => (
                    <View key={i} style={{ width: pagerW }}>
                      <Card>
                        <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8, marginBottom: 8 }}>
                          <Pressable onPress={() => router.push(`/brew-edit/${entry.id}?index=${i}`)} hitSlop={8} style={{ paddingHorizontal: 12, height: 28, borderRadius: radius.sm, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
                            <Text style={{ fontSize: 12, color: c.textPrimary, fontFamily: font.semibold }}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => brewNow(i)} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 14, height: 28, borderRadius: radius.sm, backgroundColor: c.accent }}>
                            <Icon.method size={13} color={c.accentOn} />
                            <Text style={{ fontSize: 12, color: c.accentOn, fontFamily: font.semibold }}>Brew</Text>
                          </Pressable>
                        </View>
                        <BrewReadouts b={b} />
                      </Card>
                    </View>
                  ))}
                </ScrollView>
              ) : null}
            </View>

            {/* Page dots */}
            {brewList.length > 1 ? (
              <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 }}>
                {brewList.map((_, i) => (
                  <View key={i} style={{ width: i === activeBrew ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === activeBrew ? c.accent : c.border }} />
                ))}
              </View>
            ) : null}

            {/* Add a brew method */}
            <Pressable onPress={addBrew} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12, paddingVertical: 12, borderRadius: radius.lg, borderWidth: HAIRLINE, borderStyle: "dashed", borderColor: withAlpha(c.accent, 0.45), backgroundColor: withAlpha(c.accent, 0.05) }}>
              <Icon.plus color={c.accent} size={16} />
              <Text style={{ fontSize: 13, color: c.accent, fontFamily: font.semibold }}>Add brew method</Text>
            </Pressable>
          </View>

          {/* Brewing guide */}
          {entry.brewingGuide ? (
            <View style={{ backgroundColor: withAlpha(c.accent, 0.06), borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.3), padding: 14 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <Icon.sparkle color={c.accent} size={13} />
                <Text style={{ fontSize: 10, color: c.accent, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2 }}>Brewing guide</Text>
              </View>
              <Text style={{ fontSize: 14, color: c.textPrimary, fontFamily: font.regular, lineHeight: 21, marginBottom: 14 }}>{entry.brewingGuide}</Text>
              <Button variant="primary" fullWidth leadingIcon={<Icon.method size={14} />} onPress={() => router.push("/brew-guide")}>
                Brew this now
              </Button>
            </View>
          ) : null}

          {/* Personal notes */}
          {entry.notes ? (
            <Card>
              <SectionLabel>Your notes</SectionLabel>
              <Text style={{ fontSize: 14, color: c.textSecondary, fontFamily: font.regular, fontStyle: "italic", lineHeight: 21 }}>&quot;{entry.notes}&quot;</Text>
            </Card>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
