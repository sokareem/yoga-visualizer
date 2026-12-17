import type { SourceType, PhysiologyEffect, EnergyCenterScore } from "./types";
import {
  TRADITIONAL_HATHA,
  SLOW_BREATHING_AUTONOMIC,
  SLOW_BREATHING_PHYSIOLOGY,
  SLOW_BREATHING_BAROREFLEX,
  RESPIRATORY_VAGAL_MODEL,
  YOGA_VAGAL_TONE,
  MUSCLE_LOAD_HEART_RATE,
  TCM_CHANNELS,
  MERIDIAN_YOGA,
  TCM_FIVE_EMOTIONS,
  CHAKRA_EMOTION_THEME,
  YOGA_ANXIETY_REVIEW,
  YOGA_STRESS_REVIEW,
  YOGA_TRAUMA_REVIEW,
  INVERSION_IOP,
  YOGA_ADVERSE_EVENTS,
} from "./sources";

// Honesty labels: how well is this claim studied?
// well-studied = solid, repeated research support
// emerging     = some research, still limited or debated
// traditional  = inherited practice or yogic tradition, not a measured finding
export type EvidenceLevel = "well-studied" | "emerging" | "traditional";

export interface EvidenceNote {
  level: EvidenceLevel;
  label: string;
  note: string;
}

const NOTE_BY_REF: Record<string, EvidenceNote> = {
  [TRADITIONAL_HATHA]: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "Chakra lore from yogic tradition. Not a measured finding. Shown as symbolic.",
  },
  [SLOW_BREATHING_AUTONOMIC]: {
    level: "well-studied",
    label: "Well-studied",
    note: "Slow breathing and HRV: many lab studies and reviews. Effect size varies by person.",
  },
  [SLOW_BREATHING_PHYSIOLOGY]: {
    level: "well-studied",
    label: "Well-studied",
    note: "Slow breathing and longer exhale: repeated research on HRV and calm-down response.",
  },
  [SLOW_BREATHING_BAROREFLEX]: {
    level: "emerging",
    label: "Emerging",
    note: "Baroreflex sensitivity changes seen in studies, but details and size of effect vary.",
  },
  [RESPIRATORY_VAGAL_MODEL]: {
    level: "emerging",
    label: "Emerging",
    note: "A proposed model of how slow breathing affects vagal pathways. Active research area.",
  },
  [YOGA_VAGAL_TONE]: {
    level: "emerging",
    label: "Emerging",
    note: "Reviews link yoga with higher HRV; study quality and methods vary.",
  },
  [MUSCLE_LOAD_HEART_RATE]: {
    level: "well-studied",
    label: "Well-studied",
    note: "Heart rate rises with muscle work. Standard exercise science. Yoga load is usually light.",
  },
  [TCM_CHANNELS]: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "Channel and point names come from traditional Chinese medicine. Modern anatomy has not shown meridians as discrete structures.",
  },
  [MERIDIAN_YOGA]: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "Pose-to-channel links come from modern Yin and Meridian Yoga teaching. They vary by school and are not measured.",
  },
  [TCM_FIVE_EMOTIONS]: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "The five-emotion links come from classical Chinese medicine. TCM organs are functional systems, not anatomical organs.",
  },
  [CHAKRA_EMOTION_THEME]: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "Chakra emotion themes are modern interpretive associations, not classical texts and not clinical findings.",
  },
  [YOGA_ANXIETY_REVIEW]: {
    level: "emerging",
    label: "Emerging · whole practice",
    note: "Reviews find small average benefits for anxiety from whole yoga programs. No study shows one pose releases one emotion.",
  },
  [YOGA_STRESS_REVIEW]: {
    level: "emerging",
    label: "Emerging · whole practice",
    note: "Meta-analyses link whole yoga practice with lower stress measures. Study quality varies and effects are modest.",
  },
  [YOGA_TRAUMA_REVIEW]: {
    level: "emerging",
    label: "Emerging · not pose-specific",
    note: "Reviews of trauma-sensitive yoga show mixed, low-certainty benefits. They do not support a mechanism of emotional release.",
  },
  [INVERSION_IOP]: {
    level: "well-studied",
    label: "Well-documented risk",
    note: "Inverted poses raise eye pressure in studies. People with glaucoma, eye surgery, or eye disease should avoid them.",
  },
  [YOGA_ADVERSE_EVENTS]: {
    level: "emerging",
    label: "Case-report safety evidence",
    note: "Serious yoga injuries are uncommon but can happen, mostly with headstand, shoulderstand, and forceful practice.",
  },
};

const DEFAULT_NOTE: Record<SourceType, EvidenceNote> = {
  traditional: {
    level: "traditional",
    label: "Traditional / symbolic",
    note: "Inherited practice or tradition. Not a measured finding.",
  },
  research: {
    level: "emerging",
    label: "Needs review",
    note: "Marked as research, but the source still needs a human check.",
  },
};

export function evidenceForSourceRef(sourceRef: string, sourceType: SourceType): EvidenceNote {
  return NOTE_BY_REF[sourceRef] ?? DEFAULT_NOTE[sourceType];
}

export function evidenceForEffect(effect: PhysiologyEffect): EvidenceNote {
  return evidenceForSourceRef(effect.sourceRef, effect.sourceType);
}

export function evidenceForCenter(center: EnergyCenterScore): EvidenceNote {
  return evidenceForSourceRef(center.sourceRef, center.sourceType);
}
