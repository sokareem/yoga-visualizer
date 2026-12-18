import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { PRACTICE_SEQUENCES } from "./data/sequences";
import { validatePoses, validateSequences } from "./validation";
import { ACTIVE_THRESHOLD, detectEnergyPoints } from "./energyDetection";

const errors = [...validatePoses(POSES, CENTERS, BREATH_PATTERNS), ...validateSequences(POSES, PRACTICE_SEQUENCES)];

// Check that every image file actually exists under public/.
for (const pose of POSES) {
  if (!pose.image) continue;
  const rel = pose.image.src.replace(/^\//, "");
  if (!existsSync(resolve("public", rel))) {
    errors.push(`${pose.id}: image file missing at public/${rel}`);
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
  `OK: ${POSES.length} poses (${breakdown}), ${CENTERS.length} centers, ${BREATH_PATTERNS.length} breath patterns, ${PRACTICE_SEQUENCES.length} practice sequences, ${activeAvg} active points per pose on average (symbolic threshold ${ACTIVE_THRESHOLD}).`,
);
