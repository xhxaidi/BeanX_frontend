// Sign in / sign up — re-skinned on the design system.
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, withAlpha, tracking } from "../ds/tokens";
import { Button, Switch } from "../ds/components";
import { BeanXMark, BeanXLogo } from "../ds/icons";
import { ItalicAccent } from "./coffeeUI";

function Field({ label, value, onChange, secure = false }: { label: string; value: string; onChange: (v: string) => void; secure?: boolean }) {
  const { c } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase", marginBottom: 5, paddingLeft: 2 }}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        secureTextEntry={secure}
        autoCapitalize="none"
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholderTextColor={c.textSecondary}
        style={{
          paddingVertical: 12,
          paddingHorizontal: 14,
          backgroundColor: c.surface,
          borderWidth: HAIRLINE,
          borderColor: focus ? c.accent : c.border,
          borderRadius: radius.md,
          color: c.textPrimary,
          fontSize: 15,
          fontFamily: font.regular,
        }}
      />
    </View>
  );
}

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const { c, dark, toggle } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState("sam@beanx.co");
  const [pw, setPw] = useState("password");
  const [pw2, setPw2] = useState("");

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 }}>
          {/* theme toggle top-right */}
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <Switch checked={dark} onChange={(v) => toggle(v)} accessibilityLabel="Dark theme" />
          </View>

          {/* Logo */}
          <View style={{ alignItems: "center", gap: 14, marginTop: 16, marginBottom: 36 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: radius.xl,
                backgroundColor: c.surface,
                borderWidth: HAIRLINE,
                borderColor: withAlpha(c.accent, 0.4),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BeanXMark size={36} color={c.accent} seam={c.accentOn} />
            </View>
            <View style={{ alignItems: "center" }}>
              <BeanXLogo height={26} textPrimary={c.textPrimary} accent={c.accent} markSeam={c.accentOn} />
              <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 6 }}>Your AI coffee guide</Text>
            </View>
          </View>

          <Text style={{ fontSize: 26, color: c.textPrimary, fontFamily: font.display, textAlign: "center", marginBottom: 6 }}>
            {mode === "signin" ? <>Welcome <ItalicAccent>back</ItalicAccent></> : <>Create <ItalicAccent>your</ItalicAccent> account</>}
          </Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", marginBottom: 24 }}>
            {mode === "signin" ? "Pick up where you left your last cup" : "Start your coffee passport today"}
          </Text>

          <Field label="Email" value={email} onChange={setEmail} />
          <Field label="Password" value={pw} onChange={setPw} secure />
          {mode === "signup" ? <Field label="Confirm password" value={pw2} onChange={setPw2} secure /> : null}

          <View style={{ height: 6 }} />
          <Button variant="primary" size="lg" fullWidth onPress={() => router.replace("/onboarding")}>
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>

          {/* Divider */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 18 }}>
            <View style={{ flex: 1, height: HAIRLINE, backgroundColor: c.border }} />
            <Text style={{ color: c.textSecondary, fontSize: 11, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase" }}>or</Text>
            <View style={{ flex: 1, height: HAIRLINE, backgroundColor: c.border }} />
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button variant="secondary" fullWidth style={{ flex: 1 }}>
              Apple
            </Button>
            <Button variant="secondary" fullWidth style={{ flex: 1 }}>
              Google
            </Button>
          </View>

          <View style={{ flex: 1 }} />

          <View style={{ flexDirection: "row", justifyContent: "center" }}>
            <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular }}>{mode === "signin" ? "No account? " : "Already have one? "}</Text>
            <Pressable onPress={() => router.replace(mode === "signin" ? "/sign-up" : "/sign-in")}>
              <Text style={{ fontSize: 13, color: c.accent, fontFamily: font.semibold }}>{mode === "signin" ? "Create account" : "Sign in"}</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
