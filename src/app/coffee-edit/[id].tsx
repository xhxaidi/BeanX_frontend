import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../../ds/tokens";
import { Button } from "../../ds/components";
import { Icon } from "../../components/coffeeIcons";
import { useStore } from "../../state/store";
import { Entry, RoastLevel, ROAST_LABEL } from "../../data";

const ROASTS: RoastLevel[] = ["LIGHT", "MEDIUM_LIGHT", "MEDIUM", "MEDIUM_DARK", "DARK"];

function SectionLabel({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 12 }}>{children}</Text>;
}

function Card({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>{children}</View>;
}

function Field({ label, value, onChange, placeholder, multiline }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 6 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        multiline={multiline}
        style={{
          color: c.textPrimary,
          fontSize: 14,
          fontFamily: font.regular,
          backgroundColor: c.surfaceAlt,
          borderWidth: HAIRLINE,
          borderColor: c.border,
          borderRadius: radius.md,
          paddingHorizontal: 12,
          paddingVertical: 10,
          minHeight: multiline ? 84 : undefined,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}

// Tappable 0–5 flavor slider.
function FlavorSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const { c } = useTheme();
  const [width, setWidth] = useState(0);
  const pct = Math.max(0, Math.min(1, value / 5));
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
        <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6 }}>{label}</Text>
        <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.semibold, fontVariant: ["tabular-nums"] }}>{value.toFixed(1)}</Text>
      </View>
      <Pressable
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={(e) => {
          if (width <= 0) return;
          const v = Math.round((e.nativeEvent.locationX / width) * 50) / 10;
          onChange(Math.max(0, Math.min(5, v)));
        }}
        hitSlop={10}
        style={{ height: 16, justifyContent: "center" }}
      >
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: "hidden" }}>
          <View style={{ width: `${pct * 100}%`, height: "100%", backgroundColor: c.accent, borderRadius: 3 }} />
        </View>
      </Pressable>
    </View>
  );
}

export default function EditCoffee() {
  const { c } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const entry: Entry | undefined = state.entries.find((e) => e.id === id);

  const [bean, setBean] = useState(entry?.bean ?? "");
  const [origin, setOrigin] = useState(entry?.origin ?? "");
  const [estateFarm, setEstateFarm] = useState(entry?.estateFarm ?? "");
  const [altitude, setAltitude] = useState(entry?.altitude ?? "");
  const [variety, setVariety] = useState(entry?.variety ?? "");
  const [coffeeCategory, setCoffeeCategory] = useState(entry?.coffeeCategory ?? "");
  const [processMethod, setProcessMethod] = useState(entry?.processMethod ?? "");
  const [roastProfile, setRoastProfile] = useState<RoastLevel | undefined>(entry?.roastProfile);
  const [rating, setRating] = useState(entry?.rating ?? 0);
  const [acidity, setAcidity] = useState(entry?.flavors.acidity ?? 0);
  const [body, setBody] = useState(entry?.flavors.body ?? 0);
  const [sweetness, setSweetness] = useState(entry?.flavors.sweetness ?? 0);
  const [tags, setTags] = useState<string[]>(entry?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [notes, setNotes] = useState(entry?.notes ?? "");

  if (!entry) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Text style={{ fontFamily: font.display, fontSize: 20, color: c.textPrimary }}>Coffee not found</Text>
          <Button variant="secondary" onPress={() => router.back()}>Go back</Button>
        </SafeAreaView>
      </View>
    );
  }

  const addTag = () => {
    const t = newTag.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setNewTag("");
  };

  const save = () => {
    dispatch({
      type: "editEntry",
      id: entry.id,
      patch: {
        bean: bean.trim() || entry.bean,
        origin: origin.trim() || undefined,
        estateFarm: estateFarm.trim() || undefined,
        altitude: altitude.trim() || undefined,
        variety: variety.trim() || undefined,
        coffeeCategory: coffeeCategory.trim() || undefined,
        processMethod: processMethod.trim() || undefined,
        roastProfile,
        rating,
        flavors: { acidity, body, sweetness },
        tags,
        notes: notes.trim(),
      },
    });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
            <Icon.chevL size={18} color={c.textPrimary} />
          </Pressable>
          <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.semibold }}>Edit details</Text>
          <Pressable onPress={save} hitSlop={8} style={{ paddingHorizontal: 14, height: 36, borderRadius: radius.md, backgroundColor: c.accent, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: c.accentOn, fontSize: 14, fontFamily: font.semibold }}>Save</Text>
          </Pressable>
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={8}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* The bean */}
            <Card>
              <SectionLabel>The bean</SectionLabel>
              <Field label="Bean name" value={bean} onChange={setBean} placeholder="e.g. Yirgacheffe Konga" />
              <Field label="Origin" value={origin} onChange={setOrigin} placeholder="e.g. Ethiopia" />
              <Field label="Estate / farm" value={estateFarm} onChange={setEstateFarm} placeholder="e.g. Konga Cooperative" />
              <Field label="Altitude" value={altitude} onChange={setAltitude} placeholder="e.g. 1,950 m" />
              <Field label="Variety" value={variety} onChange={setVariety} placeholder="e.g. Heirloom (Arabica)" />
              <Field label="Grading" value={coffeeCategory} onChange={setCoffeeCategory} placeholder="e.g. Specialty · 86 pts" />
              <Field label="Process" value={processMethod} onChange={setProcessMethod} placeholder="e.g. Washed" />
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 8 }}>Roast</Text>
              <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
                {ROASTS.map((r) => {
                  const active = roastProfile === r;
                  return (
                    <Pressable key={r} onPress={() => setRoastProfile(r)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: radius.full, backgroundColor: active ? withAlpha(c.accent, 0.14) : c.surfaceAlt, borderWidth: HAIRLINE, borderColor: active ? withAlpha(c.accent, 0.5) : c.border }}>
                      <Text style={{ fontSize: 12, color: active ? c.accent : c.textSecondary, fontFamily: font.medium }}>{ROAST_LABEL[r]}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            {/* Rating */}
            <Card>
              <SectionLabel>Rating</SectionLabel>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                    <Icon.star color={n <= rating ? c.accent : c.border} size={26} filled />
                  </Pressable>
                ))}
              </View>
            </Card>

            {/* Flavor profile */}
            <Card>
              <SectionLabel>Flavor profile</SectionLabel>
              <FlavorSlider label="Acidity" value={acidity} onChange={setAcidity} />
              <FlavorSlider label="Body" value={body} onChange={setBody} />
              <FlavorSlider label="Sweetness" value={sweetness} onChange={setSweetness} />
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 8, marginTop: 4 }}>Flavor notes</Text>
              <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {tags.map((t) => (
                  <Pressable key={t} onPress={() => setTags(tags.filter((x) => x !== t))} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6, paddingHorizontal: 11, borderRadius: radius.full, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border }}>
                    <Text style={{ fontSize: 12, color: c.textPrimary, fontFamily: font.medium }}>{t}</Text>
                    <Text style={{ fontSize: 13, color: c.textSecondary }}>×</Text>
                  </Pressable>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  value={newTag}
                  onChangeText={setNewTag}
                  onSubmitEditing={addTag}
                  placeholder="Add a note…"
                  placeholderTextColor={c.textSecondary}
                  style={{ flex: 1, color: c.textPrimary, fontSize: 14, fontFamily: font.regular, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 9 }}
                />
                <Pressable onPress={addTag} style={{ width: 42, borderRadius: radius.md, backgroundColor: withAlpha(c.accent, 0.14), borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.4), alignItems: "center", justifyContent: "center" }}>
                  <Icon.plus color={c.accent} size={18} />
                </Pressable>
              </View>
            </Card>

            {/* Notes */}
            <Card>
              <SectionLabel>Your notes</SectionLabel>
              <Field label="Tasting notes" value={notes} onChange={setNotes} placeholder="What did you taste?" multiline />
            </Card>

            <Button variant="primary" fullWidth leadingIcon={<Icon.check size={16} />} onPress={save}>
              Save details
            </Button>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
