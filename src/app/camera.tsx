import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Animated, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, withAlpha } from "../ds/tokens";
import { Button } from "../ds/components";
import { BeanXMark } from "../ds/icons";
import { Icon } from "../components/coffeeIcons";
import { useStore } from "../state/store";

function Viewfinder({ scanning, accent }: { scanning: boolean; accent: string }) {
  const sweep = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 1400, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(sweep, { toValue: 0, duration: 1400, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);
  const translateY = sweep.interpolate({ inputRange: [0, 1], outputRange: [-110, 110] });
  return (
    <View style={{ width: 240, height: 240, alignItems: "center", justifyContent: "center" }}>
      {[
        { top: 0, left: 0, t: true, l: true },
        { top: 0, right: 0, t: true, l: false },
        { bottom: 0, left: 0, t: false, l: true },
        { bottom: 0, right: 0, t: false, l: false },
      ].map((p, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            top: p.top,
            left: p.left,
            right: p.right,
            bottom: p.bottom,
            width: 36,
            height: 36,
            borderTopWidth: p.t ? 2.5 : 0,
            borderBottomWidth: !p.t ? 2.5 : 0,
            borderLeftWidth: p.l ? 2.5 : 0,
            borderRightWidth: !p.l ? 2.5 : 0,
            borderColor: accent,
            borderTopLeftRadius: p.t && p.l ? 10 : 0,
            borderTopRightRadius: p.t && !p.l ? 10 : 0,
            borderBottomLeftRadius: !p.t && p.l ? 10 : 0,
            borderBottomRightRadius: !p.t && !p.l ? 10 : 0,
          }}
        />
      ))}
      {scanning ? <Animated.View style={{ position: "absolute", left: 16, right: 16, height: 2, backgroundColor: accent, transform: [{ translateY }] }} /> : null}
    </View>
  );
}

export default function CameraScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const { dispatch } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<"idle" | "scanning">("idle");

  const capture = () => {
    setPhase("scanning");
    dispatch({ type: "typing", on: true });
    setTimeout(() => {
      dispatch({ type: "typing", on: false });
      // Adds the scan card + a prompt to pick a brew method. The recipe card is
      // generated back on the Brew screen once the user chooses a method.
      dispatch({ type: "scan" });
      router.back();
    }, 1100);
  };

  if (!permission) return <View style={{ flex: 1, backgroundColor: "#000" }} />;

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1, padding: 24, justifyContent: "center", alignItems: "center", gap: 16 }}>
          <View style={{ width: 72, height: 72, borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.4), alignItems: "center", justifyContent: "center" }}>
            <Icon.camera color={c.accent} size={34} />
          </View>
          <Text style={{ fontSize: 22, color: c.textPrimary, fontFamily: font.display, textAlign: "center" }}>Camera access</Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, lineHeight: 20, textAlign: "center", maxWidth: 280 }}>
            BeanX needs your camera to scan coffee packets and read their roast, origin and flavor notes.
          </Text>
          <Button variant="primary" size="lg" onPress={requestPermission}>
            Enable camera
          </Button>
          <Pressable onPress={() => router.back()}>
            <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.medium }}>Not now</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView style={{ flex: 1 }} facing="back" />
      <SafeAreaView style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <BeanXMark size={22} color={c.accent} seam="#FFFFFF" />
            <Text style={{ color: "#fff", fontFamily: font.semibold, fontSize: 14 }}>Scan beans</Text>
          </View>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={{ color: "#fff", fontSize: 22, fontFamily: font.regular }}>×</Text>
          </Pressable>
        </View>

        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Viewfinder scanning={phase === "scanning"} accent={c.accent} />
        </View>

        <View style={{ alignItems: "center", paddingBottom: 36, gap: 16 }}>
          <Text style={{ color: "rgba(255,255,255,0.85)", fontFamily: font.regular, fontSize: 13, textAlign: "center", maxWidth: 260 }}>
            {phase === "scanning" ? "Reading packet — roast, origin & notes…" : "Point at a coffee packet, then tap to scan"}
          </Text>
          <Pressable onPress={capture} disabled={phase !== "idle"} style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: "rgba(255,255,255,0.9)", alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: phase === "idle" ? "#fff" : c.accent }} />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
