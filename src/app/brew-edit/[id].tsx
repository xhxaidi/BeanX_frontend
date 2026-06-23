import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../../ds/tokens";
import { Button } from "../../ds/components";
import { Icon } from "../../components/coffeeIcons";
import { useStore } from "../../state/store";
import { Entry, BrewConfig, GrindSizeUnit } from "../../data";
import { askGemini, type RecipeData } from "../../lib/gemini";

const UNITS: GrindSizeUnit[] = ["CLICKS", "MICRONS"];
const numOrUndef = (s: string) => (s.trim() === "" ? undefined : Number(s));

function Card({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14, gap: 12 }}>{children}</View>;
}

function Field({ label, value, onChange, placeholder, numeric }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; numeric?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 6 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        keyboardType={numeric ? "numbers-and-punctuation" : "default"}
        style={{ color: c.textPrimary, fontSize: 14, fontFamily: font.regular, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10 }}
      />
    </View>
  );
}

// Build the editable brew at `index` (0 = primary, from the entry's flat fields).
function brewAt(entry: Entry, index: number): BrewConfig {
  if (index === 0) {
    return {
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
  }
  return entry.brews?.[index - 1] ?? { method: "V60" };
}

export default function EditBrew() {
  const { c } = useTheme();
  const router = useRouter();
  const { id, index, new: newParam } = useLocalSearchParams<{ id: string; index?: string; new?: string }>();
  const { state, dispatch } = useStore();
  const entry: Entry | undefined = state.entries.find((e) => e.id === id);
  const isNew = newParam === "1";
  const idx = Number(index ?? 0);
  // A brand-new method starts blank; otherwise hydrate from the brew at `idx`.
  const b = isNew ? ({ method: "" } as BrewConfig) : entry ? brewAt(entry, idx) : ({ method: "" } as BrewConfig);

  const [method, setMethod] = useState(b.method ?? "");
  const [technique, setTechnique] = useState(b.technique ?? "");
  const [dose, setDose] = useState(b.inBeanWeight != null ? String(b.inBeanWeight) : "");
  const [yield_, setYield] = useState(b.outBeanWeight != null ? String(b.outBeanWeight) : "");
  const [water, setWater] = useState(b.waterVolume != null ? String(b.waterVolume) : "");
  const [temp, setTemp] = useState(b.waterTemp != null ? String(b.waterTemp) : "");
  const [grind, setGrind] = useState(b.grindSize != null ? String(b.grindSize) : "");
  const [grindUnit, setGrindUnit] = useState<GrindSizeUnit>(b.grindSizeUnit ?? "CLICKS");
  const [brewTime, setBrewTime] = useState(b.brewTime != null ? String(b.brewTime) : "");
  const [bloom, setBloom] = useState(b.bloomTime != null ? String(b.bloomTime) : "");
  const [tool, setTool] = useState(b.brewingTool ?? "");
  const [difficulty, setDifficulty] = useState(b.difficultyLevel ?? 0);

  // "Make with AI" — describe the cup, let Gemini fill the form.
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Pull numbers out of the AI's short label strings (e.g. "15g", "92°C", "18 clicks").
  const firstNumber = (s?: string) => {
    const m = (s ?? "").match(/[\d.]+/);
    return m ? m[0] : "";
  };
  // Recipe time arrives as "m:ss" or a plain value — normalise to seconds.
  const timeToSeconds = (s?: string) => {
    const mmss = (s ?? "").match(/(\d+):(\d{1,2})/);
    if (mmss) return String(Number(mmss[1]) * 60 + Number(mmss[2]));
    return firstNumber(s);
  };

  const applyRecipe = (r: RecipeData) => {
    setMethod(r.method || method);
    if (r.methodSub) setTechnique(r.methodSub);
    setDose(firstNumber(r.dose));
    setWater(firstNumber(r.water));
    setTemp(firstNumber(r.temp));
    const grindNum = firstNumber(r.grindSub) || firstNumber(r.grind);
    if (grindNum) setGrind(grindNum);
    setGrindUnit(/micron/i.test(r.grindSub ?? "") ? "MICRONS" : "CLICKS");
    setBrewTime(timeToSeconds(r.time));
  };

  const generateWithAI = async () => {
    if (!aiPrompt.trim() || aiLoading) return;
    Keyboard.dismiss();
    setAiLoading(true);
    setAiError(null);
    try {
      const { recipe } = await askGemini(`Give me a single brew recipe. ${aiPrompt.trim()}`);
      if (recipe) applyRecipe(recipe);
      else setAiError("The AI didn't return a recipe — try describing the brew in more detail.");
    } catch (e) {
      if (__DEV__) console.warn("[BeanX] AI brew generation failed:", e);
      setAiError("Couldn't reach the AI. Check your connection and try again.");
    } finally {
      setAiLoading(false);
    }
  };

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

  const save = () => {
    const brew: BrewConfig = {
      method: method.trim() || "V60",
      technique: technique.trim() || undefined,
      inBeanWeight: numOrUndef(dose),
      outBeanWeight: numOrUndef(yield_),
      waterVolume: numOrUndef(water),
      waterTemp: numOrUndef(temp),
      grindSize: numOrUndef(grind),
      grindSizeUnit: grindUnit,
      bloomTime: numOrUndef(bloom),
      brewTime: numOrUndef(brewTime),
      brewingTool: tool.trim() || undefined,
      difficultyLevel: difficulty || undefined,
    };
    if (isNew) dispatch({ type: "addBrew", id: entry.id, brew });
    else dispatch({ type: "editBrew", id: entry.id, index: idx, brew });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
            <Icon.chevL size={18} color={c.textPrimary} />
          </Pressable>
          <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.semibold }}>{isNew ? "New brew method" : idx === 0 ? "Edit brew" : "Edit method"}</Text>
          <Pressable onPress={save} hitSlop={8} style={{ paddingHorizontal: 14, height: 36, borderRadius: radius.md, backgroundColor: c.accent, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: c.accentOn, fontSize: 14, fontFamily: font.semibold }}>Save</Text>
          </Pressable>
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 14 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Make with AI — describe the cup and let the barista fill the form. */}
            <View style={{ backgroundColor: withAlpha(c.accent, 0.06), borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.3), padding: 14, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon.sparkle color={c.accent} size={13} />
                <Text style={{ fontSize: 10, color: c.accent, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2 }}>Make with AI</Text>
              </View>
              <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular, lineHeight: 18 }}>
                Describe the coffee you want to make and BeanX will dial in a recipe below.
              </Text>
              <TextInput
                value={aiPrompt}
                onChangeText={setAiPrompt}
                placeholder="e.g. A bright, fruity V60 for a light Ethiopian, ~1:16"
                placeholderTextColor={c.textSecondary}
                multiline
                style={{ color: c.textPrimary, fontSize: 14, fontFamily: font.regular, backgroundColor: c.surfaceAlt, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, minHeight: 72, textAlignVertical: "top" }}
              />
              {aiError ? <Text style={{ fontSize: 12, color: c.danger, fontFamily: font.regular }}>{aiError}</Text> : null}
              <Pressable
                onPress={generateWithAI}
                disabled={aiLoading || !aiPrompt.trim()}
                style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 44, borderRadius: radius.md, backgroundColor: c.accent, opacity: aiLoading || !aiPrompt.trim() ? 0.5 : 1 }}
              >
                {aiLoading ? <ActivityIndicator size="small" color={c.accentOn} /> : <Icon.sparkle color={c.accentOn} size={15} />}
                <Text style={{ color: c.accentOn, fontSize: 14, fontFamily: font.semibold }}>{aiLoading ? "Brewing up a recipe…" : "Generate recipe"}</Text>
              </Pressable>
            </View>

            <Card>
              <Field label="Method" value={method} onChange={setMethod} placeholder="e.g. V60" />
              <Field label="Technique" value={technique} onChange={setTechnique} placeholder="e.g. pour-over" />
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Field label="Dose (g)" value={dose} onChange={setDose} placeholder="15" numeric />
                <Field label="Yield (g)" value={yield_} onChange={setYield} placeholder="230" numeric />
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Field label="Water (g)" value={water} onChange={setWater} placeholder="250" numeric />
                <Field label="Temp (°C)" value={temp} onChange={setTemp} placeholder="92" numeric />
              </View>
            </Card>

            <Card>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Field label="Grind" value={grind} onChange={setGrind} placeholder="7" numeric />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 6 }}>Grind unit</Text>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    {UNITS.map((u) => {
                      const active = grindUnit === u;
                      return (
                        <Pressable key={u} onPress={() => setGrindUnit(u)} style={{ flex: 1, paddingVertical: 9, borderRadius: radius.md, alignItems: "center", backgroundColor: active ? withAlpha(c.accent, 0.14) : c.surfaceAlt, borderWidth: HAIRLINE, borderColor: active ? withAlpha(c.accent, 0.5) : c.border }}>
                          <Text style={{ fontSize: 12, color: active ? c.accent : c.textSecondary, fontFamily: font.medium }}>{u === "CLICKS" ? "Clicks" : "Microns"}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Field label="Brew time (sec)" value={brewTime} onChange={setBrewTime} placeholder="195" numeric />
                <Field label="Bloom (sec)" value={bloom} onChange={setBloom} placeholder="45" numeric />
              </View>
              <Field label="Brewing tool" value={tool} onChange={setTool} placeholder="e.g. Hario V60 · 02 ceramic" />
              <View>
                <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, marginBottom: 8 }}>Difficulty</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Pressable key={n} onPress={() => setDifficulty(n)} hitSlop={6}>
                      <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: n <= difficulty ? c.accent : c.border }} />
                    </Pressable>
                  ))}
                </View>
              </View>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
