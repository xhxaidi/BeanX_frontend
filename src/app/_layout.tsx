import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  Fraunces_400Regular_Italic,
  Fraunces_500Medium,
} from "@expo-google-fonts/fraunces";
import { ThemeProvider, useTheme } from "../ds/theme";
import { StoreProvider } from "../state/store";
import { CLERK_ENABLED } from "../lib/clerk";

// Gated require: when Clerk is disabled, ../lib/clerkAuth (and therefore @clerk/expo + its native
// modules) is never evaluated, so the app runs standalone on legacy auth without needing Clerk's
// native code compiled into the dev build.
const ClerkAuthProvider: React.ComponentType<{
  children: React.ReactNode;
}> | null = CLERK_ENABLED ? require("../lib/clerkAuth").ClerkAuthProvider : null;

function Nav() {
  const { c, dark } = useTheme();
  return (
    <>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="coffee/[id]" />
        <Stack.Screen
          name="share/[id]"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="brew-guide" />
        <Stack.Screen
          name="camera"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
      </Stack>
    </>
  );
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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StoreProvider>
            {CLERK_ENABLED && ClerkAuthProvider ? (
              <ClerkAuthProvider>
                <Nav />
              </ClerkAuthProvider>
            ) : (
              <Nav />
            )}
          </StoreProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
