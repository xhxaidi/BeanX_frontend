// Sign in / sign up. Two implementations behind one export, chosen by CLERK_ENABLED (a stable
// module constant, so the branch never changes between renders):
//   • ClerkAuthForm  — real auth via @clerk/expo (email+password, email-code verification on
//     sign-up, Apple/Google via SSO). Active once a real publishable key is set.
//   • LegacyAuthForm — the original placeholder that just routes to onboarding. Keeps the app
//     runnable standalone until Clerk is configured.
// Both render the same AuthShell so the UI is identical.
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useSignIn, useSignUp, useSSO, isClerkAPIResponseError } from "@clerk/expo";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, withAlpha, tracking } from "../ds/tokens";
import { Button, Switch } from "../ds/components";
import { BeanXMark, BeanXLogo } from "../ds/icons";
import { ItalicAccent } from "./coffeeUI";
import { CLERK_ENABLED } from "../lib/clerk";

function Field({ label, value, onChange, secure = false, keyboardType }: { label: string; value: string; onChange: (v: string) => void; secure?: boolean; keyboardType?: "email-address" | "number-pad" }) {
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
type ShellProps = {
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
};

function AuthShell({ mode, email, setEmail, pw, setPw, pw2, setPw2, onSubmit, submitting, error, onApple, onGoogle }: ShellProps) {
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
function CodeStep({ code, setCode, onVerify, submitting, error }: { code: string; setCode: (v: string) => void; onVerify: () => void; submitting: boolean; error: string | null }) {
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

function clerkError(e: unknown): string {
  if (isClerkAPIResponseError(e)) return e.errors[0]?.message ?? "Something went wrong.";
  return "Something went wrong. Please try again.";
}

// Real auth via Clerk.
function ClerkAuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  // @clerk/expo exposes Clerk's Future API: signIn/signUp are *FutureResource objects whose
  // methods return { error } (they don't throw), and finalize() sets the active session.
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goApp = () => router.replace(mode === "signup" ? "/onboarding" : "/(tabs)/brew");

  const onSubmit = async () => {
    setError(null);
    if (mode === "signup" && pw !== pw2) return setError("Passwords don't match.");
    setSubmitting(true);
    try {
      if (mode === "signin") {
        const res = await signIn.password({ identifier: email, password: pw });
        if (res.error) return setError(res.error.message);
        const fin = await signIn.finalize();
        if (fin.error) return setError(fin.error.message);
        goApp();
      } else {
        const res = await signUp.create({ emailAddress: email, password: pw });
        if (res.error) return setError(res.error.message);
        const sent = await signUp.verifications.sendEmailCode();
        if (sent.error) return setError(sent.error.message);
        setPendingVerification(true);
      }
    } catch (e) {
      setError(clerkError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const onVerify = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await signUp.verifications.verifyEmailCode({ code });
      if (res.error) return setError(res.error.message);
      const fin = await signUp.finalize();
      if (fin.error) return setError(fin.error.message);
      goApp();
    } catch (e) {
      setError(clerkError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const onOAuth = (strategy: "oauth_apple" | "oauth_google") => async () => {
    setError(null);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({ strategy });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)/brew");
      }
    } catch (e) {
      setError(clerkError(e));
    }
  };

  if (pendingVerification) {
    return <CodeStep code={code} setCode={setCode} onVerify={onVerify} submitting={submitting} error={error} />;
  }

  return (
    <AuthShell
      mode={mode}
      email={email}
      setEmail={setEmail}
      pw={pw}
      setPw={setPw}
      pw2={pw2}
      setPw2={setPw2}
      onSubmit={onSubmit}
      submitting={submitting}
      error={error}
      onApple={onOAuth("oauth_apple")}
      onGoogle={onOAuth("oauth_google")}
    />
  );
}

// Placeholder auth (no Clerk key): mirrors the original behavior — straight to onboarding.
function LegacyAuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("sam@beanx.co");
  const [pw, setPw] = useState("password");
  const [pw2, setPw2] = useState("");
  const goOnboarding = () => router.replace("/onboarding");
  return (
    <AuthShell
      mode={mode}
      email={email}
      setEmail={setEmail}
      pw={pw}
      setPw={setPw}
      pw2={pw2}
      setPw2={setPw2}
      onSubmit={goOnboarding}
      onApple={goOnboarding}
      onGoogle={goOnboarding}
    />
  );
}

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  return CLERK_ENABLED ? <ClerkAuthForm mode={mode} /> : <LegacyAuthForm mode={mode} />;
}
