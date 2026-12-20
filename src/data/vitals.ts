// Vitals-to-energy-center mapping data. Pure definitions and copy only; all
// calculations live in src/vitalsLogic.ts and src/vitalsCamera.ts.
//
// HONESTY RULE: heart rate, HRV, and breathing rate are measured (or entered
// by the user). Energy centers are not measured. Every center reading is a
// symbolic mapping of the measured vitals through traditional associations.
// This data is exported to public/data/vitals.json for transparency.

import type { CenterId, MeditationId } from "./types";
import {
  HRV_TASK_FORCE,
  RPPG_CARDIOCAM,
  RPPG_CHROM,
  RPPG_GREEN,
  RPPG_LIMITS,
  RPPG_POS,
  SLOW_BREATHING_AUTONOMIC,
  SLOW_BREATHING_PHYSIOLOGY,
  YOGA_ADVERSE_EVENTS,
} from "./sources";

export const VITALS_MAP_LABEL = "Symbolic mapping of measured vitals";
export const VITALS_MEASURED_LABEL = "Measured vitals";
export const VITALS_PAGE_NOTE =
  "Heart rate, HRV, and breathing rate are measured numbers (or numbers you enter). The calm-to-activated reading and the seven energy-center states are a symbolic mapping layer, not a measurement of energy, nerves, or organs. Traditional center themes come from chakra teaching; the research beside them is about breathing, heart rate, and HRV, not about chakras.";
export const VITALS_SAFETY_NOTE =
  "This page is an educational wellness tool. It does not diagnose, treat, or rule out any condition, and it does not replace a medical device or a clinician. If you feel chest pain, faintness, or severe shortness of breath, stop and seek urgent medical care. Talk with a health professional before changing how you exercise or breathe if you have a heart, breathing, or blood-pressure condition.";
export const VITALS_GUARD_NOTE =
  "Safety guard: the mapping and practice suggestions are skipped when you mark that you feel unwell, when a number falls outside the range this app uses for gentle suggestions, when the form value is outside the possible range, or when the webcam signal is too poor to trust. Skipping is not a diagnosis; the app simply declines to interpret the reading.";
export const VITALS_PRIVACY_NOTE =
  "Webcam frames are processed only in this browser tab for the face tracker and pulse estimate. No video, image, vital, or saved session is uploaded. The face-tracking model and WASM files load from this site's own files, not a third-party server. Saved sessions stay in this browser's local storage.";
export const VITALS_CAMERA_LIMITS =
  "Webcam heart rate and breathing rate come from CardioCam's local remote-PPG (rPPG) engine using MediaPipe Face Landmarker. They are wellness estimates and can be off because of motion, lighting, skin tone, camera quality, or a weak signal. The webcam does not estimate HRV; add HRV from a wearable or device if you have one. If the signal is not stable, the app asks you to try again or enter numbers by hand.";
export const VITALS_SYMBOLIC_HEART_NOTE =
  "In this symbolic layer, the Heart center is linked to HRV and slow, steady breathing. A rise in HRV after practice can show as the Heart center 'opening'. That is traditional / symbolic wording for a shift toward calm, not a measurement that a chakra opened.";

export type VitalsMetric = "heartRate" | "hrv" | "breathingRate" | "overall";
export type VitalsSource = "webcam" | "manual";
export type VitalsQuality = "good" | "fair" | "poor" | "manual";
export type VitalsBand = "calm" | "balanced" | "activated";
export type VitalsGuardCode = "symptoms" | "out-of-range" | "poor-signal" | "invalid";

export interface VitalsReading {
  heartRate: number;
  hrv: number | null;
  breathingRate: number | null;
  symptoms: boolean;
  source: VitalsSource;
  quality: VitalsQuality;
  capturedAt: string;
}

export interface VitalRangeDef {
  id: "heartRate" | "hrv" | "breathingRate";
  label: string;
  unit: string;
  optional: boolean;
  min: number;
  max: number;
  suggestMin: number;
  suggestMax: number;
  /** Score 0 (calm end) and 100 (activated end) anchors. For HRV the
   *  direction is reversed: a higher value maps toward calm. */
  calmAnchor: number;
  activatedAnchor: number;
  step: number;
  decimals: number;
  placeholder: string;
  help: string;
}

export const VITALS_SCALE_MIN = 0;
export const VITALS_SCALE_MAX = 100;

export const VITAL_RANGES: Record<"heartRate" | "hrv" | "breathingRate", VitalRangeDef> = {
  heartRate: {
    id: "heartRate",
    label: "Heart rate",
    unit: "bpm",
    optional: false,
    min: 30,
    max: 220,
    suggestMin: 45,
    suggestMax: 120,
    calmAnchor: 60,
    activatedAnchor: 95,
    step: 1,
    decimals: 0,
    placeholder: "72",
    help: "Beats per minute. The mapping runs from 60 bpm (calm end) to 95 bpm (activated end). Values outside 45–120 bpm are not used for suggestions.",
  },
  hrv: {
    id: "hrv",
    label: "HRV (RMSSD)",
    unit: "ms",
    optional: true,
    min: 5,
    max: 300,
    suggestMin: 5,
    suggestMax: 300,
    calmAnchor: 70,
    activatedAnchor: 20,
    step: 1,
    decimals: 1,
    placeholder: "e.g. 45",
    help: "Beat-to-beat variation in milliseconds, usually RMSSD from a wearable or app. Higher maps toward calm: 20 ms (activated end) to 70 ms (calm end). HRV varies widely by person and device, so these anchors are broad, not personal targets.",
  },
  breathingRate: {
    id: "breathingRate",
    label: "Breathing rate",
    unit: "breaths/min",
    optional: true,
    min: 4,
    max: 40,
    suggestMin: 6,
    suggestMax: 28,
    calmAnchor: 8,
    activatedAnchor: 20,
    step: 1,
    decimals: 0,
    placeholder: "e.g. 14",
    help: "Breaths per minute at rest. The mapping runs from 8 (calm end) to 20 (activated end). Values outside 6–28 are not used for suggestions.",
  },
};

/** Overall scale weights. Missing metrics are dropped and the rest are
 *  renormalized (see vitalsLogic.ts). */
export const VITAL_WEIGHTS: Record<"heartRate" | "hrv" | "breathingRate", number> = {
  heartRate: 0.4,
  hrv: 0.25,
  breathingRate: 0.35,
};

export const VITALS_WEIGHTS_NOTE =
  "Overall reading = weighted average of the available metric scores. Heart rate 40%, breathing rate 35%, HRV 25%. If HRV or breathing rate is missing, the remaining weights are rescaled. Each metric score is clamped to 0–100.";

export interface VitalsBandDef {
  id: VitalsBand;
  label: string;
  short: string;
  min: number;
  max: number;
  description: string;
}

export const VITALS_BANDS: VitalsBandDef[] = [
  {
    id: "calm",
    label: "Calm / settled",
    short: "Calm end",
    min: 0,
    max: 34.999,
    description: "The available vitals sit toward the calm end of the app's scale: slower breathing, a lower heart rate, or higher HRV.",
  },
  {
    id: "balanced",
    label: "Balanced",
    short: "Balanced",
    min: 35,
    max: 59.999,
    description: "The available vitals sit in the middle of the app's scale, between calm and activated.",
  },
  {
    id: "activated",
    label: "Activated",
    short: "Activated end",
    min: 60,
    max: 100,
    description: "The available vitals sit toward the activated end of the app's scale: higher heart rate, faster breathing, or lower HRV.",
  },
];

export interface DriverWeight {
  metric: Exclude<VitalsMetric, "overall"> | "overall";
  weight: number;
}

export interface CenterMappingDef {
  center: CenterId;
  english: string;
  sanskrit: string;
  /** Plain-language theme used on the page. */
  mappedReading: string;
  /** Traditional association, shown beside the mapped score. */
  traditional: string;
  drivers: DriverWeight[];
  /** Why these vitals were linked to this center. */
  rationale: string;
}

/** Center order is base of spine to crown, matching src/data/centers.ts. */
export const CENTER_MAPPINGS: CenterMappingDef[] = [
  {
    center: "muladhara",
    english: "Root",
    sanskrit: "Muladhara",
    mappedReading: "Grounding and steadiness",
    traditional: "Earth; stability, safety, and feeling grounded.",
    drivers: [
      { metric: "breathingRate", weight: 0.6 },
      { metric: "heartRate", weight: 0.4 },
    ],
    rationale: "Traditional Root themes are grounding and steadiness. Slow breathing and a steady resting heart rate are the closest measurable echoes, so the mapping uses breathing rate 60% and heart rate 40%.",
  },
  {
    center: "svadhisthana",
    english: "Sacral",
    sanskrit: "Svadhisthana",
    mappedReading: "Flow and adaptability",
    traditional: "Water; flow, feeling, creativity, and adaptability.",
    drivers: [
      { metric: "hrv", weight: 0.65 },
      { metric: "breathingRate", weight: 0.35 },
    ],
    rationale: "Traditional Sacral themes are flow and adaptability. HRV (beat-to-beat flexibility) and breathing rate are used here: HRV 65% and breathing rate 35%. Without HRV, the reading uses breathing rate only.",
  },
  {
    center: "manipura",
    english: "Solar Plexus",
    sanskrit: "Manipura",
    mappedReading: "Drive and inner fire",
    traditional: "Fire; will, energy, confidence, and drive.",
    drivers: [
      { metric: "heartRate", weight: 0.65 },
      { metric: "breathingRate", weight: 0.35 },
    ],
    rationale: "Traditional Solar Plexus themes are drive and energy. A higher heart rate and faster breathing are used as the measurable echoes: heart rate 65% and breathing rate 35%.",
  },
  {
    center: "anahata",
    english: "Heart",
    sanskrit: "Anahata",
    mappedReading: "Breath, rhythm, and connection",
    traditional: "Air; breath, compassion, connection, and circulation.",
    drivers: [
      { metric: "hrv", weight: 0.65 },
      { metric: "breathingRate", weight: 0.35 },
    ],
    rationale: "Traditional Heart themes are breath, rhythm, and connection. The mapping links the Heart center to HRV 65% and breathing rate 35%. A rise in HRV with slower breathing can show as the Heart center 'opening', symbolically.",
  },
  {
    center: "vishuddha",
    english: "Throat",
    sanskrit: "Vishuddha",
    mappedReading: "Expression and rhythm",
    traditional: "Sound; expression, truth, and communication.",
    drivers: [
      { metric: "breathingRate", weight: 0.65 },
      { metric: "heartRate", weight: 0.35 },
    ],
    rationale: "Traditional Throat themes are expression and rhythm. Breath is the most direct measurable rhythm in the throat area, so the mapping uses breathing rate 65% and heart rate 35%.",
  },
  {
    center: "ajna",
    english: "Third Eye",
    sanskrit: "Ajna",
    mappedReading: "Focus and balance",
    traditional: "Light; insight, focus, and inner balance.",
    drivers: [
      { metric: "hrv", weight: 0.5 },
      { metric: "overall", weight: 0.5 },
    ],
    rationale: "Traditional Third Eye themes are focus and balance. The mapping uses a balance of HRV 50% and the overall calm-to-activated reading 50%. Without HRV, it uses the overall reading.",
  },
  {
    center: "sahasrara",
    english: "Crown",
    sanskrit: "Sahasrara",
    mappedReading: "Stillness and spacious awareness",
    traditional: "Consciousness; stillness and connection to something larger.",
    drivers: [
      { metric: "overall", weight: 0.75 },
      { metric: "breathingRate", weight: 0.25 },
    ],
    rationale: "Traditional Crown themes are stillness and spacious awareness. The mapping leans on the overall reading at 75% and breathing rate at 25%.",
  },
];

export const CENTERS_MAPPING_NOTE =
  "The seven centers are not measured. Each center score is a weighted blend of the available measured vitals, mapped onto the same 0–100 calm-to-activated scale, then shown with the center's traditional theme. 'Calm end' and 'activated end' describe the symbolic score, not a diagnosis or a claim that a chakra is open, blocked, or closed.";

export interface BreathSuggestionDef {
  id: string;
  title: string;
  shortTitle: string;
  inhale: number;
  exhale: number;
  href: string;
  description: string;
  label: "Traditional practice" | "Modern technique";
}

export const EXTENDED_EXHALE_SUGGESTION: BreathSuggestionDef = {
  id: "breath-4-6-extended",
  title: "Extended Exhale — 4 in / 6 out",
  shortTitle: "Extended exhale 4 in / 6 out",
  inhale: 4,
  exhale: 6,
  href: "/breath.html?in=4&out=6",
  description: "Follow the breath circle with a soft inhale for 4 and a longer exhale for 6. No breath holds. Stop or breathe naturally if it feels strained.",
  label: "Modern technique",
};

export interface RecommendationRuleDef {
  id: "activated" | "balanced" | "calm";
  bandLabel: string;
  goal: string;
  conditionText: string;
  /** Boolean rule thresholds, evaluated in vitalsLogic.ts. */
  minScore: number | null;
  maxScore: number | null;
  /** Extra "or" triggers for the activated rule. */
  triggerHeartRate: number | null;
  triggerBreathingRate: number | null;
  sequenceIds: string[];
  breath: BreathSuggestionDef;
  meditationId: MeditationId;
  meditationMinutes: number;
  summary: string;
  whyRule: string;
  practiceNote: string;
}

export const RECOMMENDATION_RULES: RecommendationRuleDef[] = [
  {
    id: "activated",
    bandLabel: "Activated",
    goal: "Settle the breath and body",
    conditionText: "Overall score 60 or above, OR heart rate 85 bpm or above, OR breathing rate 18 breaths/min or above.",
    minScore: 60,
    maxScore: null,
    triggerHeartRate: 85,
    triggerBreathingRate: 18,
    sequenceIds: ["yin-quiet-hold", "restorative-reset", "tantra-seated-centering"],
    breath: EXTENDED_EXHALE_SUGGESTION,
    meditationId: "long-exhale-wind-down",
    meditationMinutes: 5,
    summary: "Slow, supported shapes and a longer exhale give the body an easy pace to settle into.",
    whyRule: "The rule matches when the overall activation score is 60 or above, or when heart rate is 85 bpm or above, or breathing rate is 18 breaths/min or above.",
    practiceNote: "Move slowly, use props, and skip anything that feels like strain. The breath timer has no holds.",
  },
  {
    id: "balanced",
    bandLabel: "Balanced",
    goal: "Steady the rhythm",
    conditionText: "Overall score 35–59 (balanced), and the activated-rule triggers are not present.",
    minScore: 35,
    maxScore: 59.999,
    triggerHeartRate: null,
    triggerBreathingRate: null,
    sequenceIds: ["hatha-foundations", "kemetic-temple-series"],
    breath: EXTENDED_EXHALE_SUGGESTION,
    meditationId: "settle-breath",
    meditationMinutes: 5,
    summary: "A steady beginner-friendly sequence linked with slow, even breathing helps keep an easy rhythm.",
    whyRule: "The rule matches when the overall activation score is between 35 and 59 and no activated trigger is present.",
    practiceNote: "Choose the guide that fits your energy today. Rest whenever you need.",
  },
  {
    id: "calm",
    bandLabel: "Calm / settled",
    goal: "Keep the ease",
    conditionText: "Overall score below 35 (calm end).",
    minScore: null,
    maxScore: 34.999,
    triggerHeartRate: null,
    triggerBreathingRate: null,
    sequenceIds: ["kemetic-temple-series", "hatha-foundations"],
    breath: EXTENDED_EXHALE_SUGGESTION,
    meditationId: "settle-breath",
    meditationMinutes: 3,
    summary: "You start near the calm end of the scale. A gentle, steady sequence with slow breathing can keep that ease.",
    whyRule: "The rule matches when the overall activation score is below 35.",
    practiceNote: "If you feel low on energy, choose the shorter option or simply sit with the breath timer. Do not force movement.",
  },
];

export const RECOMMENDATION_HISTORY_NOTE =
  "Your saved sessions are used only as an observational tie-breaker. Within one rule's list of suggested sequences, a guide needs at least 2 saved sessions before it can move: an average activation change of -3 points or better (toward calm) moves it up, and +3 points or worse (toward activation) moves it down. Guides with one session or a steady average keep default rule order. Every guide's reason shows its session count and average change. Personal history never changes the vital bands, never adds a new rule, and is not proof that a practice caused a change.";

export const VITALS_SCALE_EXPLANATION = [
  "Each measured vital is turned into a 0–100 score: 0 is the calm end and 100 is the activated end. These anchors are broad display anchors chosen for this app, not clinical cut-offs.",
  "Heart rate: 60 bpm maps to 0, 95 bpm maps to 100. Breathing rate: 8 breaths/min maps to 0, 20 maps to 100. HRV (RMSSD): 70 ms maps to 0, 20 ms maps to 100 (higher HRV maps toward calm). Values beyond an anchor are clamped to 0 or 100.",
  VITALS_WEIGHTS_NOTE,
  "The overall score sets the band: 0–34.99 calm / settled, 35–59.99 balanced, 60–100 activated. The band and its trigger checks pick the practice rule.",
  "Each center score uses its own transparent driver weights (see the center table below). Missing drivers are dropped and the remaining weights are rescaled. A center falls back to the overall score if none of its drivers are available.",
  "The 0–100 reading is a symbolic summary of the measured vitals. It is not a medical index and not a measurement of any energy center.",
];

export const VITALS_SOURCES = [
  RPPG_POS,
  RPPG_CHROM,
  RPPG_GREEN,
  RPPG_CARDIOCAM,
  RPPG_LIMITS,
  HRV_TASK_FORCE,
  SLOW_BREATHING_AUTONOMIC,
  SLOW_BREATHING_PHYSIOLOGY,
  YOGA_ADVERSE_EVENTS,
];
