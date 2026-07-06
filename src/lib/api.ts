// Thin client for the BeanX backend. Injects the base URL and (when wired) the Clerk bearer
// token onto every request. Backend integration is OPT-IN: it only activates when
// EXPO_PUBLIC_API_URL is set, so the app still runs standalone (in-memory + direct Gemini)
// until the backend + Clerk are provisioned.
//
// To finish the cutover:
//   1. Set EXPO_PUBLIC_API_URL in .env.local to the deployed backend.
//   2. Wire setTokenGetter(() => clerk.session.getToken()) once @clerk/clerk-expo is added.
export const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Whether the backend is configured. Call sites fall back to local behavior when false.
export const apiEnabled = (): boolean => !!API_URL;

// The app registers a token getter (Clerk) here; until then requests go out unauthenticated.
let tokenGetter: (() => Promise<string | null>) | null = null;
export function setTokenGetter(getter: () => Promise<string | null>) {
  tokenGetter = getter;
}

async function authHeaders(): Promise<Record<string, string>> {
  if (!tokenGetter) return {};
  const token = await tokenGetter().catch(() => null);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { headers: { ...(await authHeaders()) } });
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiSend<T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

// Multipart upload (bean scan). `file` is an expo-camera photo { uri, type?, name? }.
export async function apiUpload<T>(path: string, file: { uri: string; type?: string; name?: string }): Promise<T> {
  const form = new FormData();
  // React Native FormData accepts this {uri,type,name} shape for file parts.
  form.append("image", { uri: file.uri, type: file.type ?? "image/jpeg", name: file.name ?? "scan.jpg" } as unknown as Blob);
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { ...(await authHeaders()) },
    body: form,
  });
  if (!res.ok) throw new Error(`POST ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}
