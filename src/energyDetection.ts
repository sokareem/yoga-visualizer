import type { CenterId, EnergyCenterScore, EnergyFlowDirection, Pose } from "./data/types";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { CHANNEL_BY_ID } from "./data/channels";
import { TRADITIONAL_HATHA } from "./data/sources";

// Symbolic active-point detector. Chakra scores are a traditional map, not a
// measurement. This module turns the curated Hatha scores into a consistent,
// explainable set by checking each pose's symbolic signals: energy flow,
// spine-line orientation, breath cue, and traditional channel links.
// Channel-to-chakra links are an interpretive cross-map between two different
// traditional systems (TCM channels and Indian chakras).

export const ACTIVE_THRESHOLD = 0.4;
export const MODERATE_THRESHOLD = 0.55;
export const STRONG_THRESHOLD = 0.75;
export const SUBTLE_THRESHOLD = 0.25;
export const MAX_ACTIVE_POINTS = 5;

export const DETECTION_METHOD =
  "Symbolic rule-based detector: it combines the pose's energy flow, spine-line orientation, breath cue, and traditional channel links, then adjusts the curated Hatha score. It is not a body scan, sensor measurement, or medical test.";

export const DETECTION_SHORT_NOTE =
  "Rule-based traditional / symbolic map. Not a body scan or measured finding.";

export type PostureKind = "upright" | "inverted" | "horizontal";
export type CenterBand = "strong" | "moderate" | "gentle" | "subtle" | "quiet";

export const BAND_LABELS: Record<CenterBand, string> = {
  strong: "Strong",
  moderate: "Moderate",
  gentle: "Gentle",
  subtle: "Subtle",
  quiet: "Quiet",
};

export const BAND_RANGES: Record<CenterBand, string> = {
  strong: "0.75 and above",
  moderate: "0.55 to 0.74",
  gentle: "0.40 to 0.54 (active)",
  subtle: "0.25 to 0.39 (gentle support)",
  quiet: "0.00 to 0.24 or not listed",
};

export const POSTURE_LABELS: Record<PostureKind, string> = {
  upright: "upright spine line",
  inverted: "inverted or folded spine line",
  horizontal: "level spine line",
};

export interface DetectedCenter {
  center: CenterId;
  english: string;
  sanskrit: string;
  score: number;
  listed: boolean;
  active: boolean;
  band: CenterBand;
  reasons: string[];
}

export interface EnergyDetection {
  centers: DetectedCenter[];
  active: DetectedCenter[];
  quiet: DetectedCenter[];
  posture: PostureKind;
  basis: string;
  method: string;
}

const CENTER_IDS = CENTERS.map((c) => c.id);
const CENTER_ORDER = new Map(CENTERS.map((c, i) => [c.id, i]));
const CENTER_BY_ID = new Map(CENTERS.map((c) => [c.id, c]));
const DEFAULT_SPINE = { crown: [0.5, 0.14] as [number, number], base: [0.5, 0.78] as [number, number] };

const FLOW_RULES: Record<
  EnergyFlowDirection,
  { primary: string; strengths: Partial<Record<CenterId, number>> }
> = {
  grounding: {
    primary: "Grounding flow",
    strengths: { muladhara: 0.45, manipura: 0.22, anahata: 0.12 },
  },
  rising: {
    primary: "Rising flow",
    strengths: { sahasrara: 0.4, manipura: 0.24, anahata: 0.18, vishuddha: 0.14 },
  },
  expanding: {
    primary: "Expanding flow",
    strengths: { anahata: 0.42, manipura: 0.22, vishuddha: 0.14 },
  },
  centering: {
    primary: "Centering flow",
    strengths: { manipura: 0.4, anahata: 0.2, ajna: 0.12 },
  },
  circulating: {
    primary: "Circulating flow",
    strengths: { manipura: 0.34, svadhisthana: 0.26, anahata: 0.14 },
  },
  still: {
    primary: "Still flow",
    strengths: { sahasrara: 0.34, ajna: 0.26, anahata: 0.14 },
  },
};

const POSTURE_RULES: Record<
  PostureKind,
  { strengths: Partial<Record<CenterId, number>>; reason: Partial<Record<CenterId, string>> }
> = {
  inverted: {
    strengths: { sahasrara: 0.3, ajna: 0.26, vishuddha: 0.18 },
    reason: {
      sahasrara: "Inverted or folded spine line turns attention toward the Crown center (traditional inversion link).",
      ajna: "Inverted or folded spine line is traditionally linked with the Third Eye center.",
      vishuddha: "Inverted or folded spine line is traditionally linked with the Throat center.",
    },
  },
  upright: {
    strengths: { muladhara: 0.12, manipura: 0.08 },
    reason: {
      muladhara: "Upright spine line supports the Root center.",
      manipura: "Upright spine line supports the Solar Plexus center.",
    },
  },
  horizontal: {
    strengths: { anahata: 0.1, manipura: 0.08 },
    reason: {
      anahata: "Level spine line supports the Heart center.",
      manipura: "Level spine line supports the Solar Plexus center.",
    },
  },
};

const BREATH_RULES: Record<string, Partial<Record<CenterId, number>>> = {
  ujjayi: { vishuddha: 0.18, anahata: 0.1 },
  "extended-exhale": { muladhara: 0.14, anahata: 0.08 },
  "slow-nasal": { anahata: 0.1, ajna: 0.08 },
};

// Interpretive cross-map: TCM channel links to chakra centers. This is
// symbolic and modern, not classical in either tradition.
const CHANNEL_CENTER_MAP: Record<string, Partial<Record<CenterId, number>>> = {
  kidney: { muladhara: 0.08, svadhisthana: 0.06 },
  bladder: { muladhara: 0.08, svadhisthana: 0.06 },
  liver: { manipura: 0.1 },
  gallbladder: { manipura: 0.1 },
  spleen: { manipura: 0.08 },
  stomach: { manipura: 0.08 },
  heart: { anahata: 0.1 },
  pericardium: { anahata: 0.1 },
  lung: { anahata: 0.1 },
  "large-intestine": { manipura: 0.05, anahata: 0.05 },
  "small-intestine": { manipura: 0.05, anahata: 0.05 },
  "triple-burner": { manipura: 0.05 },
  "governing-vessel": { sahasrara: 0.1, ajna: 0.05 },
  "conception-vessel": { svadhisthana: 0.08, muladhara: 0.05 },
};

interface EnergySignals {
  strength: Record<CenterId, number>;
  reasons: Record<CenterId, string[]>;
  posture: PostureKind;
  channelIds: string[];
}

const clamp = (n: number, min = 0, max = 1): number => Math.max(min, Math.min(max, n));
const round2 = (n: number): number => Math.round(n * 100) / 100;

export function bandForScore(score: number, listed: boolean): CenterBand {
  if (!listed || score <= 0) return "quiet";
  if (score >= STRONG_THRESHOLD) return "strong";
  if (score >= MODERATE_THRESHOLD) return "moderate";
  if (score >= ACTIVE_THRESHOLD) return "gentle";
  return "subtle";
}

function postureFromSpine(pose: Pose): PostureKind {
  const spine = pose.image.spine ?? DEFAULT_SPINE;
  const dy = spine.crown[1] - spine.base[1];
  if (dy > 0.15) return "inverted";
  if (dy < -0.15) return "upright";
  return "horizontal";
}

function computeSignals(pose: Pose): EnergySignals {
  const strength = Object.fromEntries(CENTER_IDS.map((id) => [id, 0])) as Record<CenterId, number>;
  const reasons = Object.fromEntries(CENTER_IDS.map((id) => [id, [] as string[]])) as Record<
    CenterId,
    string[]
  >;

  const add = (center: CenterId, amount: number, reason: string): void => {
    strength[center] = clamp(strength[center] + amount);
    if (!reasons[center].includes(reason)) reasons[center].push(reason);
  };

  // 1. Energy flow direction.
  const flow = FLOW_RULES[pose.energyFlow.direction];
  for (const [center, amount] of Object.entries(flow.strengths) as [CenterId, number][]) {
    const def = CENTER_BY_ID.get(center);
    add(
      center,
      amount,
      `${flow.primary} is traditionally linked with the ${def?.english ?? center} center.`,
    );
  }

  // 2. Spine-line orientation.
  const posture = postureFromSpine(pose);
  const postureRule = POSTURE_RULES[posture];
  for (const [center, amount] of Object.entries(postureRule.strengths) as [CenterId, number][]) {
    const reason = postureRule.reason[center];
    if (reason) add(center, amount, reason);
  }

  // 3. Breath cue pattern.
  const breathName = BREATH_PATTERNS.find((p) => p.id === pose.breathCue.pattern)?.name ?? pose.breathCue.pattern;
  const breathRule = BREATH_RULES[pose.breathCue.pattern] ?? {};
  for (const [center, amount] of Object.entries(breathRule) as [CenterId, number][]) {
    const def = CENTER_BY_ID.get(center);
    add(
      center,
      amount,
      `${breathName} cue is traditionally linked with the ${def?.english ?? center} center.`,
    );
  }

  // 4. Traditional channel links (symbolic cross-map).
  const channelIds: string[] = [];
  for (const mo of pose.meridianOpenings) {
    const rule = CHANNEL_CENTER_MAP[mo.channel];
    if (!rule) continue;
    channelIds.push(mo.channel);
    const channelName = CHANNEL_BY_ID.get(mo.channel)?.name ?? mo.channel.replace(/-/g, " ");
    for (const [center, amount] of Object.entries(rule) as [CenterId, number][]) {
      add(
        center,
        amount,
        `${channelName} channel link is mapped to the ${CENTER_BY_ID.get(center)?.english ?? center} center in this symbolic cross-map.`,
      );
    }
  }

  return { strength, reasons, posture, channelIds };
}

// Refine curated Hatha scores at data assembly time. Listed centers get a small
// rule-based adjustment, and missing centers are added only when the symbolic
// signals are strong. The result stays sorted, capped at 5 centers, and never
// drops below the subtle range.
export function refineEnergyCenters(pose: Pose): EnergyCenterScore[] {
  const signals = computeSignals(pose);
  const seed = new Map(pose.energyCenters.map((ec) => [ec.center, ec.activationScore]));
  const refined: { center: CenterId; score: number }[] = [];

  for (const center of CENTER_IDS) {
    const curated = seed.get(center);
    const signal = signals.strength[center];
    if (curated !== undefined) {
      const score = round2(clamp(curated + 0.1 * (signal - 0.35), SUBTLE_THRESHOLD, 1));
      refined.push({ center, score });
    } else if (signal >= 0.48) {
      const score = round2(clamp(0.36 + 0.28 * signal, 0.36, 0.64));
      refined.push({ center, score });
    }
  }

  refined.sort(
    (a, b) => b.score - a.score || (CENTER_ORDER.get(a.center) ?? 0) - (CENTER_ORDER.get(b.center) ?? 0),
  );

  return refined.slice(0, MAX_ACTIVE_POINTS).map((item) => ({
    center: item.center,
    activationScore: item.score,
    sourceType: "traditional" as const,
    sourceRef: TRADITIONAL_HATHA,
  }));
}

export function detectEnergyPoints(pose: Pose): EnergyDetection {
  const signals = computeSignals(pose);
  const scoreByCenter = new Map(pose.energyCenters.map((ec) => [ec.center, ec.activationScore]));

  const centers: DetectedCenter[] = CENTERS.map((c) => {
    const listedScore = scoreByCenter.get(c.id);
    const listed = listedScore !== undefined && listedScore > 0;
    const score = listed ? listedScore : 0;
    const band = bandForScore(score, listed);
    const reasons = listed ? [...signals.reasons[c.id]] : [];
    if (listed && reasons.length === 0) {
      reasons.push("Curated Hatha association for this pose (traditional / symbolic, not measured).");
    }
    return {
      center: c.id,
      english: c.english,
      sanskrit: c.sanskrit,
      score,
      listed,
      active: listed && score >= ACTIVE_THRESHOLD,
      band,
      reasons,
    };
  });

  centers.sort(
    (a, b) =>
      b.score - a.score || (CENTER_ORDER.get(a.center) ?? 0) - (CENTER_ORDER.get(b.center) ?? 0),
  );

  const active = centers.filter((c) => c.active);
  const quiet = centers.filter((c) => !c.active);

  const breathName =
    BREATH_PATTERNS.find((p) => p.id === pose.breathCue.pattern)?.name ?? pose.breathCue.pattern;
  const channelCount = signals.channelIds.length;
  const parts = [
    pose.energyFlow.name,
    POSTURE_LABELS[signals.posture],
    `${breathName} cue`,
    channelCount > 0
      ? `${channelCount} traditional channel link${channelCount === 1 ? "" : "s"} (symbolic TCM–chakra cross-map)`
      : "no channel links",
  ];
  const basis = `Detected from ${parts.join(", ")}.`;

  return {
    centers,
    active,
    quiet,
    posture: signals.posture,
    basis,
    method: DETECTION_METHOD,
  };
}
