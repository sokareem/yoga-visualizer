import type {
  AimId,
  CenterId,
  Difficulty,
  MeditationId,
  MuscleGroupId,
  MuscleTarget,
  OrganAreaId,
  OrganTarget,
  Pose,
  PracticeSequence,
  SequenceLevel,
  Style,
  ThemeId,
} from "./data/types";
import { AIMS, AIM_BY_ID, AIM_HONESTY_LABELS, PLANNER_NOTE } from "./data/aims";
import { THEMES, THEME_BY_ID, THEME_HONESTY_LABELS, type ThemeDef } from "./data/themes";
import {
  MEDITATIONS,
  MEDITATION_BREATHS,
  MEDITATION_DURATIONS,
  MEDITATION_HONESTY_LABELS,
  meditationBreathsFor,
  meditationCycleSeconds,
  nearestMeditationMinutes,
  type MeditationPractice,
} from "./data/meditations";
import { POSES } from "./data/poses";
import {
  MUSCLE_GROUPS,
  ORGAN_AREAS,
  MUSCLE_GROUP_BY_ID,
  ORGAN_AREA_BY_ID,
  MUSCLE_ROLE_LABELS,
} from "./data/bodyTargets";
import { CHANNEL_BY_ID, ACUPOINT_BY_CODE } from "./data/channels";
import { CENTERS } from "./data/centers";
import { STYLE_LABELS, STYLE_ORDER, GENTLE_KUMBHAKA, GENTLE_KUMBHAKA_ID, PRACTICE_SEQUENCES } from "./data/sequences";
import { detectEnergyPoints } from "./energyDetection";

// Find engine: keyword interpretation, facet filtering, weighted sorting, curated
// guide matching, and a rule-based planner for custom guides. It is not AI and
// sends no data anywhere. Energy, channel, and subtle-body fields are matched
// as traditional / symbolic labels and shown as such in the UI.

export type FindSort = "best" | "easiest" | "hardest" | "energy" | "focus" | "name";

export const SORT_OPTIONS: { id: FindSort; label: string }[] = [
  { id: "best", label: "Best match" },
  { id: "easiest", label: "Easiest first" },
  { id: "hardest", label: "Hardest first" },
  { id: "energy", label: "Strongest symbolic energy score" },
  { id: "focus", label: "Most focused (fewest muscle groups)" },
  { id: "name", label: "Name A–Z" },
];

export const POSE_LEVEL_RANK: Record<Difficulty, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

export interface FindFilters {
  query: string;
  muscles: MuscleGroupId[];
  organs: OrganAreaId[];
  aims: AimId[];
  style: Style | "";
  level: Difficulty | "";
  sort: FindSort;
  minutes: number; // chosen practice length in minutes; 0 = any length
}

// Practice length options on the Find page. The custom-guide planner fits the
// plan (pose count and breaths per pose) and guided meditations to this length.
export const PRACTICE_LENGTH_OPTIONS: { minutes: number; label: string }[] = [
  { minutes: 0, label: "Any length" },
  { minutes: 5, label: "About 5 minutes" },
  { minutes: 10, label: "About 10 minutes" },
  { minutes: 15, label: "About 15 minutes" },
  { minutes: 20, label: "About 20 minutes" },
  { minutes: 30, label: "About 30 minutes" },
  { minutes: 45, label: "About 45 minutes" },
  { minutes: 60, label: "About 60 minutes" },
];

export interface InterpretedQuery {
  raw: string;
  tokens: string[];
  freeTokens: string[];
  aims: AimId[];
  muscles: MuscleGroupId[];
  organs: OrganAreaId[];
  symptoms: string[]; // health or symptom words: no custom treatment plan is made
  symbolicCenter: boolean; // query names a chakra / energy center
  centers: CenterId[]; // named energy centers found in the query
  themes: ThemeId[]; // practice themes matched by plain or obscure words
  themeHits: { theme: ThemeId; phrase: string }[]; // exact keyword hits
  corrections: { from: string; to: string }[]; // close spelling matches
  unmatchedTokens: string[]; // words with no library match
  minutes: number | null; // length parsed from words such as "20 minutes"
  summary: string[];
}

export interface PoseMatch {
  pose: Pose;
  score: number;
  matchedLabels: string[];
  reasons: string[];
  muscleHits: MuscleTarget[];
  organHits: OrganTarget[];
  energyScore: number;
}

export interface SequenceMatch {
  sequence: PracticeSequence;
  score: number;
  reason: string;
  matchedPoseCount: number;
  estimatedMinutes: number;
}

export interface MeditationMatch {
  meditation: MeditationPractice;
  score: number;
  reasons: string[];
  minutes: number;
  breaths: number; // breaths in the chosen session length at the practice's pace
  matchedThemes: ThemeId[]; // understood themes that include this practice
}

export interface CustomPlan {
  id: "custom-guide";
  title: string;
  style: Style;
  level: SequenceLevel;
  summary: string;
  honesty: string;
  mode: AimId | "targeted" | "general" | "theme";
  poses: { id: string; reason: string }[];
  suggestedBreaths: number;
  breathPatternId?: string;
  practiceUrl: string;
  variant: number;
  maxVariants: number;
  notes: string[]; // planner notes shown under the guide (includes PLANNER_NOTE)
  estimatedMinutes: number; // estimated time at the suggested breaths per pose
  targetMinutes: number | null; // chosen or parsed practice length, if any
  breathsPerPose: number; // same as suggestedBreaths; kept explicit for cards
  themeIds: ThemeId[]; // themes that shaped a theme plan
}

export interface SearchResult {
  interpreted: InterpretedQuery;
  activeMuscles: MuscleGroupId[];
  activeOrgans: OrganAreaId[];
  activeAims: AimId[];
  hasCriteria: boolean;
  poses: PoseMatch[];
  sequences: SequenceMatch[];
  meditations: MeditationMatch[];
  plan: CustomPlan | null;
  planReason: string | null; // plain message when no custom guide was built
}

// Aim pools, plan styles, breath counts, and traditional-symbolic flags all
// come from src/data/aims.ts, so each aim is defined in one place.
export const AIM_POOLS: Record<AimId, string[]> = Object.fromEntries(
  AIMS.map((a) => [a.id, a.pool]),
) as Record<AimId, string[]>;

const AIM_PLAN_STYLE: Record<AimId, Style> = Object.fromEntries(
  AIMS.map((a) => [a.id, a.planStyle]),
) as Record<AimId, Style>;

const AIM_BREATHS: Record<AimId, number> = Object.fromEntries(
  AIMS.map((a) => [a.id, a.breaths]),
) as Record<AimId, number>;

const TRADITIONAL_AIMS: AimId[] = AIMS.filter((a) => a.honesty === "traditional-symbolic").map((a) => a.id);

// How many aim pools include each pose. Used as a small tie-breaker so broadly
// useful shapes come before niche shapes in a custom guide.
const POOL_MEMBERSHIP = new Map<string, number>();
for (const ids of Object.values(AIM_POOLS)) {
  for (const id of ids) POOL_MEMBERSHIP.set(id, (POOL_MEMBERSHIP.get(id) ?? 0) + 1);
}

const REST_CLOSERS = new Set(["savasana", "balasana", "makarasana"]);
const PREP_FIRST = ["marjaryasana-bitilasana", "tadasana", "sukhasana", "urdhva-hastasana"];
const MAX_PLAN_POSES = 7;

export const EXAMPLE_QUERIES = [
  "warm up for a run",
  "build more vital force",
  "I'd like to build my light body (etheric)",
  "desk reset for neck and shoulders",
  "tight hamstrings",
  "wind down for sleep",
  "core strength",
  "hip openers",
  "dreaming",
  "altered consciousness",
  "sexual health",
  "sexual health, dreaming, altered consciousness",
];

// Planning estimates. A plan fits a chosen length by adjusting the pose count
// and breaths per pose. Times follow the practice timer with auto-advance on:
// each pose's own breath cue (or the gentle hold pattern), the timer's default
// entry time, and both sides for two-sided poses. They are plain estimates,
// not medical prescriptions.
const PLAN_ENTRY_SEC = 5; // practice timer's default time to get into each side
const PLAN_CLOSER_ENTRY_SEC = 5;
const PLAN_CYCLE_FALLBACK_SEC = 10; // only if a pose has no breath cue
// Limits for a length-fitted custom plan. Longer sessions can add both poses
// (up to PLAN_MAX_MAINS main poses plus one closing rest) and breaths per pose
// (up to PLAN_MAX_BREATHS). Without a chosen length, plans stay at 2–7 poses.
// Keep these in line with MAX_CUSTOM_POSES and MAX_CUSTOM_BREATHS in practice.ts.
const PLAN_MAX_BREATHS = 20;
const PLAN_MAX_MAINS = 20;
// Each breath away from the aim's base pace costs this many seconds when the
// fit compares breath counts at the same pose count. It keeps the pace near the
// aim's base while the fit looks for the longest pose list that still fits.
const PLAN_BREATH_PENALTY_SEC = 12;

// ---------- Text helpers ----------

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "to", "for", "of", "in", "on", "at", "with", "from", "by", "as",
  "i", "im", "id", "me", "my", "we", "you", "your", "it", "its", "this", "that", "these", "those",
  "want", "wants", "wanted", "need", "needs", "would", "could", "should", "like", "please", "help",
  "get", "got", "be", "am", "is", "are", "was", "were", "do", "does", "did", "have", "has", "had",
  "more", "some", "any", "good", "best", "great", "really", "very", "just", "also", "about", "into",
  "build", "building", "make", "making", "feel", "feeling", "practice", "practices", "yoga", "pose",
  "poses", "guide", "guides", "sequence", "sequences", "session", "usually", "done", "which", "what",
  "how", "can", "up", "out", "so", "then", "there", "here", "if", "when", "while", "after", "before",
  "more", "much", "lot", "bit", "one", "two", "three",
]);

// Health or symptom words. The app never builds a treatment plan from these.
// It still shows matching poses and gentle guides with a clear safety notice.
const SYMPTOM_TERMS = [
  "pain", "painful", "ache", "aches", "hurt", "hurts", "injury", "injured",
  "sciatica", "arthritis", "rehab", "rehabilitation", "therapy", "therapeutic",
  "treat", "treats", "treatment", "cure", "cures", "heal", "heals", "healing",
  "disease", "disorder", "insomnia", "anxiety", "anxious", "depression",
  "depressed", "ptsd", "trauma", "migraine", "headache", "hypertension",
  "diabetes", "asthma", "glaucoma", "pregnant", "pregnancy", "surgery", "post-op",
  "postop", "symptom", "symptoms", "diagnosis", "diagnose", "health",
];

const CENTER_PHRASES = [
  "energy centers",
  "energy center",
  "chakra system",
  "chakras",
  "chakra",
  "third eye",
  "muladhara",
  "svadhisthana",
  "manipura",
  "anahata",
  "vishuddha",
  "ajna",
  "sahasrara",
];

// Some organ notes describe a caution (for example "challenges steady
// breathing") rather than a benefit. They still match, but with lower weight.
const ORGAN_CAUTION_RE =
  /(skip|challenges|limits the breath|presses into the upper abdomen|strong temporary pressure)/i;

const organNoteWeight = (o: OrganTarget): number => (ORGAN_CAUTION_RE.test(o.note) ? 0.45 : 1);

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const hasPhrase = (text: string, phrase: string): boolean => {
  if (!phrase) return false;
  return new RegExp(`(^| )${escapeRegex(phrase)}( |$)`).test(text);
};

const unique = <T,>(items: T[]): T[] => [...new Set(items)];

interface KeywordEntry<K> {
  id: K;
  phrase: string;
  words: string[];
}

const buildKeywordIndex = <K,>(items: { id: K; keywords: string[] }[]): KeywordEntry<K>[] =>
  items.flatMap((item) =>
    item.keywords.map((keyword) => ({
      id: item.id,
      phrase: normalizeText(keyword),
      words: normalizeText(keyword).split(" "),
    })),
  );

const AIM_KEYWORDS = buildKeywordIndex(AIMS.map((a) => ({ id: a.id, keywords: a.keywords })));
const MUSCLE_KEYWORDS = buildKeywordIndex(
  MUSCLE_GROUPS.map((m) => ({ id: m.id, keywords: m.keywords })),
);
const ORGAN_KEYWORDS = buildKeywordIndex(
  ORGAN_AREAS.map((o) => ({ id: o.id, keywords: o.keywords })),
);

const ORGAN_ALIASES: { phrase: string; organs: OrganAreaId[] }[] = [
  { phrase: "digestion", organs: ["stomach", "intestines"] },
  { phrase: "digestive", organs: ["stomach", "intestines"] },
  { phrase: "detox", organs: ["liver-gallbladder"] },
  { phrase: "detoxify", organs: ["liver-gallbladder"] },
  { phrase: "pelvic floor", organs: ["reproductive-pelvis"] },
  { phrase: "gut", organs: ["stomach", "intestines"] },
];

const MUSCLE_ALIASES: { phrase: string; muscles: MuscleGroupId[] }[] = [
  { phrase: "back", muscles: ["upper-back", "lower-back"] },
  { phrase: "hip", muscles: ["hip-flexors", "hip-rotators", "glutes", "adductors"] },
  { phrase: "hips", muscles: ["hip-flexors", "hip-rotators", "glutes", "adductors"] },
  { phrase: "hip opener", muscles: ["hip-rotators", "adductors", "glutes"] },
  { phrase: "hip openers", muscles: ["hip-rotators", "adductors", "glutes"] },
  { phrase: "thigh", muscles: ["quads", "hamstrings"] },
  { phrase: "thighs", muscles: ["quads", "hamstrings"] },
  { phrase: "leg", muscles: ["quads", "hamstrings", "calves", "glutes"] },
  { phrase: "legs", muscles: ["quads", "hamstrings", "calves", "glutes"] },
  { phrase: "arm", muscles: ["upper-arms", "forearms-wrists", "shoulders"] },
  { phrase: "arms", muscles: ["upper-arms", "forearms-wrists", "shoulders"] },
];

// ---------- Theme index, fuzzy spelling match, and duration parsing ----------

interface ThemeKeywordEntry {
  id: ThemeId;
  phrase: string;
  words: string[];
}

const THEME_KEYWORDS: ThemeKeywordEntry[] = THEMES.flatMap((theme) =>
  theme.keywords.map((keyword) => {
    const phrase = normalizeText(keyword);
    return { id: theme.id, phrase, words: phrase.split(" ") };
  }),
);

// Single-word keywords that can be reached by a close spelling match.
const THEME_SINGLE_WORDS = new Map<string, ThemeId[]>();
for (const entry of THEME_KEYWORDS) {
  if (entry.words.length !== 1) continue;
  const list = THEME_SINGLE_WORDS.get(entry.phrase) ?? [];
  if (!list.includes(entry.id)) list.push(entry.id);
  THEME_SINGLE_WORDS.set(entry.phrase, list);
}

// Words that appear in pose names stay as free keywords when a theme also
// uses them, so an exact pose name (for example "Half Moon Pose" or "Seated
// Twist") still ranks first.
const POSE_NAME_WORDS = new Set<string>();
for (const p of POSES) {
  for (const w of normalizeText(`${p.names.english} ${p.names.sanskrit}`).split(" ")) {
    if (w.length >= 2) POSE_NAME_WORDS.add(w);
  }
}

// Vocabulary for close spelling matches (common typos in obscure queries).
const FUZZY_VOCAB = new Set<string>();
const addVocab = (phrase: string) => {
  for (const w of normalizeText(phrase).split(" ")) if (w.length >= 3) FUZZY_VOCAB.add(w);
};
for (const t of THEMES) {
  addVocab(t.label);
  addVocab(t.short);
  addVocab(t.description);
  for (const k of t.keywords) addVocab(k);
  for (const a of t.aims) {
    const def = AIM_BY_ID.get(a);
    if (def) {
      addVocab(def.label);
      addVocab(def.short);
    }
  }
}
for (const m of MEDITATIONS) {
  addVocab(m.title);
  addVocab(m.short);
  addVocab(m.summary);
  for (const s of m.stages) addVocab(s.name);
}
for (const a of AIMS) {
  addVocab(a.label);
  addVocab(a.short);
  for (const k of a.keywords) addVocab(k);
}
for (const p of POSES) {
  addVocab(p.names.english);
  addVocab(p.names.sanskrit);
  for (const s of p.styles) addVocab(s);
}
for (const m of MUSCLE_GROUPS) {
  addVocab(m.label);
  for (const k of m.keywords) addVocab(k);
}
for (const o of ORGAN_AREAS) {
  addVocab(o.label);
  addVocab(o.short);
  for (const k of o.keywords) addVocab(k);
}
for (const c of CENTERS) {
  addVocab(c.english);
  addVocab(c.sanskrit);
}
for (const s of PRACTICE_SEQUENCES) addVocab(s.title);
for (const t of SYMPTOM_TERMS) addVocab(t);
// Add common -ing forms so a dropped final letter (for example "dreamin")
// still finds its word.
const BASE_VOCAB = new Set(FUZZY_VOCAB);
for (const w of [...FUZZY_VOCAB]) {
  if (w.length < 4) continue;
  FUZZY_VOCAB.add(w.endsWith("e") ? `${w.slice(0, -1)}ing` : `${w}ing`);
}

function hasDirectVocabMatch(token: string): boolean {
  if (FUZZY_VOCAB.has(token)) return true;
  const ts = stemWord(token);
  for (const w of FUZZY_VOCAB) {
    if (stemWord(w) === ts) return true;
  }
  return false;
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// One or two edits for longer words. Returns the closest vocabulary word.
function fuzzyCorrectToken(token: string): string | null {
  if (token.length < 5) return null;
  const max = token.length >= 8 ? 2 : 1;
  let best: { word: string; d: number; priority: number } | null = null;
  for (const w of FUZZY_VOCAB) {
    if (Math.abs(w.length - token.length) > max) continue;
    const d = editDistance(token, w);
    // Prefer a real theme keyword or health word, then a base vocabulary
    // word, then a generated -ing form. This picks "meditation" over
    // "meditating" for "meditatin".
    const priority = THEME_SINGLE_WORDS.has(w) || SYMPTOM_TERMS.includes(w) ? 0 : BASE_VOCAB.has(w) ? 1 : 2;
    if (
      d > 0 &&
      d <= max &&
      (!best ||
        d < best.d ||
        (d === best.d && (priority < best.priority || (priority === best.priority && w < best.word))))
    ) {
      best = { word: w, d, priority };
    }
  }
  return best ? best.word : null;
}

// Parses lengths such as "20 minutes", "20 min", "20-minute", or "half an hour".
function parseDurationMinutes(text: string): { minutes: number; words: string[] } | null {
  const m = text.match(/\b(\d{1,2})\s*(min|mins|minute|minutes)\b/);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n >= 1 && n <= 60) return { minutes: n, words: [m[1], m[2]] };
  }
  if (/\bhalf an hour\b/.test(text)) return { minutes: 30, words: ["half", "an", "hour"] };
  return null;
}

export function interpretQuery(rawQuery: string): InterpretedQuery {
  const raw = rawQuery.trim();
  const text = normalizeText(raw);
  const tokens = text ? text.split(" ") : [];
  const consumed = new Set<string>();
  const aimScores = new Map<AimId, number>();
  const muscles: MuscleGroupId[] = [];
  const organs: OrganAreaId[] = [];
  let symptoms: string[] = [];
  let symbolicCenter = false;
  const centers: CenterId[] = [];
  let minutes: number | null = null;
  const themeRaw: { theme: ThemeId; phrase: string; weight: number }[] = [];

  const consumePhrase = (entry: KeywordEntry<unknown>) => {
    for (const w of entry.words) consumed.add(w);
  };

  if (text) {
    symbolicCenter = CENTER_PHRASES.some((p) => hasPhrase(text, p));
    symptoms = SYMPTOM_TERMS.filter((t) => hasPhrase(text, t));
    for (const s of symptoms) consumed.add(s);

    const duration = parseDurationMinutes(text);
    if (duration) {
      minutes = duration.minutes;
      consumed.add(String(duration.minutes));
      for (const w of duration.words) consumed.add(w);
    }

    // For "heart chakra" or "energy centers", keep the center words as free
    // keywords and do not turn them into muscle or organ filters.
    let aimText = text;
    if (symbolicCenter) {
      for (const c of CENTERS) {
        if (hasPhrase(text, c.english.toLowerCase()) || hasPhrase(text, c.sanskrit.toLowerCase())) {
          centers.push(c.id);
        }
      }
      for (const p of ["energy centers", "energy center", "chakra system", "chakras", "chakra"]) {
        aimText = aimText.split(p).join(" ");
      }
      for (const w of ["chakra", "chakras", "system"]) consumed.add(w);
      if (centers.length === 0) {
        for (const w of ["energy", "center", "centers"]) consumed.add(w);
      }
    }

    // An exact pose name (for example "Yogic Sleep Pose" or "Seated Twist")
    // skips keyword facets, so words inside the name ("sleep") do not filter
    // the pose out. Themes still enrich the results.
    const textNoPose = text.replace(/\bpose\b/g, " ").replace(/\s+/g, " ").trim();
    const exactPoseQuery = POSES.some((p) => {
      const en = normalizeText(p.names.english);
      const enNoPose = en.replace(/\bpose\b/g, " ").replace(/\s+/g, " ").trim();
      return en === text || (textNoPose.length > 0 && enNoPose === textNoPose);
    });

    if (!exactPoseQuery) {
    for (const entry of AIM_KEYWORDS) {
      if (hasPhrase(aimText, entry.phrase)) {
        consumePhrase(entry);
        aimScores.set(entry.id, (aimScores.get(entry.id) ?? 0) + entry.words.length);
      }
    }
    for (const entry of MUSCLE_KEYWORDS) {
      if (hasPhrase(text, entry.phrase)) {
        consumePhrase(entry);
        if (!muscles.includes(entry.id)) muscles.push(entry.id);
      }
    }
    if (!symbolicCenter) {
      for (const entry of ORGAN_KEYWORDS) {
        if (hasPhrase(text, entry.phrase)) {
          consumePhrase(entry);
          if (!organs.includes(entry.id)) organs.push(entry.id);
        }
      }
    }

    // Generic words such as "hip" or "leg" only expand when no specific
    // muscle keyword already matched for that group.
    for (const alias of MUSCLE_ALIASES) {
      if (!hasPhrase(text, alias.phrase)) continue;
      if (alias.muscles.some((m) => muscles.includes(m))) continue;
      for (const m of alias.muscles) if (!muscles.includes(m)) muscles.push(m);
      for (const w of alias.phrase.split(" ")) consumed.add(w);
    }
    if (!symbolicCenter) {
      for (const alias of ORGAN_ALIASES) {
        if (!hasPhrase(text, alias.phrase)) continue;
        for (const o of alias.organs) if (!organs.includes(o)) organs.push(o);
        for (const w of alias.phrase.split(" ")) consumed.add(w);
      }
    }
    }

    // Theme keywords: plain and obscure words (dreaming, altered consciousness,
    // grief, sexual health, and more) expand to poses, meditations, and guides.
    for (const entry of THEME_KEYWORDS) {
      if (!entry.phrase || !hasPhrase(text, entry.phrase)) continue;
      themeRaw.push({ theme: entry.id, phrase: entry.phrase, weight: entry.words.length + entry.phrase.length * 0.05 });
      for (const w of entry.words) if (!POSE_NAME_WORDS.has(w)) consumed.add(w);
    }
  }

  const aimOrder = new Map(AIMS.map((a, i) => [a.id, i]));
  const aims = [...aimScores.entries()]
    .sort((a, b) => b[1] - a[1] || (aimOrder.get(a[0]) ?? 0) - (aimOrder.get(b[0]) ?? 0))
    .map(([id]) => id);

  // Free keywords left after aims, themes, duration, and health words.
  const initialTokens = unique(
    tokens.filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !consumed.has(t) && !symptoms.includes(t)),
  );
  const corrections: { from: string; to: string }[] = [];
  const unmatchedTokens: string[] = [];
  const freeTokens: string[] = [];
  const themeExtra: { theme: ThemeId; phrase: string; weight: number }[] = [];
  for (const token of initialTokens) {
    let fixed: string | null = null;
    if (token.length >= 5) {
      const candidate = fuzzyCorrectToken(token);
      if (candidate) {
        const candidateIsSymptom = SYMPTOM_TERMS.some(
          (t) => hasPhrase(candidate, t) || stemWord(t) === stemWord(candidate),
        );
        // Correct a typo when there is no direct vocabulary match, or when the
        // closest word is a health word (for example "headach" -> "headache",
        // even when "headaches" is in the vocabulary).
        if (!hasDirectVocabMatch(token) || candidateIsSymptom) fixed = candidate;
      }
    }
    if (fixed) {
      const word = fixed;
      corrections.push({ from: token, to: word });
      // A corrected health or symptom word keeps the safety rule: no plan.
      const fixedSymptoms = SYMPTOM_TERMS.filter((t) => hasPhrase(word, t) || stemWord(t) === stemWord(word));
      for (const sym of fixedSymptoms) if (!symptoms.includes(sym)) symptoms.push(sym);
      // A corrected theme word can still open a theme (for example
      // "anxety" -> "anxiety"), but a symptom word never becomes a free
      // keyword and never builds a custom plan.
      for (const tid of THEME_SINGLE_WORDS.get(word) ?? []) themeExtra.push({ theme: tid, phrase: word, weight: 1.2 });
      if (!fixedSymptoms.length && !freeTokens.includes(word)) freeTokens.push(word);
      continue;
    }
    if (token.length >= 5 && !hasDirectVocabMatch(token)) unmatchedTokens.push(token);
    if (!freeTokens.includes(token)) freeTokens.push(token);
  }

  const themeWeight = new Map<ThemeId, number>();
  const themeHits: { theme: ThemeId; phrase: string }[] = [];
  for (const m of [...themeRaw, ...themeExtra]) {
    themeWeight.set(m.theme, (themeWeight.get(m.theme) ?? 0) + m.weight);
    if (!themeHits.some((h) => h.theme === m.theme && h.phrase === m.phrase)) {
      themeHits.push({ theme: m.theme, phrase: m.phrase });
    }
  }
  const themeOrder = new Map(THEMES.map((t, i) => [t.id, i]));
  const themes = [...themeWeight.entries()]
    .sort((a, b) => b[1] - a[1] || (themeOrder.get(a[0]) ?? 0) - (themeOrder.get(b[0]) ?? 0))
    .map(([id]) => id);

  const summary: string[] = [];
  for (const a of aims) summary.push(`Aim: ${AIM_BY_ID.get(a)?.label ?? a}`);
  for (const m of muscles) summary.push(`Muscle group: ${MUSCLE_GROUP_BY_ID.get(m)?.label ?? m}`);
  for (const o of organs) summary.push(`Organ or area: ${ORGAN_AREA_BY_ID.get(o)?.label ?? o}`);
  if (symbolicCenter) {
    summary.push(
      centers.length
        ? `Energy center (traditional / symbolic): ${centers.map((c) => CENTER_BY_ID.get(c)?.english ?? c).join(", ")}`
        : "Energy center / chakra search (traditional / symbolic)",
    );
  }
  for (const tid of themes) {
    const t = THEME_BY_ID.get(tid);
    if (t) summary.push(`Theme: ${t.label} (${THEME_HONESTY_LABELS[t.honesty]})`);
  }
  if (minutes) summary.push(`Practice length: about ${minutes} min (from your words)`);
  if (freeTokens.length) summary.push(`Keywords: ${freeTokens.join(", ")}`);
  for (const c of corrections) summary.push(`Close match: ${c.from} → ${c.to}`);
  if (unmatchedTokens.length) summary.push(`No library match for: ${unmatchedTokens.join(", ")}`);
  if (symptoms.length) summary.push(`Health or symptom word: ${symptoms.join(", ")} (no treatment plan)`);

  return {
    raw,
    tokens,
    freeTokens,
    aims,
    muscles,
    organs,
    symptoms,
    symbolicCenter,
    centers,
    themes,
    themeHits,
    corrections,
    unmatchedTokens,
    minutes,
    summary,
  };
}

// ---------- Pose index + scoring ----------

interface TextField {
  text: string;
  weight: number;
  label: string;
}

const FIELD_WEIGHT = {
  name: 14,
  muscle: 9,
  organ: 9,
  benefit: 6,
  style: 4,
  breath: 3,
  physiology: 3,
  level: 2,
  flow: 2,
  center: 2,
  channel: 1,
} as const;

const poseFieldCache = new Map<string, TextField[]>();
const centerNames = new Map(CENTERS.map((c) => [c.id, `${c.english} ${c.sanskrit} ${c.id}`]));
const CENTER_BY_ID = new Map(CENTERS.map((c) => [c.id, c]));

function fieldsForPose(pose: Pose): TextField[] {
  const cached = poseFieldCache.get(pose.id);
  if (cached) return cached;
  const fields: TextField[] = [];
  fields.push({
    text: normalizeText(`${pose.names.english} ${pose.names.sanskrit} ${pose.id.replace(/-/g, " ")}`),
    weight: FIELD_WEIGHT.name,
    label: "Name",
  });
  for (const m of pose.bodyTargets.muscles) {
    const def = MUSCLE_GROUP_BY_ID.get(m.group);
    if (!def) continue;
    fields.push({
      text: normalizeText(`${def.label} ${def.keywords.join(" ")}`),
      weight: FIELD_WEIGHT.muscle,
      label: `Muscle: ${def.label} (${MUSCLE_ROLE_LABELS[m.role].toLowerCase()})`,
    });
  }
  for (const o of pose.bodyTargets.organs) {
    const def = ORGAN_AREA_BY_ID.get(o.area);
    if (!def) continue;
    fields.push({
      text: normalizeText(`${def.label} ${def.keywords.join(" ")}`),
      weight: FIELD_WEIGHT.organ,
      label: `Organ area: ${def.short}`,
    });
  }
  fields.push({ text: normalizeText(pose.benefits.join(" ")), weight: FIELD_WEIGHT.benefit, label: "Benefit" });
  fields.push({ text: normalizeText(pose.styles.join(" ")), weight: FIELD_WEIGHT.style, label: "Style" });
  fields.push({
    text: normalizeText(`${pose.breathCue.pattern} ${pose.breathCue.instruction}`),
    weight: FIELD_WEIGHT.breath,
    label: "Breath cue",
  });
  fields.push({
    text: normalizeText(pose.physiologyEffects.map((p) => `${p.metric} ${p.driver}`).join(" ")),
    weight: FIELD_WEIGHT.physiology,
    label: "Physiology",
  });
  fields.push({ text: normalizeText(pose.difficulty), weight: FIELD_WEIGHT.level, label: "Level" });
  fields.push({
    text: normalizeText(`${pose.energyFlow.name} ${pose.energyFlow.direction} ${pose.energyFlow.description}`),
    weight: FIELD_WEIGHT.flow,
    label: "Energy flow (traditional / symbolic)",
  });
  fields.push({
    text: pose.energyCenters.length
      ? normalizeText(
          `${pose.energyCenters.map((ec) => centerNames.get(ec.center) ?? ec.center).join(" ")} chakra chakras energy center energy centers`,
        )
      : "",
    weight: FIELD_WEIGHT.center,
    label: "Energy center (traditional / symbolic)",
  });
  const channelText = pose.meridianOpenings
    .map((mo) => {
      const ch = CHANNEL_BY_ID.get(mo.channel);
      const points = mo.points
        .map((code) => {
          const p = ACUPOINT_BY_CODE.get(code);
          return p ? `${code} ${p.name}` : code;
        })
        .join(" ");
      return `${ch?.code ?? ""} ${ch?.name ?? mo.channel} ${points}`;
    })
    .join(" ");
  fields.push({
    text: normalizeText(channelText),
    weight: FIELD_WEIGHT.channel,
    label: "Channel (traditional / symbolic)",
  });
  poseFieldCache.set(pose.id, fields);
  return fields;
}

function stemWord(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

// Word-level matching with simple plural / -ing stemming. Prefix matching
// only applies to long tokens so "crow" does not match "crown" and "run"
// does not match "trunk".
function matchesToken(text: string, token: string): boolean {
  if (token.length <= 2) return hasPhrase(text, token);
  const ts = stemWord(token);
  return text.split(" ").some((w) => {
    if (w === token) return true;
    if (stemWord(w) === ts) return true;
    if (token.length >= 6 && w.startsWith(token)) return true;
    if (w.length >= 6 && token.startsWith(w)) return true;
    return false;
  });
}

function tokenScore(pose: Pose, tokens: string[]): { score: number; labels: string[] } {
  const fields = fieldsForPose(pose);
  let score = 0;
  const labels: string[] = [];
  for (const token of tokens) {
    for (const field of fields) {
      if (matchesToken(field.text, token)) {
        score += field.weight;
        if (!labels.includes(field.label)) labels.push(field.label);
      }
    }
  }
  return { score, labels };
}

const energyCache = new Map<string, number>();
function symbolicEnergyScore(pose: Pose): number {
  const cached = energyCache.get(pose.id);
  if (cached !== undefined) return cached;
  const detection = detectEnergyPoints(pose);
  const total = detection.active.reduce((sum, c) => sum + c.score, 0);
  energyCache.set(pose.id, total);
  return total;
}

export function poseAimFit(pose: Pose, aim: AimId): number {
  const pool = AIM_POOLS[aim];
  const i = pool.indexOf(pose.id);
  if (i < 0) return 0;
  return 1 - i / (pool.length * 2);
}

// Theme fit for a pose: poses listed in the theme pool carry a boost and a
// plain reason. Other poses get no theme boost, so theme-only searches stay
// focused on the theme's own shapes.
function themePoseBoost(pose: Pose, themeIds: ThemeId[]): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  for (const tid of themeIds) {
    const t = THEME_BY_ID.get(tid);
    if (!t) continue;
    const idx = t.posePool.indexOf(pose.id);
    if (idx < 0) continue;
    score += Math.max(4, 12 - idx * 0.6);
    if (t.centers?.some((c) => pose.energyCenters.some((ec) => ec.center === c))) score += 2;
    reasons.push(`Theme: ${t.short} (${THEME_HONESTY_LABELS[t.honesty]})`);
  }
  return { score, reasons };
}

function activeFacets(filters: FindFilters, interpreted: InterpretedQuery) {
  return {
    muscles: unique([...filters.muscles, ...interpreted.muscles]),
    organs: unique([...filters.organs, ...interpreted.organs]),
    aims: unique([...filters.aims, ...interpreted.aims]),
  };
}

function compareMatches(a: PoseMatch, b: PoseMatch, sort: FindSort): number {
  switch (sort) {
    case "easiest":
      return (
        POSE_LEVEL_RANK[a.pose.difficulty] - POSE_LEVEL_RANK[b.pose.difficulty] ||
        b.score - a.score ||
        a.pose.names.english.localeCompare(b.pose.names.english)
      );
    case "hardest":
      return (
        POSE_LEVEL_RANK[b.pose.difficulty] - POSE_LEVEL_RANK[a.pose.difficulty] ||
        b.score - a.score ||
        a.pose.names.english.localeCompare(b.pose.names.english)
      );
    case "energy":
      return (
        b.energyScore - a.energyScore ||
        b.score - a.score ||
        a.pose.names.english.localeCompare(b.pose.names.english)
      );
    case "focus": {
      const fa = a.pose.bodyTargets.muscles.length || 99;
      const fb = b.pose.bodyTargets.muscles.length || 99;
      return fa - fb || b.score - a.score || a.pose.names.english.localeCompare(b.pose.names.english);
    }
    case "name":
      return a.pose.names.english.localeCompare(b.pose.names.english);
    case "best":
    default:
      return (
        b.score - a.score ||
        POSE_LEVEL_RANK[a.pose.difficulty] - POSE_LEVEL_RANK[b.pose.difficulty] ||
        a.pose.names.english.localeCompare(b.pose.names.english)
      );
  }
}

function sequenceFacetLabels(muscles: MuscleGroupId[], organs: OrganAreaId[]): string {
  const parts = [
    ...muscles.map((m) => MUSCLE_GROUP_BY_ID.get(m)?.label ?? m),
    ...organs.map((o) => ORGAN_AREA_BY_ID.get(o)?.short ?? o),
  ];
  return parts.join(", ");
}

export function sequenceEstimatedMinutes(sequence: PracticeSequence, poses: Pose[]): number {
  const byId = new Map(poses.map((p) => [p.id, p]));
  const overrideSeconds = sequence.breathPattern
    ? sequence.breathPattern.phases.reduce((sum, p) => sum + p.seconds, 0)
    : 0;
  let seconds = 0;
  for (const id of sequence.poses) {
    const pose = byId.get(id);
    if (!pose) continue;
    const cycle = overrideSeconds || pose.breathCue.inhaleSeconds + pose.breathCue.exhaleSeconds || 10;
    const sides = pose.sides === 2 ? 2 : 1;
    seconds += sides * sequence.suggestedBreaths * cycle + 15;
  }
  return Math.max(1, Math.round(seconds / 60));
}

export function matchCuratedSequences(
  sequences: PracticeSequence[],
  poseMatches: PoseMatch[],
  interpreted: InterpretedQuery,
  filters: FindFilters,
  activeMuscles: MuscleGroupId[],
  activeOrgans: OrganAreaId[],
  activeAims: AimId[],
  allPoses: Pose[],
  effectiveMinutes: number,
): SequenceMatch[] {
  const matchedIds = new Set(poseMatches.filter((m) => m.score > 0).map((m) => m.pose.id));
  const tokens = interpreted.freeTokens;
  const themeDefs = interpreted.themes
    .map((t) => THEME_BY_ID.get(t))
    .filter((t): t is ThemeDef => Boolean(t));
  const out: SequenceMatch[] = [];

  for (const sequence of sequences) {
    if (filters.style && sequence.style !== filters.style) continue;
    if (filters.level === "beginner" && sequence.level === "intermediate") continue;

    let score = 0;
    const reasons: string[] = [];
    const seqAims = sequence.aims ?? [];
    const aimHits = activeAims.filter((a) => seqAims.includes(a));
    if (aimHits.length) {
      for (const aim of aimHits) {
        const primary = aim === activeAims[0];
        const def = AIM_BY_ID.get(aim);
        score += primary ? 16 : 8;
        if (def && def.seedGuide === sequence.id) score += 3;
      }
      reasons.push(`Fits aim: ${aimHits.map((a) => AIM_BY_ID.get(a)?.short ?? a).join(", ")}`);
    }
    if (filters.style) {
      score += 10;
      reasons.push(`Style: ${STYLE_LABELS[sequence.style]}`);
    }
    const themeReasons: string[] = [];
    for (const t of themeDefs) {
      if (t.sequenceIds?.includes(sequence.id)) {
        score += 10;
        themeReasons.push(t.short);
      }
    }
    if (themeReasons.length) reasons.push(`Fits theme: ${themeReasons.join(", ")}`);

    const seqText = normalizeText(
      `${sequence.title} ${sequence.summary} ${STYLE_LABELS[sequence.style]} ${seqAims
        .map((a) => `${AIM_BY_ID.get(a)?.label ?? ""} ${AIM_BY_ID.get(a)?.short ?? ""}`)
        .join(" ")}`,
    );
    const tokenHits = tokens.filter((t) => t.length >= 3 && matchesToken(seqText, t));
    if (tokenHits.length) {
      score += 3 * tokenHits.length;
      reasons.push(`Mentions: ${tokenHits.join(", ")}`);
    }
    if (
      interpreted.symbolicCenter &&
      ["chakra", "energy center", "subtle body"].some((p) => hasPhrase(seqText, p))
    ) {
      score += 4;
      reasons.push("Energy center / subtle-body theme (traditional / symbolic)");
    }

    let matchedPoseCount = 0;
    if (activeMuscles.length || activeOrgans.length) {
      matchedPoseCount = sequence.poses.filter((id) => {
        const m = poseMatches.find((pm) => pm.pose.id === id);
        if (!m) return false;
        const muscleOk = activeMuscles.length === 0 || m.muscleHits.length > 0;
        const organOk = activeOrgans.length === 0 || m.organHits.length > 0;
        return muscleOk && organOk;
      }).length;
    } else if (tokens.length) {
      matchedPoseCount = sequence.poses.filter((id) => matchedIds.has(id)).length;
    }
    if (matchedPoseCount >= 2 && (activeMuscles.length || activeOrgans.length)) {
      score += 2 + matchedPoseCount;
      reasons.push(
        `${matchedPoseCount} poses target ${sequenceFacetLabels(activeMuscles, activeOrgans)}`,
      );
    } else if (tokenHits.length && matchedPoseCount >= 2) {
      score += matchedPoseCount;
      reasons.push(`${matchedPoseCount} poses match your keywords`);
    }

    const estimatedMinutes = sequenceEstimatedMinutes(sequence, allPoses);
    if (effectiveMinutes > 0) {
      const dist = Math.abs(estimatedMinutes - effectiveMinutes);
      score += Math.max(0, 8 - dist * 1.5);
      if (dist <= Math.max(3, Math.round(effectiveMinutes * 0.25))) {
        reasons.push(`About ${estimatedMinutes} min, near your chosen ${effectiveMinutes} min`);
      }
    }

    if (score > 0 && reasons.length > 0) {
      out.push({
        sequence,
        score,
        reason: reasons.join(" · "),
        matchedPoseCount,
        estimatedMinutes,
      });
    }
  }

  return out
    .sort((a, b) => b.score - a.score || a.sequence.title.localeCompare(b.sequence.title))
    .slice(0, 3);
}

function meditationText(m: MeditationPractice): string {
  return normalizeText(
    `${m.title} ${m.short} ${m.summary} ${MEDITATION_BREATHS[m.breath].name} ${m.stages
      .map((s) => s.name)
      .join(" ")}`,
  );
}

// Guided meditation practices that fit the query, themes, aims, and chosen
// length. Each match reports the breath count for the chosen session length.
export function matchMeditations(
  interpreted: InterpretedQuery,
  filters: FindFilters,
  activeAims: AimId[],
  activeMuscles: MuscleGroupId[],
  activeOrgans: OrganAreaId[],
  effectiveMinutes: number,
): MeditationMatch[] {
  const hasQuery = interpreted.raw.trim().length > 0;
  const hasContent =
    interpreted.freeTokens.length > 0 ||
    interpreted.themes.length > 0 ||
    interpreted.corrections.length > 0;
  // A query that only gives a length (for example "20 minutes") browses all
  // guided meditations for that length.
  const onlyLength =
    effectiveMinutes > 0 && !hasContent && activeAims.length === 0 && activeMuscles.length === 0 && activeOrgans.length === 0;
  if (
    !hasQuery &&
    activeAims.length === 0 &&
    activeMuscles.length === 0 &&
    activeOrgans.length === 0 &&
    effectiveMinutes === 0 &&
    !filters.style
  ) {
    return [];
  }
  const targetMinutes = effectiveMinutes > 0 ? nearestMeditationMinutes(effectiveMinutes) : null;
  const out: MeditationMatch[] = [];

  for (const m of MEDITATIONS) {
    let score = 0;
    const reasons: string[] = [];
    const themeHits = interpreted.themes.filter((t) => m.themes.includes(t));
    if (themeHits.length) {
      score += 12 * themeHits.length;
      reasons.push(`Fits theme: ${themeHits.map((t) => THEME_BY_ID.get(t)?.short ?? t).join(", ")}`);
      const contextThemes = themeHits
        .map((t) => THEME_BY_ID.get(t))
        .filter((t): t is ThemeDef => Boolean(t) && t!.honesty === "context-only");
      if (contextThemes.length) {
        reasons.push(
          `Context only theme: ${contextThemes.map((t) => t.short).join(", ")} (no altered-state claim)`,
        );
      }
    }
    const aimHits = activeAims.filter((a) => m.aims.includes(a));
    if (aimHits.length) {
      score += 10 * aimHits.length;
      reasons.push(`Fits aim: ${aimHits.map((a) => AIM_BY_ID.get(a)?.short ?? a).join(", ")}`);
    }
    const text = meditationText(m);
    const tokenHits = interpreted.freeTokens.filter(
      (t) => t.length >= 3 && !POSE_NAME_WORDS.has(t) && matchesToken(text, t),
    );
    if (tokenHits.length) {
      score += 4 * tokenHits.length;
      reasons.push(`Mentions: ${tokenHits.join(", ")}`);
    }
    if (filters.style && m.themes.some((t) => THEME_BY_ID.get(t)?.styles?.includes(filters.style as Style))) {
      score += 3;
      reasons.push(`Fits ${STYLE_LABELS[filters.style]} themes`);
    }
    if (onlyLength) {
      score += 2 + Math.max(0, 4 - Math.abs((targetMinutes ?? m.defaultMinutes) - m.defaultMinutes) * 0.4);
      reasons.push(
        targetMinutes === effectiveMinutes
          ? `Guided meditations for a ${targetMinutes} min session`
          : `Guided meditations: nearest offered length ${targetMinutes} min to your ${effectiveMinutes} min`,
      );
    }
    if (targetMinutes !== null && !onlyLength) {
      const breaths = meditationBreathsFor(m.id, targetMinutes);
      const shortLabel = MEDITATION_BREATHS[m.breath].shortLabel;
      reasons.push(
        targetMinutes === effectiveMinutes
          ? `Chosen length: ${targetMinutes} min (${breaths} breaths at ${shortLabel})`
          : `Chosen length: ${effectiveMinutes} min → nearest offered length ${targetMinutes} min (${breaths} breaths at ${shortLabel})`,
      );
    }
    if (score > 0 && reasons.length > 0) {
      const minutes = targetMinutes ?? m.defaultMinutes;
      out.push({
        meditation: m,
        score,
        reasons,
        minutes,
        breaths: meditationBreathsFor(m.id, minutes),
        matchedThemes: themeHits,
      });
    }
  }

  // Six cards cover every linked meditation when a query matches several themes;
  // a length-only query browses all guided meditations.
  return out
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.meditation.title.localeCompare(b.meditation.title),
    )
    .slice(0, onlyLength ? MEDITATIONS.length : 6);
}

export function searchLibrary(
  poses: Pose[],
  sequences: PracticeSequence[],
  filters: FindFilters,
  variant = 0,
): SearchResult {
  const interpreted = interpretQuery(filters.query);
  const { muscles: activeMuscles, organs: activeOrgans, aims: activeAims } = activeFacets(
    filters,
    interpreted,
  );
  const activeCenters = interpreted.centers;
  const effectiveMinutes = filters.minutes > 0 ? filters.minutes : interpreted.minutes ?? 0;
  const hasCriteria =
    interpreted.raw.length > 0 ||
    activeMuscles.length > 0 ||
    activeOrgans.length > 0 ||
    activeAims.length > 0 ||
    activeCenters.length > 0 ||
    interpreted.symbolicCenter ||
    interpreted.themes.length > 0 ||
    interpreted.corrections.length > 0 ||
    filters.minutes > 0 ||
    filters.style !== "" ||
    filters.level !== "";

  const queryPhrase = normalizeText(interpreted.freeTokens.join(" "));
  const queryStyle = queryStyleFor(interpreted, poses);
  const styleConstraint: Style | "" = filters.style || queryStyle || "";
  const matches: PoseMatch[] = [];
  for (const pose of poses) {
    // Facet filters: AND across facet types, OR inside a facet.
    const muscleHits = pose.bodyTargets.muscles.filter((m) => activeMuscles.includes(m.group));
    if (activeMuscles.length && muscleHits.length === 0) continue;
    const organHits = pose.bodyTargets.organs.filter((o) => activeOrgans.includes(o.area));
    if (activeOrgans.length && organHits.length === 0) continue;
    const aimFits = activeAims
      .map((aim) => ({ aim, fit: poseAimFit(pose, aim) }))
      .filter((x) => x.fit > 0);
    if (activeAims.length && aimFits.length === 0) continue;
    const centerHits = pose.energyCenters.filter((ec) => activeCenters.includes(ec.center));
    if (activeCenters.length && centerHits.length === 0) continue;
    if (styleConstraint && !pose.styles.includes(styleConstraint)) continue;
    if (filters.level) {
      const max = filters.level === "beginner" ? 0 : filters.level === "intermediate" ? 1 : 2;
      if (POSE_LEVEL_RANK[pose.difficulty] > max) continue;
    }

    const ts = tokenScore(pose, interpreted.freeTokens);
    let score = ts.score;
    const labels: string[] = [...ts.labels];
    const reasons: string[] = [];
    const themeBoost = themePoseBoost(pose, interpreted.themes);
    score += themeBoost.score;
    for (const r of themeBoost.reasons) {
      if (!reasons.includes(r)) reasons.push(r);
      if (!labels.includes(r)) labels.push(r);
    }
    // An exact pose name (with or without the word "pose") ranks above theme
    // matches, so "Half Moon Pose" or "Seated Forward Fold" finds itself first.
    const poseName = normalizeText(pose.names.english);
    const poseNameNoPose = poseName.replace(/\bpose\b/g, " ").replace(/\s+/g, " ").trim();
    if (queryPhrase && (poseName === queryPhrase || poseNameNoPose === queryPhrase)) {
      score += 20;
      labels.push("Exact pose name");
    }

    for (const m of muscleHits) {
      const def = MUSCLE_GROUP_BY_ID.get(m.group);
      score += 8;
      const label = `Targets ${def?.label ?? m.group} (${MUSCLE_ROLE_LABELS[m.role].toLowerCase()})`;
      reasons.push(label);
      if (!labels.includes(`Muscle: ${def?.label ?? m.group}`)) labels.push(`Muscle: ${def?.label ?? m.group}`);
    }
    for (const o of organHits) {
      const def = ORGAN_AREA_BY_ID.get(o.area);
      score += Math.round(7 * organNoteWeight(o));
      const label = `Notes on ${def?.short ?? o.area}`;
      reasons.push(label);
      if (!labels.includes(`Organ area: ${def?.short ?? o.area}`)) labels.push(`Organ area: ${def?.short ?? o.area}`);
    }
    for (const { aim, fit } of aimFits) {
      score += Math.round(6 * fit);
      const def = AIM_BY_ID.get(aim);
      const label = `Fits aim: ${def?.short ?? aim}`;
      reasons.push(label);
      if (!labels.includes(label)) labels.push(label);
    }
    for (const c of centerHits) {
      score += 10;
      const label = `Energy center: ${CENTER_BY_ID.get(c.center)?.english ?? c.center} (traditional / symbolic)`;
      reasons.push(label);
      if (!labels.includes(label)) labels.push(label);
    }

    matches.push({
      pose,
      score,
      matchedLabels: labels.slice(0, 6),
      reasons: unique(reasons).slice(0, 5),
      muscleHits,
      organHits,
      energyScore: symbolicEnergyScore(pose),
    });
  }

  // Pure keyword searches should show only poses that actually matched. When
  // an aim, muscle, organ, or center filter is active, every pose that passes
  // the filter stays visible and the keywords only change the order.
  const facetActive =
    activeMuscles.length > 0 ||
    activeOrgans.length > 0 ||
    activeAims.length > 0 ||
    activeCenters.length > 0;
  const wordSearchOnly =
    interpreted.freeTokens.length > 0 ||
    interpreted.themes.length > 0 ||
    interpreted.corrections.length > 0 ||
    (interpreted.symbolicCenter && activeCenters.length === 0) ||
    (interpreted.symptoms.length > 0 && !facetActive);
  const visibleMatches =
    wordSearchOnly && !facetActive ? matches.filter((m) => m.score > 0) : matches;
  const sortedMatches = [...visibleMatches].sort((a, b) => compareMatches(a, b, filters.sort));

  const sequenceMatches = hasCriteria
    ? matchCuratedSequences(
        sequences,
        sortedMatches,
        interpreted,
        filters,
        activeMuscles,
        activeOrgans,
        activeAims,
        poses,
        effectiveMinutes,
      )
    : [];
  const meditationMatches = hasCriteria
    ? matchMeditations(interpreted, filters, activeAims, activeMuscles, activeOrgans, effectiveMinutes)
    : [];

  const plan =
    hasCriteria &&
    interpreted.symptoms.length === 0 &&
    !(interpreted.symbolicCenter && interpreted.centers.length === 0)
      ? planCustomSequence(poses, filters, interpreted, variant)
      : null;

  let planReason: string | null = null;
  if (!plan && hasCriteria) {
    const facetActiveHere = activeAims.length > 0 || activeMuscles.length > 0 || activeOrgans.length > 0;
    if (interpreted.symptoms.length > 0) {
      planReason =
        "This search includes a health or symptom word, so the app does not build a custom guide. It gives no treatment plan, diagnosis, or cure. Talk to a doctor or qualified teacher about symptoms. You can still browse the matching themes, guided meditations, gentle pre-curated guides, and poses below.";
    } else if (interpreted.symbolicCenter && interpreted.centers.length === 0) {
      planReason =
        "Chakras and energy centers are traditional / symbolic labels, not measured anatomy. Name a center (for example \"heart chakra\"), or pick an aim or body target to build a custom guide. You can also start a pre-curated Tantra or Kundalini guide below.";
    } else if (!facetActiveHere && interpreted.freeTokens.length === 0) {
      planReason =
        "Pick an aim, a muscle group, or an organ area (or type a goal) to build a custom guide. You can still start a pre-curated guide below.";
    } else if (facetActiveHere) {
      planReason =
        "No custom guide fits all of those filters. Try removing one filter, or set Level to All levels if you are looking for an advanced shape.";
    } else {
      const ceiling = filters.level === "advanced" ? 2 : filters.level === "beginner" ? 0 : 1;
      const matchedPoses = sortedMatches.map((m) => m.pose);
      if (matchedPoses.length === 0) {
        planReason =
          "No pose matched those words, so no custom guide was built. Check the spelling or try an example search.";
      } else if (matchedPoses.every((p) => POSE_LEVEL_RANK[p.difficulty] > ceiling)) {
        planReason =
          "The matching pose is advanced. Set Level to \"All levels\" to include advanced shapes in a custom guide, or open the pose card below.";
      } else if (matchedPoses.every((p) => REST_CLOSERS.has(p.id))) {
        planReason =
          "Only rest shapes matched, so no custom guide was built. Open the pose card below for details.";
      } else {
        planReason = "No custom guide could be built for this search. The matching poses are listed below.";
      }
    }
  }

  return {
    interpreted,
    activeMuscles,
    activeOrgans,
    activeAims,
    hasCriteria,
    poses: sortedMatches,
    sequences: sequenceMatches,
    meditations: meditationMatches,
    plan,
    planReason,
  };
}

// ---------- Custom guide planner ----------

function sequenceLevelFor(poses: Pose[]): SequenceLevel {
  const ranks = new Set(poses.map((p) => POSE_LEVEL_RANK[p.difficulty]));
  if (ranks.size === 1) {
    const only = [...ranks][0];
    return only === 0 ? "beginner" : only === 2 ? "mixed" : "intermediate";
  }
  return "mixed";
}

function clampTitle(title: string): string {
  const clean = title.replace(/\s+/g, " ").trim();
  if (clean.length <= 88) return clean;
  return `${clean.slice(0, 85).trim()}...`;
}

export function buildPracticeUrl(plan: {
  title: string;
  style: Style;
  suggestedBreaths: number;
  breathPatternId?: string;
  poses: { id: string; reason?: string }[];
}): string {
  const params = new URLSearchParams();
  params.set("plan", plan.poses.map((p) => p.id).join(","));
  params.set("title", plan.title);
  params.set("style", plan.style);
  params.set("breaths", String(plan.suggestedBreaths));
  if (plan.breathPatternId) params.set("pattern", plan.breathPatternId);
  // Carry the planner's reason for each pose so the practice slide can show
  // "Why this pose?" beside the pose. Reasons are plain text, validated and
  // escaped on the practice page; nothing is executed.
  for (const p of plan.poses) {
    const reason = (p.reason ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 220);
    if (reason) params.append("why", `${p.id}=${reason}`);
  }
  return `/practice.html?${params.toString()}`;
}

// ---------- Duration fit ----------

export interface PlanPoseTiming {
  sides: number; // 2 when the practice timer alternates left and right sides
  cycleSec: number; // one breath cycle for this pose in the plan
}

// Estimated seconds for a plan with auto-advance on. Each main pose takes
// sides × (breaths × cycle + entry) seconds; each closing rest takes
// breaths × cycle + entry. This matches the practice timer's default estimate:
// each pose's own breath cue (or the sequence breath pattern), 5 s to get into
// each pose or side, and both sides for two-sided poses.
export function estimatePlanSeconds(
  mainTimings: PlanPoseTiming[],
  breaths: number,
  closerCycles: number[],
): number {
  let total = 0;
  for (const m of mainTimings) total += m.sides * (breaths * m.cycleSec + PLAN_ENTRY_SEC);
  for (const cycle of closerCycles) total += breaths * cycle + PLAN_CLOSER_ENTRY_SEC;
  return total;
}

interface DurationFit {
  mains: number;
  breaths: number;
  seconds: number;
}

// Picks the pose count and breaths per pose that fit the chosen length.
// First it looks for the longest pose list (up to PLAN_MAX_MAINS) that has a
// pace at or above the aim's base breaths and lands within about 10% of the
// length (at least 30 s), so longer practices use more poses. Within that pose
// count it picks the pace nearest the target, with the aim's base pace and
// then more breaths breaking ties. If no pose count fits within that window
// (for example when style, level, or targets narrow the pool), it falls back
// to the closest time fit. Estimates are plain guides, not prescriptions.
export function fitPlanDuration(
  targetMinutes: number,
  availableMains: PlanPoseTiming[],
  closerCycleSec: number | null,
  baseBreaths: number,
): DurationFit {
  const targetSec = Math.max(30, targetMinutes * 60);
  const tolerance = Math.max(30, targetSec * 0.1);
  const maxMains = Math.min(PLAN_MAX_MAINS, Math.max(1, availableMains.length));
  // Running sums so each candidate pose count is O(1).
  const sideSum = [0];
  const cycleSideSum = [0];
  for (const m of availableMains) {
    sideSum.push(sideSum[sideSum.length - 1] + m.sides);
    cycleSideSum.push(cycleSideSum[cycleSideSum.length - 1] + m.sides * m.cycleSec);
  }
  let best: (DurationFit & { score: number }) | null = null;
  let longest: (DurationFit & { score: number }) | null = null;
  for (let n = 1; n <= maxMains; n++) {
    for (let b = 2; b <= PLAN_MAX_BREATHS; b++) {
      const mainSeconds = b * cycleSideSum[n] + PLAN_ENTRY_SEC * sideSum[n];
      const closerSeconds = closerCycleSec !== null ? b * closerCycleSec + PLAN_CLOSER_ENTRY_SEC : 0;
      const seconds = mainSeconds + closerSeconds;
      const error = Math.abs(seconds - targetSec);
      const score = error + Math.abs(b - baseBreaths) * PLAN_BREATH_PENALTY_SEC;
      if (!best || score < best.score || (score === best.score && n > best.mains)) {
        best = { mains: n, breaths: b, seconds, score };
      }
      if (error <= tolerance && b >= baseBreaths) {
        if (
          !longest ||
          n > longest.mains ||
          (n === longest.mains &&
            (score < longest.score || (score === longest.score && b > longest.breaths)))
        ) {
          longest = { mains: n, breaths: b, seconds, score };
        }
      }
    }
  }
  const pick = longest ?? best;
  return { mains: pick?.mains ?? 1, breaths: pick?.breaths ?? baseBreaths, seconds: pick?.seconds ?? 0 };
}

// A style named in the words of a free-text query (for example "kemetic")
// constrains pose cards, custom-guide pools, and the guide style, but only
// when at least one pose carries that style tag (Kundalini and Tantra do not).
function queryStyleFor(interpreted: InterpretedQuery, poses: Pose[]): Style | null {
  for (const t of interpreted.freeTokens) {
    const style = STYLE_ORDER.find((s) => s === t || STYLE_LABELS[s].toLowerCase() === t);
    if (style && poses.some((p) => p.styles.includes(style))) return style;
  }
  return null;
}

export function planCustomSequence(
  poses: Pose[],
  filters: FindFilters,
  interpreted: InterpretedQuery,
  variant = 0,
): CustomPlan | null {
  const query = filters.query.trim();
  const activeMuscles = unique([...filters.muscles, ...interpreted.muscles]);
  const activeOrgans = unique([...filters.organs, ...interpreted.organs]);
  const activeAims = unique([...filters.aims, ...interpreted.aims]);
  const activeCenters = interpreted.centers;
  const themeDefs = interpreted.themes
    .map((t) => THEME_BY_ID.get(t))
    .filter((t): t is ThemeDef => Boolean(t));
  const effectiveMinutes = filters.minutes > 0 ? filters.minutes : interpreted.minutes ?? 0;

  if (
    !query &&
    activeMuscles.length === 0 &&
    activeOrgans.length === 0 &&
    activeAims.length === 0 &&
    activeCenters.length === 0
  ) {
    return null;
  }
  // Generic "chakras" / "energy centers" searches stay guide-only.
  if (interpreted.symbolicCenter && activeCenters.length === 0) return null;

  const poseById = new Map(poses.map((p) => [p.id, p]));
  const ceiling = filters.level === "advanced" ? 2 : filters.level === "beginner" ? 0 : 1;
  const queryStyle = queryStyleFor(interpreted, poses);
  // A style filter and a different style word cannot both be satisfied.
  if (filters.style && queryStyle && queryStyle !== filters.style) return null;
  const constraintStyle: Style | null = filters.style || queryStyle || null;
  const allowed = (p: Pose) =>
    POSE_LEVEL_RANK[p.difficulty] <= ceiling && (!constraintStyle || p.styles.includes(constraintStyle));

  const muscleHitsFor = (pose: Pose): MuscleTarget[] =>
    pose.bodyTargets.muscles.filter((m) => activeMuscles.includes(m.group));
  const organHitsFor = (pose: Pose): OrganTarget[] =>
    pose.bodyTargets.organs.filter((o) => activeOrgans.includes(o.area));
  const centerHitsFor = (pose: Pose): CenterId[] =>
    pose.energyCenters.map((ec) => ec.center).filter((c) => activeCenters.includes(c));
  const targetScore = (pose: Pose): number => {
    let s =
      muscleHitsFor(pose).length * 6 +
      organHitsFor(pose).reduce((sum, o) => sum + 5 * organNoteWeight(o), 0) +
      centerHitsFor(pose).length * 4;
    if (activeAims.length) {
      for (const aim of activeAims) s += Math.round(4 * poseAimFit(pose, aim));
    }
    return s;
  };

  const hasTargets = activeMuscles.length > 0 || activeOrgans.length > 0 || activeCenters.length > 0;
  const fitsTargets = (pose: Pose): boolean =>
    (activeMuscles.length === 0 || muscleHitsFor(pose).length > 0) &&
    (activeOrgans.length === 0 || organHitsFor(pose).length > 0) &&
    (activeCenters.length === 0 || centerHitsFor(pose).length > 0);
  const planNotes: string[] = [];

  const primaryAim: AimId | null = activeAims[0] ?? null;
  const isTargeted = primaryAim === null && hasTargets;
  // A theme plan uses every theme the query matched, so a multi-theme query
  // draws poses from all of them instead of only the first theme.
  const themePlanDefs: ThemeDef[] = primaryAim === null && !hasTargets ? themeDefs : [];
  const themeDef: ThemeDef | null = themePlanDefs[0] ?? null;
  const aimDef = primaryAim ? AIM_BY_ID.get(primaryAim) ?? null : null;
  const themeAimDef = themeDef ? AIM_BY_ID.get(themeDef.aims[0]) ?? null : null;

  // Words with no aim, theme, or body target (for example only a length or
  // only unknown words) do not get a filler guide.
  if (!primaryAim && !hasTargets && !themeDef && interpreted.freeTokens.length === 0) return null;

  const mode: CustomPlan["mode"] = primaryAim ?? (themeDef ? "theme" : isTargeted ? "targeted" : "general");
  const breathPatternId =
    (aimDef && TRADITIONAL_AIMS.includes(aimDef.id)) ||
    (themeDef ? themeDef.aims.some((a) => TRADITIONAL_AIMS.includes(a)) : false)
      ? GENTLE_KUMBHAKA_ID
      : undefined;
  // Gentle-hold plans give every pose the same pattern; other plans use each
  // pose's own breath cue, as the practice timer does.
  const overrideCycleSec = breathPatternId
    ? GENTLE_KUMBHAKA.phases.reduce((sum, p) => sum + p.seconds, 0)
    : 0;
  const cycleFor = (pose: Pose): number =>
    overrideCycleSec || pose.breathCue.inhaleSeconds + pose.breathCue.exhaleSeconds || PLAN_CYCLE_FALLBACK_SEC;
  const baseBreaths = aimDef ? AIM_BREATHS[aimDef.id] : themeAimDef ? AIM_BREATHS[themeAimDef.id] : 4;
  const themeStyle: Style =
    constraintStyle ||
    (themeDef
      ? themeDef.styles?.[0] || (themeAimDef ? AIM_PLAN_STYLE[themeAimDef.id] : "hatha")
      : "hatha");
  if (constraintStyle) {
    planNotes.push(
      filters.style
        ? `Style filter: this guide uses only ${STYLE_LABELS[constraintStyle]} poses.`
        : `Style word: this guide uses only ${STYLE_LABELS[constraintStyle]} poses.`,
    );
  }

  const selected: Pose[] = [];
  let fit: DurationFit | null = null;
  const timingsOf = (list: Pose[]): PlanPoseTiming[] =>
    list.map((p) => ({ sides: p.sides === 2 ? 2 : 1, cycleSec: cycleFor(p) }));
  const chooseMains = (mainsRaw: Pose[], closer: Pose | null): { list: Pose[]; breaths: number } => {
    const defaultMains = Math.max(1, MAX_PLAN_POSES - (closer ? 1 : 0));
    if (effectiveMinutes > 0) {
      fit = fitPlanDuration(effectiveMinutes, timingsOf(mainsRaw), closer ? cycleFor(closer) : null, baseBreaths);
      return { list: mainsRaw.slice(0, Math.min(fit.mains, mainsRaw.length)), breaths: fit.breaths };
    }
    return { list: mainsRaw.slice(0, Math.min(defaultMains, mainsRaw.length)), breaths: baseBreaths };
  };

  if (primaryAim) {
    // Pool is the union of active aim pools, in aim priority order.
    const poolIds: string[] = [];
    for (const aim of activeAims) {
      for (const id of AIM_POOLS[aim]) if (!poolIds.includes(id)) poolIds.push(id);
    }
    const fullPool = poolIds
      .map((id) => poseById.get(id))
      .filter((p): p is Pose => Boolean(p) && allowed(p as Pose));
    if (fullPool.length === 0) return null;

    let mainsRaw: Pose[];
    let closer: Pose | null;
    if (hasTargets) {
      // Respect the selected muscle / organ targets: keep only matching poses,
      // plus one closing rest shape. The plan gets shorter if few poses match.
      mainsRaw = fullPool.filter((p) => !REST_CLOSERS.has(p.id) && fitsTargets(p));
      if (mainsRaw.length === 0) return null;
      closer =
        fullPool.find((p) => p.id === "savasana") ?? fullPool.find((p) => REST_CLOSERS.has(p.id)) ?? null;
      planNotes.push(
        "Only poses that match both this aim and your selected body targets are included. The plan is shorter when few poses match.",
      );
    } else {
      mainsRaw = fullPool.filter((p) => !REST_CLOSERS.has(p.id));
      const closers = fullPool.filter((p) => REST_CLOSERS.has(p.id));
      closer = closers[closers.length - 1] ?? null;
    }

    // Variant rotates the middle candidates so "New version" gives a new mix.
    let mains = mainsRaw;
    if (variant > 0 && mainsRaw.length > 4) {
      const head = mainsRaw.slice(0, 2);
      const rest = mainsRaw.slice(2);
      const r = variant % rest.length;
      mains = [...head, ...rest.slice(r), ...rest.slice(0, r)];
    }
    const chosen = chooseMains(mains, closer);
    selected.push(...chosen.list);
    if (closer) selected.push(closer);
  } else if (themeDef) {
    // Theme plan: interleave each matched theme's pose pool, then related aim
    // pools, so every matched theme contributes poses to the plan.
    const poolIds: string[] = [];
    const addRoundRobin = (lists: string[][]): void => {
      const max = Math.max(0, ...lists.map((l) => l.length));
      for (let i = 0; i < max; i++) {
        for (const list of lists) {
          const id = list[i];
          if (id && !poolIds.includes(id)) poolIds.push(id);
        }
      }
    };
    addRoundRobin(themePlanDefs.map((td) => td.posePool));
    addRoundRobin(themePlanDefs.map((td) => td.aims.flatMap((aim) => AIM_POOLS[aim])));
    const fullPool = poolIds
      .map((id) => poseById.get(id))
      .filter((p): p is Pose => Boolean(p) && allowed(p as Pose));
    if (fullPool.length === 0) return null;
    const mainsRaw = fullPool.filter((p) => !REST_CLOSERS.has(p.id) && (!hasTargets || fitsTargets(p)));
    if (mainsRaw.length === 0) return null;
    let closer: Pose | null =
      fullPool.find((p) => p.id === "savasana") ?? fullPool.find((p) => REST_CLOSERS.has(p.id)) ?? null;
    if (!closer) {
      const rest = poseById.get("savasana");
      if (rest && allowed(rest)) closer = rest;
    }
    let mains = mainsRaw;
    if (variant > 0 && mainsRaw.length > 4) {
      const head = mainsRaw.slice(0, 2);
      const rest = mainsRaw.slice(2);
      const r = variant % rest.length;
      mains = [...head, ...rest.slice(r), ...rest.slice(0, r)];
    }
    const chosen = chooseMains(mains, closer);
    selected.push(...chosen.list);
    if (closer) selected.push(closer);
  } else {
    // Targeted or free-text plan: start from every pose at or below the ceiling.
    const ranked = poses
      .filter(allowed)
      .map((pose) => {
        const hits = muscleHitsFor(pose).length + organHitsFor(pose).length + centerHitsFor(pose).length;
        const ts = tokenScore(pose, interpreted.freeTokens);
        const gentleBonus = pose.difficulty === "beginner" ? 1 : 0;
        const restPenalty = REST_CLOSERS.has(pose.id) ? -50 : 0;
        const versatility = 0.3 * (POOL_MEMBERSHIP.get(pose.id) ?? 0);
        return {
          pose,
          hits,
          matched: hits > 0 || ts.score > 0,
          score: targetScore(pose) * 2 + ts.score + gentleBonus + versatility + restPenalty,
        };
      })
      .filter((r) => (hasTargets ? r.hits > 0 : r.matched))
      .sort(
        (a, b) =>
          b.score - a.score ||
          POSE_LEVEL_RANK[a.pose.difficulty] - POSE_LEVEL_RANK[b.pose.difficulty] ||
          a.pose.names.english.localeCompare(b.pose.names.english),
      );

    if (ranked.length === 0) return null;
    // A query that only names a rest shape (for example "savasana") gets a
    // pose card in the results, but not a filler custom guide.
    if (!hasTargets && ranked.every((r) => REST_CLOSERS.has(r.pose.id))) return null;
    if (isTargeted && ranked.length <= 4) {
      planNotes.push("Few poses match all of those filters, so this custom guide is short.");
    }

    let ordered = ranked.map((r) => r.pose);
    if (variant > 0 && ordered.length > 4) {
      const head = ordered.slice(0, 3);
      const rest = ordered.slice(3);
      const r = variant % Math.min(rest.length, 6);
      ordered = [...head, ...rest.slice(r), ...rest.slice(0, r)];
    }

    const restPoses = ordered.filter((p) => REST_CLOSERS.has(p.id));
    const mains = ordered.filter((p) => !REST_CLOSERS.has(p.id));
    const closer = restPoses[0] ?? (constraintStyle ? null : poseById.get("savasana") ?? null);
    if (mains.length === 0) return null;
    const chosen = chooseMains(mains, closer);
    // Put familiar prep shapes first when they are present.
    const prep = PREP_FIRST.map((id) => chosen.list.find((p) => p.id === id)).filter(
      (p): p is Pose => Boolean(p),
    );
    const others = chosen.list.filter((p) => !prep.includes(p));
    selected.push(...prep, ...others);
    if (closer && !selected.some((p) => p.id === closer.id)) selected.push(closer);
  }

  // Drop duplicates, make sure there are at least two poses.
  const seen = new Set<string>();
  const finalPoses = selected.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
  if (finalPoses.length < 2 && !constraintStyle) {
    for (const id of ["balasana", "savasana"]) {
      const extra = poseById.get(id);
      if (extra && !seen.has(id)) {
        finalPoses.push(extra);
        seen.add(id);
        break;
      }
    }
  }
  if (finalPoses.length < 2) return null;

  const fitBreaths = (fit as DurationFit | null)?.breaths;
  const suggestedBreaths = fitBreaths ?? baseBreaths;
  const traditional = Boolean(breathPatternId);
  const style: Style =
    constraintStyle || (primaryAim ? (aimDef ? AIM_PLAN_STYLE[aimDef.id] : "hatha") : themeStyle);

  // Estimate the practice length from the final pose list and pace, using the
  // same timing as the practice timer with auto-advance on: each pose's own
  // breath cue (or the gentle hold pattern), the default entry time, and both
  // sides for two-sided poses.
  const mainPoses = finalPoses.filter((p) => !REST_CLOSERS.has(p.id));
  const closerPoses = finalPoses.filter((p) => REST_CLOSERS.has(p.id));
  const mainTimings = timingsOf(mainPoses);
  const mainPoseCount = mainTimings.length;
  const closerCount = closerPoses.length;
  const twoSided = mainTimings.some((m) => m.sides === 2);
  const estimatedSeconds = estimatePlanSeconds(mainTimings, suggestedBreaths, closerPoses.map(cycleFor));
  const estimatedMinutes = Math.max(1, Math.round(estimatedSeconds / 60));

  const centerFacetSummary = activeCenters
    .map((c) => `${CENTER_BY_ID.get(c)?.english ?? c} center`)
    .join(", ");
  const facetSummary = [
    sequenceFacetLabels(activeMuscles, activeOrgans),
    centerFacetSummary ? `${centerFacetSummary} (traditional / symbolic)` : "",
  ]
    .filter(Boolean)
    .join(", ");
  let title: string;
  if (aimDef) title = `Custom guide — ${aimDef.short}`;
  else if (themeDef)
    title = `Custom guide — ${
      themePlanDefs.length > 1 ? themePlanDefs.map((t) => t.short).join(" + ") : themeDef.short
    }`;
  else if (isTargeted) title = `Custom guide — ${facetSummary || "Body targets"}`;
  else title = `Custom guide — ${query || "General practice"}`;
  title = clampTitle(title);

  let summary: string;
  if (aimDef && traditional) {
    summary =
      `A rule-based custom plan built from this library for a ${aimDef.short.toLowerCase()} intent. ` +
      `${aimDef.description} It uses gentle shared shapes with slow breath` +
      `${breathPatternId ? " and a short optional pause after the inhale (4 in / 2 hold / 6 out)" : ""}. ` +
      `Slow-breathing research is shown beside the traditional framing.`;
  } else if (aimDef) {
    summary = `A rule-based custom plan built from this library: ${aimDef.label}. ${aimDef.description}`;
  } else if (themeDef) {
    if (themePlanDefs.length > 1) {
      summary =
        `A rule-based custom plan built from this library for ${themePlanDefs.length} matched themes: ` +
        themePlanDefs.map((t) => `"${t.label}" (${THEME_HONESTY_LABELS[t.honesty]})`).join("; ") +
        ". " +
        themePlanDefs.map((t) => t.description).join(" ") +
        " " +
        themePlanDefs.map((t) => `${t.short}: ${t.contextNote}`).join(" ") +
        (breathPatternId ? " It uses a gentle short hold after the inhale (4 in / 2 hold / 6 out), which is optional." : " It uses slow, easy breathing.");
    } else {
      summary =
        `A rule-based custom plan built from this library for the theme "${themeDef.label}" (${THEME_HONESTY_LABELS[themeDef.honesty]}). ` +
        `${themeDef.description} ${themeDef.contextNote}` +
        (breathPatternId ? " It uses a gentle short hold after the inhale (4 in / 2 hold / 6 out), which is optional." : " It uses slow, easy breathing.");
    }
  } else if (isTargeted) {
    summary =
      `A rule-based custom plan built from this library that matches ${facetSummary}. ` +
      (activeCenters.length
        ? "Energy centers are traditional / symbolic labels, not measured anatomy, and no pose is claimed to open or heal a center. "
        : "") +
      `Muscle roles are modern anatomy labels; organ notes do not claim treatment.`;
  } else {
    summary = `A rule-based custom plan built from this library for "${query}". It is a general movement plan, not a personal prescription.`;
  }

  const honesty = aimDef
    ? AIM_HONESTY_LABELS[aimDef.honesty]
    : themeDef
      ? themePlanDefs.some((t) => t.honesty === "context-only")
        ? THEME_HONESTY_LABELS["context-only"]
        : themePlanDefs.length > 1
          ? "Theme-based plan (labels in summary)"
          : THEME_HONESTY_LABELS[themeDef.honesty]
      : activeCenters.length > 0
        ? "Traditional / symbolic"
        : isTargeted
          ? "Modern anatomy labels"
          : "Rule-based plan";

  const planPoses = finalPoses.map((pose, index) => {
    const parts: string[] = [];
    const mh = muscleHitsFor(pose);
    const oh = organHitsFor(pose);
    if (mh.length) {
      parts.push(
        `Targets ${mh
          .map((m) => `${MUSCLE_GROUP_BY_ID.get(m.group)?.label ?? m.group} (${MUSCLE_ROLE_LABELS[m.role].toLowerCase()})`)
          .join(", ")}.`,
      );
    }
    if (oh.length) {
      parts.push(`Region notes: ${oh.map((o) => ORGAN_AREA_BY_ID.get(o.area)?.short ?? o.area).join(", ")}.`);
    }
    const ch = centerHitsFor(pose);
    if (ch.length) {
      parts.push(
        `Traditional / symbolic energy center: ${ch.map((c) => CENTER_BY_ID.get(c)?.english ?? c).join(", ")} (not measured anatomy).`,
      );
    }
    const benefit = (pose.benefits[0] ?? "").replace(/\.$/, "");
    if (aimDef) {
      if (parts.length === 0 && benefit) {
        // Aim-only plans: give the pose's own benefit as the specific reason.
        parts.push(`${aimDef.short} practice: ${benefit.charAt(0).toLowerCase()}${benefit.slice(1)}.`);
      } else {
        parts.push(`${aimDef.short} practice${traditional ? " (traditional / symbolic framing)" : ""}.`);
      }
    } else if (themeDef) {
      if (themePlanDefs.length > 1) {
        // A multi-theme plan names every matched theme on each pose reason.
        parts.push(
          `Fits themes: ${themePlanDefs
            .map((t) => `${t.short} (${THEME_HONESTY_LABELS[t.honesty]})`)
            .join(", ")}.`,
        );
        if (parts.length === 1 && benefit) {
          parts.push(`${benefit.charAt(0).toUpperCase()}${benefit.slice(1)}.`);
        }
      } else if (parts.length === 0 && benefit) {
        parts.push(`${themeDef.short} theme practice: ${benefit.charAt(0).toLowerCase()}${benefit.slice(1)}.`);
      } else {
        parts.push(`Fits theme: ${themeDef.short} (${THEME_HONESTY_LABELS[themeDef.honesty]}).`);
      }
    }
    if (index === finalPoses.length - 1 && REST_CLOSERS.has(pose.id)) {
      parts.push("Closing rest shape.");
    }
    if (parts.length === 0) parts.push(pose.benefits[0] ?? "");
    return { id: pose.id, reason: parts.join(" ") };
  });

  const notes = [PLANNER_NOTE, ...planNotes];
  if (traditional) {
    notes.push(
      "Prana, vital force, and the light (etheric) body are traditional / symbolic ideas, not measured anatomy. The gentle breath hold is optional and short; skip it if you feel any strain.",
    );
  }
  if (activeCenters.length > 0) {
    notes.push(
      "Energy centers (chakras) are traditional / symbolic labels, not measured anatomy. The planner only matches poses that list this center; it makes no claim that a pose opens, balances, or heals a chakra.",
    );
  }
  if (themeDef) {
    for (const td of themePlanDefs) {
      notes.push(
        `${td.label}: ${td.contextNote}${td === themeDef ? ` Research note: ${td.researchNote}` : ""}`,
      );
    }
  }
  if (effectiveMinutes > 0) {
    const pace = breathPatternId
      ? "the gentle hold breath pattern (4 in / 2 hold / 6 out)"
      : "each pose's own breath cue";
    const far = Math.abs(estimatedMinutes - effectiveMinutes) > Math.max(2, effectiveMinutes * 0.15);
    notes.push(
      `Fitted to your chosen length: about ${estimatedMinutes} min at ${suggestedBreaths} slow breaths per pose (${mainPoseCount} main pose${mainPoseCount === 1 ? "" : "s"}${closerCount > 0 ? " plus closing rest" : ""}). The estimate follows ${pace} with 5 s to get into each pose or side, the practice timer's default${twoSided ? ", and counts both sides for two-sided poses" : ""}. Move at your own pace.` +
        (far
          ? ` This is the closest fit the library can make for that length: a plan uses at most ${PLAN_MAX_MAINS} main poses and ${PLAN_MAX_BREATHS} breaths per pose, and fewer poses when the style, level, or body targets narrow the pose pool.`
          : ""),
    );
  }
  if (ceiling < 2) {
    notes.push("This plan uses beginner and intermediate poses only. Set Level to advanced to include advanced shapes.");
  }

  const base = {
    title,
    style,
    suggestedBreaths,
    breathPatternId,
    poses: planPoses,
  };

  return {
    id: "custom-guide",
    title,
    style,
    level: sequenceLevelFor(finalPoses),
    summary,
    honesty,
    mode,
    poses: planPoses,
    suggestedBreaths,
    breathPatternId,
    practiceUrl: buildPracticeUrl(base),
    variant,
    maxVariants: 3,
    notes,
    estimatedMinutes,
    targetMinutes: effectiveMinutes > 0 ? effectiveMinutes : null,
    breathsPerPose: suggestedBreaths,
    themeIds: themePlanDefs.map((t) => t.id),
  };
}
