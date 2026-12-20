import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { PRACTICE_SEQUENCES } from "./data/sequences";
import { AIMS } from "./data/aims";
import { MUSCLE_GROUPS, ORGAN_AREAS } from "./data/bodyTargets";
import { PRACTICE_VIEWS } from "./data/accessViews";
import { GLOSSARY_TERMS } from "./data/glossary";
import { VAYUS } from "./data/vayus";
import { THEMES } from "./data/themes";
import { MEDITATIONS } from "./data/meditations";
import {
  validateAccessViews,
  validateGlossary,
  validateVayus,
  validateMeditations,
  validatePoses,
  validateSequences,
  validateThemes,
  validateVitals,
} from "./validation";
import { ACTIVE_THRESHOLD, detectEnergyPoints } from "./energyDetection";
import { AIM_POOLS } from "./search";

const errors = [
  ...validatePoses(POSES, CENTERS, BREATH_PATTERNS),
  ...validateSequences(POSES, PRACTICE_SEQUENCES),
  ...validateAccessViews(POSES),
  ...validateGlossary(),
  ...validateVayus(),
  ...validateMeditations(MEDITATIONS, THEMES),
  ...validateThemes(POSES, PRACTICE_SEQUENCES, MEDITATIONS, THEMES),
  ...validateVitals(CENTERS, PRACTICE_SEQUENCES, MEDITATIONS),
];

// Check that every image file actually exists under public/.
for (const pose of POSES) {
  if (!pose.image) continue;
  const rel = pose.image.src.replace(/^\//, "");
  if (!existsSync(resolve("public", rel))) {
    errors.push(`${pose.id}: image file missing at public/${rel}`);
  }
}

// Check the Find page data: aim pools and seed guides must point at real rows.
const poseIds = new Set(POSES.map((p) => p.id));
const sequenceIds = new Set(PRACTICE_SEQUENCES.map((s) => s.id));
for (const [aim, ids] of Object.entries(AIM_POOLS)) {
  if (ids.length < 2) errors.push(`aim pool ${aim}: needs at least 2 poses`);
  for (const id of ids) {
    if (!poseIds.has(id)) errors.push(`aim pool ${aim}: unknown pose "${id}"`);
  }
}
for (const aim of AIMS) {
  if (!sequenceIds.has(aim.seedGuide)) {
    errors.push(`aim ${aim.id}: seed guide "${aim.seedGuide}" is not a practice sequence`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const counts: Record<string, number> = {};
for (const p of POSES) counts[p.image.license] = (counts[p.image.license] ?? 0) + 1;
const breakdown = Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ");
const activeTotal = POSES.reduce((sum, p) => sum + detectEnergyPoints(p).active.length, 0);
const activeAvg = (activeTotal / POSES.length).toFixed(1);
console.log(
  `OK: ${POSES.length} poses (${breakdown}), ${CENTERS.length} centers, ${BREATH_PATTERNS.length} breath patterns, ${PRACTICE_SEQUENCES.length} practice sequences, ${AIMS.length} aims, ${MUSCLE_GROUPS.length} muscle groups, ${ORGAN_AREAS.length} organ areas, ${PRACTICE_VIEWS.length} practice views, ${GLOSSARY_TERMS.length} glossary terms, ${VAYUS.length} vayus, ${THEMES.length} themes, ${MEDITATIONS.length} guided meditations, ${activeAvg} active points per pose on average (symbolic threshold ${ACTIVE_THRESHOLD}). Vitals mapping and safety guard validated (7 centers, 3 recommendation rules).`,
);
