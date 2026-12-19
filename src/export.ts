// Open-data export: writes the pose library as plain JSON under public/data/.
// Other researchers can download these files and reuse them under CC BY 4.0.
// Run with: npm run export

import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { CHANNELS, ACUPOINTS, CHANNEL_RESEARCH } from "./data/channels";
import { PRACTICE_SEQUENCES, KUNDALINI_NOTE, TANTRA_NOTE } from "./data/sequences";
import { AIMS, AIM_HONESTY_LABELS, FIND_HONESTY_NOTE, PLANNER_NOTE } from "./data/aims";
import {
  MUSCLE_GROUPS,
  ORGAN_AREAS,
  MUSCLE_ROLE_LABELS,
  ORGAN_KIND_LABELS,
  BODY_TARGET_NOTE,
  BODY_TARGET_SHORT_NOTE,
} from "./data/bodyTargets";
import { AIM_POOLS, EXAMPLE_QUERIES, SORT_OPTIONS } from "./search";
import { validatePoses, validateSequences } from "./validation";
import { evidenceForCenter, evidenceForEffect, evidenceForSourceRef } from "./data/evidence";
import {
  ACTIVE_THRESHOLD,
  MODERATE_THRESHOLD,
  STRONG_THRESHOLD,
  SUBTLE_THRESHOLD,
  MAX_ACTIVE_POINTS,
  DETECTION_METHOD,
} from "./energyDetection";

const errors = [...validatePoses(POSES, CENTERS, BREATH_PATTERNS), ...validateSequences(POSES, PRACTICE_SEQUENCES)];
if (errors.length > 0) {
  console.error("Export blocked: the pose library does not pass validation.");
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
  note: "Curated practice sequences made from existing pose ids. They use each pose's breath cue unless a sequence sets its own breathPattern (for example a gentle traditional pranayama hold), and they are not a teacher-training course or a new lineage. The Kundalini sequence is breath-led, uses shared library shapes, and does not claim any pose is sourced or tagged as a Kundalini posture. The Tantra sequences use safe, non-sexual practices from Tantric Hatha and subtle-body traditions, use shared library shapes, and are not a lineage initiation or ritual. Optional aims are Find-page categories; they are not medical indications.",
  kundaliniNote: KUNDALINI_NOTE,
  tantraNote: TANTRA_NOTE,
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
});

writeJson("poses.json", {
  license: "CC-BY-4.0",
  note: "Energy-center scores, channel links, and traditional emotions are traditional / symbolic. The emotions.research note and physiology effects are research notes. bodyTargets holds modern anatomy muscle roles (stretch, strengthen, stabilize) and organ notes (mechanical, research, or traditional / symbolic). Check sources before reuse.",
  evidenceLabels,
  poses: POSES.map((p) => ({
    ...p,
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

writeJson("manifest.json", {
  schemaVersion: "1.7.0",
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
  },
  find: {
    method: "Keyword and facet search over names, body targets, aims, benefits, styles, breath cues, and symbolic energy/channel labels, with weighted sorting, curated-guide matching, and a deterministic rule-based custom-guide planner.",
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
  files: ["poses.json", "centers.json", "breathPatterns.json", "channels.json", "sequences.json", "find.json", "evidence.json"],
});
