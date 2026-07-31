// Base / web fallback map layer — stylized SVG world map.
// Metro uses this on web and any non-native platform (and TypeScript resolves
// the import here); PassportMap.native.tsx overrides it on iOS/Android with the
// real react-native-maps map (which itself falls back to this when maps aren't available).
import React from "react";
import { WorldMapFallback } from "./WorldMapFallback";
import { MapPin } from "../data";

export function PassportMap({
  pins,
  onSelect,
}: {
  pins: MapPin[];
  onSelect: (p: MapPin) => void;
  // Accepted for API parity with the native map; unused by the SVG fallback.
  setParentScrollEnabled?: (enabled: boolean) => void;
  focus?: { lat: number; lng: number; delta: number; ts: number } | null;
}) {
  return <WorldMapFallback pins={pins} onSelect={onSelect} />;
}
