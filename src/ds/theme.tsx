// Theme context — holds the active light/dark palette and a toggle.
// Mirrors the design system's [data-theme] switch (Cherry → Ember warm shift).
import React, { createContext, useContext, useMemo, useState } from "react";
import { LIGHT, DARK, Palette } from "./tokens";

type ThemeValue = {
  dark: boolean;
  toggle: (next?: boolean) => void;
  c: Palette;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const value = useMemo<ThemeValue>(
    () => ({
      dark,
      toggle: (next) => setDark((d) => (typeof next === "boolean" ? next : !d)),
      c: dark ? DARK : LIGHT,
    }),
    [dark]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
