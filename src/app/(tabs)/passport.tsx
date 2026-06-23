import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, tracking } from "../../ds/tokens";
import { Badge, Tag } from "../../ds/components";
import { Icon, FlavorRadar } from "../../components/coffeeIcons";
import { AppHeader, BrewEntryCard, ItalicAccent } from "../../components/coffeeUI";
import { PassportMap } from "../../components/PassportMap";
import { MAP_PINS, MapPin } from "../../data";
import { useStore } from "../../state/store";
import { useDockInset } from "../../ds/dock";

type Sub = "entries" | "map" | "stats";

function MiniStat({ label, value, sub, tint }: { label: string; value: string; sub?: string; tint?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: c.surface, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border }}>
      <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 6 }}>{label}</Text>
      <Text style={{ fontSize: 20, color: tint ?? c.textPrimary, fontFamily: font.display, fontVariant: ["tabular-nums"] }}>{value}</Text>
      {sub ? <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.regular, marginTop: 4 }}>{sub}</Text> : null}
    </View>
  );
}

function CardBox({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase" }}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}

function EntriesView() {
  const { c } = useTheme();
  const { state } = useStore();
  const router = useRouter();
  return (
    <View style={{ paddingHorizontal: 14, gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <MiniStat label="Brews" value={String(state.entries.length)} sub="logged" tint={c.accent} />
        <MiniStat label="Fav method" value="V60" sub="42%" />
        <MiniStat label="Avg rating" value="4.3" sub="of 5" tint={c.data[3]} />
      </View>
      {state.entries.map((e) => (
        <BrewEntryCard key={e.id} entry={e} onPress={() => router.push(`/coffee/${e.id}`)} />
      ))}
    </View>
  );
}

function MapPane({ setParentScrollEnabled }: { setParentScrollEnabled: (enabled: boolean) => void }) {
  const { c } = useTheme();
  const [selected, setSelected] = useState<MapPin | null>(null);
  return (
    <View style={{ paddingHorizontal: 14, gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <MiniStat label="Origins" value="8" sub="mapped" tint={c.accent} />
        <MiniStat label="Cafés" value="14" sub="visited" tint={c.data[3]} />
        <MiniStat label="Continents" value="4" sub="of 6" />
      </View>

      <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, height: 230, overflow: "hidden" }}>
        <PassportMap pins={MAP_PINS} onSelect={setSelected} setParentScrollEnabled={setParentScrollEnabled} />
        <View style={{ position: "absolute", top: 10, left: 10, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.sm, padding: 7, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.accent }} />
            <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.regular }}>Origin</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 7, height: 7, backgroundColor: c.data[3] }} />
            <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.regular }}>Café</Text>
          </View>
        </View>

        {selected ? (
          <View style={{ position: "absolute", bottom: 10, left: 10, right: 10, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: selected.type === "origin" ? c.accent : c.data[3], borderRadius: radius.md, padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.semibold }}>{selected.name}</Text>
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 2 }}>{selected.location}</Text>
              <View style={{ flexDirection: "row", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                {selected.tags.map((t, i) => (
                  <Tag key={t} index={selected.type === "origin" ? 0 : 3 + i}>
                    {t}
                  </Tag>
                ))}
              </View>
            </View>
            <Pressable onPress={() => setSelected(null)} hitSlop={8} style={{ padding: 4 }}>
              <Text style={{ color: c.textSecondary, fontSize: 18 }}>×</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={{ gap: 6 }}>
        {MAP_PINS.slice(0, 5).map((p, i) => (
          <Pressable key={i} onPress={() => setSelected(p)} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md }}>
            <View style={{ width: 8, height: 8, backgroundColor: p.type === "origin" ? c.accent : c.data[3], borderRadius: p.type === "origin" ? 4 : 1 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.medium }}>{p.name}</Text>
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 1 }}>{p.location}</Text>
            </View>
            <Icon.chevR color={c.textSecondary} size={12} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function StatsView() {
  const { c } = useTheme();
  const methods = [
    { name: "V60", pct: 42, color: c.data[0] },
    { name: "Aeropress", pct: 28, color: c.data[1] },
    { name: "French press", pct: 18, color: c.data[2] },
    { name: "Moka", pct: 8, color: c.data[3] },
    { name: "Chemex", pct: 4, color: c.data[4] },
  ];
  const freq = [2, 4, 3, 6, 5, 7, 4, 8, 6, 9, 7, 10];

  return (
    <View style={{ paddingHorizontal: 14, gap: 12 }}>
      <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 16 }}>
        <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 8 }}>This year · 2026</Text>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 6 }}>
          <Text style={{ fontSize: 56, color: c.textPrimary, fontFamily: font.display, lineHeight: 58, fontVariant: ["tabular-nums"] }}>128</Text>
          <Text style={{ fontSize: 20, color: c.accent, fontFamily: font.displayItalic }}>cups</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.regular }}>
            <Text style={{ color: c.success }}>↑ 24%</Text> vs last year
          </Text>
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.regular }}>
            Avg <Text style={{ color: c.textPrimary, fontVariant: ["tabular-nums"] }}>2.4/day</Text>
          </Text>
        </View>
      </View>

      <CardBox title="Brew methods">
        <View style={{ flexDirection: "row", height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 12, gap: 1 }}>
          {methods.map((m) => (
            <View key={m.name} style={{ width: `${m.pct}%`, backgroundColor: m.color }} />
          ))}
        </View>
        {methods.map((m, i) => (
          <View key={m.name} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: i < methods.length - 1 ? 7 : 0 }}>
            <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.color }} />
            <Text style={{ flex: 1, fontSize: 11, color: c.textPrimary, fontFamily: font.regular }}>{m.name}</Text>
            <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{m.pct}%</Text>
          </View>
        ))}
      </CardBox>

      <CardBox title="Flavor profile">
        <View style={{ alignItems: "center" }}>
          <FlavorRadar />
        </View>
      </CardBox>

      <CardBox title="Brews / week" right={<Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>12 weeks</Text>}>
        <View style={{ flexDirection: "row", gap: 3, alignItems: "flex-end", height: 70 }}>
          {freq.map((h, i) => (
            <View key={i} style={{ flex: 1, height: `${h * 10}%`, backgroundColor: c.data[i % 5], borderTopLeftRadius: 2, borderTopRightRadius: 2, opacity: 0.55 + (i / 12) * 0.45 }} />
          ))}
        </View>
      </CardBox>

      <CardBox title="Top origins">
        {[
          { n: "Ethiopia", c: 14 },
          { n: "Colombia", c: 9 },
          { n: "Kenya", c: 6 },
        ].map((o, i) => (
          <View key={o.n} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: i < 2 ? HAIRLINE : 0, borderBottomColor: c.border }}>
            <Text style={{ fontSize: 12, color: c.textPrimary, fontFamily: font.regular }}>{o.n}</Text>
            <Text style={{ fontSize: 11, color: c.accent, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{o.c} brews</Text>
          </View>
        ))}
      </CardBox>
    </View>
  );
}

export default function PassportScreen() {
  const { c } = useTheme();
  const [sub, setSub] = useState<Sub>("entries");
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const dockInset = useDockInset();
  const items: { id: Sub; label: string }[] = [
    { id: "entries", label: "Entries" },
    { id: "map", label: "Map" },
    { id: "stats", label: "Stats" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <AppHeader />
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase", marginBottom: 4 }}>Your coffee passport</Text>
          <Text style={{ fontSize: 28, color: c.textPrimary, fontFamily: font.display }}>
            Sam's <ItalicAccent>brew log</ItalicAccent>
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
          {items.map((it) => {
            const active = sub === it.id;
            return (
              <Pressable key={it.id} onPress={() => setSub(it.id)} style={{ flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: "center", backgroundColor: active ? c.surfaceAlt : "transparent", borderWidth: HAIRLINE, borderColor: active ? c.border : "transparent" }}>
                <Text style={{ color: active ? c.textPrimary : c.textSecondary, fontSize: 12, fontFamily: font.semibold }}>{it.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <ScrollView style={{ flex: 1 }} scrollEnabled={scrollEnabled} contentContainerStyle={{ paddingBottom: 24 + dockInset }} showsVerticalScrollIndicator={false}>
          {sub === "entries" ? <EntriesView /> : null}
          {sub === "map" ? <MapPane setParentScrollEnabled={setScrollEnabled} /> : null}
          {sub === "stats" ? <StatsView /> : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
