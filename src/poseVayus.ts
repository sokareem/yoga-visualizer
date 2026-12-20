import type { Pose } from "./data/types";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { CENTERS } from "./data/centers";
import { CHANNEL_BY_ID } from "./data/channels";
import { VAYU_BY_ID, type VayuId } from "./data/vayus";

// Pose-level five-winds guide. This is a traditional / symbolic teaching map,
// not measured anatomy. The rule is declared here and uses only data that is
// already in each pose (energy flow, center scores, channels, and breath cue),
// so the guide cannot drift from the pose or sequence records.

export const POSE_VAYU_ORDER: VayuId[] = ["prana", "apana", "samana", "udana", "vyana"];

export const POSE_VAYU_HONESTY =
  "Traditional, experiential model of subtle energy, not measured anatomy. This pose guide comes from a declared app rule using the pose's energy flow, center scores, channels, and breath cue. The colored arrows show symbolic directions, not a measured force.";

export const POSE_VAYU_RULE_NOTE =
  "Each pose gets a primary wind and up to two supporting winds from one declared rule: energy flow direction, refined center scores, traditional channel links, and breath pattern. Breath phases follow the same shared breath map as /vayus.html (inhale: Prana + Vyana; gentle hold: Samana + Udana; exhale: Apana; hold-out: Apana + Samana). It is a practice cue and a design choice, not a fixed rule across lineages or a measurement.";

export const POSE_VAYU_METHOD =
  "Rule-based traditional / symbolic map. Scores add weights from the pose's energy flow, refined center scores, channel links, and breath pattern; the highest wind is primary and up to two next winds within threshold are supporting. It is not a body scan, sensor measurement, or medical test.";

export interface PoseVayuBreathFramework {
  patternId: string;
  name: string;
  counts: string;
  description: string;
  physiologyNote?: string;
  windNote: string;
}

export interface PoseVayuGuide {
  primary: VayuId;
  supporting: VayuId[];
  winds: VayuId[];
  scores: Record<VayuId, number>;
  headline: string;
  basis: string;
  primaryCue: string;
  supportingCues: { vayu: VayuId; text: string }[];
  breathFramework: PoseVayuBreathFramework;
  honesty: string;
}

const FLOW_WEIGHTS: Record<string, Partial<Record<VayuId, number>>> = {
  grounding: { apana: 2.1, udana: 0.9, prana: 0.6 },
  rising: { udana: 2.1, prana: 1.0, vyana: 0.6, apana: 0.3 },
  expanding: { vyana: 3.3, prana: 1.0, udana: 0.3, samana: 0.2 },
  centering: { samana: 2.1, apana: 0.8, prana: 0.5 },
  circulating: { vyana: 1.4, prana: 1.2, samana: 1.1, apana: 0.7, udana: 0.3 },
  still: { samana: 2.2, prana: 0.9, apana: 0.6, udana: 0.2 },
};

const CENTER_WEIGHTS: Record<string, Partial<Record<VayuId, number>>> = {
  muladhara: { apana: 2.2 },
  svadhisthana: { apana: 1.5, samana: 0.5 },
  manipura: { samana: 2.2 },
  anahata: { prana: 2.2 },
  vishuddha: { udana: 2.0, prana: 0.3 },
  ajna: { udana: 1.4, samana: 0.5 },
  sahasrara: { udana: 2.2, prana: 0.4 },
};

const STYLE_WEIGHTS: Record<string, Partial<Record<VayuId, number>>> = {
  vinyasa: { vyana: 0.6, prana: 0.15 },
};

const BREATH_WEIGHTS: Record<string, Partial<Record<VayuId, number>>> = {
  ujjayi: { udana: 0.8, samana: 0.4, prana: 0.3 },
  "extended-exhale": { apana: 1.0, samana: 0.3 },
  "slow-nasal": { prana: 0.6, apana: 0.35, samana: 0.3 },
  natural: { samana: 0.4 },
};

const CHANNEL_WEIGHTS: Record<string, Partial<Record<VayuId, number>>> = {
  lung: { prana: 0.3 },
  heart: { prana: 0.3 },
  pericardium: { prana: 0.3 },
  kidney: { apana: 0.3 },
  bladder: { apana: 0.3 },
  "conception-vessel": { apana: 0.3 },
  stomach: { samana: 0.25 },
  spleen: { samana: 0.25 },
  liver: { samana: 0.25 },
  gallbladder: { samana: 0.25 },
  "large-intestine": { samana: 0.2 },
  "small-intestine": { samana: 0.2 },
  "triple-burner": { samana: 0.2 },
  "governing-vessel": { udana: 0.25, prana: 0.1 },
};

const BREATH_WIND_NOTES: Record<string, string> = {
  "slow-nasal":
    "Inhale draws Prana inward and up and spreads Vyana outward; the longer exhale lets Apana settle down.",
  ujjayi:
    "Inhale draws Prana inward and spreads Vyana outward; exhale grounds Apana; the soft throat whisper gently engages Udana.",
  "extended-exhale":
    "Inhale fills Prana inward and up and spreads Vyana outward; the extended exhale lengthens the downward settling of Apana.",
  natural:
    "Notice Prana draw in, Vyana spread outward, and Apana settle without forcing the count.",
};

const FOCUS_SHORT: Record<VayuId, string> = {
  prana: "chest widens and lifts",
  apana: "weight settles down through the pelvis",
  samana: "navel gathers inward",
  udana: "throat lengthens toward the crown",
  vyana: "breath spreads out to arms and legs",
};

const centerName = new Map(CENTERS.map((c) => [c.id, c.english]));

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function poseVayuGuide(pose: Pose): PoseVayuGuide {
  const scores: Record<VayuId, number> = { prana: 0, apana: 0, samana: 0, udana: 0, vyana: 0 };
  const add = (weights: Partial<Record<VayuId, number>> | undefined, scale = 1): void => {
    if (!weights) return;
    for (const [id, value] of Object.entries(weights) as [VayuId, number][]) {
      scores[id] += value * scale;
    }
  };

  add(FLOW_WEIGHTS[pose.energyFlow.direction]);
  for (const ec of pose.energyCenters) {
    const weight = CENTER_WEIGHTS[ec.center];
    if (weight) add(weight, ec.activationScore);
  }
  add(BREATH_WEIGHTS[pose.breathCue.pattern]);
  for (const style of pose.styles) add(STYLE_WEIGHTS[style]);
  for (const mo of pose.meridianOpenings) add(CHANNEL_WEIGHTS[mo.channel]);

  for (const id of POSE_VAYU_ORDER) scores[id] = round2(scores[id]);

  const ranked = [...POSE_VAYU_ORDER].sort((a, b) => scores[b] - scores[a]);
  const primary = ranked[0];
  const supportFloor = Math.max(0.85, scores[primary] * 0.38);
  const supporting = ranked.slice(1, 3).filter((id) => scores[id] >= supportFloor);
  if (supporting.length === 0) supporting.push(ranked[1]);
  const winds = [primary, ...supporting];

  const primaryDef = VAYU_BY_ID.get(primary)!;
  const supportingNames = supporting.map((id) => VAYU_BY_ID.get(id)?.name ?? id);
  const headline = `${primaryDef.name} leads (${primaryDef.direction.toLowerCase()}), with ${supportingNames.join(" and ")} supporting.`;

  const activeCenters = [...pose.energyCenters]
    .filter((ec) => ec.activationScore >= 0.4)
    .sort((a, b) => b.activationScore - a.activationScore)
    .slice(0, 2)
    .map((ec) => `${centerName.get(ec.center) ?? ec.center} ${ec.activationScore.toFixed(2)}`);
  const channelNames = [...new Set(pose.meridianOpenings.map((mo) => CHANNEL_BY_ID.get(mo.channel)?.code).filter(Boolean))].slice(0, 2);
  const pattern = BREATH_PATTERNS.find((p) => p.id === pose.breathCue.pattern);
  const basisParts = [
    `${pose.energyFlow.name.toLowerCase()}`,
    activeCenters.length ? `${activeCenters.join(" and ")} center scores` : "",
    channelNames.length ? `${channelNames.join(" and ")} channel links` : "",
    `${pattern?.name ?? pose.breathCue.pattern} cue`,
  ].filter(Boolean);
  const basis = `${basisParts.join(", ")}.`;

  const supportingCues = supporting.map((id) => {
    const def = VAYU_BY_ID.get(id)!;
    return { vayu: id, text: `${def.name} — ${FOCUS_SHORT[id]}.` };
  });

  const breathFramework: PoseVayuBreathFramework = {
    patternId: pose.breathCue.pattern,
    name: pattern?.name ?? pose.breathCue.pattern,
    counts: `${pose.breathCue.inhaleSeconds} in / ${pose.breathCue.exhaleSeconds} out`,
    description: pattern?.description ?? "",
    physiologyNote: pattern?.physiologyNote,
    windNote:
      BREATH_WIND_NOTES[pose.breathCue.pattern] ??
      "Follow this pose's breath cue: inhale draws Prana in and spreads Vyana out; exhale settles Apana down.",
  };

  return {
    primary,
    supporting,
    winds,
    scores,
    headline,
    basis,
    primaryCue: primaryDef.cue,
    supportingCues,
    breathFramework,
    honesty: POSE_VAYU_HONESTY,
  };
}
