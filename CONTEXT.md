# BeanX Frontend — Context

## Overview

BeanX is an AI coffee guide. You scan a coffee packet; the app reads its roast, origin and
flavor notes and brews you a tailored recipe, then logs it to your "passport." This file
captures context about the codebase to help developers and AI assistants understand the project.

## Tech Stack

- **Expo SDK 54** (`expo ~54.0.35`) with **expo-router v6** (file-based routing).
- **React Native 0.81.5**, **React 19.1**, **TypeScript**, New Architecture.
- **Package manager: bun** (`bun.lock`). Build tooling: **Xcode 26 / iOS 26 SDK**.
- **Dev-client app** (`expo-dev-client`) — runs as a custom native build, **not Expo Go**.
- Key libraries: `expo-glass-effect` (iOS 26 Liquid Glass), `expo-camera`, `react-native-maps`,
  `react-native-reanimated`, `react-native-svg`, `@expo/ui`, `expo-image`, Google fonts
  (Fraunces display, Inter body).
- **AI chat: Google Gemini** (`gemini-2.5-flash`) called directly from the client via REST.
- Backend (separate repo): Bun + Elysia + Prisma.

## Project Structure

- `src/app/` — expo-router routes:
  - `index.tsx` (entry/redirect), `sign-in.tsx`, `sign-up.tsx`, `onboarding.tsx`.
  - `(tabs)/` — `_layout.tsx` (platform-split tab bar — see Conventions), `brew.tsx` (AI chat),
    `passport.tsx` (brew log + map + stats), `explore.tsx` (origins & methods).
  - `camera.tsx` (scan flow), `coffee/[id].tsx` (coffee/brew detail), `brew-guide.tsx`.
  - `coffee-edit/[id].tsx` (edit a logged coffee: bean fields, rating, flavor sliders, tags, notes).
  - `brew-edit/[id].tsx` (edit one brew method; `?index=` 0 = primary, 1+ = `entry.brews[i-1]`).
- `src/components/` — app composites: `coffeeUI.tsx` (header, chat bubbles, ChatInput,
  RecipeCard, BeanScanCard, `BrewEntryCard` = horizontal preview-left/details-right card),
  `Glass.tsx` (`GlassSurface` Liquid Glass wrapper + `liquidGlassActive`), `coffeeIcons.tsx`,
  `AuthForm.tsx`, `PassportMap.tsx` + `PassportMap.native.tsx`, `WorldMapFallback.tsx`.
- `src/ds/` — design system: `tokens.ts` (LIGHT/DARK palettes, fonts, radii, `withAlpha`),
  `theme.tsx` (`useTheme`, dark/light toggle), `components.tsx`, `icons.tsx`,
  `dock.ts` (`useDockInset` — bottom space to clear the iOS floating glass dock).
- `src/state/store.tsx` — app state via `useReducer` + context. Actions: `mood`, `user`, `aiText`,
  `typing`, `scan`, `methodPicker`, `recipe`, `save`, `editEntry`, `addBrew`, `editBrew`.
- `src/lib/gemini.ts` — Gemini client (structured `{ reply, recipe? }` output).
- `src/data.ts` — types (`Entry`, `BrewConfig`, `Flavors`, `RoastLevel`), seed data, recipe constants,
  canned fallbacks.

## Key flows

- **Scan → method picker → recipe**: `camera.tsx` dispatches `scan` (adds scan card + a
  `methodPicker` message). On the Brew screen the user picks a method, then Gemini generates the
  recipe card for that method.
- **Brew detail**: `coffee/[id].tsx` shows flavor profile, bean facts, and a horizontally
  **swipeable carousel of brew methods** (primary from flat fields + `entry.brews`) with page dots
  and an "Add brew method" button. Each method card and the header have **Edit** entry points.
- **Onboarding**: `onboarding.tsx` is a 3-page intro (`STEPS`) rendered as a horizontally
  **paged, swipeable `FlatList`** (`pagingEnabled`, full-width pages). Swipe or tap **Next**
  (which `scrollToOffset`s to the next page) to advance; page dots and the button label stay in sync
  via `onMomentumScrollEnd`. **Skip** and the final **Get started** both `router.replace("/(tabs)/brew")`.

## Conventions

- **Theming**: never hardcode colors — use `useTheme()` → `c.*` tokens; `font.*` for type;
  `HAIRLINE` for borders; `withAlpha(hex, a)` for translucency. Light is default; dark warm-shifts
  the accent (Cherry → Ember).
- **Tab bar is platform-split** (`(tabs)/_layout.tsx`): **iOS** uses expo-router **Native Tabs**
  (`unstable-native-tabs`) with **SF Symbols** → real iOS 26 Liquid Glass. **Android** uses a custom
  JS `Tabs` tab bar with the app's SVG icons (`tabBarHideOnKeyboard: true`) because Native Tabs render
  incompletely on Android. Other glass surfaces use `GlassSurface` (gated by `isLiquidGlassAvailable()`,
  flat fallback off iOS 26). Don't set opaque backgrounds on glass.
- **Dock clearance**: the iOS Native-Tabs dock floats over content and reports only the home indicator
  in safe-area insets, so scroll views and the chat input add `useDockInset()` (`ds/dock.ts`) to their
  bottom padding. If a screen's content is hidden behind the dock, it's missing that.
- **Keyboard (Brew)**: `KeyboardAvoidingView` is the screen root — `padding` on iOS, `undefined` on
  Android (rely on native `adjustResize` + `tabBarHideOnKeyboard`). The input drops its dock padding
  while the keyboard is open.
- **Maps**: `PassportMap.native.tsx` uses `react-native-maps`, but falls back to `WorldMapFallback`
  (SVG) when maps can't render — in **Expo Go** or on **Android without a real Google Maps API key**
  (`app.json` → `android.config.googleMaps.apiKey`, currently a placeholder).
- **Gemini key** lives in `.env.local` as `EXPO_PUBLIC_GEMINI_API_KEY` (gitignored). NOTE: it ships
  in the bundle — move behind the backend before release.
- **Store is in-memory** (no persistence yet) — edits/logs reset on a full reload. After returning
  from an edit screen, the detail uses `useFocusEffect` to re-read the store.

## Running the app

- `npx expo run:ios` — builds and installs the **dev build** on the iOS simulator, then starts Metro.
- **Always open the "BeanX" dev build, not Expo Go** — Expo Go lacks the custom native modules
  (`expo-glass-effect`, `react-native-maps`, `@expo/ui`) and disables the iOS 26 redesign, so Liquid
  Glass won't appear there.
- Liquid Glass renders only on **iOS 26+** (e.g. the iPhone 17 simulator).
- Changing the Expo SDK: `expo install --fix`, then `rm -rf ios && npx expo prebuild -p ios`, rebuild.

## Related

- Backend repo: https://github.com/xhxaidi/BeanX_backend
- Frontend repo: https://github.com/xhxaidi/BeanX_frontend
