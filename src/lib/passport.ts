// Passport persistence client — wraps the backend's /passport CRUD, /scan and /me endpoints.
// Every write returns the full Entry (backend `toEntry`), so callers can drop the result
// straight into the store. Only used when apiEnabled() (a backend URL is set) AND the user is
// signed in; the store falls back to local mock data otherwise.
import type { Entry, BrewConfig } from "../data";
import { apiGet, apiSend } from "./api";

// ── helpers ────────────────────────────────────────────────────────────────
function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null) (out as Record<string, unknown>)[k] = v;
  return out;
}

// Backend acidity/body/sweetness/rating are integers in a bounded range; the UI carries floats.
const clampInt = (n: number | undefined, min: number, max: number): number | undefined =>
  n === undefined ? undefined : Math.max(min, Math.min(max, Math.round(n)));

// Entry.bean detail → POST /passport `bean` object.
function beanFromEntry(e: Entry) {
  return stripUndefined({
    name: e.bean,
    tastingNotes: e.tags,
    coffeeCategory: e.coffeeCategory,
    variety: e.variety,
    roastProfile: e.roastProfile,
    processMethod: e.processMethod,
    origin: e.origin,
    estateFarm: e.estateFarm,
    altitude: e.altitude,
  });
}

// Entry's flattened primary brew (+ flavors) → POST /passport `brew` object (brewFields).
function primaryBrewFromEntry(e: Entry) {
  return stripUndefined({
    source: e.source ?? "AI",
    brewMethod: e.brewMethod ?? e.method,
    technique: e.technique,
    brewingTool: e.brewingTool,
    waterTemp: e.waterTemp,
    grindSizeUnit: e.grindSizeUnit,
    grindSize: e.grindSize,
    inBeanWeight: e.inBeanWeight,
    outBeanWeight: e.outBeanWeight,
    waterVolume: e.waterVolume,
    bloomTime: e.bloomTime,
    brewTime: e.brewTime,
    brewingGuide: e.brewingGuide,
    difficultyLevel: clampInt(e.difficultyLevel, 1, 5),
    acidity: clampInt(e.flavors?.acidity, 0, 5),
    body: clampInt(e.flavors?.body, 0, 5),
    sweetness: clampInt(e.flavors?.sweetness, 0, 5),
  });
}

// A store BrewConfig → brewFields (used by add/edit brew). `method` maps to `brewMethod`.
function brewFieldsFromConfig(b: BrewConfig) {
  return stripUndefined({
    brewMethod: b.method,
    technique: b.technique,
    brewingTool: b.brewingTool,
    waterTemp: b.waterTemp,
    grindSizeUnit: b.grindSizeUnit,
    grindSize: b.grindSize,
    inBeanWeight: b.inBeanWeight,
    outBeanWeight: b.outBeanWeight,
    waterVolume: b.waterVolume,
    bloomTime: b.bloomTime,
    brewTime: b.brewTime,
    difficultyLevel: clampInt(b.difficultyLevel, 1, 5),
  });
}

// ── endpoints ──────────────────────────────────────────────────────────────

// GET /passport — all of the signed-in user's entries (already in Entry shape).
export const listEntries = (): Promise<Entry[]> => apiGet<Entry[]>("/passport");

// Passport analytics for the Stats tab (real numbers, computed from the user's brews/entries).
export type Stats = {
  year: number;
  cups: number;
  avgRating: number;
  favMethod: string | null;
  methodDistribution: { name: string; pct: number }[];
  topOrigins: { name: string; count: number }[];
  flavor: { acidity: number; body: number; sweetness: number };
  weeks: number[]; // brew sessions per week, oldest → newest (last 12 weeks)
};

// GET /stats.
export const getStats = (): Promise<Stats> => apiGet<Stats>("/stats");

// POST /brew-log — record a performed brew session (the stopwatch flow's "Log this brew").
export type BrewLogStep = { label: string; at: number };
export const logBrew = (b: {
  passportId?: string;
  brewMethod?: string;
  durationSec: number;
  targetSec?: number;
  steps?: BrewLogStep[];
}): Promise<{ id: string; createdAt: string }> => apiSend("POST", "/brew-log", b);

// POST /passport — persist a scanned/dialed-in recipe as a new entry.
export function createEntry(entry: Entry): Promise<Entry> {
  const rating = clampInt(entry.rating, 1, 5);
  return apiSend<Entry>("POST", "/passport", {
    bean: beanFromEntry(entry),
    brew: primaryBrewFromEntry(entry),
    ...(rating ? { rating } : {}),
    ...(entry.notes ? { personalTastingNotes: entry.notes } : {}),
    entryType: entry.type === "cafe" ? "CAFE" : "ORIGIN",
    ...(entry.cafe ? { cafeName: entry.cafe } : {}),
  });
}

// PATCH /passport/:id — edit notes / rating / share visibility / cafe name.
export function updateEntry(
  id: string,
  patch: { rating?: number; personalTastingNotes?: string; isPublic?: boolean; cafeName?: string },
): Promise<Entry> {
  return apiSend<Entry>("PATCH", `/passport/${id}`, stripUndefined({
    rating: clampInt(patch.rating, 1, 5),
    personalTastingNotes: patch.personalTastingNotes,
    isPublic: patch.isPublic,
    cafeName: patch.cafeName,
  }));
}

// DELETE /passport/:id.
export const deleteEntry = (id: string): Promise<{ ok: true }> => apiSend("DELETE", `/passport/${id}`);

// POST /passport/:id/brew — add another brew method to the entry.
export const addBrew = (id: string, brew: BrewConfig): Promise<Entry> =>
  apiSend<Entry>("POST", `/passport/${id}/brew`, brewFieldsFromConfig(brew));

// PATCH /passport/:id/brew/:index — edit a brew (index 0 = primary).
export const editBrew = (id: string, index: number, brew: BrewConfig): Promise<Entry> =>
  apiSend<Entry>("PATCH", `/passport/${id}/brew/${index}`, brewFieldsFromConfig(brew));
