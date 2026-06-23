// The BeanX share card — a "note across the bar". A self-contained, on-brand artifact
// of a dialed-in recipe (coffee identity + brew readout grid + the brewer's own note),
// quietly attributed to BeanX. This is what the user admires before tapping Share; it is
// shared craft, never a feed object — no counts, no metrics, no applause.
import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, tracking, withAlpha } from "../ds/tokens";
import { Icon } from "./coffeeIcons";
import { BeanXMark } from "../ds/icons";
import { Entry, BrewConfig, ROAST_LABEL, brewRatio, formatDuration } from "../data";

// One cell of the signature readout grid: accent icon, micro-label, value, optional sub.
function ReadoutCell({ icon, label, value, sub }: { icon: keyof typeof Icon; label: string; value: string; sub?: string }) {
  const { c } = useTheme();
  const IconComp = Icon[icon] as (p: { color?: string; size?: number }) => React.ReactElement;
  return (
    <View
      style={{
        width: "33.333%",
        backgroundColor: c.surfaceAlt,
        paddingHorizontal: 10,
        paddingTop: 10,
        paddingBottom: 9,
        borderRightWidth: HAIRLINE,
        borderBottomWidth: HAIRLINE,
        borderColor: c.border,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 5 }}>
        <IconComp color={c.accent} size={12} />
        <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: 0.6 }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 15, color: c.textPrimary, fontFamily: font.semibold, fontVariant: ["tabular-nums"] }} numberOfLines={1}>
        {value}
      </Text>
      {sub ? (
        <Text style={{ fontSize: 9, color: c.textSecondary, fontFamily: font.regular, marginTop: 2 }} numberOfLines={1}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

export function ShareCard({ entry, brew, includeNote = true }: { entry: Entry; brew: BrewConfig; includeNote?: boolean }) {
  const { c } = useTheme();
  const roast = entry.roastProfile ? ROAST_LABEL[entry.roastProfile] : undefined;
  const place = entry.type === "origin" ? entry.origin : entry.cafe;
  const ratio = brewRatio(brew);
  const showNote = includeNote && !!entry.notes?.trim();

  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.lg,
        borderWidth: HAIRLINE,
        borderColor: c.border,
        padding: 22,
        gap: 18,
        // The single sanctioned "Lift" shadow — this card is a hero artifact lifted off the stone.
        shadowColor: "#141416",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
    >
      {/* Quiet attribution — mark + wordmark, with a hairline under it */}
      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <BeanXMark size={18} color={c.accent} seam={c.surface} />
            <Text style={{ fontFamily: font.semibold, fontSize: 14, letterSpacing: -0.3, color: c.textPrimary }}>
              bean<Text style={{ color: c.accent }}>x</Text>
            </Text>
          </View>
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, textTransform: "uppercase", letterSpacing: tracking.label }}>
            {entry.source === "AI" ? "AI recipe" : "Brewer's recipe"}
          </Text>
        </View>
        <View style={{ height: HAIRLINE, backgroundColor: c.border }} />
      </View>

      {/* Coffee identity */}
      <View style={{ gap: 8 }}>
        <Text style={{ fontFamily: font.display, fontSize: 28, lineHeight: 32, color: c.textPrimary }}>{entry.bean}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <Icon.location color={c.textSecondary} size={12} />
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.regular }}>
            {place ?? "—"}
            {roast ? ` · ${roast} roast` : ""}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 2, marginTop: 2 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Icon.star key={n} color={n <= entry.rating ? c.accent : c.border} size={14} filled />
          ))}
        </View>
      </View>

      {/* Flavor tags — data dots, the only other color */}
      {entry.tags.length > 0 ? (
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {entry.tags.map((t, i) => (
            <View
              key={t}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                height: 26,
                paddingHorizontal: 11,
                backgroundColor: c.surfaceAlt,
                borderWidth: HAIRLINE,
                borderColor: c.border,
                borderRadius: radius.full,
              }}
            >
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.data[i % c.data.length] }} />
              <Text style={{ fontFamily: font.medium, fontSize: 13, color: c.textPrimary }}>{t}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* The signature readout grid */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", borderTopWidth: HAIRLINE, borderLeftWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.md, overflow: "hidden" }}>
        <ReadoutCell icon="method" label="Method" value={brew.method} sub={brew.technique?.toLowerCase()} />
        <ReadoutCell icon="scale" label="Dose" value={brew.inBeanWeight ? `${brew.inBeanWeight}g` : "—"} sub={brew.outBeanWeight ? `→ ${brew.outBeanWeight}g` : undefined} />
        <ReadoutCell icon="drop" label="Water" value={brew.waterVolume ? `${brew.waterVolume}g` : "—"} sub={ratio} />
        <ReadoutCell icon="flame" label="Temp" value={brew.waterTemp ? `${brew.waterTemp}°C` : "—"} />
        <ReadoutCell
          icon="grind"
          label="Grind"
          value={brew.grindSize != null ? `${brew.grindSize}${brew.grindSizeUnit === "MICRONS" ? " µm" : ""}` : "—"}
          sub={brew.grindSizeUnit === "MICRONS" ? "microns" : brew.grindSizeUnit === "CLICKS" ? "clicks" : undefined}
        />
        <ReadoutCell icon="clock" label="Time" value={formatDuration(brew.brewTime)} sub={brew.bloomTime ? `bloom ${formatDuration(brew.bloomTime)}` : undefined} />
      </View>

      {/* The brewer's own note — the human voice, in the serif italic */}
      {showNote ? (
        <View style={{ gap: 10 }}>
          <View style={{ height: HAIRLINE, backgroundColor: c.border }} />
          <Text style={{ fontFamily: font.displayItalic, fontSize: 16, lineHeight: 23, color: c.textPrimary }}>
            &ldquo;{entry.notes.trim()}&rdquo;
          </Text>
        </View>
      ) : null}

      {/* Quiet footer attribution */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <View style={{ height: 5, width: 5, borderRadius: 3, backgroundColor: withAlpha(c.accent, 0.9) }} />
        <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium }}>Dialed in with BeanX</Text>
      </View>
    </View>
  );
}
