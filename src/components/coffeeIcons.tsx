// Original BeanX coffee icon set + method glyphs + map/radar, on react-native-svg.
// Colors are passed in (icons) or pulled from the active theme (map/radar).
import React from "react";
import Svg, { Path, Circle, Rect, Line, Polygon, G, Text as SvgText } from "react-native-svg";
import { useTheme } from "../ds/theme";
import { font, withAlpha } from "../ds/tokens";

type IconProps = { color?: string; size?: number };

export const Icon = {
  coffee: ({ color = "currentColor", size = 20 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M3 7h11v5a4 4 0 01-4 4H7a4 4 0 01-4-4V7z" stroke={color} strokeWidth={1.4} />
      <Path d="M14 9h2a2 2 0 012 2v1a2 2 0 01-2 2h-2" stroke={color} strokeWidth={1.4} />
      <Path d="M6 3v2M9 3v2M12 3v2" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  ),
  book: ({ color = "currentColor", size = 20 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M3 4.5A1.5 1.5 0 014.5 3H16v13H5a2 2 0 00-2 2V4.5z" stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M3 18a2 2 0 012-2h11" stroke={color} strokeWidth={1.4} />
      <Path d="M7 7h6M7 10h4" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  ),
  compass: ({ color = "currentColor", size = 20 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Circle cx={10} cy={10} r={7.5} stroke={color} strokeWidth={1.4} />
      <Path d="M13.5 6.5L11 11l-4.5 2.5L9 9l4.5-2.5z" fill={color} />
    </Svg>
  ),
  camera: ({ color = "currentColor", size = 20 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M3 6.5A1.5 1.5 0 014.5 5h2l1-1.5h5l1 1.5h2A1.5 1.5 0 0117 6.5v8a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 14.5v-8z" stroke={color} strokeWidth={1.4} />
      <Circle cx={10} cy={10.5} r={3} stroke={color} strokeWidth={1.4} />
    </Svg>
  ),
  send: ({ color = "currentColor", size = 18 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Path d="M2 9L16 2l-3 14-3.5-5.5L2 9z" stroke={color} strokeWidth={1.4} strokeLinejoin="round" fill={color} fillOpacity={0.15} />
    </Svg>
  ),
  share: ({ color = "currentColor", size = 18 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Path d="M9 11.5V2M6.3 4.7L9 2l2.7 2.7" stroke={color} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M5.5 7.5H4A1.5 1.5 0 002.5 9v5.5A1.5 1.5 0 004 16h10a1.5 1.5 0 001.5-1.5V9A1.5 1.5 0 0014 7.5h-1.5" stroke={color} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  search: ({ color = "currentColor", size = 18 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Circle cx={8} cy={8} r={5.5} stroke={color} strokeWidth={1.4} />
      <Path d="M12 12l4 4" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  ),
  star: ({ color = "currentColor", size = 12, filled = true }: IconProps & { filled?: boolean }) => (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path d="M6 1l1.5 3.2 3.5.5-2.5 2.4.6 3.4L6 8.9 2.9 10.5l.6-3.4L1 4.7l3.5-.5L6 1z" fill={filled ? color : "none"} stroke={color} strokeWidth={1} strokeLinejoin="round" />
    </Svg>
  ),
  chevR: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M5 3l4 4-4 4" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  chevL: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M9 3l-4 4 4 4" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  plus: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M7 2v10M2 7h10" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  ),
  check: ({ color = "currentColor", size = 12 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path d="M2 6.5l2.5 2.5L10 3" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  sparkle: ({ color = "currentColor", size = 12 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path d="M6 1v3M6 8v3M1 6h3M8 6h3M2.5 2.5l2 2M7.5 7.5l2 2M9.5 2.5l-2 2M4.5 7.5l-2 2" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  ),
  flame: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M7 1s3 3 3 6.5S8.5 13 7 13 4 11 4 7.5C4 6 5 5 5 5s0 2 1 2 1-1 1-2 0-4 0-4z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
    </Svg>
  ),
  drop: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M7 1s4 4.5 4 8a4 4 0 01-8 0c0-3.5 4-8 4-8z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
    </Svg>
  ),
  clock: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Circle cx={7} cy={7} r={5.5} stroke={color} strokeWidth={1.3} />
      <Path d="M7 4v3.2l2 1.3" stroke={color} strokeWidth={1.3} strokeLinecap="round" />
    </Svg>
  ),
  scale: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Rect x={2} y={3} width={10} height={9} rx={1.5} stroke={color} strokeWidth={1.3} />
      <Path d="M7 3V1.5" stroke={color} strokeWidth={1.3} strokeLinecap="round" />
      <Circle cx={7} cy={7.5} r={1.3} fill={color} />
    </Svg>
  ),
  grind: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Circle cx={7} cy={7} r={5.5} stroke={color} strokeWidth={1.3} />
      <Path d="M7 3.5v7M3.5 7h7M4.7 4.7l4.6 4.6M4.7 9.3l4.6-4.6" stroke={color} strokeWidth={1} />
    </Svg>
  ),
  method: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M3 2h8l-1 4a3 3 0 01-6 0L3 2z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
      <Path d="M6 9v2.5h-2v1h6v-1h-2V9" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
    </Svg>
  ),
  trash: ({ color = "currentColor", size = 14 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M2.5 3.5h9M5 3.5V2.5h4v1M3.5 3.5l.6 8a1 1 0 001 .9h3.8a1 1 0 001-.9l.6-8" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6 6v4M8 6v4" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  ),
  location: ({ color = "currentColor", size = 12 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path d="M6 1a4 4 0 014 4c0 3-4 6-4 6S2 8 2 5a4 4 0 014-4z" stroke={color} strokeWidth={1.2} />
      <Circle cx={6} cy={5} r={1.4} fill={color} />
    </Svg>
  ),
  calendar: ({ color = "currentColor", size = 12 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Rect x={1.5} y={2.5} width={9} height={8} rx={1} stroke={color} strokeWidth={1.2} />
      <Path d="M1.5 5h9M4 1.5v2M8 1.5v2" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  ),
  filter: ({ color = "currentColor", size = 16 }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path d="M2 4h12M4 8h8M6 12h4" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  ),
};

// Brew-method line glyphs used in Explore.
export function MethodGlyph({ name, color, size = 22 }: { name: string; color: string; size?: number }) {
  if (name === "v60")
    return (
      <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
        <Path d="M5 5h12l-5 9h-2z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d="M10 17v2h2v-2" stroke={color} strokeWidth={1.3} />
      </Svg>
    );
  if (name === "french")
    return (
      <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
        <Rect x={6} y={3} width={10} height={16} rx={1} stroke={color} strokeWidth={1.3} />
        <Path d="M6 7h10M11 3v2" stroke={color} strokeWidth={1.3} />
      </Svg>
    );
  if (name === "aero")
    return (
      <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
        <Rect x={8} y={3} width={6} height={14} rx={0.5} stroke={color} strokeWidth={1.3} />
        <Path d="M8 17h6l-1 2h-4z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d="M11 3v-1" stroke={color} strokeWidth={1.3} />
      </Svg>
    );
  if (name === "moka")
    return (
      <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
        <Path d="M7 3h8l-1 7h-6z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d="M7 10h8v8a1 1 0 01-1 1H8a1 1 0 01-1-1z" stroke={color} strokeWidth={1.3} />
        <Path d="M15 12l2-1v3" stroke={color} strokeWidth={1.3} strokeLinecap="round" />
      </Svg>
    );
  if (name === "chemex")
    return (
      <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
        <Path d="M7 3h8l-3 6v4l3 6H7l3-6V9z" stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d="M9 10h4" stroke={color} strokeWidth={1.3} />
      </Svg>
    );
  return null;
}

// Stylized world basemap, themed.
export function WorldMap() {
  const { c } = useTheme();
  return (
    <Svg viewBox="0 0 320 230" width="100%" height="100%" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* ocean — faint slate tint so water reads distinctly from land */}
      <Rect x={0} y={0} width={320} height={230} fill={c.surfaceAlt} />
      <Rect x={0} y={0} width={320} height={230} fill={withAlpha(c.data[1], 0.08)} />
      {[30, 70, 115, 160, 200].map((y) => (
        <Line key={`h${y}`} x1={0} y1={y} x2={320} y2={y} stroke={withAlpha(c.textSecondary, 0.12)} strokeWidth={0.5} />
      ))}
      {[40, 80, 120, 160, 200, 240, 280].map((x) => (
        <Line key={`v${x}`} x1={x} y1={0} x2={x} y2={230} stroke={withAlpha(c.textSecondary, 0.12)} strokeWidth={0.5} />
      ))}
      {/* land — clearly contrasting fill + stroke in both themes */}
      <G fill={withAlpha(c.textSecondary, 0.28)} stroke={withAlpha(c.textSecondary, 0.5)} strokeWidth={0.75}>
        <Path d="M30 40 L80 35 L95 70 L85 120 L55 130 L35 100 Z" />
        <Path d="M75 130 L100 130 L95 180 L75 195 L68 165 Z" />
        <Path d="M145 45 L180 40 L185 75 L155 80 Z" />
        <Path d="M150 90 L185 85 L195 140 L170 170 L155 140 Z" />
        <Path d="M190 40 L280 35 L290 85 L260 110 L210 100 L195 75 Z" />
        <Path d="M245 140 L285 135 L290 165 L255 170 Z" />
      </G>
    </Svg>
  );
}

// Radar chart of flavor profile (Stats tab), themed with the accent.
export function FlavorRadar() {
  const { c } = useTheme();
  const axes = ["Acidity", "Body", "Sweetness", "Bitter", "Floral", "Fruity"];
  const values = [0.8, 0.6, 0.75, 0.3, 0.7, 0.85];
  const cx = 90;
  const cy = 90;
  const r = 68;
  const N = axes.length;
  const pt = (i: number, v: number): [number, number] => {
    const a = (Math.PI * 2 * i) / N - Math.PI / 2;
    return [cx + Math.cos(a) * r * v, cy + Math.sin(a) * r * v];
  };
  const poly = values.map((v, i) => pt(i, v).join(",")).join(" ");
  return (
    <Svg width={180} height={180} viewBox="0 0 180 180">
      {[0.33, 0.66, 1].map((s) => (
        <Polygon key={s} fill="none" stroke={c.border} strokeWidth={0.6} points={axes.map((_, i) => pt(i, s).join(",")).join(" ")} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <Line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={c.border} strokeWidth={0.6} />;
      })}
      <Polygon points={poly} fill={c.accent} fillOpacity={0.18} stroke={c.accent} strokeWidth={1.2} />
      {values.map((v, i) => {
        const [x, y] = pt(i, v);
        return <Circle key={i} cx={x} cy={y} r={2.5} fill={c.accent} />;
      })}
      {axes.map((name, i) => {
        const [x, y] = pt(i, 1.16);
        return (
          <SvgText key={name} x={x} y={y} fontSize={9} fill={c.textSecondary} fontFamily={font.regular} textAnchor="middle">
            {name}
          </SvgText>
        );
      })}
    </Svg>
  );
}
