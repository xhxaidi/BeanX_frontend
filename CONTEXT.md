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
  `react-native-reanimated`, `react-native-svg`, `expo-image`, Google fonts
  (Fraunces display, Inter body).
- **AI chat: Google Gemini** (`gemini-2.5-flash`) — proxied through the backend (`POST /brew/chat`)
  when `EXPO_PUBLIC_API_URL` is set; direct-from-client REST as a dev-only fallback.
- **Auth: Clerk** (`@clerk/expo` v3) — optional and gated (see Conventions); legacy fake auth when no key.
- Backend (sibling `../backend`): Bun + Elysia + Prisma → Neon Postgres. The store persists
  entries through it (`/passport` CRUD) when configured.

## Project Structure

- `src/app/` — expo-router routes:
  - `index.tsx` (entry/redirect), `sign-in.tsx`, `sign-up.tsx`, `onboarding.tsx`.
  - `(tabs)/` — `_layout.tsx` (platform-split tab bar — see Conventions), `brew.tsx` (AI chat),
    `passport.tsx` (brew log + map + stats), `explore.tsx` (origins & methods).
  - `camera.tsx` (scan flow), `coffee/[id].tsx` (coffee/brew detail: Brew/Edit/Delete), `brew-guide.tsx`.
  - `coffee-edit/[id].tsx` (edit a logged coffee: bean fields, rating, flavor sliders, tags, notes).
  - `brew-edit/[id].tsx` (edit one brew method; `?index=` 0 = primary, 1+ = `entry.brews[i-1]`).
  - `method/[slug].tsx` (brew-method detail: technique explainer, famous techniques, the user's
    beans brewed that way — reached from Explore's method list).
- `src/components/` — app composites: `coffeeUI.tsx` (header, chat bubbles, ChatInput,
  RecipeCard, BeanScanCard, `BrewEntryCard` = horizontal preview-left/details-right card),
  `Glass.tsx` (`GlassSurface` Liquid Glass wrapper + `liquidGlassActive`), `coffeeIcons.tsx`,
  `AuthForm.tsx` (picks Clerk vs legacy variant), `AuthShell.tsx` (shared Clerk-free auth UI +
  `ResetPasswordView`), `ClerkAuthForm.tsx` (the only forms file importing `@clerk/expo`),
  `PassportMap.tsx` + `PassportMap.native.tsx`, `WorldMapFallback.tsx`.
- `src/ds/` — design system: `tokens.ts` (LIGHT/DARK palettes, fonts, radii, `withAlpha`),
  `theme.tsx` (`useTheme`, dark/light toggle), `components.tsx`, `icons.tsx`,
  `dock.ts` (`useDockInset` — bottom space to clear the iOS floating glass dock).
- `src/state/store.tsx` — app state via `useReducer` + context. Chat state is local; **entries are
  server-owned** when a backend is configured: `useStore()` returns `{ state, dispatch, actions }`,
  where `actions.*` (`loadEntries`, `saveEntry`, `editEntry`, `addBrew`, `editBrew`, `removeEntry`)
  persist through the API and fall back to the local reducer when `!apiEnabled()`.
- `src/lib/api.ts` — backend HTTP client (`apiGet/apiSend/apiUpload`, `apiEnabled`, Clerk bearer
  token via `setTokenGetter`). Opt-in: active only when `EXPO_PUBLIC_API_URL` is set.
- `src/lib/passport.ts` — typed wrappers over `/passport` CRUD, `/passport/:id/brew`,
  `/brew-log`, `/stats` (`getStats` powers the Stats tab's real numbers).
- `src/lib/clerk.ts` — `CLERK_ENABLED` flag; `src/lib/clerkAuth.tsx` — `ClerkProvider` + AuthGate
  (routing, token getter, entries load on sign-in). Only require()'d when Clerk is enabled.
- `src/lib/gemini.ts` — barista chat client (structured `{ reply, recipe? }`); backend path
  preferred, direct Gemini fallback.
- `src/data.ts` — types (`Entry`, `BrewConfig`, `Flavors`, `RoastLevel`, `Method` incl. slug/
  technique/famous techniques + `methodForBrew()`), seed data, recipe constants, canned fallbacks.

## Key flows

- **Scan → method picker → recipe**: `camera.tsx` dispatches `scan` (adds scan card + a
  `methodPicker` message). On the Brew screen the user picks a method, then Gemini generates the
  recipe card for that method.
- **Auth**: with Clerk enabled, sign-in/up (email+password with email-code verification, forgot-
  password reset, Apple/Google SSO) → AuthGate routes signed-out users to `/sign-in` and loads the
  user's entries on sign-in (first authed request also upserts the User row server-side).
- **Brew detail**: `coffee/[id].tsx` shows flavor profile, bean facts, and a horizontally
  **swipeable carousel of brew methods** (primary from flat fields + `entry.brews`) with page dots
  and an "Add brew method" button. Each method card has **Edit** and **Brew** (→ brew guide);
  the header has **Edit** and **Delete** (confirm → `removeEntry`).
- **Method pages**: Explore's method list → `method/[slug]` (technique, famous techniques, and
  the user's matching beans via `methodForBrew`). Stats tab fetches real numbers from `GET /stats`
  on focus.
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
- **Clerk is optional & gated** — `@clerk/expo` v3 is a **native module**; a top-level import
  crashes any binary that didn't compile it in (`Cannot find native module 'ClerkExpo'`). Never
  import it at module top level: all Clerk code lives in `ClerkAuthForm.tsx` / `lib/clerkAuth.tsx`,
  lazy-`require()`'d behind `CLERK_ENABLED` (true only with a real `pk_…` key). With no key the app
  runs standalone on legacy fake auth. Dev sign-in: any `…+clerk_test@…` email + code `424242`.
- **Env** (`.env.local`, gitignored; `EXPO_PUBLIC_*` is inlined at bundle time — restart Metro
  with `-c` after changes): `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (pk only — the sk_ secret is
  backend-only), `EXPO_PUBLIC_API_URL` (backend base URL; empty = standalone mock mode),
  `EXPO_PUBLIC_GEMINI_API_KEY` (dev-only direct fallback; must be an `AIza…` AI Studio key).
- **Persistence** — entries load from `GET /passport` on sign-in and mutations persist via
  `actions.*`; without a backend the store falls back to in-memory mock data. Caveat: the backend
  `PATCH /passport/:id` only accepts rating/notes/isPublic/cafeName, so bean-detail edits on an
  existing entry apply locally but don't survive a reload. After returning from an edit screen,
  the detail uses `useFocusEffect` to re-read the store.

## Running the app

- Run the local backend for persistence/chat: `cd ../backend && bun run dev` (`:3001`), with
  `EXPO_PUBLIC_API_URL=http://localhost:3001` in `.env.local`.
- `npx expo run:ios` — builds and installs the **dev build** on the iOS simulator, then starts Metro.
- **Always open the "BeanX" dev build, not Expo Go** — Expo Go lacks the custom native modules
  (`@clerk/expo`, `expo-secure-store`, `expo-glass-effect`, `react-native-maps`) and
  crashes on `ClerkExpo`; it also disables the iOS 26 redesign, so Liquid Glass won't appear there.
- Liquid Glass renders only on **iOS 26+** (e.g. the iPhone 17 simulator).
- After adding any native module: `npx expo prebuild -p ios`, `pod install`, rebuild the dev build.
  Don't build with `CODE_SIGNING_ALLOWED=NO` — an unsigned app can't use the Keychain and Clerk's
  token cache fails ("A required entitlement isn't present"); use ad-hoc signing
  (`CODE_SIGN_IDENTITY="-" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=YES`) for the simulator.
- Changing the Expo SDK: `expo install --fix`, then `rm -rf ios && npx expo prebuild -p ios`, rebuild.

## Related

- Backend repo: https://github.com/xhxaidi/BeanX_backend
- Frontend repo: https://github.com/xhxaidi/BeanX_frontend
