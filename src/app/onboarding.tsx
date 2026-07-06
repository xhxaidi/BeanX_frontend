import React, { useRef, useState } from "react";
import { View, Text, Pressable, FlatList, useWindowDimensions, type NativeSyntheticEvent, type NativeScrollEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../ds/tokens";
import { Button, Badge } from "../ds/components";
import { BeanXLogo } from "../ds/icons";
import { Icon, WorldMap } from "../components/coffeeIcons";
import { ItalicAccent } from "../components/coffeeUI";

const STEPS = [
  { title: "Scan your beans", sub: "Point your camera at a coffee packet. BeanX reads origin, roast and flavor profile in seconds.", illus: "scan" },
  { title: "Get AI brew recipes", sub: "Tailored by mood, time of day and the beans you have. Tweak and ask follow-ups.", illus: "recipe" },
  { title: "Build your passport", sub: "Every cup you brew is logged to a map + stats dashboard. Watch your palate grow.", illus: "map" },
] as const;

function Illus({ kind }: { kind: string }) {
  const { c } = useTheme();
  if (kind === "scan") {
    return (
      <View style={{ width: 180, height: 180, borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
        {[
          { top: 14, left: 14, t: true, l: true },
          { top: 14, right: 14, t: true, l: false },
          { bottom: 14, left: 14, t: false, l: true },
          { bottom: 14, right: 14, t: false, l: false },
        ].map((p, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              top: p.top,
              left: p.left,
              right: p.right,
              bottom: p.bottom,
              width: 24,
              height: 24,
              borderTopWidth: p.t ? 2 : 0,
              borderBottomWidth: !p.t ? 2 : 0,
              borderLeftWidth: p.l ? 2 : 0,
              borderRightWidth: !p.l ? 2 : 0,
              borderColor: c.accent,
            }}
          />
        ))}
        <Icon.camera color={c.accent} size={44} />
      </View>
    );
  }
  if (kind === "recipe") {
    return (
      <View style={{ width: 220, height: 180, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>
        <Badge tone="accent" icon={<Icon.sparkle size={10} />}>
          AI generated
        </Badge>
        <Text style={{ fontSize: 16, color: c.textPrimary, fontFamily: font.display, marginTop: 10, marginBottom: 10 }}>Morning Clarity · V60</Text>
        <View style={{ flexDirection: "row", borderRadius: radius.sm, overflow: "hidden", borderWidth: HAIRLINE, borderColor: c.border }}>
          {[
            ["15g", "Dose"],
            ["250g", "Water"],
            ["88°C", "Temp"],
          ].map(([v, l], i) => (
            <View key={l} style={{ flex: 1, backgroundColor: c.surfaceAlt, paddingVertical: 8, paddingHorizontal: 8, borderRightWidth: i < 2 ? HAIRLINE : 0, borderColor: c.border }}>
              <Text style={{ fontSize: 8, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6 }}>{l}</Text>
              <Text style={{ fontSize: 13, color: c.textPrimary, fontFamily: font.semibold }}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }
  const dots = [
    { x: 60, y: 45, origin: true },
    { x: 26, y: 58, origin: true },
    { x: 55, y: 32, origin: false },
    { x: 80, y: 48, origin: false },
    { x: 38, y: 70, origin: true },
  ];
  return (
    <View style={{ width: 200, height: 180, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, overflow: "hidden" }}>
      <WorldMap />
      {dots.map((p, i) => (
        <View
          key={i}
          style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, marginLeft: -4, marginTop: -4, width: 8, height: 8, backgroundColor: p.origin ? c.accent : c.data[3], borderRadius: p.origin ? 4 : 1 }}
        />
      ))}
    </View>
  );
}

function Page({ step, width }: { step: (typeof STEPS)[number]; width: number }) {
  const { c } = useTheme();
  const words = step.title.split(" ");
  return (
    <View style={{ width, flex: 1, justifyContent: "center", alignItems: "center", gap: 24, paddingHorizontal: 24 }}>
      <Illus kind={step.illus} />
      <View style={{ alignItems: "center" }}>
        <Text style={{ fontSize: 30, color: c.textPrimary, fontFamily: font.display, marginBottom: 10, textAlign: "center" }}>
          {words.slice(0, -1).join(" ")} <ItalicAccent>{words[words.length - 1]}</ItalicAccent>
        </Text>
        <Text style={{ fontSize: 14, color: c.textSecondary, fontFamily: font.regular, lineHeight: 21, textAlign: "center", maxWidth: 280 }}>{step.sub}</Text>
      </View>
    </View>
  );
}

export default function Onboarding() {
  const { c } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [idx, setIdx] = useState(0);
  const listRef = useRef<FlatList>(null);
  const done = () => router.replace("/(tabs)/brew");

  const goTo = (next: number) => {
    listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    setIdx(next);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== idx) setIdx(next);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: 16, paddingBottom: 24 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20, paddingHorizontal: 24 }}>
            <BeanXLogo height={20} textPrimary={c.textPrimary} accent={c.accent} markSeam={c.accentOn} />
            <Pressable onPress={done}>
              <Text style={{ color: c.textSecondary, fontFamily: font.regular, fontSize: 13 }}>Skip</Text>
            </Pressable>
          </View>

          <FlatList
            ref={listRef}
            data={STEPS}
            keyExtractor={(item) => item.illus}
            renderItem={({ item }) => <Page step={item} width={width} />}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScroll}
            style={{ flex: 1 }}
          />

          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 24, marginBottom: 22 }}>
            {STEPS.map((_, i) => (
              <View key={i} style={{ width: i === idx ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === idx ? c.accent : c.border }} />
            ))}
          </View>

          <View style={{ paddingHorizontal: 24 }}>
            <Button variant="primary" size="lg" fullWidth onPress={() => (idx === STEPS.length - 1 ? done() : goTo(idx + 1))}>
              {idx === STEPS.length - 1 ? "Get started" : "Next"}
            </Button>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
