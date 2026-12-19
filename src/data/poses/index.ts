import type { Pose, PoseBase } from "../types";
import { STANDING_POSES } from "./standing";
import { FLOOR_POSES } from "./floor";
import { SEATED_POSES } from "./seated";
import { EXTENSION_POSES } from "./extension";
import { EXPANSION_POSES } from "./expansion";
import { ASANA_LIST_POSES } from "./asanasList";
import { KEMETIC_POSES } from "./kemetic";
import { MERIDIAN_PROFILES } from "../meridianProfiles";
import { BODY_TARGETS } from "../bodyTargets";
import { refineEnergyCenters } from "../../energyDetection";

// The 109-pose library: standing, floor, seated, expansion, asana-list, and
// Kemetic Yoga shapes. Base pose files hold the measured/traditional fields.
// Traditional channel and emotion links live in meridianProfiles.ts and are
// attached by pose id.
const BASE_POSES: PoseBase[] = [
  ...STANDING_POSES,
  ...FLOOR_POSES,
  ...SEATED_POSES,
  ...EXTENSION_POSES,
  ...EXPANSION_POSES,
  ...ASANA_LIST_POSES,
  ...KEMETIC_POSES,
];

// Poses that are practiced on the left and right sides. All other poses are
// centered shapes (sides = 1). The practice player alternates sides for these.
const TWO_SIDED_POSES = new Set([
  "virabhadrasana-i",
  "virabhadrasana-ii",
  "vrksasana",
  "trikonasana",
  "virabhadrasana-iii",
  "anjaneyasana",
  "garudasana",
  "supta-matsyendrasana",
  "ardha-matsyendrasana",
  "ardha-chandrasana",
  "parivrtta-trikonasana",
  "parsvakonasana",
  "natarajasana",
  "parivrtta-baddha-parsvakonasana",
  "eka-pada-rajakapotasana",
  "janu-sirsasana",
  "gomukhasana",
  "anantasana",
  "bhairavasana",
  "durvasasana",
  "jathara-parivartanasana",
  "kraunchasana",
  "marichyasana",
  "parighasana",
  "supta-padangusthasana",
  "trivikramasana",
  "viparita-virabhadrasana",
]);

const attach = (pose: PoseBase): Pose => {
  const profile = MERIDIAN_PROFILES[pose.id];
  if (!profile) throw new Error(`Missing meridian profile for pose "${pose.id}"`);
  const bodyTargets = BODY_TARGETS[pose.id];
  if (!bodyTargets) throw new Error(`Missing body targets for pose "${pose.id}"`);
  const sides = pose.sides ?? (TWO_SIDED_POSES.has(pose.id) ? 2 : 1);
  const full: Pose = { ...pose, sides, ...profile, bodyTargets };
  // The active-point detector refines curated traditional scores from the
  // pose's symbolic signals. It is traditional / symbolic, never measured.
  return { ...full, energyCenters: refineEnergyCenters(full) };
};

export const POSES: Pose[] = BASE_POSES.map(attach);
