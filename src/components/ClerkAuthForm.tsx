// Real auth via @clerk/expo. This module imports Clerk's native module at load time, so it must
// only ever be required when CLERK_ENABLED is true (a real publishable key is set AND the app is
// a dev build that compiled Clerk's native code). AuthForm.tsx lazy-requires it behind that flag.
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { useSignIn, useSignUp, useSSO, isClerkAPIResponseError } from "@clerk/expo";
import { AuthShell, CodeStep, ResetPasswordView } from "./AuthShell";

// Turn any error shape into a non-empty, user-facing string. Clerk's Future API returns a
// ClerkError on `res.error` (prefer its user-friendly `longMessage`); thrown values may be a
// legacy ClerkAPIResponseError or a plain Error. Never returns "" (that would look like a
// silent no-op on screen).
function errText(e: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!e) return fallback;
  const anyErr = e as any;
  if (isClerkAPIResponseError(e)) return anyErr.errors?.[0]?.longMessage ?? anyErr.errors?.[0]?.message ?? fallback;
  return anyErr.longMessage || anyErr.message || anyErr.code || fallback;
}

// Guard against a Clerk call that never resolves — otherwise the button sits on "Verifying…"
// forever and the screen looks frozen ("goes nowhere"). Rejects after `ms` so the catch fires.
function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out — check your network and try again.`)), ms)),
  ]);
}

const log = (...a: unknown[]) => console.log("[auth]", ...a);

export function ClerkAuthForm({ mode }: { mode: "signin" | "signup" }) {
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

  // Password-reset flow: "auth" = normal sign-in/up; "forgot" = the reset screens, which have
  // their own two steps ("request" the code → "reset" with code + new password).
  const [view, setView] = useState<"auth" | "forgot">("auth");
  const [resetStep, setResetStep] = useState<"request" | "reset">("request");
  const [newPw, setNewPw] = useState("");

  const goApp = () => router.replace(mode === "signup" ? "/onboarding" : "/(tabs)/brew");

  const onSubmit = async () => {
    setError(null);
    if (mode === "signup" && pw !== pw2) return setError("Passwords don't match.");
    setSubmitting(true);
    try {
      if (mode === "signin") {
        log("signIn.password →", email);
        const res = await withTimeout(signIn.password({ identifier: email, password: pw }), 15000, "Sign in");
        if (res.error) { log("signIn.password error", res.error); return setError(errText(res.error)); }
        const fin = await withTimeout(signIn.finalize(), 15000, "Sign in");
        if (fin.error) { log("signIn.finalize error", fin.error); return setError(errText(fin.error)); }
        log("signIn complete → app");
        goApp();
      } else {
        log("signUp.create →", email);
        const res = await withTimeout(signUp.create({ emailAddress: email, password: pw }), 15000, "Sign up");
        if (res.error) { log("signUp.create error", res.error); return setError(errText(res.error)); }
        log("signUp.sendEmailCode; status =", signUp.status);
        const sent = await withTimeout(signUp.verifications.sendEmailCode(), 15000, "Sending code");
        if (sent.error) { log("sendEmailCode error", sent.error); return setError(errText(sent.error)); }
        log("code sent → verification step");
        setPendingVerification(true);
      }
    } catch (e) {
      log("onSubmit threw", e);
      setError(errText(e));
    } finally {
      setSubmitting(false);
    }
  };

  const onVerify = async () => {
    setError(null);
    const trimmed = code.trim();
    if (!trimmed) return setError("Enter the code from your email.");
    setSubmitting(true);
    try {
      log("verifyEmailCode →", trimmed);
      const res = await withTimeout(signUp.verifications.verifyEmailCode({ code: trimmed }), 15000, "Verifying");
      if (res.error) { log("verifyEmailCode error", res.error); return setError(errText(res.error)); }
      log("verified; signUp.status =", signUp.status);
      // Only finalize when the sign-up has no more requirements. If it does, tell the user which
      // fields Clerk still needs (configured in the Clerk dashboard) instead of hanging silently.
      if (signUp.status === "missing_requirements") {
        const missing = (signUp.missingFields ?? []).join(", ") || "additional information";
        log("missing_requirements", signUp.missingFields);
        return setError(`Almost there — this Clerk instance also requires: ${missing}. Adjust it in the Clerk dashboard, or simplify sign-up to email + password.`);
      }
      const fin = await withTimeout(signUp.finalize(), 15000, "Finishing sign up");
      if (fin.error) { log("finalize error", fin.error); return setError(errText(fin.error)); }
      log("signUp complete → app");
      goApp();
    } catch (e) {
      log("onVerify threw", e);
      setError(errText(e));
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
      log("onOAuth threw", e);
      setError(errText(e));
    }
  };

  // ── Password reset (Clerk Future API: create → sendCode → verifyCode → submitPassword) ──
  const openForgot = () => {
    setError(null);
    setNewPw("");
    setCode("");
    setResetStep("request");
    setView("forgot");
  };

  const backToSignIn = () => {
    setError(null);
    setView("auth");
  };

  const onSendResetCode = async () => {
    setError(null);
    if (!email.trim()) return setError("Enter your email first.");
    setSubmitting(true);
    try {
      // Establish which account we're resetting, then send the reset code to its email.
      log("reset: signIn.create →", email);
      const created = await withTimeout(signIn.create({ identifier: email.trim() }), 15000, "Finding your account");
      if (created.error) { log("reset create error", created.error); return setError(errText(created.error)); }
      const sent = await withTimeout(signIn.resetPasswordEmailCode.sendCode(), 15000, "Sending reset code");
      if (sent.error) { log("reset sendCode error", sent.error); return setError(errText(sent.error)); }
      log("reset code sent → reset step");
      setResetStep("reset");
    } catch (e) {
      log("onSendResetCode threw", e);
      setError(errText(e));
    } finally {
      setSubmitting(false);
    }
  };

  const onResetPassword = async () => {
    setError(null);
    const trimmed = code.trim();
    if (!trimmed) return setError("Enter the code from your email.");
    if (newPw.length < 8) return setError("New password must be at least 8 characters.");
    setSubmitting(true);
    try {
      log("reset: verifyCode →", trimmed);
      const ver = await withTimeout(signIn.resetPasswordEmailCode.verifyCode({ code: trimmed }), 15000, "Verifying");
      if (ver.error) { log("reset verifyCode error", ver.error); return setError(errText(ver.error)); }
      log("reset: submitPassword; status =", signIn.status);
      const done = await withTimeout(signIn.resetPasswordEmailCode.submitPassword({ password: newPw }), 15000, "Updating password");
      if (done.error) { log("reset submitPassword error", done.error); return setError(errText(done.error)); }
      const fin = await withTimeout(signIn.finalize(), 15000, "Signing you in");
      if (fin.error) { log("reset finalize error", fin.error); return setError(errText(fin.error)); }
      log("reset complete → app");
      router.replace("/(tabs)/brew");
    } catch (e) {
      log("onResetPassword threw", e);
      setError(errText(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (view === "forgot") {
    return (
      <ResetPasswordView
        step={resetStep}
        email={email}
        setEmail={setEmail}
        code={code}
        setCode={setCode}
        newPw={newPw}
        setNewPw={setNewPw}
        onSendCode={onSendResetCode}
        onReset={onResetPassword}
        onBack={backToSignIn}
        submitting={submitting}
        error={error}
      />
    );
  }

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
      onForgot={mode === "signin" ? openForgot : undefined}
    />
  );
}
