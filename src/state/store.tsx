// Shared app state — brew chat thread + passport entries.
// Entries are server-owned when a backend is configured (apiEnabled) and the user is signed in:
// they load from GET /passport and mutations go through src/lib/passport.ts, so saves/edits
// persist to Neon. When there's no backend (standalone/Expo Go), everything falls back to the
// original in-memory mock behavior so the app still runs. Chat state is always local.
import React, { createContext, useContext, useReducer, useMemo, useCallback } from "react";
import { INITIAL_ENTRIES, SCANNED_ENTRY, MOOD_REPLIES, Entry, BrewConfig } from "../data";
import type { RecipeData } from "../lib/gemini";
import { apiEnabled } from "../lib/api";
import { listEntries, createEntry, updateEntry, deleteEntry, addBrew, editBrew } from "../lib/passport";

export type Message =
  | { type: "user"; text: string }
  | { type: "ai"; text: string }
  | { type: "scan" }
  | { type: "methodPicker" }
  | { type: "recipe"; recipe?: RecipeData };

type State = {
  mood: string | null;
  messages: Message[];
  typing: boolean;
  savedRecipe: boolean;
  entries: Entry[];
};

type Action =
  | { type: "mood"; mood: string }
  | { type: "user"; text: string }
  | { type: "aiText"; text: string }
  | { type: "typing"; on: boolean }
  | { type: "scan" }
  | { type: "recipe"; recipe?: RecipeData }
  | { type: "save" }
  | { type: "saveServer"; entry: Entry }
  | { type: "editEntry"; id: string; patch: Partial<Entry> }
  | { type: "addBrew"; id: string; brew: BrewConfig }
  | { type: "editBrew"; id: string; index: number; brew: BrewConfig }
  | { type: "setEntries"; entries: Entry[] }
  | { type: "upsertEntry"; entry: Entry }
  | { type: "removeEntry"; id: string };

const INITIAL: State = { mood: null, messages: [], typing: false, savedRecipe: false, entries: INITIAL_ENTRIES };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "mood":
      return {
        ...state,
        mood: action.mood,
        messages: [
          ...state.messages,
          { type: "user", text: action.mood },
          { type: "ai", text: MOOD_REPLIES[action.mood] ?? "Got it — scan a packet and I'll tailor a recipe." },
        ],
      };
    case "user":
      return { ...state, messages: [...state.messages, { type: "user", text: action.text }] };
    case "aiText":
      return { ...state, messages: [...state.messages, { type: "ai", text: action.text }] };
    case "typing":
      return { ...state, typing: action.on };
    case "scan":
      return {
        ...state,
        messages: [
          ...state.messages,
          { type: "user", text: "[Scanned bean packet]" },
          { type: "scan" },
          {
            type: "ai",
            text: "Nice packet — Ethiopian Yirgacheffe, light roast. How do you want to brew it? Pick a method and I'll dial in a recipe.",
          },
          { type: "methodPicker" },
        ],
      };
    case "recipe":
      return { ...state, messages: [...state.messages, { type: "recipe", recipe: action.recipe }] };
    // Local-fallback save (no backend): prepend the hardcoded scanned entry.
    case "save":
      if (state.savedRecipe) return state;
      return { ...state, savedRecipe: true, entries: [SCANNED_ENTRY, ...state.entries] };
    // Save persisted server-side: prepend the entry the backend returned.
    case "saveServer":
      if (state.savedRecipe) return state;
      return { ...state, savedRecipe: true, entries: [action.entry, ...state.entries] };
    case "editEntry":
      return { ...state, entries: state.entries.map((e) => (e.id === action.id ? { ...e, ...action.patch } : e)) };
    case "addBrew":
      return { ...state, entries: state.entries.map((e) => (e.id === action.id ? { ...e, brews: [...(e.brews ?? []), action.brew] } : e)) };
    case "editBrew":
      return {
        ...state,
        entries: state.entries.map((e) => {
          if (e.id !== action.id) return e;
          const b = action.brew;
          // index 0 is the primary brew, stored in the entry's flat fields.
          if (action.index === 0) {
            return {
              ...e,
              brewMethod: b.method,
              technique: b.technique,
              inBeanWeight: b.inBeanWeight,
              outBeanWeight: b.outBeanWeight,
              waterVolume: b.waterVolume,
              waterTemp: b.waterTemp,
              grindSize: b.grindSize,
              grindSizeUnit: b.grindSizeUnit,
              bloomTime: b.bloomTime,
              brewTime: b.brewTime,
              brewingTool: b.brewingTool,
              difficultyLevel: b.difficultyLevel,
            };
          }
          const brews = [...(e.brews ?? [])];
          brews[action.index - 1] = b;
          return { ...e, brews };
        }),
      };
    // Server-owned list ops.
    case "setEntries":
      return { ...state, entries: action.entries };
    case "upsertEntry": {
      const exists = state.entries.some((e) => e.id === action.entry.id);
      return {
        ...state,
        entries: exists
          ? state.entries.map((e) => (e.id === action.entry.id ? action.entry : e))
          : [action.entry, ...state.entries],
      };
    }
    case "removeEntry":
      return { ...state, entries: state.entries.filter((e) => e.id !== action.id) };
    default:
      return state;
  }
}

// Async action creators — persist through the backend when configured, otherwise mutate locally.
export type StoreActions = {
  loadEntries: () => Promise<void>;
  saveEntry: (draft?: Entry) => Promise<void>;
  editEntry: (id: string, patch: Partial<Entry>) => Promise<void>;
  addBrew: (id: string, brew: BrewConfig) => Promise<void>;
  editBrew: (id: string, index: number, brew: BrewConfig) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
};

const log = (...a: unknown[]) => console.log("[store]", ...a);

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action>; actions: StoreActions } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  // Load the signed-in user's entries from the backend (also upserts the User row on the
  // backend via the first authed request). No-op when there's no backend configured.
  const loadEntries = useCallback(async () => {
    if (!apiEnabled()) return;
    try {
      const entries = await listEntries();
      log("loaded", entries.length, "entries from backend");
      dispatch({ type: "setEntries", entries });
    } catch (e) {
      log("loadEntries failed (keeping local)", e);
    }
  }, []);

  const saveEntry = useCallback(async (draft: Entry = SCANNED_ENTRY) => {
    if (!apiEnabled()) return dispatch({ type: "save" });
    try {
      const saved = await createEntry(draft);
      log("saved entry to backend", saved.id);
      dispatch({ type: "saveServer", entry: saved });
    } catch (e) {
      log("saveEntry failed, saving locally", e);
      dispatch({ type: "save" });
    }
  }, []);

  const editEntry = useCallback(async (id: string, patch: Partial<Entry>) => {
    // Apply the full patch locally right away (snappy UI + covers bean-detail fields the
    // backend PATCH doesn't accept yet). Persist the supported subset in the background.
    dispatch({ type: "editEntry", id, patch });
    if (!apiEnabled()) return;
    try {
      await updateEntry(id, { rating: patch.rating, personalTastingNotes: patch.notes, cafeName: patch.cafe });
      log("persisted entry edit", id);
    } catch (e) {
      log("editEntry persist failed", e);
    }
  }, []);

  const addBrewAction = useCallback(async (id: string, brew: BrewConfig) => {
    if (!apiEnabled()) return dispatch({ type: "addBrew", id, brew });
    try {
      const updated = await addBrew(id, brew);
      dispatch({ type: "upsertEntry", entry: updated });
    } catch (e) {
      log("addBrew failed, applying locally", e);
      dispatch({ type: "addBrew", id, brew });
    }
  }, []);

  const editBrewAction = useCallback(async (id: string, index: number, brew: BrewConfig) => {
    if (!apiEnabled()) return dispatch({ type: "editBrew", id, index, brew });
    try {
      const updated = await editBrew(id, index, brew);
      dispatch({ type: "upsertEntry", entry: updated });
    } catch (e) {
      log("editBrew failed, applying locally", e);
      dispatch({ type: "editBrew", id, index, brew });
    }
  }, []);

  const removeEntry = useCallback(async (id: string) => {
    dispatch({ type: "removeEntry", id });
    if (!apiEnabled()) return;
    try {
      await deleteEntry(id);
    } catch (e) {
      log("removeEntry persist failed", e);
    }
  }, []);

  const actions = useMemo<StoreActions>(
    () => ({ loadEntries, saveEntry, editEntry, addBrew: addBrewAction, editBrew: editBrewAction, removeEntry }),
    [loadEntries, saveEntry, editEntry, addBrewAction, editBrewAction, removeEntry],
  );

  return <StoreContext.Provider value={{ state, dispatch, actions }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
