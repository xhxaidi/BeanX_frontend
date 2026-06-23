// Stylized SVG world map with positioned pins. Used on web, and on native when the
// real react-native-maps map can't render (Expo Go, or Android without a valid
// Google Maps API key) so the Passport map is never blank.
import React from "react";
import { Pressable } from "react-native";
import { useTheme } from "../ds/theme";
import { WorldMap } from "./coffeeIcons";
import { MapPin } from "../data";

export function WorldMapFallback({ pins, onSelect }: { pins: MapPin[]; onSelect: (p: MapPin) => void }) {
  const { c } = useTheme();
  return (
    <>
      <WorldMap />
      {pins.map((p, i) => (
        <Pressable
          key={i}
          onPress={() => onSelect(p)}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
            marginLeft: -5,
            marginTop: -5,
            width: 10,
            height: 10,
            backgroundColor: p.type === "origin" ? c.accent : c.data[3],
            borderRadius: p.type === "origin" ? 6 : 1.5,
          }}
        />
      ))}
    </>
  );
}
