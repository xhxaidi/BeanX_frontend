import React, { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { Fraunces_400Regular_Italic, Fraunces_500Medium } from "@expo-google-fonts/fraunces";
import * as WebBrowser from "expo-web-browser";
import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { ThemeProvider, useTheme } from "../ds/theme";
import { StoreProvider } from "../state/store";
import { CLERK_ENABLED, CLERK_PUBLISHABLE_KEY } from "../lib/clerk";
import { setTokenGetter } from "../lib/api";

// Required for Clerk SSO (Apple/Google): lets the OAuth browser redirect finalize the session.
WebBrowser.maybeCompleteAuthSession();

function Nav() {
  const { c, dark } = useTheme();
  return (
    <>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="coffee/[id]" />
        <Stack.Screen name="share/[id]" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="brew-guide" />
        <Stack.Screen name="camera" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
    </>
  );
}

// Bridges Clerk auth into the app: (1) registers getToken so lib/api.ts attaches the bearer
// token to backend calls, (2) gates routing — signed-out users go to sign-in, signed-in users
// are bounced out of the auth screens. Only mounted when Clerk is enabled.
function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    setTokenGetter(() => getToken());
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    const inAuthScreen = segments[0] === "sign-in" || segments[0] === "sign-up";
    if (!isSignedIn && !inAuthScreen) router.replace("/sign-in");
    else if (isSignedIn && inAuthScreen) router.replace("/(tabs)/brew");
  }, [isLoaded, isSignedIn, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Fraunces_500Medium,
    Fraunces_400Regular_Italic,
  });

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: "#F5F5F3" }} />;
  }

  // Standalone (no Clerk key yet): app runs as before with the legacy auth screens.
  const tree = (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StoreProvider>
            {CLERK_ENABLED ? (
              <AuthGate>
                <Nav />
              </AuthGate>
            ) : (
              <Nav />
            )}
          </StoreProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );

  if (!CLERK_ENABLED) return tree;

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY!} tokenCache={tokenCache}>
      {tree}
    </ClerkProvider>
  );
}
