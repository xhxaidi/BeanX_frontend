// Native map layer (iOS/Android) — real react-native-maps with brand markers.
// Requires a development build; Metro resolves this file on native platforms.
// Falls back to the SVG world map when the real map can't render: in Expo Go
// (react-native-maps isn't bundled) or on Android without a real Google Maps API key.
import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import Constants from "expo-constants";
import MapView, { Marker } from "react-native-maps";
import { useTheme } from "../ds/theme";
import { MapPin } from "../data";
import { WorldMapFallback } from "./WorldMapFallback";

// Expo Go doesn't include react-native-maps; Android Google Maps needs a real key.
const IN_EXPO_GO = Constants.executionEnvironment === "storeClient";
const ANDROID_KEY = (Constants.expoConfig as any)?.android?.config?.googleMaps?.apiKey as string | undefined;
const ANDROID_KEY_MISSING = Platform.OS === "android" && (!ANDROID_KEY || ANDROID_KEY.includes("YOUR_"));
const MAPS_UNAVAILABLE = IN_EXPO_GO || ANDROID_KEY_MISSING;

export function PassportMap({
  pins,
  onSelect,
  setParentScrollEnabled,
}: {
  pins: MapPin[];
  onSelect: (p: MapPin) => void;
  setParentScrollEnabled?: (enabled: boolean) => void;
}) {
  const { c, dark } = useTheme();

  if (MAPS_UNAVAILABLE) {
    return <WorldMapFallback pins={pins} onSelect={onSelect} />;
  }

  return (
    // The wrapper listens to touches (without claiming the gesture) so it can
    // freeze the parent ScrollView while the map is panned/zoomed.
    <View
      style={StyleSheet.absoluteFill}
      onTouchStart={() => setParentScrollEnabled?.(false)}
      onTouchEnd={() => setParentScrollEnabled?.(true)}
      onTouchCancel={() => setParentScrollEnabled?.(true)}
    >
      <MapView
        style={StyleSheet.absoluteFill}
        userInterfaceStyle={dark ? "dark" : "light"}
        initialRegion={{ latitude: 20, longitude: 0, latitudeDelta: 120, longitudeDelta: 120 }}
        zoomEnabled
        scrollEnabled
        rotateEnabled={false}
        pitchEnabled={false}
      >
        {pins.map((p, i) => (
          <Marker key={i} coordinate={{ latitude: p.lat, longitude: p.lng }} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} onPress={() => onSelect(p)}>
            <View
              style={{
                width: 16,
                height: 16,
                borderRadius: p.type === "origin" ? 8 : 3,
                backgroundColor: p.type === "origin" ? c.accent : c.data[3],
                borderWidth: 2,
                borderColor: "#fff",
              }}
            />
          </Marker>
        ))}
      </MapView>
    </View>
  );
}
