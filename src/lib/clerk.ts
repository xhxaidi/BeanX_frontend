// Clerk activation flag. Clerk turns on only when a real publishable key is present, so the
// app still runs standalone (legacy fake auth) with the placeholder key until you paste the
// real one from https://dashboard.clerk.com → API Keys. CLERK_ENABLED is a module constant
// (stable per app load), so components can safely branch their whole subtree on it.
export const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const CLERK_ENABLED =
  !!CLERK_PUBLISHABLE_KEY && !CLERK_PUBLISHABLE_KEY.includes("REPLACE_ME");
