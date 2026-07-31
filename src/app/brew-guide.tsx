// Brew session — a live, per-recipe brewing flow in three phases:
//   overview → the recipe's numbers + step plan + "Start brewing"
//   brewing  → one running stopwatch drives auto-advancing steps (generated per method,
//              parameterized by the entry's own dose/water/temp/bloom/brew times)
//   done     → total vs target, the timestamp log, "Log this brew" → POST /brew-log (stats).
// Opened via /brew-guide?id=<entryId>&brew=<methodIndex>; with no params it runs the
// default V60 recipe so the chat's recipe card still works.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, Vibration, AccessibilityInfo, Animated, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Svg, { Line as SvgLine, Path as SvgPath, Text as SvgText } from "react-native-svg";
import { useTheme } from "../ds/theme";
import { font, radius, HAIRLINE, tracking, withAlpha } from "../ds/tokens";
import { Badge, Button } from "../ds/components";
import { Icon } from "../components/coffeeIcons";
import { useStore } from "../state/store";
import { apiEnabled } from "../lib/api";
import { logBrew, type BrewLogStep } from "../lib/passport";
import { methodForBrew, type BrewConfig, type Entry } from "../data";

// Always m:ss — the session clock and step windows must never flip between "45s" and "1:38".
const mmss = (secs: number) => {
  const s = Math.max(0, Math.round(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// ── Recipe resolution ────────────────────────────────────────────────────────

type Recipe = {
  bean: string;
  method: string;
  technique?: string;
  dose?: number; // g in
  water?: number; // g total
  temp?: number; // °C
  grind?: string; // "7 clicks"
  bloomSec: number;
  totalSec: number;
  passportId?: string;
};

const METHOD_DEFAULTS: Record<string, { bloom: number; total: number }> = {
  "v60": { bloom: 45, total: 195 },
  "chemex": { bloom: 45, total: 270 },
  "aeropress": { bloom: 0, total: 150 },
  "french-press": { bloom: 0, total: 300 },
  "moka-pot": { bloom: 0, total: 300 },
};

// The entry's primary brew lives in flat fields; extras in entry.brews (same split as coffee/[id]).
function brewAt(e: Entry, index: number): BrewConfig {
  if (index === 0) {
    return {
      method: e.brewMethod ?? e.method,
      technique: e.technique,
      inBeanWeight: e.inBeanWeight,
      outBeanWeight: e.outBeanWeight,
      waterVolume: e.waterVolume,
      waterTemp: e.waterTemp,
      grindSize: e.grindSize,
      grindSizeUnit: e.grindSizeUnit,
      bloomTime: e.bloomTime,
      brewTime: e.brewTime,
      brewingTool: e.brewingTool,
      difficultyLevel: e.difficultyLevel,
    };
  }
  return e.brews?.[index - 1] ?? { method: e.method };
}

function resolveRecipe(entry: Entry | undefined, brewIndex: number): Recipe {
  if (!entry) {
    // Chat recipe-card fallback: the default scanned V60.
    return { bean: "Yirgacheffe Konga", method: "V60", dose: 15, water: 250, temp: 88, grind: "7 clicks", bloomSec: 45, totalSec: 195 };
  }
  const b = brewAt(entry, brewIndex);
  const slug = methodForBrew(b.method)?.slug ?? "v60";
  const d = METHOD_DEFAULTS[slug] ?? METHOD_DEFAULTS["v60"];
  return {
    bean: entry.bean,
    method: b.method || entry.method,
    technique: b.technique,
    dose: b.inBeanWeight,
    water: b.waterVolume,
    temp: b.waterTemp,
    grind: b.grindSize != null ? `${b.grindSize} ${b.grindSizeUnit === "MICRONS" ? "µm" : "clicks"}` : undefined,
    bloomSec: b.bloomTime ?? d.bloom,
    totalSec: b.brewTime ?? d.total,
    passportId: entry.id,
  };
}

// ── Step generation (per method family, parameterized by the recipe) ────────

type SessionStep = { title: string; note: string; start: number; end: number; water?: string };

const g = (n: number) => `${Math.round(n)} g`;

function buildSteps(r: Recipe): SessionStep[] {
  const slug = methodForBrew(r.method)?.slug ?? "v60";
  const total = r.totalSec;
  const water = r.water;
  const bloomWater = r.dose ? Math.round(r.dose * 2.2) : water ? Math.round(water * 0.18) : undefined;

  if (slug === "aeropress") {
    const press = Math.min(30, Math.round(total * 0.2));
    const stir = Math.min(30, Math.round(total * 0.2));
    return [
      { title: "Add water & stir", note: "Pour all the water, stir gently three times.", start: 0, end: stir, water: water ? g(water) : undefined },
      { title: "Steep", note: "Cap it. Let it sit — no touching.", start: stir, end: total - press },
      { title: "Press", note: "Slow, even pressure. Stop at the hiss.", start: total - press, end: total },
    ];
  }
  if (slug === "french-press") {
    const pour = 30;
    const crustAt = Math.min(240, Math.round(total * 0.8));
    return [
      { title: "Pour & steep", note: "All the water in one go, then leave it alone.", start: 0, end: pour, water: water ? g(water) : undefined },
      { title: "Steep", note: "Hands off. The crust is doing the work.", start: pour, end: crustAt },
      { title: "Break the crust", note: "Stir the crust, skim the foam and floaters.", start: crustAt, end: crustAt + 30 },
      { title: "Plunge & pour", note: "Press just below the surface, pour every cup.", start: crustAt + 30, end: total },
    ];
  }
  if (slug === "moka-pot") {
    const flowAt = Math.round(total * 0.6);
    return [
      { title: "On the heat", note: "Low-medium heat, lid open. Patience.", start: 0, end: flowAt },
      { title: "Coffee flowing", note: "Steady honey-colored stream. Lower the heat if it spits.", start: flowAt, end: total - 20 },
      { title: "Kill the heat", note: "At the first gurgle, off the stove. Cool the base.", start: total - 20, end: total },
    ];
  }
  // v60 / chemex / generic pour-over
  const bloom = Math.max(20, r.bloomSec || 45);
  const pourWindow = total - bloom;
  const p1End = bloom + Math.round(pourWindow * 0.35);
  const p2End = bloom + Math.round(pourWindow * 0.6);
  const w1 = water ? Math.round(water * 0.6) : undefined;
  return [
    { title: "Bloom", note: "Pour in spirals, let it breathe.", start: 0, end: bloom, water: bloomWater != null ? g(bloomWater) : undefined },
    { title: "First pour", note: w1 ? `Steady center pour to ${g(w1)} total.` : "Steady center pour.", start: bloom, end: p1End, water: w1 != null ? g(w1) : undefined },
    { title: "Second pour", note: water ? `Top up to ${g(water)}, keep the bed even.` : "Top up, keep the bed even.", start: p1End, end: p2End, water: water != null ? g(water) : undefined },
    { title: "Drawdown", note: "Let it finish. Give the cup a swirl.", start: p2End, end: total },
  ];
}

// ── Dial timer ───────────────────────────────────────────────────────────────
// Radio-tuner-style clock: a fixed needle + band at the dial's equator while the tick
// disc rotates smoothly underneath (one continuous native-driver rotation across the
// whole brew — no per-second jumps; pauses with the session). Minute markers ride the
// disc and pass upright under the needle. Theme colors: cherry-on-stone / ember-on-ink.

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
};
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const s = polar(cx, cy, r, a0);
  const e = polar(cx, cy, r, a1);
  return `M${s.x.toFixed(1)},${s.y.toFixed(1)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0},1 ${e.x.toFixed(1)},${e.y.toFixed(1)}`;
};

function DialTimer({ elapsed, total, running }: { elapsed: number; total: number; running: boolean }) {
  const { c, dark } = useTheme();
  const H = 168;
  const W = 128; // visible slice; the dial's center sits off-canvas left, like a tuner
  const cx = -46;
  const cy = H / 2;
  const A0 = -64; // the brew's full angular span on the disc (degrees)
  const A1 = 64;
  const R = 170; // disc half-size (covers the tick radius)
  const p = Math.min(1, elapsed / total);
  const angleAt = (f: number) => A0 + (A1 - A0) * f;

  // Continuous rotation: animate progress 0→1 over the remaining time whenever the
  // session runs; stop in place on pause. Native driver keeps it at 60fps.
  const anim = useRef(new Animated.Value(p)).current;
  const live = useRef({ elapsed, total });
  live.current = { elapsed, total };
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);
  useEffect(() => {
    if (reduceMotion) return;
    if (running) {
      const now = Math.min(1, live.current.elapsed / live.current.total);
      anim.setValue(now);
      Animated.timing(anim, {
        toValue: 1,
        duration: Math.max(0, live.current.total - live.current.elapsed) * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
    } else {
      anim.stopAnimation();
    }
  }, [running, reduceMotion, anim]);
  // Reduced motion: no continuous spin — the disc snaps with the clock ticks.
  useEffect(() => {
    if (reduceMotion) anim.setValue(p);
  }, [p, reduceMotion, anim]);

  // Disc rotation puts the tick for "now" under the fixed needle at 0°.
  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: [`${-A0}deg`, `${-A1}deg`] });

  // Disc-local geometry (center 0,0 inside the rotating square).
  const ticks = Array.from({ length: 37 }, (_, i) => {
    const f = i / 36;
    const a = angleAt(f);
    return {
      key: i,
      o: polar(0, 0, i % 6 === 0 ? 150 : 144, a),
      inn: polar(0, 0, 128, a),
      passed: f <= p,
      major: i % 6 === 0,
    };
  });
  const minutes = Array.from({ length: Math.floor(total / 60) }, (_, i) => i + 1).map((m) => {
    const f = (m * 60) / total;
    const a = angleAt(f);
    return { m, a, pos: polar(0, 0, 108, a), passed: f <= p };
  });

  // Ghost-digit readout: pad to m:ss and dim the leading zero, tuner-style.
  const t = Math.floor(elapsed);
  const min = Math.floor(t / 60);
  const ghost = min < 10 ? "0" : "";
  const main = `${min}:${String(t % 60).padStart(2, "0")}`;

  return (
    <View style={{ flexDirection: "row", alignItems: "center", height: H, marginBottom: 14 }}>
      <View style={{ width: W, height: H, overflow: "hidden" }}>
        {/* static track behind the disc */}
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
          <SvgPath d={arcPath(cx, cy, 137, A0, A1)} stroke={c.dataMuted} strokeWidth={22} fill="none" opacity={dark ? 0.35 : 0.5} />
        </Svg>

        {/* the rotating tick disc */}
        <Animated.View
          style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, transform: [{ rotate }] }}
        >
          <Svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`}>
            {/* elapsed trail rides the disc */}
            <SvgPath d={arcPath(0, 0, 137, A0, Math.max(A0 + 0.5, angleAt(p)))} stroke={c.accent} strokeWidth={22} fill="none" opacity={0.25} />
            {ticks.map((tk) => (
              <SvgLine
                key={tk.key}
                x1={tk.inn.x}
                y1={tk.inn.y}
                x2={tk.o.x}
                y2={tk.o.y}
                stroke={tk.passed ? c.accent : c.textSecondary}
                strokeWidth={tk.major ? 2 : 1}
                opacity={tk.passed ? 0.95 : 0.35}
              />
            ))}
            {/* minute markers — pre-rotated so each reads upright as it passes the needle */}
            {minutes.map(({ m, a, pos, passed }) => (
              <SvgText
                key={m}
                x={pos.x}
                y={pos.y + 3}
                fontSize={10}
                fontWeight="600"
                fill={passed ? c.textPrimary : c.textSecondary}
                opacity={passed ? 0.9 : 0.55}
                textAnchor="middle"
                transform={`rotate(${a} ${pos.x} ${pos.y})`}
              >
                {m}
              </SvgText>
            ))}
          </Svg>
        </Animated.View>

        {/* fixed needle + band over the disc, at the dial's equator */}
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }} pointerEvents="none">
          <SvgPath d={arcPath(cx, cy, 137, -6.5, 6.5)} stroke={c.accent} strokeWidth={24} fill="none" strokeLinecap="round" />
          <SvgLine x1={cx + 121} y1={cy} x2={cx + 153} y2={cy} stroke={c.accentOn} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      </View>

      <View style={{ flex: 1, paddingLeft: 4 }}>
        {/* status — the reference's REC badge, honest: brewing vs paused */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: running ? c.accent : c.textSecondary }} />
          <Text style={{ fontSize: 10, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase" }}>
            {running ? "Brewing" : "Paused"}
          </Text>
        </View>

        {/* ghost-digit pill */}
        <View style={{ alignSelf: "stretch", backgroundColor: c.surface, borderWidth: HAIRLINE, borderColor: c.border, borderRadius: radius.full ?? 999, paddingVertical: 8, paddingHorizontal: 20, alignItems: "center", flexDirection: "row", justifyContent: "center" }}>
          <Text accessibilityLiveRegion="polite" style={{ fontSize: 52, lineHeight: 60, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>
            <Text style={{ color: withAlpha(c.textPrimary, 0.22) }}>{ghost}</Text>
            <Text style={{ color: running ? c.textPrimary : c.textSecondary }}>{main}</Text>
          </Text>
        </View>

        {/* FM/AM-style footer: elapsed is the live band, target is the other station */}
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12, marginTop: 8, paddingLeft: 6 }}>
          <Text style={{ fontSize: 13, color: c.accent, fontFamily: font.semibold, letterSpacing: 1, textTransform: "uppercase" }}>Elapsed</Text>
          <Text style={{ fontSize: 13, color: c.textSecondary, fontFamily: font.medium, letterSpacing: 1, textTransform: "uppercase", fontVariant: ["tabular-nums"] }}>
            Target {mmss(total)}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ── Shared bits ──────────────────────────────────────────────────────────────

function Readout({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
        {icon}
        <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.medium, letterSpacing: tracking.label, textTransform: "uppercase" }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 22, color: c.textPrimary, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{value}</Text>
      {sub ? <Text style={{ fontSize: 11, color: c.textSecondary, fontFamily: font.regular, marginTop: 2 }}>{sub}</Text> : null}
    </View>
  );
}

function BackHeader({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 36, height: 36, borderRadius: radius.md, borderWidth: HAIRLINE, borderColor: c.border, alignItems: "center", justifyContent: "center" }}>
        <Icon.chevL size={18} color={c.textPrimary} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 16, color: c.textPrimary }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: font.regular, fontSize: 12, color: c.textSecondary }}>{sub}</Text> : null}
      </View>
    </View>
  );
}

// ── Screen ───────────────────────────────────────────────────────────────────

type Phase = "overview" | "brewing" | "done";

export default function BrewSession() {
  const { c } = useTheme();
  const router = useRouter();
  const { id, brew, autostart } = useLocalSearchParams<{ id?: string; brew?: string; autostart?: string }>();
  const { state } = useStore();

  const entry = id ? state.entries.find((e) => e.id === id) : undefined;
  const recipe = useMemo(() => resolveRecipe(entry, Number(brew ?? 0)), [entry, brew]);
  const steps = useMemo(() => buildSteps(recipe), [recipe]);

  const [phase, setPhase] = useState<Phase>("overview");
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<BrewLogStep[]>([]);
  const [logged, setLogged] = useState<"idle" | "saving" | "done" | "offline">("idle");
  const baseRef = useRef(0); // accumulated seconds before the current run
  const startRef = useRef(0); // Date.now() when the current run started
  const stepRef = useRef(0);

  const ratio = recipe.dose && recipe.water ? `1:${(recipe.water / recipe.dose).toFixed(1)}` : undefined;
  const sub = [recipe.dose != null ? `${recipe.dose} g in` : null, recipe.water != null ? `${recipe.water} g out` : null, ratio].filter(Boolean).join(" · ");

  // The single clock. Wall-time based so backgrounding/pausing never drifts.
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const now = baseRef.current + (Date.now() - startRef.current) / 1000;
      setElapsed(now);
      // Auto-advance: record a timestamp the moment the clock crosses into a new step.
      const idx = steps.findIndex((s) => now < s.end);
      const current = idx === -1 ? steps.length - 1 : idx;
      if (current > stepRef.current) {
        stepRef.current = current;
        const s = steps[current];
        setLog((l) => [...l, { label: s.title, at: Math.round(now) }]);
        Vibration.vibrate(30);
        AccessibilityInfo.announceForAccessibility(`${s.title}. ${s.note}`);
      }
      if (now >= recipe.totalSec) finish(now);
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, steps, recipe.totalSec]);

  const start = () => {
    baseRef.current = 0;
    startRef.current = Date.now();
    stepRef.current = 0;
    setElapsed(0);
    setLog([{ label: steps[0].title, at: 0 }]);
    setRunning(true);
    setPhase("brewing");
  };

  // ?autostart=1 skips the overview — used by "Brew again" re-runs.
  useEffect(() => {
    if (autostart === "1") start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = () => {
    baseRef.current = baseRef.current + (Date.now() - startRef.current) / 1000;
    setRunning(false);
  };
  const resume = () => {
    startRef.current = Date.now();
    setRunning(true);
  };

  const finish = (at?: number) => {
    const t = Math.round(at ?? (running ? baseRef.current + (Date.now() - startRef.current) / 1000 : baseRef.current));
    setRunning(false);
    setElapsed(t);
    setLog((l) => (l[l.length - 1]?.label === "Finished" ? l : [...l, { label: "Finished", at: t }]));
    Vibration.vibrate([0, 40, 80, 40]);
    setPhase("done");
  };

  const saveLog = async () => {
    if (!apiEnabled()) return setLogged("offline");
    setLogged("saving");
    try {
      await logBrew({
        passportId: recipe.passportId,
        brewMethod: recipe.method,
        durationSec: Math.round(elapsed),
        targetSec: recipe.totalSec,
        steps: log,
      });
      setLogged("done");
    } catch (e) {
      console.log("[brew] log failed", e);
      setLogged("offline");
    }
  };

  const stepIdx = Math.min(stepRef.current, steps.length - 1);
  const step = steps[stepIdx];

  // ── Overview ───────────────────────────────────────────────────────────────
  if (phase === "overview") {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
            <BackHeader title={`${recipe.method} · ${recipe.bean}`} sub={sub || undefined} onBack={() => router.back()} />
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
              {/* The four numbers that matter */}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Readout icon={<Icon.scale size={15} color={c.data[3]} />} label="Dose" value={recipe.dose != null ? `${recipe.dose} g` : "—"} />
                <Readout icon={<Icon.drop size={15} color={c.data[1]} />} label="Water" value={recipe.water != null ? `${recipe.water} g` : "—"} sub={ratio} />
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Readout icon={<Icon.flame size={15} color={c.data[2]} />} label="Temp" value={recipe.temp != null ? `${recipe.temp} °C` : "—"} />
                <Readout icon={<Icon.grind size={15} color={c.data[0]} />} label="Grind" value={recipe.grind ?? "—"} />
              </View>

              {recipe.technique ? (
                <View style={{ backgroundColor: withAlpha(c.accent, 0.06), borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: withAlpha(c.accent, 0.3), padding: 14 }}>
                  <Text style={{ fontSize: 10, color: c.accent, fontFamily: font.semibold, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 6 }}>Technique</Text>
                  <Text style={{ fontSize: 14, color: c.textPrimary, fontFamily: font.regular, lineHeight: 21 }}>{recipe.technique}</Text>
                </View>
              ) : null}

              {/* The plan */}
              <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, paddingVertical: 6, paddingHorizontal: 16 }}>
                {steps.map((s, i) => (
                  <View key={s.title} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderBottomWidth: i < steps.length - 1 ? HAIRLINE : 0, borderBottomColor: c.border }}>
                    <Text style={{ width: 44, fontSize: 12, color: c.textSecondary, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{mmss(s.start)}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, color: c.textPrimary, fontFamily: font.semibold }}>{s.title}</Text>
                      <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular, marginTop: 1 }}>{s.note}</Text>
                    </View>
                    {s.water ? <Text style={{ fontSize: 12, color: c.accent, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{s.water}</Text> : null}
                  </View>
                ))}
              </View>
            </ScrollView>

            <Button variant="primary" size="lg" fullWidth leadingIcon={<Icon.clock size={16} />} onPress={start}>
              Start brewing
            </Button>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Done ───────────────────────────────────────────────────────────────────
  if (phase === "done") {
    const delta = Math.round(elapsed) - recipe.totalSec;
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
            <BackHeader title="Good cup" sub={`${recipe.method} · ${recipe.bean}`} onBack={() => router.back()} />
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
              <View style={{ alignItems: "center", paddingVertical: 18, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border }}>
                <Text style={{ fontSize: 56, color: c.textPrimary, fontFamily: font.display, lineHeight: 60, fontVariant: ["tabular-nums"] }}>
                  {mmss(Math.round(elapsed))}
                </Text>
                <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular, marginTop: 2 }}>
                  target {mmss(recipe.totalSec)}
                  {delta !== 0 ? ` · ${delta > 0 ? "+" : "−"}${mmss(Math.abs(delta))}` : " · on time"}
                </Text>
              </View>

              <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, paddingVertical: 6, paddingHorizontal: 16 }}>
                {log.map((l, i) => (
                  <View key={`${l.label}-${i}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: i < log.length - 1 ? HAIRLINE : 0, borderBottomColor: c.border }}>
                    <Text style={{ width: 44, fontSize: 13, color: c.accent, fontFamily: font.medium, fontVariant: ["tabular-nums"] }}>{mmss(l.at)}</Text>
                    <Text style={{ fontSize: 14, color: c.textPrimary, fontFamily: font.regular }}>{l.label}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={{ gap: 10 }}>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={logged === "saving" || logged === "done"}
                leadingIcon={logged === "done" ? <Icon.check size={16} /> : undefined}
                onPress={saveLog}
              >
                {logged === "done" ? "Logged to your passport" : logged === "saving" ? "Logging…" : logged === "offline" ? "Couldn't log — retry" : "Log this brew"}
              </Button>
              <Button variant="secondary" fullWidth onPress={() => router.back()}>
                Done
              </Button>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Brewing ────────────────────────────────────────────────────────────────
  const inStep = Math.max(0, elapsed - step.start);
  const stepLen = step.end - step.start;
  const next = steps[stepIdx + 1];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <BackHeader title={`${recipe.method} · ${recipe.bean}`} sub={sub || undefined} onBack={() => { setRunning(false); router.back(); }} />

          {/* Segmented progress — one segment per step, current fills with the clock */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
            {steps.map((s, k) => (
              <View key={k} style={{ flex: Math.max(1, s.end - s.start), height: 4, borderRadius: 2, backgroundColor: c.dataMuted, overflow: "hidden" }}>
                <View
                  style={{
                    width: k < stepIdx ? "100%" : k === stepIdx ? `${Math.min(100, (inStep / stepLen) * 100)}%` : "0%",
                    height: "100%",
                    backgroundColor: c.accent,
                    borderRadius: 2,
                  }}
                />
              </View>
            ))}
          </View>

          {/* The clock — tuner-dial timer */}
          <DialTimer elapsed={elapsed} total={recipe.totalSec} running={running} />

          {/* Current step */}
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: HAIRLINE, borderColor: c.border, padding: 18, marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: font.medium, fontSize: 12, letterSpacing: tracking.label, textTransform: "uppercase", color: c.textSecondary }}>
                Step {stepIdx + 1} of {steps.length}
              </Text>
              <Badge tone="neutral" icon={<Icon.clock size={13} />}>
                {mmss(step.start)} – {mmss(step.end)}
              </Badge>
            </View>
            <Text style={{ fontFamily: font.display, fontSize: 34, color: c.textPrimary, marginTop: 10, marginBottom: 6 }}>{step.title}</Text>
            <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: c.textPrimary }}>{step.note}</Text>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <Readout icon={<Icon.drop size={16} color={c.data[1]} />} label="Water" value={step.water ?? "—"} />
            <Readout icon={<Icon.flame size={16} color={c.data[2]} />} label="Temp" value={recipe.temp != null ? `${recipe.temp} °C` : "—"} />
          </View>

          {next ? (
            <Text style={{ fontSize: 12, color: c.textSecondary, fontFamily: font.regular, textAlign: "center", marginTop: 14 }}>
              Next: {next.title} · at {mmss(next.start)}
            </Text>
          ) : null}

          <View style={{ flex: 1 }} />

          <View style={{ flexDirection: "row", gap: 12 }}>
            <Button variant="secondary" onPress={running ? pause : resume}>
              {running ? "Pause" : "Resume"}
            </Button>
            <Button variant="primary" fullWidth style={{ flex: 1 }} leadingIcon={<Icon.check size={16} />} onPress={() => finish()}>
              Finish brew
            </Button>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
