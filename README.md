# BeanX — Frontend ☕

BeanX is an AI coffee guide. Scan a coffee packet and the app reads its roast, origin and flavor
notes, then brews you a tailored recipe and logs it to your "passport."

Built with **Expo SDK 54** (expo-router v6), **React Native 0.81**, **TypeScript**, and **Gemini**
for the chat. See [`CONTEXT.md`](./CONTEXT.md) for architecture, structure and conventions.

## Prerequisites

- **bun** (package manager), **Xcode 26** (iOS 26 SDK, for Liquid Glass), CocoaPods.
- A dev build is required — **this app does not fully run in Expo Go** (it uses native modules
  Expo Go lacks: `expo-glass-effect`, `react-native-maps`, `@expo/ui`).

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

- **Gemini API key** — put it in `.env.local` (gitignored):
  ```
  EXPO_PUBLIC_GEMINI_API_KEY=your_key
  ```
  Restart Metro with `-c` after changing it. Note: `EXPO_PUBLIC_*` ships in the bundle — proxy
  through the backend before release.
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
