import type { BreathPatternDef } from "./types";
import { SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY } from "./sources";

// Shared pattern metadata. Timing always comes from each pose's own breathCue.
export const BREATH_PATTERNS: BreathPatternDef[] = [
  {
    id: "natural",
    name: "Natural Breath",
    description: "No count. Let the breath move at its own pace and watch it.",
  },
  {
    id: "slow-nasal",
    name: "Slow Nasal Breath",
    description: "Quiet nose breathing with a longer exhale than inhale.",
    physiologyNote:
      "Slow breathing with a longer exhale is linked with higher heart rate variability and calmer autonomic balance.",
    sourceRef: SLOW_BREATHING_AUTONOMIC,
  },
  {
    id: "ujjayi",
    name: "Ujjayi (Ocean) Breath",
    description: "Soft, slightly narrowed throat breath with an audible whisper.",
    physiologyNote:
      "Slow, steady breathing with mild airway resistance supports steady focus and breath control.",
    sourceRef: SLOW_BREATHING_PHYSIOLOGY,
  },
  {
    id: "extended-exhale",
    name: "Extended Exhale",
    description: "A long, soft exhale, roughly twice the length of the inhale.",
    physiologyNote:
      "Extending the exhale shifts toward parasympathetic (rest-and-digest) activity.",
    sourceRef: SLOW_BREATHING_PHYSIOLOGY,
  },
];
