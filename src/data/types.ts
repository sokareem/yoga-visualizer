// Shared types for the pose library. Mirrors DATA_MODEL.md.
// Do not add fields here without updating DATA_MODEL.md.

export type CenterId =
  | "muladhara"
  | "svadhisthana"
  | "manipura"
  | "anahata"
  | "vishuddha"
  | "ajna"
  | "sahasrara";

export interface CenterDef {
  id: CenterId;
  english: string;
  sanskrit: string;
  hue: number; // 0-360
  spineAnchor: number; // 0 = base of spine, 1 = crown
}

export type Style = "hatha" | "vinyasa" | "yin" | "kundalini" | "restorative" | "tantra" | "kemetic";

// Practice aims used by the Find page to match curated guides and build a
// custom plan. Aims are categories, not diagnoses or medical indications.
export type AimId =
  | "warm-up"
  | "cool-down"
  | "strength"
  | "flexibility"
  | "balance"
  | "core"
  | "back-care"
  | "desk-reset"
  | "calm"
  | "sleep"
  | "vital-force"
  | "light-body";

// Find-page practice themes: plain-word topics (for example dreaming, altered
// consciousness, grief) that expand a query into poses, guided meditations, and
// sequences. A theme is a practice category, not a medical indication.
export type ThemeId =
  | "sleep-dreams"
  | "altered-states"
  | "pelvic-sacral"
  | "grounding-safety"
  | "stress-release"
  | "grief-loss"
  | "anger-fire"
  | "heart-courage"
  | "focus-clarity"
  | "creativity-expression"
  | "intuition-wisdom"
  | "crown-spirituality"
  | "intention-habits"
  | "energy-vitality"
  | "elements-moon-sun"
  | "yin-stillness"
  | "meditation-basics"
  | "kundalini-tantra";

// Guided meditation practices on /meditation.html (seated, no poses).
export type MeditationId =
  | "settle-breath"
  | "long-exhale-wind-down"
  | "guided-rest"
  | "root-sacral-grounding"
  | "heart-center-gratitude"
  | "third-eye-focus"
  | "throat-expression"
  | "stillness-intention"
  | "morning-wake"
  | "open-presence";

// Muscle groups and organ / body areas for the body-target layer. Muscle
// roles are modern anatomy labels for the shape of the pose. Organ notes are
// mechanical, research, or traditional / symbolic. No pose treats an organ.
export type MuscleGroupId =
  | "neck"
  | "shoulders"
  | "upper-arms"
  | "forearms-wrists"
  | "chest"
  | "upper-back"
  | "lats"
  | "lower-back"
  | "abdominals"
  | "deep-core"
  | "obliques"
  | "hip-flexors"
  | "glutes"
  | "hip-rotators"
  | "adductors"
  | "quads"
  | "hamstrings"
  | "calves"
  | "ankles-feet"
  | "pelvic-floor";

export type MuscleRole = "stretch" | "strengthen" | "stabilize";

export interface MuscleTarget {
  group: MuscleGroupId;
  role: MuscleRole;
}

export type OrganAreaId =
  | "brain-head"
  | "eyes"
  | "throat"
  | "heart-circulation"
  | "lungs-airways"
  | "stomach"
  | "intestines"
  | "liver-gallbladder"
  | "kidneys-adrenals"
  | "bladder-pelvis"
  | "reproductive-pelvis"
  | "nervous-system";

// mechanical = pressure or stretch of the region (modern anatomy)
// research = a research note, with the limit stated
// traditional = a traditional / symbolic link, not a measured finding
export type OrganNoteKind = "mechanical" | "research" | "traditional";

export interface OrganTarget {
  area: OrganAreaId;
  kind: OrganNoteKind;
  note: string;
}

export interface PoseBodyTargets {
  muscles: MuscleTarget[];
  organs: OrganTarget[];
}

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type SourceType = "traditional" | "research";

export interface PoseNames {
  english: string;
  sanskrit: string;
}

export interface BreathCue {
  pattern: string;
  inhaleSeconds: number;
  exhaleSeconds: number;
  instruction: string;
}

export interface Skeleton {
  rigStandard: "standard-human-v1";
  jointAngles: {
    hips: [number, number, number];
    knees: [number, number, number];
    shoulders: [number, number, number];
    [joint: string]: [number, number, number];
  };
}

export interface EnergyCenterScore {
  center: CenterId;
  activationScore: number;
  sourceType: SourceType;
  sourceRef: string;
}

export type EnergyFlowDirection =
  | "rising"
  | "grounding"
  | "circulating"
  | "expanding"
  | "centering"
  | "still";

// How energy is pictured moving in a pose. Always traditional / symbolic.
export interface EnergyFlow {
  direction: EnergyFlowDirection;
  name: string; // e.g. "Rising flow"
  description: string; // plain sentence: how energy is pictured moving
  sourceType: "traditional";
  sourceRef: string;
}

export interface PhysiologyEffect {
  metric: string;
  direction: "increase" | "decrease" | "steady";
  driver: string;
  sourceType: SourceType;
  sourceRef: string;
}

export type ImageLicense = "cc0" | "public-domain" | "cc-by" | "cc-by-sa" | "own";

export interface SpineLine {
  // Normalized image coordinates (0..1): crown = top of head, base = base of spine.
  crown: [number, number];
  base: [number, number];
}

export interface PoseImage {
  src: string;
  alt: string;
  // Default "photo". Set "illustration" for manuscript or project-made artwork
  // so every screen labels the image honestly as an illustration.
  kind?: "photo" | "illustration";
  license: ImageLicense;
  licenseUrl?: string;
  creator: string;
  sourceUrl?: string;
  changes?: string;
  view: "side" | "front";
  spine?: SpineLine; // default: vertical line at x=0.5
}

export type ChannelId =
  | "lung"
  | "large-intestine"
  | "stomach"
  | "spleen"
  | "heart"
  | "small-intestine"
  | "bladder"
  | "kidney"
  | "pericardium"
  | "triple-burner"
  | "gallbladder"
  | "liver"
  | "conception-vessel"
  | "governing-vessel";

export type ChannelElement = "Wood" | "Fire" | "Earth" | "Metal" | "Water" | "Extraordinary";

// A traditional Chinese medicine channel (meridian). The SVG path is a
// schematic on a 100 x 180 body outline. It is NOT an anatomical map.
export interface ChannelDef {
  id: ChannelId;
  code: string;
  name: string;
  pinyin: string;
  element: ChannelElement;
  yinYang: "yin" | "yang" | "extraordinary";
  pairedWith: ChannelId | null;
  view: "front" | "back";
  path: string;
  hue: number;
  summary: string;
}

export interface AcupointDef {
  code: string;
  channel: ChannelId;
  name: string;
  pinyin: string;
  where: string;
  traditionalUse: string;
  caution?: string;
}

// Traditional channel association for one pose. Always symbolic.
export interface MeridianOpening {
  channel: ChannelId;
  points: string[]; // acupoint codes from the registry, e.g. "BL-23"
  note: string;
  sourceType: "traditional";
  sourceRef: string;
}

export interface TraditionalEmotion {
  emotion: string;
  framework: "tcm-five-emotions" | "chakra-theme";
  channel?: ChannelId;
  center?: CenterId;
  note: string;
  sourceType: "traditional";
  sourceRef: string;
}

export interface EmotionResearchNote {
  note: string;
  sourceType: "research";
  sourceRef: string;
}

export interface PoseEmotions {
  traditional: TraditionalEmotion[];
  research: EmotionResearchNote;
}

export type ChannelEvidenceLevel = "well-studied" | "emerging" | "traditional" | "unproven";

export interface ChannelResearchItem {
  id: string;
  topic: string;
  finding: string;
  level: ChannelEvidenceLevel;
  label: string;
  citation: string;
  url: string;
}

export interface PoseBase {
  id: string;
  names: PoseNames;
  styles: Style[];
  difficulty: Difficulty;
  /** 2 = practice on the left and right sides (default 1 = one centered shape). */
  sides?: 1 | 2;
  benefits: string[];
  commonMistakes: string[];
  modifications: string[];
  breathCue: BreathCue;
  energyFlow: EnergyFlow;
  image: PoseImage; // licensed photo or project illustration; required
  skeleton?: Skeleton;
  energyCenters: EnergyCenterScore[];
  physiologyEffects: PhysiologyEffect[];
}

export interface Pose extends PoseBase {
  meridianOpenings: MeridianOpening[];
  emotions: PoseEmotions;
  bodyTargets: PoseBodyTargets;
}

export interface BreathPatternDef {
  id: string;
  name: string;
  description: string;
  physiologyNote?: string;
  sourceRef?: string;
}

export type SequenceLevel = "beginner" | "mixed" | "intermediate";

export type BreathPhaseKind = "inhale" | "hold-in" | "exhale" | "hold-out";

export interface BreathPhaseSeconds {
  kind: BreathPhaseKind;
  seconds: number;
}

// Optional sequence-level breath pattern, for example a gentle pranayama hold.
// When present, the sequence timer follows it instead of each pose's breathCue.
export interface SequenceBreathPattern {
  id: string;
  name: string;
  label: "traditional" | "modern"; // honesty label shown in the UI
  description: string;
  phases: BreathPhaseSeconds[];
  sourceRef: string;
}

// A curated order of existing poses for a guided practice. Sequences use the
// poses' own breath cues (or an optional sequence breathPattern) and labels;
// they are not a new tradition or lineage.
export interface PracticeSequence {
  id: string;
  style: Style;
  title: string;
  level: SequenceLevel;
  summary: string;
  suggestedBreaths: number; // suggested slow breaths per pose, if comfortable
  breathPattern?: SequenceBreathPattern; // optional override for every pose in this sequence
  poses: string[]; // pose ids from the pose library
  aims?: AimId[]; // optional Find-page categories this sequence fits
}
