import React from "react";
import { View, Text, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";
import { NativeTabs, Icon as TabIcon, Label } from "expo-router/unstable-native-tabs";
import { useTheme } from "../../ds/theme";
import { font, HAIRLINE } from "../../ds/tokens";
import { Icon } from "../../components/coffeeIcons";

type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (e: { type: "tabPress"; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
};

const META: Record<string, { label: string; icon: (p: { color?: string; size?: number }) => React.ReactElement }> = {
  brew: { label: "Brew", icon: Icon.coffee },
  passport: { label: "Passport", icon: Icon.book },
  explore: { label: "Explore", icon: Icon.compass },
};

// Android / fallback: a solid custom dock with the app's icons (Native Tabs renders
// incompletely in Android Expo Go, so we use a plain JS tab bar there).
function JsTabBar({ state, navigation }: TabBarProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: c.surface,
        borderTopWidth: HAIRLINE,
        borderTopColor: c.border,
        paddingTop: 8,
        paddingHorizontal: 12,
        paddingBottom: Math.max(insets.bottom, 10),
      }}
    >
      {state.routes.map((route, i) => {
        const meta = META[route.name];
        if (!meta) return null;
        const active = state.index === i;
        const onPress = () => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!active && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={{ flex: 1, alignItems: "center", paddingVertical: 6, gap: 3 }}>
            {meta.icon({ color: active ? c.accent : c.textSecondary, size: 22 })}
            <Text style={{ fontSize: 11, fontFamily: font.semibold, color: active ? c.accent : c.textSecondary }}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function AndroidTabs() {
  const { c } = useTheme();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true, sceneStyle: { backgroundColor: c.bg } }} tabBar={(props) => <JsTabBar {...props} />}>
      <Tabs.Screen name="brew" />
      <Tabs.Screen name="passport" />
      <Tabs.Screen name="explore" />
    </Tabs>
  );
}

// iOS: real native tab bar — Liquid Glass on iOS 26. SF Symbols render reliably in
// the native bar (VectorIcon did not). Android uses its own JS tab bar, so SF Symbols
// being iOS-only is fine here.
function IosNativeTabs() {
  const { c } = useTheme();
  return (
    <NativeTabs tintColor={c.accent}>
      <NativeTabs.Trigger name="brew">
        <TabIcon sf={{ default: "cup.and.saucer", selected: "cup.and.saucer.fill" }} />
        <Label>Brew</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="passport">
        <TabIcon sf={{ default: "book", selected: "book.fill" }} />
        <Label>Passport</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore">
        <TabIcon sf={{ default: "safari", selected: "safari.fill" }} />
        <Label>Explore</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

export default function TabsLayout() {
  return Platform.OS === "ios" ? <IosNativeTabs /> : <AndroidTabs />;
}
