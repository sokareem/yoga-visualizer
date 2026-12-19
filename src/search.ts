import type {
  AimId,
  CenterId,
  Difficulty,
  MuscleGroupId,
  MuscleTarget,
  OrganAreaId,
  OrganTarget,
  Pose,
  PracticeSequence,
  SequenceLevel,
  Style,
} from "./data/types";
import { AIMS, AIM_BY_ID, AIM_HONESTY_LABELS, PLANNER_NOTE } from "./data/aims";
import {
  MUSCLE_GROUPS,
  ORGAN_AREAS,
  MUSCLE_GROUP_BY_ID,
  ORGAN_AREA_BY_ID,
  MUSCLE_ROLE_LABELS,
} from "./data/bodyTargets";
import { CHANNEL_BY_ID, ACUPOINT_BY_CODE } from "./data/channels";
import { CENTERS } from "./data/centers";
import { STYLE_LABELS, GENTLE_KUMBHAKA_ID } from "./data/sequences";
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
}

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
}

export interface CustomPlan {
  id: "custom-guide";
  title: string;
  style: Style;
  level: SequenceLevel;
  summary: string;
  honesty: string;
  mode: AimId | "targeted" | "general";
  poses: { id: string; reason: string }[];
  suggestedBreaths: number;
  breathPatternId?: string;
  practiceUrl: string;
  variant: number;
  maxVariants: number;
  notes: string[]; // planner notes shown under the guide (includes PLANNER_NOTE)
}

export interface SearchResult {
  interpreted: InterpretedQuery;
  activeMuscles: MuscleGroupId[];
  activeOrgans: OrganAreaId[];
  activeAims: AimId[];
  hasCriteria: boolean;
  poses: PoseMatch[];
  sequences: SequenceMatch[];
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
];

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
  "postop", "symptom", "symptoms", "diagnosis", "diagnose",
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

  const consumePhrase = (entry: KeywordEntry<unknown>) => {
    for (const w of entry.words) consumed.add(w);
  };

  if (text) {
    symbolicCenter = CENTER_PHRASES.some((p) => hasPhrase(text, p));
    symptoms = SYMPTOM_TERMS.filter((t) => hasPhrase(text, t));
    for (const s of symptoms) consumed.add(s);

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

  const aimOrder = new Map(AIMS.map((a, i) => [a.id, i]));
  const aims = [...aimScores.entries()]
    .sort((a, b) => b[1] - a[1] || (aimOrder.get(a[0]) ?? 0) - (aimOrder.get(b[0]) ?? 0))
    .map(([id]) => id);

  const freeTokens = unique(
    tokens.filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !consumed.has(t) && !symptoms.includes(t)),
  );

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
  if (freeTokens.length) summary.push(`Keywords: ${freeTokens.join(", ")}`);
  if (symptoms.length) summary.push(`Health or symptom word: ${symptoms.join(", ")} (no treatment plan)`);

  return { raw, tokens, freeTokens, aims, muscles, organs, symptoms, symbolicCenter, centers, summary };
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

export function matchCuratedSequences(
  sequences: PracticeSequence[],
  poseMatches: PoseMatch[],
  interpreted: InterpretedQuery,
  filters: FindFilters,
  activeMuscles: MuscleGroupId[],
  activeOrgans: OrganAreaId[],
  activeAims: AimId[],
): SequenceMatch[] {
  const matchedIds = new Set(poseMatches.filter((m) => m.score > 0).map((m) => m.pose.id));
  const tokens = interpreted.freeTokens;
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

    if (score > 0 && reasons.length > 0) {
      out.push({
        sequence,
        score,
        reason: reasons.join(" · "),
        matchedPoseCount,
      });
    }
  }

  return out
    .sort((a, b) => b.score - a.score || a.sequence.title.localeCompare(b.sequence.title))
    .slice(0, 3);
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
  const hasCriteria =
    interpreted.raw.length > 0 ||
    activeMuscles.length > 0 ||
    activeOrgans.length > 0 ||
    activeAims.length > 0 ||
    activeCenters.length > 0 ||
    interpreted.symbolicCenter ||
    filters.style !== "" ||
    filters.level !== "";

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
    if (filters.style && !pose.styles.includes(filters.style)) continue;
    if (filters.level) {
      const max = filters.level === "beginner" ? 0 : filters.level === "intermediate" ? 1 : 2;
      if (POSE_LEVEL_RANK[pose.difficulty] > max) continue;
    }

    const ts = tokenScore(pose, interpreted.freeTokens);
    let score = ts.score;
    const labels: string[] = [...ts.labels];
    const reasons: string[] = [];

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
      )
    : [];

  const plan =
    hasCriteria && interpreted.symptoms.length === 0
      ? planCustomSequence(poses, filters, interpreted, variant)
      : null;

  let planReason: string | null = null;
  if (!plan && hasCriteria) {
    const facetActiveHere = activeAims.length > 0 || activeMuscles.length > 0 || activeOrgans.length > 0;
    if (interpreted.symptoms.length > 0) {
      planReason =
        "This search includes a health or symptom word, so the app does not build a custom guide. It gives no treatment plan, diagnosis, or cure. Talk to a doctor or qualified teacher about symptoms. You can still browse the matching poses and gentle pre-curated guides below.";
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
  poses: { id: string }[];
}): string {
  const params = new URLSearchParams();
  params.set("plan", plan.poses.map((p) => p.id).join(","));
  params.set("title", plan.title);
  params.set("style", plan.style);
  params.set("breaths", String(plan.suggestedBreaths));
  if (plan.breathPatternId) params.set("pattern", plan.breathPatternId);
  return `/practice.html?${params.toString()}`;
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
  if (
    !query &&
    activeMuscles.length === 0 &&
    activeOrgans.length === 0 &&
    activeAims.length === 0 &&
    activeCenters.length === 0
  ) {
    return null;
  }

  const poseById = new Map(poses.map((p) => [p.id, p]));
  const ceiling = filters.level === "advanced" ? 2 : filters.level === "beginner" ? 0 : 1;
  const allowed = (p: Pose) => POSE_LEVEL_RANK[p.difficulty] <= ceiling;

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
  const mode: CustomPlan["mode"] = primaryAim ?? (isTargeted ? "targeted" : "general");
  const selected: Pose[] = [];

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
    const mainCount = Math.max(1, MAX_PLAN_POSES - (closer ? 1 : 0));
    selected.push(...mains.slice(0, mainCount));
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
    const closer = restPoses[0] ?? poseById.get("savasana") ?? null;
    const mainCount = Math.max(1, MAX_PLAN_POSES - (closer ? 1 : 0));
    const chosen = mains.slice(0, mainCount);

    // Put familiar prep shapes first when they are present.
    const prep = PREP_FIRST.map((id) => chosen.find((p) => p.id === id)).filter(
      (p): p is Pose => Boolean(p),
    );
    const others = chosen.filter((p) => !prep.includes(p));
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
  if (finalPoses.length < 2) {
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

  const aimDef = primaryAim ? AIM_BY_ID.get(primaryAim) ?? null : null;
  const traditional = primaryAim ? TRADITIONAL_AIMS.includes(primaryAim) : false;
  const breathPatternId = traditional ? GENTLE_KUMBHAKA_ID : undefined;
  const style: Style = aimDef ? AIM_PLAN_STYLE[aimDef.id] : filters.style || "hatha";
  const suggestedBreaths = aimDef ? AIM_BREATHS[aimDef.id] : 4;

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
    if (aimDef) {
      parts.push(`${aimDef.short} practice${traditional ? " (traditional / symbolic framing)" : ""}.`);
    }
    if (index === finalPoses.length - 1 && REST_CLOSERS.has(pose.id)) {
      parts.push("Closing rest shape.");
    }
    if (parts.length === 0) parts.push(pose.benefits[0]);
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
  };
}
