// Sign in / sign up. Two implementations behind one export, chosen by CLERK_ENABLED (a stable
// module constant, so the branch never changes between renders):
//   • ClerkAuthForm  — real auth via @clerk/expo. Lives in ./ClerkAuthForm and is only
//     require()'d when CLERK_ENABLED is true, because that module loads Clerk's native code at
//     import time (it crashes if the native module isn't compiled into the running dev build).
//   • LegacyAuthForm — the original placeholder that just routes to onboarding. Keeps the app
//     runnable standalone (Expo Go or a build without Clerk) until a real key is configured.
// Both render the same AuthShell so the UI is identical.
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { AuthShell } from "./AuthShell";
import { CLERK_ENABLED } from "../lib/clerk";

// Gated require: when Clerk is disabled, @clerk/expo is never evaluated, so its native module is
// never looked up and the standalone app can't crash on a missing "ClerkExpo" module.
const ClerkAuthForm: React.ComponentType<{ mode: "signin" | "signup" }> | null = CLERK_ENABLED
  ? require("./ClerkAuthForm").ClerkAuthForm
  : null;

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
  return CLERK_ENABLED && ClerkAuthForm ? <ClerkAuthForm mode={mode} /> : <LegacyAuthForm mode={mode} />;
}
