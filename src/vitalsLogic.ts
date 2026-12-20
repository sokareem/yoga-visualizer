// Pure mapping, recommendation, comparison, and history logic for the Vitals
// check page. No DOM or browser APIs here, so the rules can be tested and
// audited directly. All energy-center output is a symbolic mapping of measured
// vitals (or numbers entered by the user), never a measurement of a center.

import { CENTERS } from "./data/centers";
import { MEDITATION_BY_ID } from "./data/meditations";
import { PRACTICE_SEQUENCES } from "./data/sequences";
import {
  CENTER_MAPPINGS,
  RECOMMENDATION_RULES,
  VITAL_RANGES,
  VITAL_WEIGHTS,
  VITALS_BANDS,
  VITALS_GUARD_NOTE,
  VITALS_MAP_LABEL,
  VITALS_SCALE_MAX,
  VITALS_SCALE_MIN,
  VITALS_SYMBOLIC_HEART_NOTE,
  type BreathSuggestionDef,
  type CenterMappingDef,
  type DriverWeight,
  type RecommendationRuleDef,
  type VitalsBand,
  type VitalsGuardCode,
  type VitalsMetric,
  type VitalsQuality,
  type VitalsReading,
  type VitalsSource,
} from "./data/vitals";
import type { CenterId, MeditationId } from "./data/types";

export const COMPARISON_STEADY_THRESHOLD = 3;
export const SETTLED_THRESHOLD = -3;
export const HISTORY_MIN_SESSIONS_FOR_REORDER = 2;
export const VITALS_HISTORY_STORAGE_KEY = "yoga-visualizer:vitals-sessions:v1";
export const VITALS_PENDING_STORAGE_KEY = "yoga-visualizer:vitals-pending:v1";
export const VITALS_HISTORY_LIMIT = 200;

const clamp = (n: number, lo = VITALS_SCALE_MIN, hi = VITALS_SCALE_MAX): number =>
  Math.min(hi, Math.max(lo, n));

export const round1 = (n: number): number => Math.round(n * 10) / 10;

export function formatNumber(n: number, maxDecimals = 1): string {
  const rounded = Number(n.toFixed(maxDecimals));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(maxDecimals).replace(/0+$/, "").replace(/\.$/, "");
}

export function formatSigned(n: number, maxDecimals = 1): string {
  const v = Number(n.toFixed(maxDecimals));
  if (v === 0) return "0";
  return `${v > 0 ? "+" : "-"}${formatNumber(Math.abs(v), maxDecimals)}`;
}

// ---------- Metric scoring ----------

/** Convert a measured vital into a 0 (calm end) to 100 (activated end)
 *  score. HRV is reversed: a higher HRV maps toward calm. */
export function metricScore(metric: "heartRate" | "hrv" | "breathingRate", value: number): number {
  const def = VITAL_RANGES[metric];
  if (!Number.isFinite(value)) return 0;
  if (metric === "hrv") {
    return clamp(((def.calmAnchor - value) / (def.calmAnchor - def.activatedAnchor)) * 100);
  }
  return clamp(((value - def.calmAnchor) / (def.activatedAnchor - def.calmAnchor)) * 100);
}

export function bandForScore(score: number): VitalsBand {
  const s = clamp(score);
  if (s < 35) return "calm";
  if (s < 60) return "balanced";
  return "activated";
}

export function bandDefForScore(score: number) {
  const band = bandForScore(score);
  return VITALS_BANDS.find((b) => b.id === band) ?? VITALS_BANDS[VITALS_BANDS.length - 1];
}

export function bandLabelForScore(score: number, short = false): string {
  const def = bandDefForScore(score);
  return short ? def.short : def.label;
}

// ---------- Guard ----------

export interface GuardResult {
  blocked: boolean;
  codes: VitalsGuardCode[];
  title: string;
  messages: string[];
}

export interface ReadingFieldInput {
  heartRate: number | null;
  hrv: number | null;
  breathingRate: number | null;
}

export function validateReadingFields(input: ReadingFieldInput): string[] {
  const errors: string[] = [];
  const hr = input.heartRate;
  if (hr === null || !Number.isFinite(hr)) {
    errors.push("Enter a heart rate in bpm.");
  } else if (hr < VITAL_RANGES.heartRate.min || hr > VITAL_RANGES.heartRate.max) {
    errors.push(`Heart rate must be between ${VITAL_RANGES.heartRate.min} and ${VITAL_RANGES.heartRate.max} bpm.`);
  }
  const hrv = input.hrv;
  if (hrv !== null) {
    if (!Number.isFinite(hrv)) errors.push("HRV must be a number, or left blank.");
    else if (hrv < VITAL_RANGES.hrv.min || hrv > VITAL_RANGES.hrv.max) {
      errors.push(`HRV must be between ${VITAL_RANGES.hrv.min} and ${VITAL_RANGES.hrv.max} ms, or left blank.`);
    }
  }
  const br = input.breathingRate;
  if (br !== null) {
    if (!Number.isFinite(br)) errors.push("Breathing rate must be a number, or left blank.");
    else if (br < VITAL_RANGES.breathingRate.min || br > VITAL_RANGES.breathingRate.max) {
      errors.push(`Breathing rate must be between ${VITAL_RANGES.breathingRate.min} and ${VITAL_RANGES.breathingRate.max} breaths/min, or left blank.`);
    }
  }
  return errors;
}

export function evaluateGuard(reading: VitalsReading): GuardResult {
  const codes: VitalsGuardCode[] = [];
  const messages: string[] = [];

  if (reading.symptoms) {
    codes.push("symptoms");
    messages.push(
      "You marked that you feel dizzy, faint, short of breath, or have chest pain right now. Stop and rest. Chest pain, fainting, or severe shortness of breath needs urgent medical care. This app cannot assess these symptoms, so it will not map them or suggest a practice.",
    );
  }

  const fieldErrors = validateReadingFields({
    heartRate: reading.heartRate,
    hrv: reading.hrv,
    breathingRate: reading.breathingRate,
  });
  if (fieldErrors.length > 0) {
    codes.push("invalid");
    messages.push(...fieldErrors);
  } else {
    const out: string[] = [];
    const hrDef = VITAL_RANGES.heartRate;
    if (reading.heartRate < hrDef.suggestMin || reading.heartRate > hrDef.suggestMax) {
      out.push(`Heart rate is ${formatNumber(reading.heartRate)} bpm, outside the ${hrDef.suggestMin}–${hrDef.suggestMax} bpm range this app uses for gentle suggestions.`);
    }
    if (reading.breathingRate !== null) {
      const brDef = VITAL_RANGES.breathingRate;
      if (reading.breathingRate < brDef.suggestMin || reading.breathingRate > brDef.suggestMax) {
        out.push(`Breathing rate is ${formatNumber(reading.breathingRate)} ${brDef.unit}, outside the ${brDef.suggestMin}–${brDef.suggestMax} range this app uses for gentle suggestions.`);
      }
    }
    if (out.length > 0) {
      codes.push("out-of-range");
      messages.push(
        ...out,
        "The app will not interpret this number as calm or activated and will not suggest a practice from it. Being outside this app's range is not a diagnosis; athletes, children, and some health conditions can have unusual resting numbers. If you feel unwell or are worried, talk with a health professional.",
      );
    }
  }

  if (reading.source === "webcam" && reading.quality === "poor") {
    codes.push("poor-signal");
    messages.push(
      "The webcam signal was too weak to trust this reading. Try again with even front light, a still seated pose, and your face clear of hands or hair, or enter numbers from a device by hand.",
    );
  }

  const blocked = codes.length > 0;
  let title = "Reading not interpreted";
  if (codes.includes("symptoms")) {
    title = "Reading not interpreted — you marked that you feel unwell";
  } else if (codes.includes("out-of-range")) {
    title = "No mapping shown — number outside the app's gentle range";
  } else if (codes.includes("invalid")) {
    title = "No mapping shown — check the numbers";
  } else if (codes.includes("poor-signal")) {
    title = "No mapping shown — webcam signal too weak";
  }

  return { blocked, codes, title, messages };
}

// ---------- Mapping ----------

export interface DriverDetail {
  metric: DriverWeight["metric"];
  label: string;
  weight: number;
  normalizedWeight: number;
  metricScore: number | null;
}

export interface CenterReading {
  center: CenterId;
  english: string;
  sanskrit: string;
  hue: number;
  score: number;
  band: VitalsBand;
  bandLabel: string;
  mappedReading: string;
  traditional: string;
  driversText: string;
  drivers: DriverDetail[];
}

export interface VitalsComponents {
  heartRate: number;
  hrv: number | null;
  breathingRate: number | null;
  overall: number;
}

export interface VitalsMappingResult {
  status: "mapped" | "guarded";
  label: string;
  reading: VitalsReading;
  score: number | null;
  band: VitalsBand | null;
  bandLabel: string | null;
  bandShortLabel: string | null;
  bandDescription: string | null;
  components: VitalsComponents | null;
  centers: CenterReading[];
  guard: GuardResult;
  guardNote: string;
  missingMetrics: VitalsMetric[];
  missingNote: string;
  sourceNote: string;
}

const METRIC_LABELS: Record<Exclude<VitalsMetric, "overall"> | "overall", string> = {
  heartRate: "heart rate",
  hrv: "HRV",
  breathingRate: "breathing rate",
  overall: "overall reading",
};

const CENTER_BY_ID: Record<CenterId, (typeof CENTERS)[number]> = CENTERS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CenterId, (typeof CENTERS)[number]>,
);

function scoreForMetric(metric: DriverWeight["metric"], components: VitalsComponents): number | null {
  if (metric === "overall") return components.overall;
  if (metric === "heartRate") return components.heartRate;
  if (metric === "hrv") return components.hrv;
  return components.breathingRate;
}

function mapCenter(def: CenterMappingDef, components: VitalsComponents): CenterReading {
  const available = def.drivers
    .map((d) => ({ ...d, value: scoreForMetric(d.metric, components) }))
    .filter((d): d is DriverWeight & { value: number } => d.value !== null && d.weight > 0);
  const chosen: (DriverWeight & { value: number })[] =
    available.length > 0 ? available : [{ metric: "overall", weight: 1, value: components.overall }];
  const total = chosen.reduce((sum, d) => sum + d.weight, 0);
  const raw = chosen.reduce((sum, d) => sum + d.weight * d.value, 0) / total;
  const score = round1(clamp(raw));
  const band = bandForScore(score);
  const details: DriverDetail[] = chosen.map((d) => ({
    metric: d.metric,
    label: METRIC_LABELS[d.metric],
    weight: d.weight,
    normalizedWeight: round1((d.weight / total) * 100),
    metricScore: round1(d.value),
  }));
  const driversText = details.map((d) => `${d.label} ${formatNumber(d.normalizedWeight, 0)}%`).join(" · ");
  const centerInfo = CENTER_BY_ID[def.center];
  return {
    center: def.center,
    english: def.english,
    sanskrit: def.sanskrit,
    hue: centerInfo?.hue ?? 0,
    score,
    band,
    bandLabel: bandDefForScore(score).short,
    mappedReading: def.mappedReading,
    traditional: def.traditional,
    driversText,
    drivers: details,
  };
}

export function computeComponents(reading: VitalsReading): VitalsComponents {
  const heartRate = round1(metricScore("heartRate", reading.heartRate));
  const hrv = reading.hrv === null ? null : round1(metricScore("hrv", reading.hrv));
  const breathingRate =
    reading.breathingRate === null ? null : round1(metricScore("breathingRate", reading.breathingRate));

  const parts: { value: number; weight: number }[] = [{ value: heartRate, weight: VITAL_WEIGHTS.heartRate }];
  if (hrv !== null) parts.push({ value: hrv, weight: VITAL_WEIGHTS.hrv });
  if (breathingRate !== null) parts.push({ value: breathingRate, weight: VITAL_WEIGHTS.breathingRate });
  const totalWeight = parts.reduce((sum, p) => sum + p.weight, 0);
  const overall = round1(parts.reduce((sum, p) => sum + p.value * p.weight, 0) / totalWeight);
  return { heartRate, hrv, breathingRate, overall };
}

function missingMetrics(reading: VitalsReading): VitalsMetric[] {
  const missing: VitalsMetric[] = [];
  if (reading.hrv === null) missing.push("hrv");
  if (reading.breathingRate === null) missing.push("breathingRate");
  return missing;
}

function missingNoteFor(reading: VitalsReading): string {
  const notes: string[] = [];
  if (reading.hrv === null && reading.breathingRate === null) {
    notes.push(
      "HRV and breathing rate were not provided. The overall score uses heart rate alone. The Sacral, Heart, and Third Eye readings fall back to the overall reading, and breathing-specific drivers are dropped.",
    );
  } else if (reading.hrv === null) {
    notes.push(
      "HRV was not provided. The overall score is rescaled from heart rate and breathing rate; the Sacral and Heart readings use breathing rate only, and the Third Eye reading uses the overall reading. Add HRV from a wearable to include it.",
    );
  } else if (reading.breathingRate === null) {
    notes.push(
      "Breathing rate was not provided. The overall score is rescaled from heart rate and HRV; centers that use breathing rate keep their other driver or fall back to the overall reading.",
    );
  }
  return notes.join(" ");
}

function sourceNoteFor(reading: VitalsReading): string {
  if (reading.source === "webcam") {
    const q = reading.quality === "good" ? "good" : reading.quality === "fair" ? "fair" : "poor";
    return `Heart rate${reading.breathingRate !== null ? " and breathing rate" : ""} came from a local webcam estimate (rPPG signal quality: ${q}).${reading.hrv !== null ? " HRV was entered by you." : ""} A webcam estimate is a wellness estimate, not a medical measurement.`;
  }
  return "Numbers were entered by you. Check that the device and units match (bpm, ms RMSSD, breaths/min).";
}

export function mapVitals(reading: VitalsReading): VitalsMappingResult {
  const guard = evaluateGuard(reading);
  const missing = missingMetrics(reading);
  if (guard.blocked) {
    return {
      status: "guarded",
      label: VITALS_MAP_LABEL,
      reading,
      score: null,
      band: null,
      bandLabel: null,
      bandShortLabel: null,
      bandDescription: null,
      components: null,
      centers: [],
      guard,
      guardNote: VITALS_GUARD_NOTE,
      missingMetrics: missing,
      missingNote: missingNoteFor(reading),
      sourceNote: sourceNoteFor(reading),
    };
  }
  const components = computeComponents(reading);
  const score = components.overall;
  const bandDef = bandDefForScore(score);
  const centers = CENTER_MAPPINGS.map((def) => mapCenter(def, components));
  return {
    status: "mapped",
    label: VITALS_MAP_LABEL,
    reading,
    score,
    band: bandDef.id,
    bandLabel: bandDef.label,
    bandShortLabel: bandDef.short,
    bandDescription: bandDef.description,
    components,
    centers,
    guard,
    guardNote: VITALS_GUARD_NOTE,
    missingMetrics: missing,
    missingNote: missingNoteFor(reading),
    sourceNote: sourceNoteFor(reading),
  };
}

// ---------- Recommendations ----------

export type PracticeKind = "sequence" | "breath" | "meditation" | "other";

export interface SavedPractice {
  practiceId: string;
  practiceLabel: string;
  practiceKind: PracticeKind;
}

export interface HistorySummary {
  practiceId: string;
  practiceLabel: string;
  practiceKind: PracticeKind;
  sessions: number;
  avgActivationDelta: number;
  avgHeartRateDelta: number | null;
  avgHrvDelta: number | null;
  avgBreathingRateDelta: number | null;
  settledCount: number;
  settledShare: number;
  resultLabel: string;
}

export interface PracticeSuggestion {
  sequenceId: string;
  title: string;
  href: string;
  style: string;
  level: string;
  summary: string;
  isPrimary: boolean;
  ruleReason: string;
  history: HistorySummary | null;
  historyReason: string;
}

export interface BreathSuggestionResult extends BreathSuggestionDef {
  reason: string;
}

export interface MeditationSuggestionResult {
  id: MeditationId;
  title: string;
  minutes: number;
  href: string;
  summary: string;
  reason: string;
}

export interface RecommendationResult {
  ruleId: "activated" | "balanced" | "calm";
  ruleLabel: string;
  goal: string;
  conditionText: string;
  whyRule: string;
  summary: string;
  practiceNote: string;
  reasons: string[];
  sequences: PracticeSuggestion[];
  primarySequence: PracticeSuggestion;
  alternatives: PracticeSuggestion[];
  breath: BreathSuggestionResult;
  meditation: MeditationSuggestionResult;
  historyUsed: boolean;
  historyReordered: boolean;
  historyNotes: string[];
}

export function ruleMatches(rule: RecommendationRuleDef, mapping: VitalsMappingResult): boolean {
  if (mapping.status !== "mapped" || mapping.score === null) return false;
  const score = mapping.score;
  if (rule.id === "activated") {
    const hr = mapping.reading.heartRate;
    const br = mapping.reading.breathingRate;
    return (
      (rule.minScore !== null && score >= rule.minScore) ||
      (rule.triggerHeartRate !== null && hr >= rule.triggerHeartRate) ||
      (rule.triggerBreathingRate !== null && br !== null && br >= rule.triggerBreathingRate)
    );
  }
  if (rule.minScore !== null && score < rule.minScore) return false;
  if (rule.maxScore !== null && score > rule.maxScore) return false;
  return true;
}

export function matchedRuleFor(mapping: VitalsMappingResult): RecommendationRuleDef | null {
  if (mapping.status !== "mapped") return null;
  return RECOMMENDATION_RULES.find((r) => ruleMatches(r, mapping)) ?? null;
}

export function sequenceHref(sequenceId: string): string {
  return `/practice.html?sequence=${encodeURIComponent(sequenceId)}`;
}

export function meditationHref(id: MeditationId, minutes: number): string {
  return `/meditation.html?practice=${encodeURIComponent(id)}&minutes=${minutes}`;
}

function historyRank(h: HistorySummary | null): number {
  if (!h || h.sessions < HISTORY_MIN_SESSIONS_FOR_REORDER) return 0;
  if (h.avgActivationDelta <= SETTLED_THRESHOLD) return h.avgActivationDelta;
  if (h.avgActivationDelta >= Math.abs(SETTLED_THRESHOLD)) return h.avgActivationDelta;
  return 0;
}

function historyReasonFor(h: HistorySummary | null): string {
  if (!h || h.sessions === 0) return "Personal history: no saved sessions with this practice yet.";
  const avg = formatSigned(h.avgActivationDelta);
  const trend = h.avgActivationDelta <= SETTLED_THRESHOLD ? "toward calm" : h.avgActivationDelta >= Math.abs(SETTLED_THRESHOLD) ? "toward activation" : "steady";
  let text = `Your saved sessions (${h.sessions} ${h.sessions === 1 ? "session" : "sessions"}): average activation change ${avg} points (${trend}; negative means toward calm).`;
  if (h.sessions < HISTORY_MIN_SESSIONS_FOR_REORDER) {
    text += ` Not enough saved sessions to reorder guides yet (needs at least ${HISTORY_MIN_SESSIONS_FOR_REORDER}).`;
  } else if (h.avgActivationDelta > SETTLED_THRESHOLD && h.avgActivationDelta < Math.abs(SETTLED_THRESHOLD)) {
    text += " Average is steady, so rule order stays.";
  } else {
    text += " Used only as an observational tie-breaker inside this rule, not proof.";
  }
  return text + " Small samples and other factors can explain this.";
}

function ruleReasons(rule: RecommendationRuleDef, mapping: VitalsMappingResult): string[] {
  const out: string[] = [];
  const r = mapping.reading;
  const score = mapping.score ?? 0;
  if (rule.id === "activated") {
    if (rule.minScore !== null && score >= rule.minScore) {
      out.push(`Overall activation reading is ${formatNumber(score)} of 100 (activated band starts at ${rule.minScore}).`);
    }
    if (rule.triggerHeartRate !== null && r.heartRate >= rule.triggerHeartRate) {
      out.push(`Heart rate is ${formatNumber(r.heartRate)} bpm (activated trigger: ${rule.triggerHeartRate} bpm or above).`);
    }
    if (rule.triggerBreathingRate !== null && r.breathingRate !== null && r.breathingRate >= rule.triggerBreathingRate) {
      out.push(`Breathing rate is ${formatNumber(r.breathingRate)} breaths/min (activated trigger: ${rule.triggerBreathingRate} or above).`);
    }
  } else if (rule.id === "balanced") {
    out.push(`Overall activation reading is ${formatNumber(score)} of 100, in the balanced band (35–59).`);
    if (mapping.missingMetrics.length > 0) {
      out.push("Some metrics were not provided, so this reading uses fewer inputs than a full check.");
    }
  } else {
    out.push(`Overall activation reading is ${formatNumber(score)} of 100, at the calm end (below 35).`);
    if (mapping.missingMetrics.length > 0) {
      out.push("Some metrics were not provided, so this reading uses fewer inputs than a full check.");
    }
  }
  return out;
}

export function recommendPractice(
  mapping: VitalsMappingResult,
  history: HistorySummary[] = [],
): RecommendationResult | null {
  const rule = matchedRuleFor(mapping);
  if (!rule) return null;

  const historyById = new Map(history.map((h) => [h.practiceId, h]));
  const ruleEntries = rule.sequenceIds
    .map((id, index) => {
      const seq = PRACTICE_SEQUENCES.find((s) => s.id === id);
      if (!seq) return null;
      const h = historyById.get(id) ?? null;
      return { seq, index, h, rank: historyRank(h) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const defaultOrder = ruleEntries.map((e) => e.seq.id).join(",");
  const baseSequences = [...ruleEntries].sort((a, b) => a.rank - b.rank || a.index - b.index);

  const sequences: PracticeSuggestion[] = baseSequences.map((item, sortedIndex) => ({
    sequenceId: item.seq.id,
    title: item.seq.title,
    href: sequenceHref(item.seq.id),
    style: item.seq.style,
    level: item.seq.level,
    summary: item.seq.summary,
    isPrimary: sortedIndex === 0,
    ruleReason: rule.summary,
    history: item.h,
    historyReason: historyReasonFor(item.h),
  }));

  if (sequences.length === 0) return null;

  const breath: BreathSuggestionResult = {
    ...rule.breath,
    reason:
      "Breath pace chosen by this rule: a soft 4-count inhale and a longer 6-count exhale, with no breath holds. The timer opens on the Breathwork page.",
  };

  const med = MEDITATION_BY_ID.get(rule.meditationId);
  const meditation: MeditationSuggestionResult = {
    id: rule.meditationId,
    title: med?.title ?? rule.meditationId,
    minutes: rule.meditationMinutes,
    href: meditationHref(rule.meditationId, rule.meditationMinutes),
    summary: med?.summary ?? "Guided seated breath and attention session.",
    reason:
      "Guided seated breath and attention session chosen by this rule. Breath holds, where present, are optional; stop if you feel strained, anxious, or lightheaded.",
  };

  const reasons = ruleReasons(rule, mapping);
  const historyUsed = sequences.some((s) => s.history && s.history.sessions > 0);
  const sortedOrder = sequences.map((s) => s.sequenceId).join(",");
  const historyReordered = defaultOrder !== sortedOrder;
  const historyNotes: string[] = [];
  if (historyReordered) {
    historyNotes.push(
      `Guides within this rule were reordered by your saved sessions (at least ${HISTORY_MIN_SESSIONS_FOR_REORDER} sessions and an average activation change of ${SETTLED_THRESHOLD} points or better moves a guide up; +${Math.abs(SETTLED_THRESHOLD)} or worse moves it down). This changes only the order inside the rule; it is an observation, not proof.`,
    );
  } else if (historyUsed) {
    historyNotes.push(
      `Saved sessions exist, but not enough settled evidence to reorder guides (needs at least ${HISTORY_MIN_SESSIONS_FOR_REORDER} sessions per guide and an average change of at least ${Math.abs(SETTLED_THRESHOLD)} points from steady), so the default rule order stays.`,
    );
  } else {
    historyNotes.push("No saved sessions for these guides yet, so they stay in the default rule order.");
  }

  return {
    ruleId: rule.id,
    ruleLabel: rule.bandLabel,
    goal: rule.goal,
    conditionText: rule.conditionText,
    whyRule: rule.whyRule,
    summary: rule.summary,
    practiceNote: rule.practiceNote,
    reasons,
    sequences,
    primarySequence: sequences[0],
    alternatives: sequences.slice(1),
    breath,
    meditation,
    historyUsed,
    historyReordered,
    historyNotes,
  };
}

// ---------- Before / after comparison ----------

export interface VitalDelta {
  key: "heartRate" | "hrv" | "breathingRate";
  label: string;
  unit: string;
  before: number | null;
  after: number | null;
  delta: number | null;
  /** Direction toward the calm end of the scale, for this metric. */
  towardCalm: boolean | null;
  text: string;
}

export interface CenterDelta {
  center: CenterId;
  english: string;
  sanskrit: string;
  hue: number;
  before: number;
  after: number;
  beforeBand: VitalsBand;
  afterBand: VitalsBand;
  delta: number;
  trend: "toward-calm" | "toward-activated" | "steady" | "opening";
  trendLabel: string;
  note: string;
}

export type ActivationDirection = "toward-calm" | "toward-activated" | "steady";

export interface ComparisonResult {
  label: string;
  beforeScore: number;
  afterScore: number;
  activationDelta: number;
  activationDirection: ActivationDirection;
  activationDirectionLabel: string;
  summaryText: string;
  vitals: VitalDelta[];
  centers: CenterDelta[];
  heartOpening: boolean;
  heartNote: string;
  hrvRose: boolean;
  honestyNote: string;
}

function deltaFor(
  key: "heartRate" | "hrv" | "breathingRate",
  before: VitalsReading,
  after: VitalsReading,
): VitalDelta {
  const def = VITAL_RANGES[key];
  const b = before[key];
  const a = after[key];
  if (b === null || a === null) {
    const missingWhich = b === null && a === null ? "both readings" : b === null ? "the before reading" : "the after reading";
    return {
      key,
      label: def.label,
      unit: def.unit,
      before: b,
      after: a,
      delta: null,
      towardCalm: null,
      text: `${def.label}: not compared (${missingWhich} has no value).`,
    };
  }
  const delta = round1(a - b);
  // HR and breathing: lower is toward calm. HRV: higher is toward calm.
  const towardCalm = key === "hrv" ? delta > 0 : delta < 0;
  const trendWord = delta === 0 ? "no change" : towardCalm ? "toward calm" : "toward activation";
  return {
    key,
    label: def.label,
    unit: def.unit,
    before: b,
    after: a,
    delta,
    towardCalm: delta === 0 ? null : towardCalm,
    text: `${def.label}: ${formatNumber(b, def.decimals)} → ${formatNumber(a, def.decimals)} ${def.unit} (${formatSigned(delta, def.decimals)} ${def.unit}; ${trendWord}).`,
  };
}

export function compareMappings(before: VitalsMappingResult, after: VitalsMappingResult): ComparisonResult {
  if (before.status !== "mapped" || after.status !== "mapped" || before.score === null || after.score === null) {
    throw new Error("compareMappings needs two mapped readings.");
  }
  const beforeScore = before.score;
  const afterScore = after.score;
  const activationDelta = round1(afterScore - beforeScore);
  let activationDirection: ActivationDirection = "steady";
  if (activationDelta <= -COMPARISON_STEADY_THRESHOLD) activationDirection = "toward-calm";
  else if (activationDelta >= COMPARISON_STEADY_THRESHOLD) activationDirection = "toward-activated";

  const activationDirectionLabel =
    activationDirection === "toward-calm"
      ? "Toward calm"
      : activationDirection === "toward-activated"
        ? "Toward activation"
        : "Steady";

  const summaryText =
    activationDirection === "steady"
      ? `Activation reading stayed steady: ${formatNumber(beforeScore)} → ${formatNumber(afterScore)} of 100 (change ${formatSigned(activationDelta)}, within ${COMPARISON_STEADY_THRESHOLD} points).`
      : `Activation reading moved ${formatNumber(Math.abs(activationDelta))} points ${activationDirection === "toward-calm" ? "toward calm" : "toward activation"}: ${formatNumber(beforeScore)} → ${formatNumber(afterScore)} of 100.`;

  const vitals = [
    deltaFor("heartRate", before.reading, after.reading),
    deltaFor("hrv", before.reading, after.reading),
    deltaFor("breathingRate", before.reading, after.reading),
  ];

  const hrvBefore = before.reading.hrv;
  const hrvAfter = after.reading.hrv;
  const hrvRose = hrvBefore !== null && hrvAfter !== null && hrvAfter > hrvBefore;

  const centers: CenterDelta[] = before.centers.map((b) => {
    const a = after.centers.find((c) => c.center === b.center);
    if (!a) throw new Error(`Missing after center ${b.center}`);
    const delta = round1(a.score - b.score);
    let trend: CenterDelta["trend"] = "steady";
    let trendLabel = "Steady";
    let note =
      delta <= -2
        ? `Moved ${formatNumber(Math.abs(delta))} points toward calm (${formatNumber(b.score)} → ${formatNumber(a.score)}).`
        : delta >= 2
          ? `Moved ${formatNumber(delta)} points toward activation (${formatNumber(b.score)} → ${formatNumber(a.score)}).`
          : `Stayed steady (${formatNumber(b.score)} → ${formatNumber(a.score)}; change ${formatSigned(delta)}).`;
    if (b.center === "anahata") {
      if (hrvRose && delta <= -2) {
        trend = "opening";
        trendLabel = "Symbolic 'opening' shift";
        note = `HRV rose from ${formatNumber(hrvBefore as number)} to ${formatNumber(hrvAfter as number)} ms and the Heart mapping moved from ${formatNumber(b.score)} to ${formatNumber(a.score)} (toward calm). "Opening" is traditional / symbolic wording for a shift toward calm, not a measurement of a chakra.`;
      } else if (delta <= -2) {
        trend = "toward-calm";
        trendLabel = "Toward calm";
        if (hrvBefore === null || hrvAfter === null) {
          note = `Mapped score moved ${formatNumber(Math.abs(delta))} points toward calm (${formatNumber(b.score)} → ${formatNumber(a.score)}). Add HRV to both readings to see the symbolic Heart "opening" shift.`;
        } else if (!hrvRose) {
          note = `Mapped score moved ${formatNumber(Math.abs(delta))} points toward calm (${formatNumber(b.score)} → ${formatNumber(a.score)}). HRV did not rise, so no symbolic "opening" label is shown.`;
        }
      } else if (delta >= 2) {
        trend = "toward-activated";
        trendLabel = "Toward activation";
      }
    } else if (delta <= -2) {
      trend = "toward-calm";
      trendLabel = "Toward calm";
    } else if (delta >= 2) {
      trend = "toward-activated";
      trendLabel = "Toward activation";
    }
    return {
      center: b.center,
      english: b.english,
      sanskrit: b.sanskrit,
      hue: b.hue,
      before: b.score,
      after: a.score,
      beforeBand: b.band,
      afterBand: a.band,
      delta,
      trend,
      trendLabel,
      note,
    };
  });

  const heartCenter = centers.find((c) => c.center === "anahata");
  const heartOpening = heartCenter?.trend === "opening";
  let heartNote = VITALS_SYMBOLIC_HEART_NOTE;
  if (heartOpening) {
    heartNote = `The mapping showed a symbolic "opening" shift: HRV rose from ${formatNumber(hrvBefore as number)} to ${formatNumber(hrvAfter as number)} ms and the Heart mapping moved toward calm. This is traditional / symbolic wording, not a measurement that a chakra opened.`;
  } else if (hrvBefore === null || hrvAfter === null) {
    heartNote = "HRV was not present in both readings, so the symbolic Heart 'opening' label cannot be shown. The Heart mapping still uses breathing rate where available. HRV is optional and varies widely by person.";
  } else if (!hrvRose) {
    heartNote = "HRV did not rise between these readings, so the Heart center is not given the symbolic 'opening' label. Its mapped score still follows HRV and breathing rate.";
  } else {
    heartNote = "HRV rose, but the Heart mapping did not move far enough toward calm for the symbolic 'opening' label. Small changes are common.";
  }

  return {
    label: VITALS_MAP_LABEL,
    beforeScore,
    afterScore,
    activationDelta,
    activationDirection,
    activationDirectionLabel,
    summaryText,
    vitals,
    centers,
    heartOpening,
    heartNote,
    hrvRose,
    honestyNote:
      "These are before-and-after observations of measured vitals plus a symbolic mapping. They are not proof that a practice caused a change, and they do not diagnose any condition.",
  };
}

// ---------- Session records and local history ----------

export interface VitalsSessionRecord {
  id: string;
  startedAt: string;
  completedAt: string;
  ruleId: "activated" | "balanced" | "calm";
  goal: string;
  practice: SavedPractice;
  before: VitalsReading;
  after: VitalsReading;
  beforeScore: number;
  afterScore: number;
  activationDelta: number;
  heartRateDelta: number;
  hrvDelta: number | null;
  breathingRateDelta: number | null;
  heartOpening: boolean;
}

export function buildSessionRecord(params: {
  id: string;
  startedAt: string;
  completedAt: string;
  before: VitalsReading;
  after: VitalsReading;
  beforeMapping: VitalsMappingResult;
  afterMapping: VitalsMappingResult;
  ruleId: "activated" | "balanced" | "calm";
  ruleGoal: string;
  practice: SavedPractice;
}): VitalsSessionRecord {
  const comparison = compareMappings(params.beforeMapping, params.afterMapping);
  return {
    id: params.id,
    startedAt: params.startedAt,
    completedAt: params.completedAt,
    ruleId: params.ruleId,
    goal: params.ruleGoal,
    practice: params.practice,
    before: params.before,
    after: params.after,
    beforeScore: comparison.beforeScore,
    afterScore: comparison.afterScore,
    activationDelta: comparison.activationDelta,
    heartRateDelta: round1(params.after.heartRate - params.before.heartRate),
    hrvDelta:
      params.before.hrv !== null && params.after.hrv !== null ? round1(params.after.hrv - params.before.hrv) : null,
    breathingRateDelta:
      params.before.breathingRate !== null && params.after.breathingRate !== null
        ? round1(params.after.breathingRate - params.before.breathingRate)
        : null,
    heartOpening: comparison.heartOpening,
  };
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return round1(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function summarizeHistory(sessions: VitalsSessionRecord[]): HistorySummary[] {
  const groups = new Map<string, VitalsSessionRecord[]>();
  for (const s of sessions) {
    const list = groups.get(s.practice.practiceId) ?? [];
    list.push(s);
    groups.set(s.practice.practiceId, list);
  }
  const out: HistorySummary[] = [];
  for (const [practiceId, list] of groups) {
    const sorted = [...list].sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1));
    const latest = sorted[0];
    const avgActivationDelta = avg(list.map((s) => s.activationDelta)) ?? 0;
    const settledCount = list.filter((s) => s.activationDelta <= SETTLED_THRESHOLD).length;
    out.push({
      practiceId,
      practiceLabel: latest.practice.practiceLabel,
      practiceKind: latest.practice.practiceKind,
      sessions: list.length,
      avgActivationDelta,
      avgHeartRateDelta: avg(list.map((s) => s.heartRateDelta)),
      avgHrvDelta: avg(list.filter((s) => s.hrvDelta !== null).map((s) => s.hrvDelta as number)),
      avgBreathingRateDelta: avg(
        list.filter((s) => s.breathingRateDelta !== null).map((s) => s.breathingRateDelta as number),
      ),
      settledCount,
      settledShare: round1((settledCount / list.length) * 100),
      resultLabel:
        avgActivationDelta <= SETTLED_THRESHOLD
          ? "Toward calm on average"
          : avgActivationDelta >= Math.abs(SETTLED_THRESHOLD)
            ? "Toward activation on average"
            : "Steady on average",
    });
  }
  return out.sort((a, b) => b.sessions - a.sessions || a.avgActivationDelta - b.avgActivationDelta);
}

/** Runtime shape check for records loaded from localStorage. Keeps bad or
 *  old data out of the history table. */
const PRACTICE_KINDS: PracticeKind[] = ["sequence", "breath", "meditation", "other"];

export function isVitalsReading(value: unknown): value is VitalsReading {
  if (!value || typeof value !== "object") return false;
  const x = value as Record<string, unknown>;
  const finite = (n: unknown): boolean => typeof n === "number" && Number.isFinite(n);
  const sources: VitalsSource[] = ["webcam", "manual"];
  const qualities: VitalsQuality[] = ["good", "fair", "poor", "manual"];
  if (!sources.includes(x.source as VitalsSource) || !qualities.includes(x.quality as VitalsQuality)) return false;
  // Manual entry is always quality "manual"; webcam readings never use "manual".
  if (x.source === "manual" && x.quality !== "manual") return false;
  if (x.source === "webcam" && x.quality === "manual") return false;
  return (
    finite(x.heartRate) &&
    (x.hrv === null || finite(x.hrv)) &&
    (x.breathingRate === null || finite(x.breathingRate)) &&
    typeof x.symptoms === "boolean" &&
    typeof x.capturedAt === "string"
  );
}

function isSavedPractice(value: unknown): value is SavedPractice {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.practiceId === "string" &&
    p.practiceId.length > 0 &&
    typeof p.practiceLabel === "string" &&
    p.practiceLabel.length > 0 &&
    PRACTICE_KINDS.includes(p.practiceKind as PracticeKind)
  );
}

/** Runtime shape check for records loaded from localStorage. Keeps bad or
 *  old data out of the history table. */
export function isVitalsSessionRecord(value: unknown): value is VitalsSessionRecord {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  const finiteOrNull = (x: unknown): boolean => x === null || (typeof x === "number" && Number.isFinite(x));
  return (
    typeof v.id === "string" &&
    typeof v.startedAt === "string" &&
    typeof v.completedAt === "string" &&
    (v.ruleId === "activated" || v.ruleId === "balanced" || v.ruleId === "calm") &&
    typeof v.goal === "string" &&
    isSavedPractice(v.practice) &&
    isVitalsReading(v.before) &&
    isVitalsReading(v.after) &&
    typeof v.beforeScore === "number" && Number.isFinite(v.beforeScore) &&
    typeof v.afterScore === "number" && Number.isFinite(v.afterScore) &&
    typeof v.activationDelta === "number" && Number.isFinite(v.activationDelta) &&
    typeof v.heartRateDelta === "number" && Number.isFinite(v.heartRateDelta) &&
    finiteOrNull(v.hrvDelta) &&
    finiteOrNull(v.breathingRateDelta) &&
    typeof v.heartOpening === "boolean"
  );
}

export interface PendingVitalsSession {
  startedAt: string;
  before: VitalsReading;
  ruleId: "activated" | "balanced" | "calm";
  goal: string;
  chosenPractice: SavedPractice;
}

export function parsePendingSession(raw: string | null): PendingVitalsSession | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (
      typeof v.startedAt !== "string" ||
      !isVitalsReading(v.before) ||
      (v.ruleId !== "activated" && v.ruleId !== "balanced" && v.ruleId !== "calm") ||
      typeof v.goal !== "string" ||
      !isSavedPractice(v.chosenPractice)
    ) {
      return null;
    }
    return {
      startedAt: v.startedAt,
      before: v.before,
      ruleId: v.ruleId,
      goal: v.goal,
      chosenPractice: v.chosenPractice,
    };
  } catch {
    return null;
  }
}
