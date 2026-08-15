<p align="center">
  <img src="./assets/images/logo.png" alt="BeanX" width="120">
</p>

# BeanX — Frontend ☕

BeanX is an AI coffee guide. Scan a coffee packet and the app reads its roast, origin and flavor
notes, then brews you a tailored recipe and logs it to your "passport."

![BeanX screens — guided brew, coffee detail, passport map](./assets/images/beanx.png)

Built with **Expo SDK 54** (expo-router v6), **React Native 0.81**, **TypeScript**, and **Gemini**
for the chat. See [`CONTEXT.md`](./CONTEXT.md) for architecture, structure and conventions.

## Prerequisites

- **bun** (package manager), **Xcode 26** (iOS 26 SDK, for Liquid Glass), CocoaPods.
- A dev build is required — **this app does not run in Expo Go** (it uses native modules Expo Go
  lacks: `@clerk/expo`, `expo-secure-store`, `expo-glass-effect`, `react-native-maps`;
  Expo Go crashes with `Cannot find native module 'ClerkExpo'`).

## Get started

```bash
bun install

# iOS — builds & installs the dev build on the simulator, then starts Metro
npx expo run:ios

# iOS on a physical device (needs code signing in Xcode)
npx expo run:ios --device

# Android dev build
npx expo run:android
```

Once built, launch the **BeanX** app (not Expo Go) — it connects to Metro (`npx expo start`).

## Configuration

All app config lives in `.env.local` (gitignored). `EXPO_PUBLIC_*` is inlined at bundle time —
restart Metro with `npx expo start -c` after changing any of these.

```
# Clerk auth — publishable key only (the sk_ secret belongs in backend/.env, never here).
# With a real pk_ key Clerk auth is active; with a placeholder the app runs on legacy fake auth.
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

# Backend base URL — enables persistence (passport → Neon) and server-side Gemini for chat/scan.
# Leave empty for standalone mode (in-memory mock data, direct-Gemini chat).
EXPO_PUBLIC_API_URL=http://localhost:3001

# Gemini — dev-only direct fallback when no backend URL is set. Must be an AI Studio key (AIza…).
EXPO_PUBLIC_GEMINI_API_KEY=AIza...
```

- **Backend** — run it from the sibling folder: `cd ../backend && bun run dev` (port 3001; needs
  `DATABASE_URL`, `CLERK_SECRET_KEY`, `GEMINI_API_KEY` in its own `.env`).
- **Dev sign-in without real email** — any address ending in `+clerk_test`
  (e.g. `bean+clerk_test@example.com`) with verification code `424242`.
- **Android maps** — `react-native-maps` needs a real Google Maps API key in
  `app.json` → `expo.android.config.googleMaps.apiKey` (currently a placeholder; without it Android
  falls back to a stylized SVG map). iOS uses Apple Maps and needs no key.

## Platform notes

- **Liquid Glass** renders only on **iOS 26+**. The tab bar is platform-split: native Liquid Glass
  tabs on iOS, a custom JS tab bar on Android.
- Changing the Expo SDK: `npx expo install --fix`, then `rm -rf ios && npx expo prebuild -p ios`, rebuild.

## Related

- Backend repo: https://github.com/xhxaidi/BeanX_backend
- Frontend repo: https://github.com/xhxaidi/BeanX_frontend
