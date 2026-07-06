// Barista chat client. Two paths:
//  - BACKEND (preferred): when EXPO_PUBLIC_API_URL is set, calls POST /brew/chat, which
//    proxies Gemini server-side with the key kept off the device. This is the shippable path.
//  - DIRECT (fallback): calls Google directly with EXPO_PUBLIC_GEMINI_API_KEY. Fine for local
//    dev / demos only — that key is inlined into the release bundle and can be extracted.
// The response contract (BaristaReply / RecipeData) is identical for both, so the RecipeCard
// is unchanged either way.
import type { Message } from "../state/store";
import { apiEnabled, apiSend } from "./api";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const MODEL = "gemini-2.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Structured brew recipe the barista can attach to a reply — drives the recipe card.
export type RecipeData = {
  name: string;
  blurb: string;
  method: string;
  methodSub?: string;
  dose: string;
  doseSub?: string;
  water: string;
  waterSub?: string;
  temp: string;
  tempSub?: string;
  grind: string;
  grindSub?: string;
  time: string;
  timeSub?: string;
};

export type BaristaReply = { reply: string; recipe?: RecipeData };

const SYSTEM_PROMPT = `You are the BeanX barista — a warm, expert coffee assistant living inside the BeanX app.
BeanX scans a coffee packet's roast, origin and flavor notes, then recommends brew recipes.
Your job: help the user brew a great cup, reasoning from the beans' roast level, origin and flavor profile,
and matching the user's mood when they mention one. You reason from the data; never claim you can taste the coffee.

Always respond with a JSON object:
- "reply": a short, friendly, practical chat message (1-3 sentences, no markdown headings or bullet lists).
  Put ALL prose, tips and explanations here — never inside recipe fields.
- "recipe": INCLUDE THIS ONLY when the user is asking for a brew recipe / method recommendation, or right after
  beans were scanned. Otherwise omit it. Every recipe field must be a TINY label — never a sentence:
  name: short title, max ~5 words (e.g. "Morning Clarity · V60").
  blurb: ONE short sentence on why it suits these beans (max ~18 words).
  method "V60" / methodSub "pour-over"; dose "15g" / doseSub "beans"; water "250g" / waterSub "1:17 ratio";
  temp "92°C" / tempSub "198°F"; grind "Medium" / grindSub "18 clicks"; time "3:15" / timeSub "total".
  Each value and *Sub is at most 3 words. Do NOT put brewing instructions or extra commentary in any recipe field —
  those belong in "reply".
When you include a recipe, keep "reply" to a brief lead-in like "Here's a recipe dialed in for your beans:".`;

type GeminiContent = { role: "user" | "model"; parts: { text: string }[] };

// Map the app's chat thread into Gemini's conversation format so replies have context.
function toContents(history: Message[], latest: string): GeminiContent[] {
  const contents: GeminiContent[] = [];
  for (const m of history) {
    if (m.type === "user") contents.push({ role: "user", parts: [{ text: m.text }] });
    else if (m.type === "ai") contents.push({ role: "model", parts: [{ text: m.text }] });
    else if (m.type === "scan")
      contents.push({
        role: "user",
        parts: [{ text: "[Scanned packet: Yirgacheffe Konga, Ethiopia, 1,950m, light roast — jasmine, bergamot, peach, honey.]" }],
      });
    // "recipe" cards are UI-only and carry no extra text — skip them.
  }
  contents.push({ role: "user", parts: [{ text: latest }] });
  return contents;
}

// JSON schema constraining Gemini's output to { reply, recipe? }.
const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    recipe: {
      type: "object",
      nullable: true,
      properties: {
        name: { type: "string" },
        blurb: { type: "string" },
        method: { type: "string" },
        methodSub: { type: "string" },
        dose: { type: "string" },
        doseSub: { type: "string" },
        water: { type: "string" },
        waterSub: { type: "string" },
        temp: { type: "string" },
        tempSub: { type: "string" },
        grind: { type: "string" },
        grindSub: { type: "string" },
        time: { type: "string" },
        timeSub: { type: "string" },
      },
      required: ["name", "blurb", "method", "dose", "water", "temp", "grind", "time"],
    },
  },
  required: ["reply"],
} as const;

export async function askGemini(question: string, history: Message[] = []): Promise<BaristaReply> {
  // Preferred path: proxy through the backend (key stays server-side).
  if (apiEnabled()) {
    const compactHistory = history.map((m) =>
      m.type === "user" || m.type === "ai" ? { type: m.type, text: m.text } : { type: m.type },
    );
    const reply = await apiSend<BaristaReply>("POST", "/brew/chat", { question, history: compactHistory });
    return { reply: reply.reply, recipe: reply.recipe ? clampRecipe(reply.recipe) : undefined };
  }

  // Fallback: direct-to-Google (dev/demo only).
  if (!API_KEY) {
    throw new Error("Missing EXPO_PUBLIC_GEMINI_API_KEY — add it to .env.local and restart Metro (-c).");
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: toContents(history, question),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 600,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const raw: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!raw.trim()) throw new Error("Gemini returned an empty response.");

  const parsed = JSON.parse(raw) as BaristaReply;
  if (!parsed.reply?.trim()) throw new Error("Gemini response missing a reply.");
  return { reply: parsed.reply.trim(), recipe: parsed.recipe ? clampRecipe(parsed.recipe) : undefined };
}

// Keep recipe fields short so a rambling model can never break the tight card layout.
function clampRecipe(r: RecipeData): RecipeData {
  const t = (v: string | undefined, max: number) => (v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  return {
    name: t(r.name, 40) || "Custom Recipe",
    blurb: t(r.blurb, 140),
    method: t(r.method, 18) || "V60",
    methodSub: t(r.methodSub, 18),
    dose: t(r.dose, 14),
    doseSub: t(r.doseSub, 18),
    water: t(r.water, 14),
    waterSub: t(r.waterSub, 18),
    temp: t(r.temp, 14),
    tempSub: t(r.tempSub, 18),
    grind: t(r.grind, 14),
    grindSub: t(r.grindSub, 18),
    time: t(r.time, 14),
    timeSub: t(r.timeSub, 18),
  };
}
