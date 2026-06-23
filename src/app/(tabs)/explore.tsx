import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, withAlpha, tracking } from "../../ds/tokens";
import { Tag, Badge, Button } from "../../ds/components";
import { Icon, MethodGlyph } from "../../components/coffeeIcons";
import { AppHeader, ItalicAccent } from "../../components/coffeeUI";
import { ORIGINS, METHODS, Origin, Method } from "../../data";
import { useDockInset } from "../../ds/dock";

function SectionTitle({ children, action }: { children: React.ReactNode; action?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 10 }}>
      <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2 }}>{children}</Text>
      {action ? <Text style={{ fontSize: 11, color: c.accent, fontFamily: font.medium }}>{action}</Text> : null}
    </View>
  );
}

export default function ExploreScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [method, setMethod] = useState<Method | null>(null);
  const dockInset = useDockInset();

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <AppHeader />
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 }}>
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase", marginBottom: 4 }}>Discover</Text>
          <Text style={{ fontSize: 28, color: c.textPrimary, fontFamily: font.display, marginBottom: 12 }}>
            Explore the <ItalicAccent>bean</ItalicAccent> world
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10 }}>
            <Icon.search color={c.textSecondary} size={16} />
            <TextInput value={query} onChangeText={setQuery} placeholder="Search origins, methods, roasters…" placeholderTextColor={c.textSecondary} style={{ flex: 1, color: c.textPrimary, fontSize: 14, fontFamily: font.regular, paddingVertical: 0 }} />
            <Icon.filter color={c.textSecondary} size={16} />
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 16, paddingBottom: 16 + dockInset }} showsVerticalScrollIndicator={false}>
          <SectionTitle action="See all">Coffee origins</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16, paddingBottom: 4 }}>
            {ORIGINS.map((o) => {
              const active = origin?.name === o.name;
              return (
                <Pressable key={o.name} onPress={() => setOrigin(active ? null : o)} style={{ width: 120, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: active ? withAlpha(c.accent, 0.5) : c.border, borderRadius: radius.md, overflow: "hidden" }}>
                  <View style={{ height: 52, backgroundColor: c.surfaceAlt, borderBottomWidth: HAIRLINE, borderBottomColor: c.border, justifyContent: "center" }}>
                    <Text style={{ position: "absolute", top: 6, left: 8, fontSize: 9, fontFamily: font.medium, color: c.textSecondary, letterSpacing: 1 }}>{o.code}</Text>
                    <Text style={{ position: "absolute", bottom: 6, right: 8, fontSize: 22 }}>{o.emoji}</Text>
                  </View>
                  <View style={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 10 }}>
                    <Text style={{ fontSize: 12, color: c.textPrimary, fontFamily: font.semibold }}>{o.name}</Text>
                    <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.regular, marginTop: 2 }}>{o.flavor}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {origin ? (
            <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
              <View style={{ backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.5), borderRadius: radius.lg, padding: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Text style={{ fontSize: 28 }}>{origin.emoji}</Text>
                  <View>
                    <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.display }}>{origin.name}</Text>
                    <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular }}>
                      {origin.region} · {origin.altitude}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, lineHeight: 19, marginBottom: 10 }}>{origin.about}</Text>
                <View style={{ flexDirection: "row", gap: 4, flexWrap: "wrap", marginBottom: 12 }}>
                  {origin.tags.map((t, i) => (
                    <Tag key={t} index={i}>
                      {t}
                    </Tag>
                  ))}
                </View>
                <Button size="sm" variant="secondary" leadingIcon={<Icon.sparkle size={12} />} onPress={() => router.push("/camera")}>
                  AI-suggested recipe →
                </Button>
              </View>
            </View>
          ) : null}

          <View style={{ height: 22 }} />
          <SectionTitle>Brew methods</SectionTitle>
          <View style={{ paddingHorizontal: 14, gap: 8 }}>
            {METHODS.map((m) => {
              const active = method?.name === m.name;
              return (
                <Pressable key={m.name} onPress={() => setMethod(active ? null : m)} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: active ? withAlpha(c.accent, 0.5) : c.border, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14 }}>
                  <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
                    <MethodGlyph name={m.icon} color={c.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.semibold }}>{m.name}</Text>
                    <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 2, lineHeight: 15 }}>{m.desc}</Text>
                  </View>
                  <Icon.chevR color={c.textSecondary} size={14} />
                </Pressable>
              );
            })}
          </View>

          <View style={{ paddingHorizontal: 14, paddingTop: 18 }}>
            <View style={{ backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.5), borderRadius: radius.lg, padding: 16 }}>
              <Badge tone="accent" icon={<Icon.sparkle size={10} />}>
                Smart match
              </Badge>
              <Text style={{ fontSize: 15, color: c.textPrimary, fontFamily: font.semibold, marginTop: 10, marginBottom: 4 }}>Don't know where to start?</Text>
              <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular, lineHeight: 18, marginBottom: 12, maxWidth: 260 }}>
                Scan your beans and BeanX will pair them with the ideal origin profile and brew method.
              </Text>
              <Button size="sm" variant="primary" leadingIcon={<Icon.camera size={13} />} onPress={() => router.push("/camera")}>
                Scan to pair
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
