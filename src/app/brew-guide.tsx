import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, tracking } from "../ds/tokens";
import { Badge, Button } from "../ds/components";
import { Icon } from "../components/coffeeIcons";

// Step-by-step V60 instruction, tuned to the scanned recipe (Yirgacheffe · 88°C).
const STEPS = [
  { t: "Bloom", s: "0:00 – 0:45", water: "45 g", note: "Pour in spirals, let it breathe." },
  { t: "First pour", s: "0:45 – 1:30", water: "150 g", note: "Steady center pour to 150 g total." },
  { t: "Second pour", s: "1:30 – 2:15", water: "250 g", note: "Top up to 250 g, keep the bed even." },
  { t: "Drawdown", s: "2:15 – 3:15", water: "—", note: "Let it finish. Give the cup a swirl." },
];

function Readout({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
        {icon}
        <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase" }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 22, color: c.textPrimary, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{value}</Text>
    </View>
  );
}

export default function BrewGuide() {
  const { c } = useTheme();
  const router = useRouter();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          {/* Header */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}
            >
              <Icon.chevL size={18} color={c.textPrimary} />
            </Pressable>
            <View>
              <Text style={{ fontFamily: font.semibold, fontSize: 16, color: c.textPrimary }}>V60 · Yirgacheffe Konga</Text>
              <Text style={{ fontFamily: font.regular, fontSize: 12, color: c.textSecondary }}>15 g in · 250 g out · 1:16.7</Text>
            </View>
          </View>

          {/* Progress */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
            {STEPS.map((_, k) => (
              <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: k <= i ? c.accent : c.dataMuted }} />
            ))}
          </View>

          {/* Step card */}
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 18, marginBottom: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: font.medium, fontSize: 12, letterSpacing: tracking.label, textTransform: "uppercase", color: c.textSecondary }}>
                Step {i + 1} of {STEPS.length}
              </Text>
              <Badge tone="neutral" icon={<Icon.clock size={13} />}>
                {step.s}
              </Badge>
            </View>
            <Text style={{ fontFamily: font.display, fontSize: 34, color: c.textPrimary, marginTop: 10, marginBottom: 6 }}>{step.t}</Text>
            <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: c.textPrimary }}>{step.note}</Text>
          </View>

          {/* Readouts */}
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Readout icon={<Icon.drop size={16} color={c.data[1]} />} label="Water" value={step.water} />
            <Readout icon={<Icon.flame size={16} color={c.data[2]} />} label="Temp" value="88 °C" />
          </View>

          <View style={{ flex: 1 }} />

          {/* Nav */}
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Button variant="secondary" disabled={i === 0} onPress={() => setI(Math.max(0, i - 1))}>
              Back
            </Button>
            {last ? (
              <Button variant="primary" fullWidth style={{ flex: 1 }} leadingIcon={<Icon.check size={16} />} onPress={() => router.back()}>
                Finish &amp; rate
              </Button>
            ) : (
              <Button variant="primary" fullWidth style={{ flex: 1 }} trailingIcon={<Icon.chevR size={16} />} onPress={() => setI(i + 1)}>
                Next step
              </Button>
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
