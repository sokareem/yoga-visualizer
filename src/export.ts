// Open-data export: writes the pose library as plain JSON under public/data/.
// Other researchers can download these files and reuse them under CC BY 4.0.
// Run with: npm run export

import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { CHANNELS, ACUPOINTS, CHANNEL_RESEARCH } from "./data/channels";
import { PRACTICE_SEQUENCES, STYLE_ORDER, STYLE_VAYU_OVERLAY, KUNDALINI_NOTE, TANTRA_NOTE, KEMETIC_NOTE } from "./data/sequences";
import {
  KEMETIC_YOGA_TRADITION,
  KEMETIC_YOGA_HISTORY,
  KEMETIC_YOGA_POSES,
  KEMETIC_TRADITIONAL_CROSSMAP,
} from "./data/sources";
import { AIMS, AIM_HONESTY_LABELS, FIND_HONESTY_NOTE, PLANNER_NOTE } from "./data/aims";
import {
  MUSCLE_GROUPS,
  ORGAN_AREAS,
  MUSCLE_ROLE_LABELS,
  ORGAN_KIND_LABELS,
  BODY_TARGET_NOTE,
  BODY_TARGET_SHORT_NOTE,
} from "./data/bodyTargets";
import { AIM_POOLS, EXAMPLE_QUERIES, PRACTICE_LENGTH_OPTIONS, SORT_OPTIONS } from "./search";
import {
  POSE_ACCESS,
  PRACTICE_VIEWS,
  PRACTICE_VIEW_NOTE,
  PRACTICE_VIEW_SHORT_NOTE,
} from "./data/accessViews";
import { GLOSSARY_TERMS, GLOSSARY_NOTE } from "./data/glossary";
import {
  VAYUS,
  VAYU_NOTE,
  VAYU_MAPPING_NOTE,
  VAYU_SAFETY_NOTE,
  VAYU_LIMITS_NOTE,
  VAYU_BREATH_MAP,
  VAYU_SCIENCE_NOTES,
  VAYU_SOURCES,
} from "./data/vayus";
import { poseVayuGuide, POSE_VAYU_METHOD, POSE_VAYU_RULE_NOTE, POSE_VAYU_HONESTY } from "./poseVayus";
import { THEMES, THEME_BY_ID, THEME_HONESTY_LABELS, THEME_SEARCH_NOTE } from "./data/themes";
import {
  MEDITATIONS,
  MEDITATION_BREATHS,
  MEDITATION_DURATIONS,
  MEDITATION_HONESTY_LABELS,
  MEDITATION_NOTE,
  MEDITATION_SAFETY_NOTE,
  meditationBreathsFor,
} from "./data/meditations";
import {
  validateAccessViews,
  validateGlossary,
  validateMeditations,
  validatePoses,
  validateSequences,
  validateThemes,
  validateVayus,
  validateVitals,
} from "./validation";
import {
  CENTER_MAPPINGS,
  CENTERS_MAPPING_NOTE,
  RECOMMENDATION_HISTORY_NOTE,
  RECOMMENDATION_RULES,
  VITAL_RANGES,
  VITAL_WEIGHTS,
  VITALS_BANDS,
  VITALS_CAMERA_LIMITS,
  VITALS_GUARD_NOTE,
  VITALS_MAP_LABEL,
  VITALS_MEASURED_LABEL,
  VITALS_PAGE_NOTE,
  VITALS_PRIVACY_NOTE,
  VITALS_SAFETY_NOTE,
  VITALS_SCALE_EXPLANATION,
  VITALS_SCALE_MAX,
  VITALS_SCALE_MIN,
  VITALS_SOURCES,
  VITALS_SYMBOLIC_HEART_NOTE,
  VITALS_WEIGHTS_NOTE,
} from "./data/vitals";
import { VITALS_HISTORY_STORAGE_KEY, VITALS_PENDING_STORAGE_KEY, sequenceHref, meditationHref } from "./vitalsLogic";
import { evidenceForCenter, evidenceForEffect, evidenceForSourceRef } from "./data/evidence";
import {
  ACTIVE_THRESHOLD,
  MODERATE_THRESHOLD,
  STRONG_THRESHOLD,
  SUBTLE_THRESHOLD,
  MAX_ACTIVE_POINTS,
  DETECTION_METHOD,
} from "./energyDetection";

const errors = [
  ...validatePoses(POSES, CENTERS, BREATH_PATTERNS),
  ...validateSequences(POSES, PRACTICE_SEQUENCES),
  ...validateAccessViews(POSES),
  ...validateGlossary(),
  ...validateMeditations(MEDITATIONS, THEMES),
  ...validateThemes(POSES, PRACTICE_SEQUENCES, MEDITATIONS, THEMES),
  ...validateVayus(),
  ...validateVitals(CENTERS, PRACTICE_SEQUENCES, MEDITATIONS),
];
if (errors.length > 0) {
  console.error("Export blocked: the library does not pass validation.");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const outDir = resolve("public/data");
mkdirSync(outDir, { recursive: true });

const evidenceLabels = {
  "well-studied": "Repeated research support in published physiology studies.",
  emerging: "Some research, but still limited, debated, or model-based.",
  "traditional": "Inherited tradition or energy framing. Not a measured finding.",
  unproven: "Not supported by current evidence, or not established as anatomy.",
};

const credits = {
  traditions:
    "Yoga posture practice, the chakra system, and nadis come from Indian traditions. TCM channels and acupoints come from Chinese medicine. Sanskrit and pinyin names are kept beside English names.",
        energyLayer: "Energy-center scores, channel links, and emotion links are traditional / symbolic. Meridians are a traditional model, not a measured anatomical structure. Research notes are separate and labelled.",
  attribution: "Yoga Visualizer contributors, with respect to the traditions these practices come from.",
  license: "CC-BY-4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};

const writeJson = (name: string, data: unknown) => {
  writeFileSync(resolve(outDir, name), JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`wrote public/data/${name}`);
};

writeJson("evidence.json", {
  license: "CC-BY-4.0",
  evidenceLabels,
  note: "Labels match src/data/evidence.ts and the app legend.",
});

writeJson("centers.json", {
  license: "CC-BY-4.0",
  note: "Traditional chakra names and colors. Chakra framing is symbolic, not measured.",
  evidenceLabel: "traditional",
  centers: CENTERS.map((c) => ({
    ...c,
    evidenceLabel: evidenceForCenter({
      center: c.id,
      activationScore: 0,
      sourceType: "traditional",
      sourceRef: "Classical Hatha teaching (chakra system)",
    }).label,
  })),
});

writeJson("breathPatterns.json", {
  license: "CC-BY-4.0",
  breathPatterns: BREATH_PATTERNS,
});

writeJson("channels.json", {
  license: "CC-BY-4.0",
  note: "Traditional Chinese medicine channel and acupoint names are a traditional model, not measured anatomy. SVG paths are schematic drawings on a 100 x 180 body outline. Research notes include certainty labels.",
  evidenceLabel: "traditional / symbolic",
  channels: CHANNELS,
  acupoints: ACUPOINTS,
  research: CHANNEL_RESEARCH,
});

writeJson("sequences.json", {
  license: "CC-BY-4.0",
  note: "Curated practice sequences made from existing pose ids. They use each pose's breath cue unless a sequence sets its own breathPattern (for example a gentle traditional pranayama hold), and they are not a teacher-training course or a new lineage. The Kundalini sequence is breath-led, uses shared library shapes, and does not claim any pose is sourced or tagged as a Kundalini posture. The Tantra sequences use safe, non-sexual practices from Tantric Hatha and subtle-body traditions, use shared library shapes, and are not a lineage initiation or ritual. The Kemetic sequence uses eight modern Kemetic Yoga poses with a gentle Rule of Four breath pattern (each pause is 1 second and optional). Kemetic Yoga is a modern 1970s tradition inspired by ancient Egyptian temple images; claims of an unbroken ancient lineage are traditional and debated. Optional aims are Find-page categories; they are not medical indications.",
  kundaliniNote: KUNDALINI_NOTE,
  tantraNote: TANTRA_NOTE,
  kemeticNote: KEMETIC_NOTE,
  kemeticSources: {
    tradition: KEMETIC_YOGA_TRADITION,
    history: KEMETIC_YOGA_HISTORY,
    poses: KEMETIC_YOGA_POSES,
    crossMap: KEMETIC_TRADITIONAL_CROSSMAP,
  },
  sequences: PRACTICE_SEQUENCES,
});

writeJson("find.json", {
  license: "CC-BY-4.0",
  note: "Reference data for the Find a practice page. Muscle groups are modern anatomy labels for the pose shape. Organ notes are mechanical, research, or traditional / symbolic, and no pose claims to detoxify or treat an organ. Aims are practice categories, not medical indications. The custom-guide planner is rule-based and uses only pose ids from this library.",
  bodyTargetNote: BODY_TARGET_NOTE,
  bodyTargetShortNote: BODY_TARGET_SHORT_NOTE,
  findHonestyNote: FIND_HONESTY_NOTE,
  plannerNote: PLANNER_NOTE,
  muscleRoleLabels: MUSCLE_ROLE_LABELS,
  organNoteKindLabels: ORGAN_KIND_LABELS,
  aimHonestyLabels: AIM_HONESTY_LABELS,
  muscleGroups: MUSCLE_GROUPS,
  organAreas: ORGAN_AREAS,
  aims: AIMS.map((a) => ({
    ...a,
    honestyLabel: AIM_HONESTY_LABELS[a.honesty],
    plannerPool: AIM_POOLS[a.id],
  })),
  sortOptions: SORT_OPTIONS,
  exampleQueries: EXAMPLE_QUERIES,
  themeSearchNote: THEME_SEARCH_NOTE,
  themeHonestyLabels: THEME_HONESTY_LABELS,
  practiceLengthOptions: PRACTICE_LENGTH_OPTIONS.filter((o) => o.minutes > 0).map((o) => o.minutes),
});

writeJson("themes.json", {
  license: "CC-BY-4.0",
  note: THEME_SEARCH_NOTE + " Themes are practice categories, not diagnoses or treatment indications. Energy-center links are traditional / symbolic.",
  honestyLabels: THEME_HONESTY_LABELS,
  themes: THEMES,
});

writeJson("meditations.json", {
  license: "CC-BY-4.0",
  note: MEDITATION_NOTE + " " + MEDITATION_SAFETY_NOTE,
  honestyLabels: MEDITATION_HONESTY_LABELS,
  safetyNote: MEDITATION_SAFETY_NOTE,
  durations: MEDITATION_DURATIONS,
  breathPatterns: Object.values(MEDITATION_BREATHS),
  practices: MEDITATIONS.map((m) => ({
    ...m,
    honestyLabel: MEDITATION_HONESTY_LABELS[m.honesty],
    breathPattern: MEDITATION_BREATHS[m.breath],
    breathsByMinutes: Object.fromEntries(MEDITATION_DURATIONS.map((d) => [d, meditationBreathsFor(m.id, d)])),
    themeLabels: m.themes.map((t) => THEME_BY_ID.get(t)?.label ?? t),
  })),
});

writeJson("glossary.json", {
  license: "CC-BY-4.0",
  note: GLOSSARY_NOTE,
  energyTermsAreTraditionalSymbolic: true,
  terms: GLOSSARY_TERMS,
});

writeJson("vayus.json", {
  schemaVersion: "1.13.0",
  license: "CC-BY-4.0",
  label: "Traditional / symbolic",
  note: VAYU_NOTE,
  mappingNote: VAYU_MAPPING_NOTE,
  safetyNote: VAYU_SAFETY_NOTE,
  limitsNote: VAYU_LIMITS_NOTE,
  energyTermsAreTraditionalSymbolic: true,
  vayus: VAYUS,
  breathMapping: VAYU_BREATH_MAP,
  scienceNotes: VAYU_SCIENCE_NOTES,
  sources: VAYU_SOURCES,
  lineages: STYLE_VAYU_OVERLAY,
});

writeJson("access.json", {
  license: "CC-BY-4.0",
  note: "Practice view options for real bodies: chair-and-seated and wall-and-props cues for each pose. These are general movement teaching cues, not medical or physiotherapy advice. A skip flag means there is no safe supported version of that shape in this view.",
  honesty: PRACTICE_VIEW_NOTE,
  shortHonesty: PRACTICE_VIEW_SHORT_NOTE,
  views: PRACTICE_VIEWS,
  poseOptions: POSE_ACCESS,
});

writeJson("poses.json", {
  license: "CC-BY-4.0",
  note: "Energy-center scores, channel links, and traditional emotions are traditional / symbolic. The emotions.research note and physiology effects are research notes. bodyTargets holds modern anatomy muscle roles (stretch, strengthen, stabilize) and organ notes (mechanical, research, or traditional / symbolic). accessViews holds the chair-and-seated and wall-and-props options (general teaching cues, not medical advice). Check sources before reuse.",
  evidenceLabels,
  poses: POSES.map((p) => ({
    ...p,
    accessViews: POSE_ACCESS[p.id],
    vayuGuide: poseVayuGuide(p),
    energyCenters: p.energyCenters.map((ec) => ({
      ...ec,
      evidenceLabel: evidenceForCenter(ec).label,
      evidenceNote: evidenceForCenter(ec).note,
    })),
    physiologyEffects: p.physiologyEffects.map((pe) => ({
      ...pe,
      evidenceLabel: evidenceForEffect(pe).label,
      evidenceNote: evidenceForEffect(pe).note,
    })),
    emotions: {
      traditional: p.emotions.traditional.map((te) => ({
        ...te,
        evidenceLabel: evidenceForSourceRef(te.sourceRef, te.sourceType).label,
        evidenceNote: evidenceForSourceRef(te.sourceRef, te.sourceType).note,
      })),
      research: {
        ...p.emotions.research,
        evidenceLabel: evidenceForSourceRef(p.emotions.research.sourceRef, p.emotions.research.sourceType).label,
        evidenceNote: evidenceForSourceRef(p.emotions.research.sourceRef, p.emotions.research.sourceType).note,
      },
    },
  })),
});

writeJson("vitals.json", {
  schemaVersion: "1.12.0",
  label: VITALS_MAP_LABEL,
  measuredLabel: VITALS_MEASURED_LABEL,
  honesty: {
    pageNote: VITALS_PAGE_NOTE,
    safetyNote: VITALS_SAFETY_NOTE,
    guardNote: VITALS_GUARD_NOTE,
    privacyNote: VITALS_PRIVACY_NOTE,
    cameraLimits: VITALS_CAMERA_LIMITS,
    symbolicHeartNote: VITALS_SYMBOLIC_HEART_NOTE,
    centerMappingNote: CENTERS_MAPPING_NOTE,
    weightsNote: VITALS_WEIGHTS_NOTE,
  },
  scale: {
    min: VITALS_SCALE_MIN,
    max: VITALS_SCALE_MAX,
    calmEnd: VITALS_SCALE_MIN,
    activatedEnd: VITALS_SCALE_MAX,
    overallWeights: VITAL_WEIGHTS,
    bands: VITALS_BANDS,
    metrics: Object.values(VITAL_RANGES),
    explanation: VITALS_SCALE_EXPLANATION,
  },
  safetyGuard: {
    blockedWhen: [
      "the user marks dizziness, faintness, shortness of breath, or chest pain right now",
      "heart rate is outside the gentle suggestion range (45-120 bpm)",
      "breathing rate is outside the gentle suggestion range (6-28 breaths/min)",
      "a value is outside the possible input range for its field",
      "the webcam signal quality is marked poor",
    ],
    heartRateSuggestionRangeBpm: { min: VITAL_RANGES.heartRate.suggestMin, max: VITAL_RANGES.heartRate.suggestMax },
    breathingRateSuggestionRange: { min: VITAL_RANGES.breathingRate.suggestMin, max: VITAL_RANGES.breathingRate.suggestMax },
    hrvInputRangeMs: { min: VITAL_RANGES.hrv.min, max: VITAL_RANGES.hrv.max },
    noMappingWhenBlocked: true,
    noRecommendationWhenBlocked: true,
    notADiagnosis: true,
    note: VITALS_GUARD_NOTE,
  },
  centerMappings: CENTER_MAPPINGS.map((m) => ({
    center: m.center,
    english: m.english,
    sanskrit: m.sanskrit,
    symbolic: true,
    mappedReading: m.mappedReading,
    traditionalAssociation: m.traditional,
    drivers: m.drivers,
    rationale: m.rationale,
  })),
  recommendationRules: RECOMMENDATION_RULES.map((rule) => {
    const med = MEDITATIONS.find((m) => m.id === rule.meditationId);
    return {
      id: rule.id,
      bandLabel: rule.bandLabel,
      goal: rule.goal,
      conditionText: rule.conditionText,
      minScore: rule.minScore,
      maxScore: rule.maxScore,
      triggerHeartRateBpm: rule.triggerHeartRate,
      triggerBreathingRate: rule.triggerBreathingRate,
      sequences: rule.sequenceIds.map((id) => {
        const seq = PRACTICE_SEQUENCES.find((s) => s.id === id);
        return { id, title: seq?.title ?? id, href: sequenceHref(id) };
      }),
      breath: rule.breath,
      meditation: {
        id: rule.meditationId,
        title: med?.title ?? rule.meditationId,
        href: meditationHref(rule.meditationId, rule.meditationMinutes),
        minutes: rule.meditationMinutes,
      },
      summary: rule.summary,
      whyRule: rule.whyRule,
      practiceNote: rule.practiceNote,
    };
  }),
  historyLearningNote: RECOMMENDATION_HISTORY_NOTE,
  personalHistory: {
    observationalOnly: true,
    usedFor: "Tie-breaker ordering inside one rule's suggested sequences and explanatory notes",
    neverChangesVitalBands: true,
    storage: "localStorage (this browser only)",
    sessionsKey: VITALS_HISTORY_STORAGE_KEY,
    pendingSessionKey: VITALS_PENDING_STORAGE_KEY,
  },
  webcam: {
    engine: "CardioCam rPPG engine vendored in src/vendor/cardiocam (POS / CHROM / green transforms), plus MediaPipe Face Landmarker",
    estimates: ["heart rate", "breathing rate"],
    doesNotEstimate: ["HRV", "energy centers", "diagnoses"],
    uploadsVideo: false,
    uploadsVitals: false,
    localAssets: {
      wasm: "/mediapipe/wasm (vision_wasm_internal and nosimd files copied from @mediapipe/tasks-vision 0.10.34)",
      model: "/models/face_landmarker.task",
      modelSha256: "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
    },
  },
  thirdParty: {
    cardiocam: "https://github.com/adityachaturvedii/cardiocam - Apache-2.0 per LICENSE file (README says MIT); see THIRD_PARTY_NOTICES.md",
    mediapipeTasksVision: "@mediapipe/tasks-vision 0.10.34 - Apache-2.0",
    fftJs: "fft.js 4.0.4 - MIT",
  },
  sources: VITALS_SOURCES,
});

writeJson("manifest.json", {
  schemaVersion: "1.13.0",
  license: "CC-BY-4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  attribution: credits.attribution,
  credits,
  evidenceLabels,
  counts: {
    poses: POSES.length,
    centers: CENTERS.length,
    breathPatterns: BREATH_PATTERNS.length,
    channels: CHANNELS.length,
    acupoints: ACUPOINTS.length,
    channelResearchNotes: CHANNEL_RESEARCH.length,
    sequences: PRACTICE_SEQUENCES.length,
    aims: AIMS.length,
    muscleGroups: MUSCLE_GROUPS.length,
    organAreas: ORGAN_AREAS.length,
    glossaryTerms: GLOSSARY_TERMS.length,
    vayus: VAYUS.length,
    practiceViews: PRACTICE_VIEWS.length,
    themes: THEMES.length,
    meditations: MEDITATIONS.length,
    vitalsCenterMappings: CENTER_MAPPINGS.length,
    vitalsRecommendationRules: RECOMMENDATION_RULES.length,
  },
  vayus: {
    label: "Traditional / symbolic",
    honestyLabel: "Traditional / symbolic",
    symbolic: true,
    dataFile: "vayus.json",
    method: "Five traditional winds mapped by direction: prana (inward and up through the chest), apana (down through the pelvis), samana (gathering at the core), udana (up through the throat to the crown), and vyana (outward to the limbs). The Five Winds page shows each direction on a body map, paces the breath, and places modern research beside the map with its limits.",
    breathMapping: "One teaching pattern: inhale lifts prana inward and up and spreads vyana outward; a gentle hold gathers samana at the core and udana toward the throat and crown; exhale grounds apana down through the pelvis. Traditions map the five winds in different ways; this map is a practice cue, not a fixed rule or a measured process.",
    lineageOverlays: STYLE_ORDER,
    lineageOverlayNote: "Guided practice shows the same directional body map in a compact view. The emphasis layers and lineage note come from STYLE_VAYU_OVERLAY in src/data/sequences.ts, keyed by the active sequence style (the same style metadata used by the sequences and breath patterns). Active winds follow the breath phase. Traditional / symbolic, not anatomy.",
  },
  poseVayus: {
    label: "Traditional / symbolic",
    symbolic: true,
    dataFile: "poses.json",
    field: "vayuGuide",
    poseCount: POSES.length,
    method: POSE_VAYU_METHOD,
    ruleNote: POSE_VAYU_RULE_NOTE,
    honesty: POSE_VAYU_HONESTY,
    breathMap: "inhale: prana + vyana; hold-in: samana + udana; exhale: apana; hold-out: apana + samana",
  },
  session: {
    sharedBreathMarker: "The Breathwork page and the guided-practice session share one symbolic breath marker and breath envelope (src/breathEnergy.ts). The gold dot rises on the inhale, rests at the crown during a gentle hold, and settles on the exhale. Traditional / symbolic, not measured.",
    whyThisPose: "Custom guides carry a plain-text planner reason per pose in the practice link (?why=pose-id=reason); curated sequences derive a reason from pose data and sequence position. Reasons are escaped and never executed.",
    practiceViews: PRACTICE_VIEWS.map((v) => v.id),
    glossaryTerms: GLOSSARY_TERMS.length,
  },
  find: {
    method: "Keyword and facet search over names, body targets, aims, benefits, styles, breath cues, and symbolic energy/channel labels, plus a theme layer for plain and obscure words (grief, dreaming, altered consciousness, sexual health), close spelling matches, a chosen practice length, guided-meditation matching, curated-guide matching, and a deterministic rule-based custom-guide planner. Duration estimates follow the practice timer with auto-advance on: each pose's own breath cue (12 s per cycle with the gentle 4 in / 2 hold / 6 out pattern), the default 5 s entry per pose or side, and both sides for two-sided poses; breath counts per guided meditation use the practice breath cycle.",
    plannerUsesOnlyLibraryPoses: true,
    honesty: FIND_HONESTY_NOTE,
    sortOptions: SORT_OPTIONS.map((s) => s.id),
  },
  activeEnergyPointDetector: {
    symbolic: true,
    method: DETECTION_METHOD,
    activeThreshold: ACTIVE_THRESHOLD,
    bands: { strong: STRONG_THRESHOLD, moderate: MODERATE_THRESHOLD, gentle: ACTIVE_THRESHOLD, subtle: SUBTLE_THRESHOLD },
    maxActivePoints: MAX_ACTIVE_POINTS,
  },
  vitals: {
    method: "Webcam heart rate and breathing rate are local browser rPPG estimates (CardioCam engine with MediaPipe Face Landmarker, no upload). HRV is not estimated from the webcam; it is optional manual input. The pure mapping layer converts the available vitals to a 0-100 calm-to-activated score with fixed anchors and rescaled weights, then maps the score and metric drivers to seven centers through traditional associations.",
    honestyLabel: VITALS_MAP_LABEL,
    measuredLabel: VITALS_MEASURED_LABEL,
    symbolicCenterMapping: true,
    diagnosis: false,
    privacy: "All processing and saved sessions stay in the browser. No upload and no server.",
    safetyGuard: "No mapping or practice suggestion when symptoms are flagged, a value is outside the gentle suggestion range or possible range, or the webcam signal is poor.",
    historyLearning: "Observational tie-breaker only; groups saved local before/after sessions by practice and shows average activation change and counts. A guide needs at least 2 saved sessions and an average activation change of -3 points or better to move up, or +3 or worse to move down; one session or a steady average keeps default order. Not proof of cause.",
    dataFile: "vitals.json",
    thirdParty: "CardioCam (Apache-2.0 per LICENSE file; README says MIT), @mediapipe/tasks-vision 0.10.34 (Apache-2.0, Google LLC), fft.js 4.0.4 (MIT, Copyright Fedor Indutny, 2017). See THIRD_PARTY_NOTICES.md and THIRD_PARTY_LICENSES/.",
  },
  files: ["poses.json", "centers.json", "breathPatterns.json", "channels.json", "sequences.json", "find.json", "glossary.json", "vayus.json", "access.json", "evidence.json", "themes.json", "meditations.json", "vitals.json"],
});
