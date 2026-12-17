import type { Pose, PoseBase } from "../types";
import { STANDING_POSES } from "./standing";
import { FLOOR_POSES } from "./floor";
import { SEATED_POSES } from "./seated";
import { EXTENSION_POSES } from "./extension";
import { MERIDIAN_PROFILES } from "../meridianProfiles";

// The 50-pose library: standing, floor, and seated Hatha shapes.
// Base pose files hold the measured/traditional fields. Traditional channel
// and emotion links live in meridianProfiles.ts and are attached by pose id.
const BASE_POSES: PoseBase[] = [
  ...STANDING_POSES,
  ...FLOOR_POSES,
  ...SEATED_POSES,
  ...EXTENSION_POSES,
];

const attach = (pose: PoseBase): Pose => {
  const profile = MERIDIAN_PROFILES[pose.id];
  if (!profile) throw new Error(`Missing meridian profile for pose "${pose.id}"`);
  return { ...pose, ...profile };
};

export const POSES: Pose[] = BASE_POSES.map(attach);
