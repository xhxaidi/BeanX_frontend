// Shared app state — brew chat thread + passport entries.
// Saving a scanned recipe appends a card to the passport (the app's core flow).
import React, { createContext, useContext, useReducer } from "react";
import { INITIAL_ENTRIES, SCANNED_ENTRY, MOOD_REPLIES, Entry, BrewConfig } from "../data";
import type { RecipeData } from "../lib/gemini";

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
  | { type: "editEntry"; id: string; patch: Partial<Entry> }
  | { type: "addBrew"; id: string; brew: BrewConfig }
  | { type: "editBrew"; id: string; index: number; brew: BrewConfig };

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
    case "save":
      if (state.savedRecipe) return state;
      return { ...state, savedRecipe: true, entries: [SCANNED_ENTRY, ...state.entries] };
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
    default:
      return state;
  }
}

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
