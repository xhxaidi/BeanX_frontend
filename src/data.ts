// BeanX (original UI) seed data — entries, origins, methods, map pins, recipe.
// Entry mirrors the backend Prisma shape (Bean + Brew + Passport) so the detail
// screen can show the full coffee / brew breakdown.

export type Flavors = { acidity: number; body: number; sweetness: number };

export type RoastLevel = "LIGHT" | "MEDIUM_LIGHT" | "MEDIUM" | "MEDIUM_DARK" | "DARK";
export type BrewSource = "AI" | "USER";
export type GrindSizeUnit = "CLICKS" | "MICRONS";

// A single brew method's parameters. A coffee can have several (V60, Chemex, …).
export type BrewConfig = {
  method: string;
  technique?: string;
  inBeanWeight?: number; // g
  outBeanWeight?: number; // g
  waterVolume?: number; // g / ml
  waterTemp?: number; // °C
  grindSize?: number;
  grindSizeUnit?: GrindSizeUnit;
  bloomTime?: number; // seconds
  brewTime?: number; // seconds
  brewingTool?: string;
  difficultyLevel?: number; // 1–5
};

export type Entry = {
  id: string;
  bean: string;
  date: string;
  method: string;
  type: "origin" | "cafe";
  origin?: string;
  cafe?: string;
  notes: string; // personal tasting notes (Passport.personalTastingNotes)
  flavors: Flavors; // acidity / body / sweetness (0–5)
  tags: string[]; // Bean.tastingNotes
  rating: number;

  // Bean detail
  variety?: string; // arabica / robusta / cultivar
  coffeeCategory?: string; // grading — Specialty / S-graded
  roastProfile?: RoastLevel;
  processMethod?: string;
  estateFarm?: string;
  altitude?: string;

  // Brew detail
  source?: BrewSource;
  technique?: string;
  brewMethod?: string;
  brewingTool?: string;
  waterTemp?: number; // °C
  grindSize?: number;
  grindSizeUnit?: GrindSizeUnit;
  inBeanWeight?: number; // g
  outBeanWeight?: number; // g
  waterVolume?: number; // g / ml
  bloomTime?: number; // seconds
  brewTime?: number; // seconds
  brewingGuide?: string;
  difficultyLevel?: number; // 1–5

  // Extra brew methods beyond the primary one above (shown as a swipeable carousel).
  brews?: BrewConfig[];
};

export const INITIAL_ENTRIES: Entry[] = [
  {
    id: "e-yirgacheffe-konga",
    bean: "Yirgacheffe Konga",
    date: "Apr 22",
    method: "V60",
    type: "origin",
    origin: "Ethiopia",
    notes: "Jasmine tea on the nose, peach syrup finish. Cleanest cup of the week.",
    flavors: { acidity: 4.5, body: 2.8, sweetness: 4.0 },
    tags: ["Jasmine", "Peach", "Honey"],
    rating: 5,
    variety: "Heirloom (Arabica)",
    coffeeCategory: "Specialty · 86 pts",
    roastProfile: "LIGHT",
    processMethod: "Washed",
    estateFarm: "Konga Cooperative",
    altitude: "1,950 m",
    source: "USER",
    technique: "Pour-over",
    brewMethod: "V60",
    brewingTool: "Hario V60 · 02 ceramic",
    waterTemp: 88,
    grindSize: 7,
    grindSizeUnit: "CLICKS",
    inBeanWeight: 15,
    outBeanWeight: 230,
    waterVolume: 250,
    bloomTime: 45,
    brewTime: 195,
    brewingGuide: "Bloom with 45 g for 45 s, then two pours to 250 g. Aim for a 3:15 total. Keep the bed flat for an even extraction.",
    difficultyLevel: 2,
  },
  {
    id: "e-house-blend-dark",
    bean: "House blend · dark",
    date: "Apr 21",
    method: "Espresso",
    type: "cafe",
    cafe: "Fuglen Tokyo",
    notes: "Rich, chocolatey, a touch bitter on the tail — classic Italian pull.",
    flavors: { acidity: 2.0, body: 4.6, sweetness: 2.8 },
    tags: ["Cocoa", "Toast", "Nutty"],
    rating: 4,
    variety: "Arabica blend",
    coffeeCategory: "Commercial · house",
    roastProfile: "DARK",
    processMethod: "Natural",
    estateFarm: "Fuglen house roast",
    altitude: "—",
    source: "USER",
    technique: "Espresso",
    brewMethod: "Espresso",
    brewingTool: "La Marzocco Linea",
    waterTemp: 93,
    grindSize: 250,
    grindSizeUnit: "MICRONS",
    inBeanWeight: 18,
    outBeanWeight: 36,
    waterVolume: 36,
    brewTime: 28,
    brewingGuide: "18 g in, 36 g out in ~28 s. Dark roast pulls fast — go a hair coarser if it gushes.",
    difficultyLevel: 4,
  },
  {
    id: "e-huila-pink-bourbon",
    bean: "Huila Pink Bourbon",
    date: "Apr 19",
    method: "Aeropress",
    type: "origin",
    origin: "Colombia",
    notes: "Surprised by the red-fruit punch. Would push the grind one notch finer.",
    flavors: { acidity: 3.8, body: 3.5, sweetness: 4.2 },
    tags: ["Red fruit", "Cocoa", "Winey"],
    rating: 4,
    variety: "Pink Bourbon",
    coffeeCategory: "Specialty · 88 pts",
    roastProfile: "MEDIUM_LIGHT",
    processMethod: "Washed",
    estateFarm: "Finca El Mirador",
    altitude: "1,700 m",
    source: "USER",
    technique: "Immersion",
    brewMethod: "Aeropress",
    brewingTool: "Aeropress · inverted",
    waterTemp: 90,
    grindSize: 12,
    grindSizeUnit: "CLICKS",
    inBeanWeight: 15,
    outBeanWeight: 220,
    waterVolume: 230,
    bloomTime: 30,
    brewTime: 120,
    brewingGuide: "Inverted, 15 g : 230 g, 90 °C. Steep 2 min, flip and press slow. Finer grind lifts the red fruit.",
    difficultyLevel: 2,
  },
  {
    id: "e-kenyan-aa-nyeri",
    bean: "Kenyan AA Nyeri",
    date: "Apr 17",
    method: "Chemex",
    type: "origin",
    origin: "Kenya",
    notes: "Blackcurrant and tomato vine. Sparkling acidity, bright all the way down.",
    flavors: { acidity: 4.8, body: 3.0, sweetness: 3.2 },
    tags: ["Blackcurrant", "Winey", "Bright"],
    rating: 5,
    variety: "SL28 · SL34",
    coffeeCategory: "Specialty AA · 87 pts",
    roastProfile: "MEDIUM",
    processMethod: "Washed",
    estateFarm: "Tegu Factory",
    altitude: "1,800 m",
    source: "USER",
    technique: "Pour-over",
    brewMethod: "Chemex",
    brewingTool: "Chemex · 6-cup",
    waterTemp: 94,
    grindSize: 25,
    grindSizeUnit: "CLICKS",
    inBeanWeight: 30,
    outBeanWeight: 470,
    waterVolume: 500,
    bloomTime: 45,
    brewTime: 240,
    brewingGuide: "30 g : 500 g, 94 °C. Slow pulses keep the high acidity sweet rather than sharp. ~4 min total.",
    difficultyLevel: 3,
  },
];

// Appended to the passport when a scanned recipe is saved (core flow).
export const SCANNED_ENTRY: Entry = {
  id: "e-scanned-today",
  bean: "Yirgacheffe Konga",
  date: "Today",
  method: "V60",
  type: "origin",
  origin: "Ethiopia",
  notes: "Fresh scan — light Ethiopian, brewed Morning Clarity recipe at 88°C.",
  flavors: { acidity: 4.4, body: 2.7, sweetness: 4.1 },
  tags: ["Jasmine", "Bergamot", "Peach"],
  rating: 5,
  variety: "Heirloom (Arabica)",
  coffeeCategory: "Specialty · 86 pts",
  roastProfile: "LIGHT",
  processMethod: "Washed",
  estateFarm: "Konga Cooperative",
  altitude: "1,950 m",
  source: "AI",
  technique: "Pour-over",
  brewMethod: "V60",
  brewingTool: "Hario V60 · 02 ceramic",
  waterTemp: 88,
  grindSize: 7,
  grindSizeUnit: "CLICKS",
  inBeanWeight: 15,
  outBeanWeight: 230,
  waterVolume: 250,
  bloomTime: 45,
  brewTime: 195,
  brewingGuide: "Bloom with 45 g for 45 s, then two pours to 250 g. Aim for a 3:15 total. Keep the bed flat for an even extraction.",
  difficultyLevel: 2,
};

export const ROAST_LABEL: Record<RoastLevel, string> = {
  LIGHT: "Light",
  MEDIUM_LIGHT: "Medium-light",
  MEDIUM: "Medium",
  MEDIUM_DARK: "Medium-dark",
  DARK: "Dark",
};

// The entry's primary brew (its flat fields) plus any extra methods, as a flat list.
// Mirrors how the detail screen builds its brew carousel.
export function brewsOf(entry: Entry): BrewConfig[] {
  const primary: BrewConfig = {
    method: entry.brewMethod ?? entry.method,
    technique: entry.technique,
    inBeanWeight: entry.inBeanWeight,
    outBeanWeight: entry.outBeanWeight,
    waterVolume: entry.waterVolume,
    waterTemp: entry.waterTemp,
    grindSize: entry.grindSize,
    grindSizeUnit: entry.grindSizeUnit,
    bloomTime: entry.bloomTime,
    brewTime: entry.brewTime,
    brewingTool: entry.brewingTool,
    difficultyLevel: entry.difficultyLevel,
  };
  return [primary, ...(entry.brews ?? [])];
}

// Brew ratio as a "1:x" string, or undefined when dose/water are missing.
export function brewRatio(b: BrewConfig): string | undefined {
  return b.inBeanWeight && b.waterVolume ? `1:${(b.waterVolume / b.inBeanWeight).toFixed(1)}` : undefined;
}

// Grind size as a labelled string ("7 clicks", "250 µm"), or "—".
export function grindLabel(b: BrewConfig): string {
  if (b.grindSize == null) return "—";
  const unit = b.grindSizeUnit === "MICRONS" ? " µm" : b.grindSizeUnit === "CLICKS" ? " clicks" : "";
  return `${b.grindSize}${unit}`;
}

// Format a duration in seconds as m:ss (or s if under a minute).
export function formatDuration(secs?: number): string {
  if (secs == null) return "—";
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export type MapPin = {
  type: "origin" | "cafe";
  name: string;
  location: string;
  lat: number; // real coords for the native map
  lng: number;
  x: number; // % position on the stylized SVG fallback map
  y: number;
  tags: string[];
};

export const MAP_PINS: MapPin[] = [
  { type: "origin", name: "Ethiopia · Yirgacheffe", location: "Sidamo region", lat: 6.16, lng: 38.2, x: 60, y: 50, tags: ["Floral", "Citrus"] },
  { type: "origin", name: "Colombia · Huila", location: "Andes, 1700m", lat: 2.53, lng: -75.52, x: 26, y: 62, tags: ["Chocolate", "Caramel"] },
  { type: "origin", name: "Brazil · Minas Gerais", location: "Cerrado", lat: -18.5, lng: -46.5, x: 28, y: 75, tags: ["Nutty", "Low acid"] },
  { type: "origin", name: "Kenya · Nyeri", location: "Central highlands", lat: -0.42, lng: 36.95, x: 62, y: 58, tags: ["Blackcurrant", "Winey"] },
  { type: "origin", name: "Guatemala · Antigua", location: "Volcanic soil", lat: 14.56, lng: -90.73, x: 22, y: 52, tags: ["Cocoa", "Spicy"] },
  { type: "cafe", name: "Fuglen Tokyo", location: "Tomigaya, Shibuya", lat: 35.666, lng: 139.689, x: 85, y: 48, tags: ["V60", "Nordic"] },
  { type: "cafe", name: "Blue Bottle Kiyosumi", location: "Tokyo, Japan", lat: 35.681, lng: 139.8, x: 87, y: 50, tags: ["Pour over"] },
  { type: "cafe", name: "The Barn", location: "Berlin, Germany", lat: 52.529, lng: 13.401, x: 54, y: 38, tags: ["Filter", "Specialty"] },
  { type: "cafe", name: "Four Barrel", location: "San Francisco, US", lat: 37.767, lng: -122.422, x: 14, y: 45, tags: ["Espresso"] },
];

export type Origin = {
  name: string;
  code: string;
  emoji: string;
  flavor: string;
  region: string;
  altitude: string;
  tags: string[];
  about: string;
};

export const ORIGINS: Origin[] = [
  { name: "Ethiopia", code: "ET", emoji: "🇪🇹", flavor: "Floral · citrus", region: "Yirgacheffe · Sidamo", altitude: "1,800–2,200m", tags: ["Jasmine", "Bergamot", "Peach"], about: "Birthplace of coffee. Yirgacheffe beans are washed, dried on raised beds, and famed for tea-like clarity and floral top-notes." },
  { name: "Colombia", code: "CO", emoji: "🇨🇴", flavor: "Chocolate · caramel", region: "Huila, Nariño", altitude: "1,500–2,000m", tags: ["Cocoa", "Red fruit", "Nutty"], about: "Balanced, sweet and full-bodied. Colombian beans from the Andes ripen slowly at altitude, developing deep caramel sweetness." },
  { name: "Brazil", code: "BR", emoji: "🇧🇷", flavor: "Nutty · low acid", region: "Minas Gerais · Cerrado", altitude: "800–1,400m", tags: ["Hazelnut", "Chocolate", "Smooth"], about: "The world's largest producer. Natural-process Brazilian beans deliver a heavy body with chocolate and nut notes — espresso gold." },
  { name: "Japan", code: "JP", emoji: "🇯🇵", flavor: "Craft cafés", region: "Tokyo · Kyoto", altitude: "Specialty scene", tags: ["Pour-over", "Cold brew"], about: "Japan isn't a grower but a temple of brewing craft. The Kyoto-style slow drip and third-wave kissaten shaped modern filter culture." },
  { name: "Guatemala", code: "GT", emoji: "🇬🇹", flavor: "Cocoa · spice", region: "Antigua · Huehuetenango", altitude: "1,500–2,000m", tags: ["Cocoa", "Spice", "Winey"], about: "Volcanic soil and shade-grown Bourbon varietals produce complex, cocoa-forward cups with lingering spice." },
  { name: "Kenya", code: "KE", emoji: "🇰🇪", flavor: "Bright · winey", region: "Nyeri · Kirinyaga", altitude: "1,600–2,100m", tags: ["Blackcurrant", "Tomato", "Winey"], about: "SL28 and SL34 varietals give Kenyan coffee its hallmark blackcurrant punch — sharp, juicy, unmistakable." },
];

export type MethodTechnique = { name: string; by: string; note: string };
export type Method = {
  name: string;
  desc: string;
  icon: string;
  slug: string;
  summary: string; // one-liner about what the method is / tastes like
  technique: string; // how to brew it well
  matchMethods: string[]; // brewMethod strings on entries that count as this method (case-insensitive)
  famous: MethodTechnique[];
};

export const METHODS: Method[] = [
  {
    name: "Pour-over · V60",
    desc: "Clean, bright, nuanced flavors",
    icon: "v60",
    slug: "v60",
    summary: "A cone dripper with spiral ridges and one big hole — total control over flow and extraction for a clean, articulate cup.",
    technique:
      "Rinse the paper, add grounds, and pour in stages. A 30–45s bloom lets CO₂ escape, then slow concentric pours keep the bed even. Grind medium-fine, aim for a 1:16–1:17 ratio and 2:30–3:15 total.",
    matchMethods: ["V60", "Pour-over", "Pour over", "Pourover"],
    famous: [
      { name: "The 4:6 Method", by: "Tetsu Kasuya", note: "2016 World Brewers Cup winner. Splits the pour into five — the first 40% dials sweetness vs acidity, the last 60% dials strength." },
      { name: "The Ultimate V60", by: "James Hoffmann", note: "Bloom, two main pours and a gentle swirl to flatten the bed for a more even extraction." },
      { name: "Rao Spin", by: "Scott Rao", note: "A gentle spin of the slurry after the last pour settles grounds evenly for higher, more uniform extraction." },
    ],
  },
  {
    name: "French press",
    desc: "Full body, rich and bold",
    icon: "french",
    slug: "french-press",
    summary: "Full immersion through a metal mesh filter. Oils and fine particles pass through for a heavy, rich, textured body.",
    technique: "Coarse grind, ~1:15 ratio. Steep 4 minutes, break the crust and skim the foam, then press slowly — or decant without pressing for a cleaner cup.",
    matchMethods: ["French press", "French Press", "Press"],
    famous: [
      { name: "The Hoffmann Method", by: "James Hoffmann", note: "Steep, break the crust at 4 min, skim foam and floaters, wait 5–8 min, then plunge just below the surface." },
      { name: "No-Plunge Clean Cup", by: "Community", note: "Skip pressing entirely — let grounds settle and decant gently for a lighter, near-sediment-free cup." },
    ],
  },
  {
    name: "Aeropress",
    desc: "Versatile, fast, concentrated",
    icon: "aero",
    slug: "aeropress",
    summary: "A sealed pressure brewer — immersion plus a gentle push through a paper filter. Fast, forgiving and endlessly tweakable.",
    technique: "Fine-medium grind, standard or inverted. Short steep (1–2 min), then a slow 20–30s press. Small doses plus dilution give an 'americano'-style clarity.",
    matchMethods: ["Aeropress", "AeroPress"],
    famous: [
      { name: "The Inverted Method", by: "Community", note: "Brew upside-down so nothing drips early — full control of steep time before you flip and press." },
      { name: "World AeroPress recipes", by: "WAC champions", note: "Championship recipes trend toward higher temps, coarser grinds and bypass dilution for clarity and sweetness." },
    ],
  },
  {
    name: "Moka pot",
    desc: "Espresso-like, stovetop classic",
    icon: "moka",
    slug: "moka-pot",
    summary: "A stovetop pressure brewer — steam pushes water up through the grounds for an intense, espresso-adjacent shot.",
    technique: "Fine (not espresso-fine) grind, fill the base to the valve with pre-boiled water, low-medium heat. Pull it off when it gurgles and hisses; cool the base to stop extraction.",
    matchMethods: ["Moka", "Moka pot", "Mokapot"],
    famous: [
      { name: "The Hoffmann Moka", by: "James Hoffmann", note: "Start with pre-boiled water and low heat to avoid metallic, over-extracted flavors, and take it off early." },
      { name: "Ice-Bath Finish", by: "Community", note: "Cooling the base the moment coffee flows halts extraction sharply for a cleaner, sweeter shot." },
    ],
  },
  {
    name: "Chemex",
    desc: "Ultra clean, paper filtered",
    icon: "chemex",
    slug: "chemex",
    summary: "An hourglass carafe with a very thick bonded paper filter — the cleanest, most tea-like filter cup you can make.",
    technique: "Medium-coarse grind (the thick filter slows flow). Rinse the filter thoroughly, bloom, then steady center pours. 1:16–1:17, 4–5 min total.",
    matchMethods: ["Chemex"],
    famous: [
      { name: "Continuous Pour", by: "Community", note: "After the bloom, hold a steady water level with slow center pours for an even, unhurried extraction." },
      { name: "Hoffmann Chemex", by: "James Hoffmann", note: "A slightly coarser grind and more agitation compensate for the slow-draining thick filter." },
    ],
  },
];

// Find the method whose matchMethods include a given brewMethod string (case-insensitive).
export function methodForBrew(brewMethod: string | undefined): Method | undefined {
  if (!brewMethod) return undefined;
  const norm = brewMethod.trim().toLowerCase();
  return METHODS.find((m) => m.matchMethods.some((x) => x.toLowerCase() === norm));
}

export const MOODS = ["Cozy & warm", "Dark & intense", "Light & floral", "Rainy day", "Energized", "Sweet & smooth"];

export const MOOD_REPLIES: Record<string, string> = {
  "Cozy & warm": "Cozy it is. Let's go with a French press — chocolatey, full-bodied, zero fuss. Scan any beans or I'll suggest a blend.",
  "Dark & intense": "Dark & intense unlocked. I'll tune toward a Moka or stovetop — high pressure pulls out caramel and toast. Scan the packet when ready.",
  "Light & floral": "Floral mode. A V60 at 88°C with light roast Ethiopian would be magic — scan a packet and I'll dial it in.",
  "Rainy day": "Rainy day = slow pour + low-acid body. I'm thinking Chemex with a medium-dark Brazilian. Drop a packet in.",
  Energized: "Espresso or Aeropress — high dose, fast extraction, deep caffeine hit. Ready when you are.",
  "Sweet & smooth": "Sweet & smooth calls for a washed Colombian, Aeropress, inverted, 90°C. Scan beans for a precise recipe.",
};

export function answerFor(q: string): string {
  const ql = q.toLowerCase();
  if (ql.includes("88") || ql.includes("temp")) return "Light roasts lock their delicate acids in at slightly lower temps. 88°C extracts jasmine and bergamot without pulling bitter tannins — above 92°C you'd lose that floral clarity.";
  if (ql.includes("grind")) return "I'd hold at medium for this recipe. Finer would over-extract and flatten the peach note. If your cup tastes thin, try 6 clicks instead of 7.";
  if (ql.includes("alt") || ql.includes("another")) return "You could switch to Aeropress, inverted method, 92°C, 1:14 ratio, 2-min steep. It'll punch up body at the cost of some jasmine brightness.";
  if (ql.includes("cozy") || ql.includes("warm")) return "For cozy & warm I'd lean toward a French press with a medium-dark roast — full body, chocolatey, no fuss.";
  if (ql.includes("dark") || ql.includes("intense")) return "Dark & intense calls for Moka or espresso — higher pressure pulls out the caramel and toast notes.";
  return "Got it. Scan your beans and I'll tailor the recipe to their origin, roast and flavor profile.";
}

export const RECIPE = {
  name: "Morning Clarity · V60",
  blurb: "Light Ethiopian beans thrive in a pour-over. Slightly cooler water and a slow bloom draws out the floral top-notes without bitterness.",
  cells: [
    { label: "Method", value: "V60", sub: "pour-over", icon: "method" },
    { label: "Dose", value: "15g", sub: "beans", icon: "scale" },
    { label: "Water", value: "250g", sub: "1:17 ratio", icon: "drop" },
    { label: "Temp", value: "88°C", sub: "190°F", icon: "flame" },
    { label: "Grind", value: "Medium", sub: "7 clicks", icon: "grind" },
    { label: "Time", value: "3:15", sub: "total", icon: "clock" },
  ],
} as const;
