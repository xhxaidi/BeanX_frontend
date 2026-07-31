// Clerk provider + auth-gate routing. This module imports @clerk/expo (and its token cache),
// which load Clerk's native modules at import time — so it must only be require()'d when
// CLERK_ENABLED is true. _layout.tsx lazy-requires ClerkAuthProvider behind that flag.
import React, { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { CLERK_PUBLISHABLE_KEY } from "./clerk";
import { setTokenGetter } from "./api";
import { useStore } from "../state/store";

// Required for Clerk SSO (Apple/Google): lets the OAuth browser redirect finalize the session.
WebBrowser.maybeCompleteAuthSession();

// Bridges Clerk auth into the app: (1) registers getToken so lib/api.ts attaches the bearer
// token to backend calls, (2) gates routing — signed-out users go to sign-in, signed-in users
// are bounced out of the auth screens.
function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const { actions } = useStore();

  useEffect(() => {
    setTokenGetter(() => getToken());
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    const inAuthScreen = segments[0] === "sign-in" || segments[0] === "sign-up";
    if (!isSignedIn && !inAuthScreen) router.replace("/sign-in");
    else if (isSignedIn && inAuthScreen) router.replace("/(tabs)/brew");
  }, [isLoaded, isSignedIn, segments, router]);

  // Once signed in, load the user's entries from the backend (this first authed request also
  // creates their User row server-side).
  useEffect(() => {
    if (isLoaded && isSignedIn) actions.loadEntries();
  }, [isLoaded, isSignedIn, actions]);

  return <>{children}</>;
}

export function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY!} tokenCache={tokenCache}>
      <AuthGate>{children}</AuthGate>
    </ClerkProvider>
  );
}
