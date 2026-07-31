// Brew method detail — technique explainer + famous techniques + the user's beans brewed this way.
// Reached from the Explore "Brew methods" list.
import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../../ds/tokens";
import { Icon, MethodGlyph } from "../../components/coffeeIcons";
import { BrewEntryCard, ItalicAccent } from "../../components/coffeeUI";
import { useStore } from "../../state/store";
import { METHODS, methodForBrew, type Entry } from "../../data";

// All brew method names on an entry (primary + carousel extras).
function entryMethods(e: Entry): string[] {
  return [e.method, ...(e.brews ?? []).map((b) => b.method)].filter(Boolean) as string[];
}

export default function MethodDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { c } = useTheme();
  const { state } = useStore();

  const method = METHODS.find((m) => m.slug === slug);

  if (!method) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.semibold, marginBottom: 12 }}>Method not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontSize: 14, color: c.accent, fontFamily: font.semibold }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  // Beans in the passport brewed with this method (matches primary or any extra brew).
  const beans = state.entries.filter((e) =>
    entryMethods(e).some((m) => methodForBrew(m)?.slug === method.slug),
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
            <Icon.chevL size={18} color={c.textPrimary} />
          </Pressable>
          <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.semibold }}>{method.name}</Text>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={{ alignItems: "center", gap: 12, marginTop: 8 }}>
            <View style={{ width: 72, height: 72, borderRadius: radius.lg, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.4), alignItems: "center", justifyContent: "center" }}>
              <MethodGlyph name={method.icon} color={c.accent} size={34} />
            </View>
            <Text style={{ fontSize: 28, color: c.textPrimary, fontFamily: font.display, textAlign: "center" }}>{method.name}</Text>
            <Text style={{ fontSize: 14, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", lineHeight: 21 }}>{method.summary}</Text>
          </View>

          {/* How to brew */}
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 16 }}>
            <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 8 }}>How to brew it</Text>
            <Text style={{ fontSize: 14, color: c.textPrimary, fontFamily: font.regular, lineHeight: 22 }}>{method.technique}</Text>
          </View>

          {/* Famous techniques */}
          <View>
            <Text style={{ fontSize: 20, color: c.textPrimary, fontFamily: font.display, marginBottom: 10, paddingHorizontal: 2 }}>
              Famous <ItalicAccent>techniques</ItalicAccent>
            </Text>
            <View style={{ gap: 10 }}>
              {method.famous.map((t) => (
                <View key={t.name} style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <Text style={{ fontSize: 15, color: c.textPrimary, fontFamily: font.semibold }}>{t.name}</Text>
                    <Text style={{ fontSize: 11, color: c.accent, fontFamily: font.medium }}>{t.by}</Text>
                  </View>
                  <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, lineHeight: 19 }}>{t.note}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Beans brewed this way */}
          <View>
            <Text style={{ fontSize: 20, color: c.textPrimary, fontFamily: font.display, marginBottom: 10, paddingHorizontal: 2 }}>
              Your beans <ItalicAccent>for this</ItalicAccent>
            </Text>
            {beans.length ? (
              <View style={{ gap: 10 }}>
                {beans.map((e) => (
                  <BrewEntryCard key={e.id} entry={e} onPress={() => router.push(`/coffee/${e.id}`)} />
                ))}
              </View>
            ) : (
              <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 20, alignItems: "center", gap: 6 }}>
                <MethodGlyph name={method.icon} color={c.textSecondary} size={22} />
                <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, textAlign: "center" }}>
                  No beans brewed with {method.name} yet. Save a recipe with this method and it'll show up here.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
