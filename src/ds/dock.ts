import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Bottom space needed to clear the tab bar / dock.
// iOS Native Tabs float a Liquid Glass dock over content and only report the home
// indicator in safe-area insets, so scroll content and bottom bars get hidden behind
// it — add the dock's height. Android uses an in-flow tab bar that reserves its own
// space, so no extra padding is needed there.
export function useDockInset() {
  const insets = useSafeAreaInsets();
  return Platform.OS === "ios" ? insets.bottom + 56 : 0;
}
