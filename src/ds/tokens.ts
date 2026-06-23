// BeanX design-system tokens — ported from the project's CSS custom properties.
// Light is the default; dark warm-shifts the accent (Cherry → Ember).

export type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentStrong: string;
  accentOn: string;
  success: string;
  successBg: string;
  danger: string;
  data: [string, string, string, string, string];
  dataMuted: string;
};

export const LIGHT: Palette = {
  bg: "#F5F5F3",
  surface: "#FFFFFF",
  surfaceAlt: "#FAFAF8",
  textPrimary: "#1A1A1C",
  textSecondary: "#6E6E70",
  border: "#E7E6E3",
  accent: "#E11D29", // Cherry
  accentStrong: "#B81620",
  accentOn: "#FFFFFF",
  success: "#0E7A58",
  successBg: "#E7F4EF",
  danger: "#C2333A",
  data: ["#E11D29", "#5E80AE", "#D6A35B", "#5DA088", "#8C74BC"], // Cherry, Slate, Honey, Sage, Mauve
  dataMuted: "#E6E5E1",
};

export const DARK: Palette = {
  bg: "#141416",
  surface: "#1F1F22",
  surfaceAlt: "#27272B",
  textPrimary: "#F2F2F0",
  textSecondary: "#9A9A9D",
  border: "#2C2C30",
  accent: "#FF6A2B", // Ember
  accentStrong: "#FF7E47",
  accentOn: "#2A1206",
  success: "#4FC79E",
  successBg: "#16352A",
  danger: "#E26168",
  data: ["#FF6A2B", "#6E91C0", "#E0B069", "#6FB59A", "#9D85CE"],
  dataMuted: "#34343A",
};

// Spacing (4px base)
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

// Radii
export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 22,
  full: 999,
} as const;

// Hairline border width — the BeanX signature
export const HAIRLINE = 1; // 1px reads as a crisp hairline on device; design uses 0.5–1px

// Font families — must match the faces loaded in _layout.tsx
export const font = {
  display: "Fraunces_500Medium",
  displayItalic: "Fraunces_400Regular_Italic",
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
} as const;

// Type scale (px)
export const type = {
  display: 32,
  heading: 22,
  title: 16,
  body: 16,
  bodySm: 14,
  label: 12,
  data: 16,
} as const;

export const tracking = {
  label: 0.96, // ~0.08em at 12px
};

// Add an alpha channel to a #rrggbb hex (for the design's color-mix usages).
export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
