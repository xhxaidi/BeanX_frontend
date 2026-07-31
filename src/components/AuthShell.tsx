// Presentational auth UI shared by both auth variants (legacy + Clerk). No @clerk/expo import
// lives here, so this module — and anything that only needs it — is safe to load even when
// Clerk's native module isn't in the binary (standalone / legacy-auth mode).
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, withAlpha, tracking } from "../ds/tokens";
import { Button, Switch } from "../ds/components";
import { BeanXMark, BeanXLogo } from "../ds/icons";
import { ItalicAccent } from "./coffeeUI";

export function Field({ label, value, onChange, secure = false, keyboardType }: { label: string; value: string; onChange: (v: string) => void; secure?: boolean; keyboardType?: "email-address" | "number-pad" }) {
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
        keyboardType={keyboardType}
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

// Shared presentational shell. All behavior comes in via props so both variants look identical.
export type ShellProps = {
  mode: "signin" | "signup";
  email: string;
  setEmail: (v: string) => void;
  pw: string;
  setPw: (v: string) => void;
  pw2: string;
  setPw2: (v: string) => void;
  onSubmit: () => void;
  submitting?: boolean;
  error?: string | null;
  onApple?: () => void;
  onGoogle?: () => void;
  // Only wired by the Clerk variant (real password reset). When present on the sign-in screen,
  // a "Forgot password?" link is shown. Legacy auth omits it.
  onForgot?: () => void;
};

export function AuthShell({ mode, email, setEmail, pw, setPw, pw2, setPw2, onSubmit, submitting, error, onApple, onGoogle, onForgot }: ShellProps) {
  const { c, dark, toggle } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 }}>
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <Switch checked={dark} onChange={(v) => toggle(v)} accessibilityLabel="Dark theme" />
          </View>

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
            <BeanXLogo height={26} textPrimary={c.textPrimary} accent={c.accent} markSeam={c.accentOn} showMark={false} />
          </View>

          <Text style={{ fontSize: 26, color: c.textPrimary, fontFamily: font.display, textAlign: "center", marginBottom: 6 }}>
            {mode === "signin" ? <>Welcome <ItalicAccent>back</ItalicAccent></> : <>Create <ItalicAccent>your</ItalicAccent> account</>}
          </Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", marginBottom: 24 }}>
            {mode === "signin" ? "Pick up where you left your last cup" : "Start your coffee passport today"}
          </Text>

          <Field label="Email" value={email} onChange={setEmail} keyboardType="email-address" />
          <Field label="Password" value={pw} onChange={setPw} secure />
          {mode === "signup" ? <Field label="Confirm password" value={pw2} onChange={setPw2} secure /> : null}

          {mode === "signin" && onForgot ? (
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 2, marginBottom: 2 }}>
              <Pressable onPress={onForgot} hitSlop={8}>
                <Text style={{ fontSize: 13, color: c.accent, fontFamily: font.semibold }}>Forgot password?</Text>
              </Pressable>
            </View>
          ) : null}

          {error ? (
            <Text style={{ color: c.danger, fontSize: 12, fontFamily: font.medium, marginBottom: 6, paddingLeft: 2 }}>{error}</Text>
          ) : null}

          <View style={{ height: 6 }} />
          <Button variant="primary" size="lg" fullWidth onPress={onSubmit} disabled={submitting}>
            {submitting ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </Button>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 18 }}>
            <View style={{ flex: 1, height: HAIRLINE, backgroundColor: c.border }} />
            <Text style={{ color: c.textSecondary, fontSize: 11, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase" }}>or</Text>
            <View style={{ flex: 1, height: HAIRLINE, backgroundColor: c.border }} />
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button variant="secondary" fullWidth style={{ flex: 1 }} onPress={onApple}>
              Apple
            </Button>
            <Button variant="secondary" fullWidth style={{ flex: 1 }} onPress={onGoogle}>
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

// Minimal email-verification code step (Clerk sign-up requires it when email codes are on).
export function CodeStep({ code, setCode, onVerify, submitting, error }: { code: string; setCode: (v: string) => void; onVerify: () => void; submitting: boolean; error: string | null }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 48, gap: 8 }}>
          <Text style={{ fontSize: 26, color: c.textPrimary, fontFamily: font.display, textAlign: "center" }}>
            Check your <ItalicAccent>email</ItalicAccent>
          </Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", marginBottom: 20 }}>
            Enter the 6-digit code we just sent you.
          </Text>
          <Field label="Verification code" value={code} onChange={setCode} keyboardType="number-pad" />
          {error ? <Text style={{ color: c.danger, fontSize: 12, fontFamily: font.medium, paddingLeft: 2 }}>{error}</Text> : null}
          <View style={{ height: 6 }} />
          <Button variant="primary" size="lg" fullWidth onPress={onVerify} disabled={submitting}>
            {submitting ? "Verifying…" : "Verify"}
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}

// Password reset UI. Two steps in one screen driven by `step`:
//   "request" — enter email, we send a reset code.
//   "reset"   — enter the code + a new password, we set it and sign in.
// Presentational only; the Clerk calls live in ClerkAuthForm.
export function ResetPasswordView({
  step,
  email,
  setEmail,
  code,
  setCode,
  newPw,
  setNewPw,
  onSendCode,
  onReset,
  onBack,
  submitting,
  error,
}: {
  step: "request" | "reset";
  email: string;
  setEmail: (v: string) => void;
  code: string;
  setCode: (v: string) => void;
  newPw: string;
  setNewPw: (v: string) => void;
  onSendCode: () => void;
  onReset: () => void;
  onBack: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 48, gap: 8 }}>
          <Text style={{ fontSize: 26, color: c.textPrimary, fontFamily: font.display, textAlign: "center" }}>
            Reset your <ItalicAccent>password</ItalicAccent>
          </Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", marginBottom: 20 }}>
            {step === "request"
              ? "Enter your email and we'll send a reset code."
              : "Enter the code we emailed you and choose a new password."}
          </Text>

          {step === "request" ? (
            <Field label="Email" value={email} onChange={setEmail} keyboardType="email-address" />
          ) : (
            <>
              <Field label="Verification code" value={code} onChange={setCode} keyboardType="number-pad" />
              <Field label="New password" value={newPw} onChange={setNewPw} secure />
            </>
          )}

          {error ? <Text style={{ color: c.danger, fontSize: 12, fontFamily: font.medium, paddingLeft: 2 }}>{error}</Text> : null}

          <View style={{ height: 6 }} />
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={step === "request" ? onSendCode : onReset}
            disabled={submitting}
          >
            {submitting ? "Please wait…" : step === "request" ? "Send reset code" : "Reset password"}
          </Button>

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 16 }}>
            <Pressable onPress={onBack} hitSlop={8}>
              <Text style={{ fontSize: 13, color: c.accent, fontFamily: font.semibold }}>Back to sign in</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
