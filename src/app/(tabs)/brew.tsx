import React, { useRef, useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../../ds/tokens";
import { Icon } from "../../components/coffeeIcons";
import { AppHeader, UserBubble, AIBubble, BeanScanCard, RecipeCard, ChatInput, ItalicAccent } from "../../components/coffeeUI";
import { RECIPE, answerFor } from "../../data";
import { useStore } from "../../state/store";
import { askGemini, type RecipeData } from "../../lib/gemini";
import { useDockInset } from "../../ds/dock";

// Map a Gemini recipe into the 6 fixed RecipeCard cells (stable labels + icons).
function recipeToCells(r: RecipeData) {
  return [
    { label: "Method", value: r.method, sub: r.methodSub, icon: "method" },
    { label: "Dose", value: r.dose, sub: r.doseSub, icon: "scale" },
    { label: "Water", value: r.water, sub: r.waterSub, icon: "drop" },
    { label: "Temp", value: r.temp, sub: r.tempSub, icon: "flame" },
    { label: "Grind", value: r.grind, sub: r.grindSub, icon: "grind" },
    { label: "Time", value: r.time, sub: r.timeSub, icon: "clock" },
  ] as const;
}

const BREW_METHODS = ["V60", "Aeropress", "French press", "Moka", "Chemex", "Espresso"];

// Shown after a scan — the user picks a method before the recipe is generated.
function MethodPicker({ onPick }: { onPick: (m: string) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", paddingLeft: 34, marginTop: 2 }}>
      {BREW_METHODS.map((m) => (
        <Pressable key={m} onPress={() => onPick(m)} style={{ paddingVertical: 8, paddingHorizontal: 13, borderRadius: radius.full, backgroundColor: withAlpha(c.accent, 0.1), borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.4) }}>
          <Text style={{ color: c.accent, fontSize: 13, fontFamily: font.medium }}>{m}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function BrewEmpty({ onScan }: { onScan: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 32, paddingHorizontal: 16 }}>
      <Pressable
        onPress={onScan}
        style={{
          width: 108,
          height: 108,
          borderRadius: 54,
          backgroundColor: withAlpha(c.accent, 0.1),
          borderWidth: HAIRLINE,
          borderColor: withAlpha(c.accent, 0.4),
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 20,
        }}
      >
        <View style={{ position: "absolute", top: -8, left: -8, right: -8, bottom: -8, borderRadius: 62, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.3), borderStyle: "dashed" }} />
        <Icon.camera color={c.accent} size={36} />
      </Pressable>
      <Text style={{ fontSize: 26, color: c.textPrimary, fontFamily: font.display, marginBottom: 8, textAlign: "center" }}>
        Scan <ItalicAccent>your</ItalicAccent> beans
      </Text>
      <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, lineHeight: 19, textAlign: "center", maxWidth: 264 }}>
        BeanX reads the <Text style={{ color: c.textPrimary }}>roast</Text>, <Text style={{ color: c.textPrimary }}>origin</Text> &{" "}
        <Text style={{ color: c.textPrimary }}>flavor notes</Text> from your packet, then brews you the perfect cup.
      </Text>
    </View>
  );
}

export default function BrewScreen() {
  const { c } = useTheme();
  const { state, dispatch, actions } = useStore();
  const router = useRouter();
  const dockPad = useDockInset();
  const [input, setInput] = useState("");
  const scrollRef = useRef<ScrollView>(null);
  const scrollEnd = () => requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Track the keyboard so the input sits above the dock when idle, and right above
  // the keyboard when typing (drop the dock padding while the keyboard is up).
  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const show = Keyboard.addListener(showEvt, () => {
      setKeyboardOpen(true);
      scrollEnd();
    });
    const hide = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const ask = async (q: string) => {
    const history = state.messages;
    dispatch({ type: "user", text: q });
    dispatch({ type: "typing", on: true });
    scrollEnd();
    try {
      const { reply, recipe } = await askGemini(q, history);
      dispatch({ type: "aiText", text: reply });
      if (recipe) dispatch({ type: "recipe", recipe });
    } catch (e) {
      // Network/key failure — fall back to a canned reply so the chat never breaks.
      if (__DEV__) console.warn("[BeanX] Gemini request failed:", e);
      dispatch({ type: "aiText", text: answerFor(q) });
    } finally {
      dispatch({ type: "typing", on: false });
      scrollEnd();
    }
  };

  const send = () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    ask(q);
  };

  // User picked a brew method after a scan — generate a recipe for that method.
  const pickMethod = async (method: string) => {
    const history = state.messages;
    dispatch({ type: "user", text: `Brew it with ${method}` });
    dispatch({ type: "typing", on: true });
    scrollEnd();
    try {
      const { reply, recipe } = await askGemini(`I scanned light-roast Ethiopian Yirgacheffe Konga beans. Give me a ${method} recipe dialed in for them.`, history);
      dispatch({ type: "aiText", text: reply });
      dispatch({ type: "recipe", recipe });
    } catch (e) {
      if (__DEV__) console.warn("[BeanX] method recipe failed:", e);
      dispatch({ type: "recipe" });
    } finally {
      dispatch({ type: "typing", on: false });
      scrollEnd();
    }
  };

  const goScan = () => router.push("/camera");
  const goBrewGuide = () => router.push("/brew-guide");
  const hasRecipe = state.messages.some((m) => m.type === "recipe");

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <AppHeader />
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{ gap: 10, paddingHorizontal: 14, paddingTop: 4, paddingBottom: 14, flexGrow: state.messages.length === 0 ? 1 : undefined }}
            onContentSizeChange={scrollEnd}
            keyboardShouldPersistTaps="handled"
          >
            {state.messages.length === 0 ? <BrewEmpty onScan={goScan} /> : null}

            {state.messages.map((m, i) => {
              if (m.type === "user") return <UserBubble key={i}>{m.text}</UserBubble>;
              if (m.type === "ai") return <AIBubble key={i}>{m.text}</AIBubble>;
              if (m.type === "scan") return <BeanScanCard key={i} bean="Yirgacheffe Konga" origin="Ethiopia · 1,950m" roast="Light" flavors={["Jasmine", "Bergamot", "Peach", "Honey"]} />;
              if (m.type === "methodPicker") return hasRecipe ? null : <MethodPicker key={i} onPick={pickMethod} />;
              if (m.type === "recipe") {
                const r = m.recipe;
                return (
                  <RecipeCard
                    key={i}
                    name={r?.name ?? RECIPE.name}
                    blurb={r?.blurb ?? RECIPE.blurb}
                    cells={r ? recipeToCells(r) : RECIPE.cells}
                    saved={state.savedRecipe}
                    onSave={() => actions.saveEntry()}
                    onBrew={goBrewGuide}
                  />
                );
              }
              return null;
            })}

            {state.typing ? <AIBubble typing /> : null}

            {hasRecipe && !state.typing ? (
              <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", paddingLeft: 34, marginTop: 2 }}>
                {["Why 88°C?", "Show alternative method", "Grind finer?"].map((q) => (
                  <Pressable key={q} onPress={() => ask(q)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border }}>
                    <Text style={{ color: c.textSecondary, fontSize: 11, fontFamily: font.regular }}>{q}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </ScrollView>

          {/* Above the dock when idle; rises just above the keyboard when typing. */}
          <View style={{ paddingBottom: keyboardOpen ? 0 : dockPad }}>
            <ChatInput value={input} onChange={setInput} onSend={send} onScan={goScan} scanHinted={state.messages.length === 0} />
          </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
