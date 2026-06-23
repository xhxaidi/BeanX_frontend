---
name: BeanX
description: A precise, premium coffee companion — scan beans, brew with an AI barista, keep a tasting passport.
colors:
  cherry: "#E11D29"
  cherry-strong: "#B81620"
  ember: "#FF6A2B"
  ember-strong: "#FF7E47"
  ink: "#1A1A1C"
  ink-muted: "#6E6E70"
  stone-bg: "#F5F5F3"
  surface: "#FFFFFF"
  surface-alt: "#FAFAF8"
  hairline: "#E7E6E3"
  on-accent: "#FFFFFF"
  success: "#0E7A58"
  success-bg: "#E7F4EF"
  danger: "#C2333A"
  data-slate: "#5E80AE"
  data-honey: "#D6A35B"
  data-sage: "#5DA088"
  data-mauve: "#8C74BC"
  # Dark theme (the [data-theme=dark] switch; Cherry warm-shifts to Ember)
  ink-dark: "#141416"
  ink-on-dark: "#F2F2F0"
  ink-muted-dark: "#9A9A9D"
  surface-dark: "#1F1F22"
  surface-alt-dark: "#27272B"
  hairline-dark: "#2C2C30"
  ember-on: "#2A1206"
  success-dark: "#4FC79E"
  success-bg-dark: "#16352A"
  danger-dark: "#E26168"
typography:
  display:
    fontFamily: "Fraunces_500Medium, Georgia, serif"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "normal"
  heading:
    fontFamily: "Fraunces_500Medium, Georgia, serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.2
  title:
    fontFamily: "Inter_600SemiBold, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Inter_400Regular, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Inter_500Medium, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.96px"
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "22px"
  full: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
  16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.cherry}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 16px"
  button-primary-pressed:
    backgroundColor: "{colors.cherry-strong}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 16px"
  chip-tag:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: "26px"
    padding: "0 11px"
  badge:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.full}"
    height: "22px"
    padding: "0 9px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input-field:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  icon-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    height: "40px"
    width: "40px"
  switch-on:
    backgroundColor: "{colors.cherry}"
    rounded: "{rounded.full}"
    height: "26px"
    width: "44px"
---

# Design System: BeanX

## 1. Overview

**Creative North Star: "The Tasting Notebook"**

BeanX feels like a specialty roaster's notebook crossed with a precision instrument:
quiet paper-toned surfaces, exacting hairline rules, a serif that carries the warmth and
a sans that carries the data. It is calm and confident — the interface of someone who
knows coffee and commits to the answer. Depth comes from layered near-neutrals and 1px
borders, not from shadows or gloss. The single saturated accent (Cherry in light, Ember
in dark) appears rarely and decisively, the way a good barista uses one perfect pour.

This system explicitly rejects the **cluttered tracker / quantified-self** look — no
spreadsheet density, no walls of competing numbers, no tiny crowded controls. Logging a
brew should feel like writing in a fine notebook. It equally rejects the **generic AI
SaaS** aesthetic: no cream/beige body background, no tracked-uppercase eyebrow above
every section, no identical icon-heading-text card grids, no 1px-border-plus-soft-wide-
shadow "ghost cards." The body background is a true cool-neutral stone (#F5F5F3, chroma
≈ 0), deliberately *not* warm parchment.

**Key Characteristics:**
- Paper-toned, near-neutral surfaces layered by tone, separated by 1px hairlines.
- Serif display (Fraunces) + sans UI/data (Inter) — contrast pairing, never two sans.
- One saturated accent, used sparingly; warmth lives in type and the accent, not the bg.
- Flat by default; elevation is rare and barely-there (≤8px blur, ≤6% opacity).
- Precision over density: surface the few numbers that matter, hide the rest.

## 2. Colors

A cool near-neutral canvas under warm-leaning accents; restraint is the whole point.

### Primary
- **Cherry** (#E11D29): The light-theme accent. Primary buttons, active states, ratings,
  links, the first data-series color. Used on a small fraction of any screen — its
  rarity is what makes it read as premium rather than loud.
- **Ember** (#FF6A2B): The dark-theme accent. Cherry warm-shifts to Ember in dark mode so
  the accent stays vivid against #141416 without vibrating. Same role, same restraint.

### Secondary
- **Cherry Strong** (#B81620) / **Ember Strong** (#FF7E47): Pressed/active depth for the
  accent. Never used as a second decorative color — strictly an interaction state.

### Tertiary (data only)
- **Slate** (#5E80AE), **Honey** (#D6A35B), **Sage** (#5DA088), **Mauve** (#8C74BC):
  The categorical data palette for charts (brew-method breakdowns, flavor radar, frequency
  bars) and tag dots. Charts only — never as UI chrome or backgrounds.

### Neutral
- **Ink** (#1A1A1C): Primary text and high-emphasis marks.
- **Ink Muted** (#6E6E70): Secondary text, labels, captions — meets 4.5:1 on all surfaces.
- **Stone BG** (#F5F5F3): App background. A true cool stone, not cream.
- **Surface** (#FFFFFF) / **Surface Alt** (#FAFAF8): Card and field fills; the two-tone
  layering that conveys depth without shadow.
- **Hairline** (#E7E6E3): The signature 1px border between every layered surface.

### Dark Theme
The theme toggle swaps the whole palette (`LIGHT` → `DARK` in `tokens.ts`); the *structure*
is identical — three tonal surface steps separated by a hairline — only the values move.

- **Ink BG** (#141416): The dark app background; the cool-stone canvas turned near-black.
- **Surface** (#1F1F22) / **Surface Alt** (#27272B): The two dark layering tones.
- **Hairline** (#2C2C30): The dark hairline border (the light system's #E7E6E3 equivalent).
- **Text** (#F2F2F0 primary / #9A9A9D muted): Inverted ink; muted still meets 4.5:1 on Ink BG.
- **Ember on-accent** (#2A1206): Dark, near-black text/icon color sitting *on* the Ember fill.
- **Semantic** (Success #4FC79E on #16352A · Danger #E26168): Brightened to hold contrast on dark.
- **Data** (Ember #FF6A2B, Slate #6E91C0, Honey #E0B069, Sage #6FB59A, Mauve #9D85CE): The
  chart palette, lightened one step so categories stay legible against the dark surfaces.

### Named Rules
**The One Pour Rule.** The accent (Cherry/Ember) covers ≤10% of any screen. If two
elements compete for it, one is wrong — demote it to Ink or a surface tone.

**The Cool Stone Rule.** The body background is chroma ≈ 0 cool-neutral. Warm parchment
(`--cream`/`--sand`/`--linen` and the OKLCH L 0.84–0.97 / C < 0.06 / hue 40–100 band) is
forbidden; warmth is carried by the accent and the serif, never by a beige canvas.

## 3. Typography

**Display Font:** Fraunces (with Georgia, serif fallback) — Medium 500 for display, Italic 400 for accents.
**Body Font:** Inter (with system-ui fallback) — 400 / 500 / 600.
**Label Font:** Inter Medium 500, tracked.

**Character:** A high-contrast pairing — Fraunces brings editorial warmth and personality
to names and headlines; Inter keeps every number, label, and control crisp and neutral.
The serif speaks, the sans measures.

### Hierarchy
- **Display** (Fraunces Medium 500, 32px, ~1.1): Screen titles and coffee/bean names. The
  emotional voice of the app. Often mixes an italic accent word (`displayItalic`).
- **Heading** (Fraunces Medium 500, 22px, ~1.2): Section and empty-state headlines.
- **Title** (Inter SemiBold 600, 16px): Card titles, header labels, button-adjacent emphasis.
- **Body** (Inter Regular 400, 16px, ~1.45): Reading text, chat, notes, descriptions.
- **Label** (Inter Medium 500, 12px, +0.96px tracking, often UPPERCASE): Eyebrow/meta rows,
  readout captions, stat labels. Tabular-nums for any number that changes.

### Named Rules
**The Serif-Speaks Rule.** Fraunces is reserved for names, titles, and headlines — the
human voice. Never set data, labels, or body UI in the serif; that's Inter's job.

**The Tight-Tracking Floor.** Display letter-spacing never goes below -0.04em. BeanX
display runs at `normal`; keep it loose enough that letters never touch.

## 4. Elevation

BeanX is **flat by default**. Depth is built from tonal layering (Stone BG → Surface Alt
→ Surface) and 1px hairline borders, not from drop shadows. This is the system's
signature and the main reason it doesn't read as generic.

### Shadow Vocabulary (rare)
- **Lift** (`shadowColor #141416, opacity 0.06, radius 8, offset 0/2, elevation 2`): The
  *only* sanctioned shadow, applied to a small number of raised cards. Barely perceptible.

### Named Rules
**The Hairline-First Rule.** Separate surfaces with a 1px hairline (#E7E6E3) and a tonal
step before reaching for any shadow. A shadow is a last resort, never decoration.

**The No-Ghost-Card Rule.** Never pair a 1px border with a soft wide shadow (≥16px blur)
on the same element. That "ghost card" is a banned AI tell. Pick the hairline.

## 5. Components

### Buttons
- **Shape:** Gently rounded — sm 6px, md 10px (default), lg 10px. Pills (full) only for tags/chips.
- **Sizes:** sm 32px / md 40px / lg 48px height; horizontal padding 12/16/22px.
- **Primary:** Cherry fill, white text (`on-accent`), no border; pressed → Cherry Strong.
- **Secondary:** Surface fill, Ink text, 1px hairline border; pressed → Surface Alt.
- **Ghost / Danger:** Transparent fill; ghost presses to 6% Ink, danger uses 40% Danger
  border + Danger text on a faint Danger wash.

### Chips / Tags
- **Style:** Surface Alt fill, 1px hairline, full pill (999px), 26px tall, a small colored
  dot drawn from the data palette as the only color; Ink (#1A1A1C) label text.
- **State:** Filter/selection chips swap to a 10–14% accent wash with a 40–50% accent border.

### Badges
- **Style:** A shorter pill than a tag — 22px tall, full pill, 1px hairline, tonal fill. Four
  tones: Neutral (Surface Alt / Ink Muted), Accent (12% accent wash / accent border),
  Success (Success BG / Success), Danger (12% Danger wash / Danger). Carries a leading icon +
  short status word; the tone IS the meaning, so it never relies on color alone.

### Icon Buttons
- **Style:** Square 40px (sm 32 / lg 44, the 44 honoring the touch-target floor), 10px radius.
  Three variants: Ghost (transparent, Ink Muted glyph, presses to 7% Ink), Outline (Surface +
  hairline), Accent (accent fill, on-accent glyph). Press scales to 0.94 for tactile feedback.

### Switch
- **Style:** 44×26 track, full pill. Off = 35% Ink Muted track; On = accent track, white knob.
  The knob translates 18px on a 180ms timing; the only motion the control carries. Uses
  `accessibilityRole="switch"` with checked state — never color alone to signal on/off.

### Cards / Containers
- **Corner Style:** 16px (lg). Inner controls step down to 10px (md).
- **Background:** Surface (#FFFFFF) on Stone BG; nested fills use Surface Alt.
- **Shadow Strategy:** None by default (see Elevation). The single "Lift" shadow only on
  deliberately raised cards.
- **Border:** 1px hairline (#E7E6E3) — always present; it does the separation work.
- **Internal Padding:** 20px default (`Card` padding prop); compact/list cards step down to
  14px. 12px gap between stacked fields. Press state shifts the border to 14% Ink, never a shadow.

### Inputs / Fields
- **Style:** Surface Alt fill, 1px hairline, 10px radius, 10/12px padding.
- **Label:** 12px Ink Muted Medium above the field.
- **Placeholder:** Ink Muted (#6E6E70) — meets 4.5:1; never lighter "for elegance."
- **Focus / Error:** Border shifts toward accent on focus; Danger color for errors.

### Navigation (Liquid Glass tab bar)
- Native glass tab bar (NativeTabs / expo-glass-effect) on the dev build; the accent marks
  the active tab. Glass is the sanctioned exception to the No-Glassmorphism default because
  it's the OS-native chrome, not decorative card blur.

### Signature: Readout Grid
- The brew "readouts" — a bordered grid of Method / Dose / Water / Temp / Grind / Time, each
  cell a Surface Alt tile with an accent icon, an uppercase 9px label, a 15px SemiBold value,
  and a tiny sub. This is BeanX's core data display: precise, scannable, never crowded.

### Data Display: Stat & BarChart
- **Stat:** An uppercase Label over a large Fraunces Display value (32px, `tabular-nums`) with an
  optional unit and a Success/Danger delta. The one place data wears the serif — the number is a
  headline, so it earns the display voice; surrounding labels stay Inter.
- **BarChart:** Hairline baseline, bars in Data Muted with the highlighted bar (and its value
  label) in the accent. 4px top radius, max 40px bar width, `tabular-nums` values. The chart
  palette only — never UI chrome. Honors The One Pour Rule: one highlighted bar, not a rainbow.

## 6. Do's and Don'ts

### Do:
- **Do** keep the accent to ≤10% of any screen (The One Pour Rule); reach for Ink or a tonal step first.
- **Do** separate surfaces with the 1px hairline (#E7E6E3) and a tonal step before any shadow.
- **Do** set names, titles, and headlines in Fraunces; set all data, labels, and body UI in Inter.
- **Do** keep body and placeholder text at Ink Muted (#6E6E70) or darker — verify ≥4.5:1.
- **Do** use `tabular-nums` for any changing number (ratios, temps, weights, counts).
- **Do** round cards at 16px and inner controls at 10px; pills only for tags/buttons.
- **Do** give every animation a `prefers-reduced-motion` fallback (crossfade or instant).

### Don't:
- **Don't** build cluttered tracker / quantified-self screens — no spreadsheet density, no walls of competing numbers, no tiny crowded controls. Logging is a fine notebook, not a form.
- **Don't** ship the generic AI SaaS look: no cream/beige body background, no tracked-uppercase eyebrow above *every* section, no identical icon-heading-text card grids.
- **Don't** render the social layer as a vanity-metrics feed — no like counts, follower tallies, leaderboards, streak badges, or an infinite engagement feed. Sharing is passing a note across the bar; design it as quiet attribution and trusted taste, never applause or ranking.
- **Don't** pair a 1px border with a ≥16px soft shadow on one element (the banned "ghost card").
- **Don't** use a warm parchment background; the canvas is cool stone (#F5F5F3, chroma ≈ 0).
- **Don't** introduce a second decorative color — Strong variants are interaction states, and the data palette is for charts only.
- **Don't** set data or body UI in the serif, and never let display tracking go below -0.04em.
- **Don't** use glassmorphism decoratively; glass is reserved for the OS-native tab bar.
