# Data Model and Interfaces

Companion to [PLAN.md](./PLAN.md). These types are the contract. The library UI, the engine, and the shader all use them. Field names follow the user's specification.

---

## 1. Center ids

Seven centers. `id` is the traditional Sanskrit name used in the data. Display name and hue are set in `centers.ts`.

| `center` id | English | Position on spine |
|-------------|---------|-------------------|
| `muladhara` | Root | Base of spine / pelvis |
| `svadhisthana` | Sacral | Lower abdomen |
| `manipura` | Solar Plexus | Upper abdomen |
| `anahata` | Heart | Chest |
| `vishuddha` | Throat | Throat |
| `ajna` | Third Eye | Between the eyebrows |
| `sahasrara` | Crown | Top of head |

```ts
export type CenterId =
  | "muladhara" | "svadhisthana" | "manipura" | "anahata"
  | "vishuddha" | "ajna" | "sahasrara";

export interface CenterDef {
  id: CenterId;
  english: string;
  sanskrit: string;
  hue: number;       // 0–360, fixed for the app
  spineAnchor: number; // 0 = base of spine (muladhara), 1 = crown
}
```

---

## 2. Pose record (spec schema)

```ts
export type Style =
  | "hatha" | "vinyasa" | "yin" | "kundalini" | "restorative" | "tantra";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type SourceType = "traditional" | "research";

export interface PoseNames {
  english: string;
  sanskrit: string;
}

export interface BreathCue {
  pattern: string;         // e.g. "slow-nasal"
  inhaleSeconds: number;   // > 0
  exhaleSeconds: number;   // > 0
  instruction: string;
}

export interface Skeleton {
  rigStandard: "standard-human-v1";
  // Angles in degrees. Required keys: hips, knees, shoulders.
  // Optional (add when needed): elbows, spine, neck, ankles, torso.
  jointAngles: {
    hips: [number, number, number];
    knees: [number, number, number];
    shoulders: [number, number, number];
    [joint: string]: [number, number, number];
  };
}

export interface EnergyCenterScore {
  center: CenterId;
  activationScore: number;  // 0.0–1.0
  sourceType: SourceType;   // chakras are normally "traditional"
  sourceRef: string;        // text, teacher, or study
}

export type EnergyFlowDirection =
  | "rising" | "grounding" | "circulating" | "expanding" | "centering" | "still";

// How energy is pictured moving in a pose. Always traditional / symbolic.
export interface EnergyFlow {
  direction: EnergyFlowDirection;
  name: string;             // e.g. "Rising flow"
  description: string;      // plain sentence: how energy is pictured moving
  sourceType: "traditional";
  sourceRef: string;
}

export interface PhysiologyEffect {
  metric: string;           // e.g. "hrv", "vagal-tone", "breath-rate", "heart-rate"
  direction: "increase" | "decrease" | "steady";
  driver: string;           // e.g. "extended-exhale", "muscle-load", "forward-fold"
  sourceType: SourceType;   // normally "research"
  sourceRef: string;        // study / literature reference
}

export type ImageLicense =
  | "cc0" | "public-domain" | "cc-by" | "cc-by-sa" | "own";

export interface SpineLine {
  crown: [number, number];  // normalized image coords (0..1) of top of head
  base: [number, number];   // normalized image coords (0..1) of base of spine
}

export interface PoseImage {
  src: string;              // local path under public/poses/...
  alt: string;              // text description of the pose for access
  license: ImageLicense;    // required; unclear license = do not use
  licenseUrl?: string;      // link to the license deed
  creator: string;          // photographer or author name; "team" for own photos
  sourceUrl?: string;       // where the image came from
  changes?: string;         // e.g. "Resized to 900 px wide"
  view: "side" | "front";
  spine?: SpineLine;        // where the seven-center overlay sits on the photo
}

export interface ChannelOpening {
  channel: ChannelId;       // one of the 14 main TCM channels
  points: string[];         // acupoint codes from the acupoint registry, e.g. ["LU-1", "LU-7"]
  note: string;             // plain note on the traditional link
  sourceType: "traditional";
  sourceRef: string;        // "Modern traditional synthesis (TCM channel theory)"
}

export interface TraditionalEmotion {
  emotion: string;          // e.g. "Grief and letting go"
  framework: "tcm-five-emotions" | "chakra-theme";
  note: string;             // traditional or modern-theme framing
  sourceType: "traditional";
  sourceRef: string;
}

export interface EmotionResearchNote {
  text: string;             // plain caveat: no study shows this pose releases this emotion
  sourceType: "research" | "traditional";
  sourceRef: string;
}

// Note: `needsTeamPhoto` was removed once all poses had an image.
export interface PoseBase {
  id: string;               // kebab-case, unique, e.g. "adho-mukha-svanasana"
  names: PoseNames;
  styles: Style[];
  difficulty: Difficulty;
  benefits: string[];
  commonMistakes: string[];
  modifications: string[];
  breathCue: BreathCue;
  energyFlow: EnergyFlow;   // symbolic energy movement; always traditional
  image: PoseImage;         // required: licensed photo or project illustration
  skeleton?: Skeleton;      // later body layer: joint angles
  energyCenters: EnergyCenterScore[];   // only active centers, strongest first
  physiologyEffects: PhysiologyEffect[];
  sides?: 1 | 2;            // 2 = practice on the left and right sides (default 1 = one centered shape)
}

export interface Pose extends PoseBase {
  meridianOpenings: ChannelOpening[];   // 1-3 traditional channel links, always symbolic
  emotions: {
    traditional: TraditionalEmotion[];
    research: EmotionResearchNote;
  };
  bodyTargets: PoseBodyTargets;         // modern anatomy muscle roles + organ notes
}

export type MuscleGroupId =
  | "neck" | "shoulders" | "upper-arms" | "forearms-wrists" | "chest"
  | "upper-back" | "lats" | "lower-back" | "abdominals" | "deep-core"
  | "obliques" | "hip-flexors" | "glutes" | "hip-rotators" | "adductors"
  | "quads" | "hamstrings" | "calves" | "ankles-feet" | "pelvic-floor";

export type MuscleRole = "stretch" | "strengthen" | "stabilize";
export interface MuscleTarget { group: MuscleGroupId; role: MuscleRole; }

export type OrganAreaId =
  | "brain-head" | "eyes" | "throat" | "heart-circulation" | "lungs-airways"
  | "stomach" | "intestines" | "liver-gallbladder" | "kidneys-adrenals"
  | "bladder-pelvis" | "reproductive-pelvis" | "nervous-system";

export type OrganNoteKind = "mechanical" | "research" | "traditional";
export interface OrganTarget { area: OrganAreaId; kind: OrganNoteKind; note: string; }
export interface PoseBodyTargets { muscles: MuscleTarget[]; organs: OrganTarget[]; }
```

Rules:
- Every pose must have `image`. Missing `image` fails validation.
- `image` requires `license`, `creator`, `alt`, and `view`. Missing or unclear license means the pose does not pass validation.
- `license` is `cc0`, `public-domain`, `cc-by`, `cc-by-sa`, or `own` (project-made illustration). Every sourced photo must also have `licenseUrl` and `sourceUrl` (the validator rejects a photo without them), plus `changes` and the spine line. The CLI validator also checks that every `image.src` file exists under `public/`. Today 74 poses use sourced photos (5 CC0, 6 public domain, 37 CC BY, 26 CC BY-SA) and 1 pose (`supta-matsyendrasana`) uses a project illustration (`own`), captioned as project own work in the UI.
- `energyFlow` is required on every pose. `sourceType` must be `traditional` (energy movement is symbolic, never a measured claim). The validator checks the direction, name, description, and source reference.
- `image.spine` gives the crown and base of the spine in normalized image coordinates. The overlay places the seven centers along this line by `spineAnchor`.
- The overlay diagram reads `energyCenters` only. It is drawn the same way over the photo and over the skeleton, so the body layer can be swapped without changing the overlay.
- A center not listed in `energyCenters` has score 0. Absence means "quiet", not "unknown".
- `energyCenters` is ordered from strongest to weakest, has 1 to 5 entries, and every listed score is at least 0.25 (`SUBTLE_THRESHOLD`).
- Active points are those with score at least 0.40 (`ACTIVE_THRESHOLD`). Every pose must have at least one active point. Bands: **Strong** 0.75+, **Moderate** 0.55–0.74, **Gentle** 0.40–0.54, **Subtle** 0.25–0.39, **Quiet** below 0.25 or not listed.
- `src/data/poses/index.ts` runs `refineEnergyCenters` from `src/energyDetection.ts` at assembly time. Source pose files hold the curated Hatha seed scores; the refined scores are what `POSES`, the UI, validation, and `public/data/poses.json` use. The detector combines the pose's `energyFlow.direction`, `image.spine` orientation, `breathCue.pattern`, and `meridianOpenings` channels (an interpretive TCM–chakra cross-map) to adjust listed scores and add a missing center only when the symbolic signal is strong (0.48 or more). The detector is symbolic and rule-based, not a measurement. `detectEnergyPoints(pose)` returns all seven centers with score, band, active flag, reasons, and the detection basis for the UI.
- Each `energyCenters` and `physiologyEffects` entry needs a non-empty `sourceRef`.
- `styles` must be non-empty and use only valid `Style` values.
- `benefits` list the effect in plain language. Where a benefit is a physiology claim, the matching `physiologyEffects` entry carries the source.

### Example record (as specified)

```json
{
  "id": "adho-mukha-svanasana",
  "names": {
    "english": "Downward-Facing Dog",
    "sanskrit": "Adho Mukha Svanasana"
  },
  "styles": ["hatha", "vinyasa"],
  "difficulty": "beginner",
  "benefits": ["Lengthens spine and hamstrings", "Calms nervous system"],
  "commonMistakes": ["Rounding lower back", "Shrugging shoulders toward ears"],
  "modifications": ["Bend knees generously", "Place blocks under hands"],
  "breathCue": {
    "pattern": "slow-nasal",
    "inhaleSeconds": 4,
    "exhaleSeconds": 6,
    "instruction": "Press palms down on inhale; soften heels toward mat on exhale."
  },
  "skeleton": {
    "rigStandard": "standard-human-v1",
    "jointAngles": {
      "hips": [110, 0, 0],
      "knees": [5, 0, 0],
      "shoulders": [170, 0, 0]
    }
  },
  "energyCenters": [
    {
      "center": "manipura",
      "activationScore": 0.7,
      "sourceType": "traditional",
      "sourceRef": "Classical Hatha teaching"
    },
    {
      "center": "vishuddha",
      "activationScore": 0.5,
      "sourceType": "traditional",
      "sourceRef": "Classical Hatha teaching"
    }
  ],
  "physiologyEffects": [
    {
      "metric": "hrv",
      "direction": "increase",
      "driver": "extended-exhale",
      "sourceType": "research",
      "sourceRef": "Published paced-breathing HRV literature"
    }
  ]
}
```

The joint angle values are illustrative. Replace them with hand-authored angles in Phase 1. Replace broad references with specific, checkable sources during curation; never invent one.

---

## 3. Validation checklist (Phase 1 gate)

- Every `id` is unique kebab-case; every `names.english` is unique.
- All required fields are present and non-empty.
- `styles` non-empty, all valid.
- `difficulty` is one of the three values; starter set is all `beginner`.
- `breathCue.inhaleSeconds > 0`, `breathCue.exhaleSeconds > 0`, `pattern` and `instruction` non-empty.
- `skeleton.rigStandard === "standard-human-v1"`; `jointAngles` has `hips`, `knees`, `shoulders` as 3-number arrays.
- `energyCenters`: valid `center`, `activationScore` in `[0,1]`, ordered strongest first, no duplicate center, non-empty `sourceRef`.
- `physiologyEffects`: non-empty `metric`, `driver`, `sourceRef`; `direction` valid; `sourceType === "research"` only when a real reference exists.
- At least one of `image` / `skeleton` present.
- If `image` present: `src` file exists, `license` valid, `creator` and `alt` non-empty.
- No entry is labeled `research` without a checkable source.

---

## 4. Engine: activation, breath, and layers

The engine converts pose data into node values for the shader. The shader never scores.

```ts
export interface CenterSignal {
  center: CenterId;
  score: number;         // activationScore, 0 if center not listed
  breathAdd: number;     // 0..1 pulse add-on from breath envelope and score
  effective: number;     // clamp(score + breathAdd * k, 0, 1)
  sourceType: SourceType;
  sourceRef: string;
  symbolic: boolean;     // true when shown in the energy layer only
}

export interface LayerState {
  mode: "physiology" | "energy" | "both";
}
```

Breath envelope from time `t` and the pose's `breathCue`:
- `cycle = inhaleSeconds + exhaleSeconds`
- Inhale phase: `0 .. inhaleSeconds` → value ramps 0 → 1.
- Exhale phase: `inhaleSeconds .. cycle` → value falls 1 → 0.
- `breathAdd = envelope * score * K` (choose `K` so glow stays in [0,1]).

Physiology layer:
- Shows nodes tied to centers with a `research` source or a matching `physiologyEffects` entry.
- Shows each `physiologyEffects` item as a plain-language statement with its source tag.
- Node glow still comes from `effective`, but centers without research backing are hidden or marked "traditional only".

Energy layer:
- Shows all nodes from `energyCenters`.
- Traditional items carry a symbolic marker.

Layer toggle order:
1. Compute all centers as normal.
2. Filter by `mode`.
3. Mark `symbolic` where `sourceType === "traditional"`.

---

## 5. Breath patterns

`breathCue.pattern` is a string id. Define shared pattern metadata once so the UI and engine can explain it.

```ts
export interface BreathPatternDef {
  id: string;             // "slow-nasal", "box", "ujjayi", "natural"
  name: string;
  description: string;
  physiologyNote?: string; // cited note, e.g. why slow exhale relates to HRV
  sourceRef?: string;
}
```

The timing for a pose always comes from the pose's own `breathCue.inhaleSeconds` / `exhaleSeconds`.

---

## 6. Physiology model (v1, modelled)

- Each `physiologyEffects` entry states the expected direction and driver.
- The engine maps drivers to simple qualitative shifts, for example:
  - `extended-exhale` (exhale > inhale) → HRV / vagal tone up; breath rate down.
  - `forward-fold` → calming direction.
  - `muscle-load` → heart rate up modestly.
- Keep these mappings in `src/data/researchNotes.md` with a citation each.
- The UI shows shifts as direction + plain text ("HRV tending up"), not as fake precise numbers unless a cited formula exists.

---

## 7. Live signal adapters (define now, build later)

```ts
export interface BreathSignalSource {
  readonly kind: "modelled" | "camera" | "manual";
  getPhase(timeSec: number): number;   // 0..1 within breath cycle
  getRateBpm?(): number;
}

export interface HrvSignalSource {
  readonly kind: "mock" | "wearable";
  getRmssd?(): number;                 // ms
  getCoherence?(): number;             // 0..1
}
```

v1 ships `modelled` breath and a `mock` HRV source with a debug slider. The engine reads only these interfaces, so a phone camera or wearable can replace them later without touching the shader.

---

## 8. GLSL uniform contract

```glsl
uniform float uTime;
uniform vec2  uResolution;
uniform float uBreathPhase;        // 0..1
uniform float uBreathValue;        // 0..1 envelope
uniform float uActivation[7];      // effective glow, after layer filter
uniform float uSymbolic[7];        // 1.0 = traditional-only marker
uniform vec3  uCenterColor[7];     // from center hue
uniform float uCenterPos[7];       // 0..1 position along spine
uniform int   uLayerMode;          // 0 physiology, 1 energy, 2 both
```

The body layer is drawn first (pose photo in v1, skeleton later). Nodes are drawn along the spine line using `uCenterPos`, with radial glow scaled by `uActivation` and pulse scaled by `uBreathValue`. The overlay does not know which body layer is under it. The 3D view in Phase 6 keeps this same contract.

---

## 9. Traditional channels and emotions layer (75-pose library)

`src/data/channels.ts` defines 14 TCM channels (`TCM_CHANNELS`), 33 representative acupoints (`ACUPOINTS`), and 10 research items (`CHANNEL_RESEARCH`). `src/data/meridianProfiles.ts` attaches 1–3 `meridianOpenings` and 1–2 `traditional` emotions plus one `research` note to every pose. `src/data/poses/index.ts` merges the base pose arrays with these profiles and throws if any profile is missing.

Rules enforced by `src/validation.ts`:
- Every pose id has exactly one profile; unknown profile ids fail.
- Each opening names a valid channel, and its `points` exist in the acupoint registry and belong to the same channel. Duplicate channels in one pose fail.
- Every opening and traditional emotion has `sourceType: "traditional"` and a non-empty `sourceRef`.
- `emotions.research` must have a non-empty `text` and `sourceRef`. No pose claims that a study shows it releases a specific emotion.
- Research items have a certainty label (`well-studied`, `emerging`, `traditional`, `unproven`) and a URL or citation.
- These fields are exported in `public/data/poses.json`; channels, acupoints, and research items are exported in `public/data/channels.json`. Manifest schema version is `1.7.0`, with `activeEnergyPointDetector` and `find` metadata.

Labels: channel and acupoint links are always shown as **Traditional / symbolic**. The app does not claim meridians, nadis, chakras, or emotion release are measured or proven. See `RESEARCH.md` for the critical evidence review and sources.

---

## 10. Practice sequences (guided practice)

`src/data/sequences.ts` defines curated sequences for `/practice.html` and style metadata. Sequences refer to poses by `id` only; slide content always comes from the pose record.

```ts
export type SequenceLevel = "beginner" | "mixed" | "intermediate";
export type BreathPhaseKind = "inhale" | "hold-in" | "exhale" | "hold-out";

export interface BreathPhaseSeconds {
  kind: BreathPhaseKind;
  seconds: number;
}

export interface SequenceBreathPattern {
  id: string;
  name: string;
  label: "traditional" | "modern"; // honesty label shown in the UI
  description: string;
  phases: BreathPhaseSeconds[];       // at least one inhale and one exhale
  sourceRef: string;
}

export interface PracticeSequence {
  id: string;              // kebab-case, unique
  style: Style;            // hatha | vinyasa | kundalini | tantra | yin | restorative
  title: string;
  level: SequenceLevel;
  summary: string;         // one plain sentence
  suggestedBreaths: number; // suggested slow breaths per pose (positive integer)
  breathPattern?: SequenceBreathPattern; // optional: overrides pose breath cues for this sequence
  poses: string[];         // pose ids, at least 2, no duplicates
  aims?: AimId[];          // optional Find-page categories (warm-up, calm, vital-force, light-body, ...)
}
```

Rules enforced by `validateSequences` in `src/validation.ts`:
- `id` is unique kebab-case; `style` is a valid `Style`; `title`, `summary`, and `level` are valid and non-empty.
- `suggestedBreaths` is a whole number from 1 to 20; no fast breathing is allowed.
- `poses` has at least 2 entries, all pose ids exist in the library, and no id repeats within a sequence.
- Shared rest poses (for example `balasana`, `savasana`) may appear in any style's sequence even when the rest pose does not carry that style tag.
- `breathPattern` is optional. When present it needs a kebab-case `id`, `name`, `description`, `sourceRef`, a `label` of `traditional` or `modern`, and a non-empty `phases` list with at least one inhale and one exhale. Inhale and exhale seconds must be whole numbers from 2 to 20; holds must be whole numbers from 1 to 6 (gentle holds only). When present, the practice timer follows this pattern for every pose instead of the pose's own `breathCue`.
- Kundalini has one honest breath-led sequence using shared library shapes with a gentle traditional hold (4 in / 2 hold / 6 out). No pose in the library is sourced or tagged as a Kundalini posture, and `STYLE_NOTES.kundalini` plus `KUNDALINI_NOTE` state this plainly on the page; no pose is relabeled.
- Tantra has two safe, non-sexual Tantric Hatha-style sequences ("Tantric Hatha — Subtle Body Flow" and "Tantra — Seated Centering") using shared library shapes and the same gentle traditional hold. No pose is sourced or tagged as a Tantric posture, and `STYLE_NOTES.tantra` plus `TANTRA_NOTE` state that they are educational, not a lineage initiation, ritual, or teacher training.
- The practice player auto-advances in step with the breath timer, honors sequence holds, allows get-into-pose time and breaths-per-pose settings, and supports pause/resume, previous/next, manual swipe, reset, and exit without desyncing.
- `sides` is optional on a pose record and must be `1` or `2` when present. `src/data/poses/index.ts` attaches `sides: 2` to the 17 one-sided poses and `sides: 1` to all others. For a `sides: 2` pose, the player runs the left side first, then sounds the side-change cue and resets the timer for the right side before advancing. A manual Switch side button changes sides without advancing.
- Sound cues are synthesized in `src/audio.ts` with the Web Audio API (no audio files). Inhale, hold, and exhale use distinct bowl tones; a double bell marks a new pose, a panned two-note chime marks a side change, and three rising bowls mark completion. Audio starts only after a user gesture, and a Sound cues switch mutes it. The switch setting is stored in `localStorage` under `yoga-visualizer:sound-cues` and persists across pages and reloads.
- Sequences, style metadata, optional `aims`, optional breath patterns, the Kundalini note, and the Tantra note are exported in `public/data/sequences.json`; the manifest lists `sequences.json`, `counts.sequences`, and schema version `1.7.0`.
- `aims` is optional. When present it must be a non-empty array of unique `AimId` values (`warm-up`, `cool-down`, `strength`, `flexibility`, `balance`, `core`, `back-care`, `desk-reset`, `calm`, `sleep`, `vital-force`, `light-body`).

Labels: sequences are educational flows assembled from the library's own poses. Energy framing on sequence slides stays **Traditional / symbolic**. Every practice slide also renders the pose's energy-center overlay on the photo, the schematic meridian-line diagram (`meridianSvg`), channel chips, the acupoint opening list, the active energy-center scores, and the meridian tradition line beside the research status, drawn from the same pose data as the pose cards.

---

## 11. Body targets, aims, and the Find page

`src/data/bodyTargets.ts` defines 20 muscle groups (`MUSCLE_GROUPS`), 12 organ / body areas (`ORGAN_AREAS`), role and note-kind labels, and `BODY_TARGETS` keyed by pose id. `src/data/poses/index.ts` attaches `bodyTargets` when it builds each `Pose` and throws if a pose is missing. `src/data/aims.ts` defines 12 `AimId` categories (`AIMS`) with a label, description, honesty class, keywords, a seed guide, an ordered planner `pool`, `planStyle`, and `breaths`. `src/search.ts` derives its aim pools, plan styles, breath counts, and traditional-symbolic aim list from `AIMS`, so each aim lives in one place.

Honesty model:
- `MuscleTarget.role` is `stretch`, `strengthen`, or `stabilize`. These are **Modern anatomy** labels based on the shape of the pose, not measurements.
- `OrganTarget.kind` is:
  - `mechanical` — pressure, stretch, or breath effect in the region; labelled **Mechanical note**.
  - `research` — a research finding with its limit stated in the note; labelled **Research note**.
  - `traditional` — a traditional / symbolic link (for example TCM twist–liver); labelled **Traditional / symbolic**.
- No organ note claims to detoxify, heal, or treat an organ. Notes that touch traditional claims include "no detox claim", "no thyroid claim", or "no organ treatment claim" as fitting.
- Aims with `honesty: "traditional-symbolic"` (`vital-force`, `light-body`) are labelled **Traditional / symbolic**. `calm` and `sleep` are **Research + traditional**; movement aims are **Modern movement**. An aim is a category, never a medical indication.

Validation rules (`src/validation.ts`):
- Every pose has `bodyTargets` with `muscles` (array, at most 6, no duplicate group, valid group and role) and `organs` (1–3 entries, valid area, unique, valid kind, non-empty note).
- Every key in `BODY_TARGETS` is a real pose id.
- Every sequence `aims` entry (when present) is a valid, unique `AimId`.
- `src/validate.ts` also checks that every `AIM_POOLS` id is a real pose and that each aim's `seedGuide` is a real sequence id.

Find engine (`src/search.ts`):
- `interpretQuery(text)` matches aim, muscle, organ, and named-center keyword phrases (plus a few generic aliases such as "hips" or "back") and returns remaining free keywords. It is keyword and rule matching, not AI. It also detects health or symptom words (`symptoms`) and symbolic energy-center queries (`symbolicCenter`, `centers`). For a named center such as "heart chakra" or "third eye", organ and aim keyword matches are skipped and the center becomes a filter. Generic "chakras" or "energy centers" leave no pose tokens; they match subtle-body guides only.
- `searchLibrary(poses, sequences, filters, variant)` applies facet filters (AND across facet types, OR inside a type), including named energy centers, scores free keywords with weights over name (14), muscle (9), organ (9), benefit (6), style (4), breath cue (3), physiology (3), level (2), energy flow (2), energy centers (2), and channels (1), and gives caution organ notes (for example "challenges steady breathing") lower weight than positive notes. Energy and channel fields stay traditional / symbolic.
- Sorts: `best`, `easiest`, `hardest`, `energy` (sum of active symbolic energy scores), `focus` (fewest muscle groups), `name`.
- `matchCuratedSequences` ranks sequences by aim overlap (primary aim weighted higher, seed guide bonus), style match (when a style filter is set), keyword matches in title/summary, a symbolic center / subtle-body theme match, and how many sequence poses fit the active muscle / organ filters.
- `planCustomSequence(poses, filters, interpreted, variant)` builds a deterministic custom guide from library poses only. Aim-led plans use the aim pool; if muscle, organ, or named-center filters are active, only target-matching poses stay, plus one closing rest shape, and the plan gets shorter with a note. Targeted / free-text plans rank all poses at or below the level ceiling (beginner + intermediate by default; all levels when Level is advanced). Rest-only lookups (for example "savasana") do not make a filler guide. Plans have 2–7 poses, a reason for each pose, planner `notes` (including `PLANNER_NOTE`), 3 variants, and `suggestedBreaths`. `vital-force` and `light-body` plans set `breathPatternId` to `gentle-kumbhaka-4-2-6` and use styles `kundalini` and `tantra`; other aims use `vinyasa`, `hatha`, or `restorative`. Named-center plans are labelled **Traditional / symbolic**.
- Symptom guard: when `interpreted.symptoms` is not empty, `searchLibrary` sets `plan` to `null`, explains the notice in `planReason`, and never builds or titles a treatment-shaped plan. Other `null` plans also get a plain `planReason` (advanced pose above the level ceiling, rest-only match, filters with no plan, or no named center).
- `buildPracticeUrl(plan)` produces `/practice.html?plan=<ids>&title=...&style=...&breaths=...&pattern=...`. `src/practice.ts` validates that link (2–12 unique known pose ids, valid style, breaths 1–10, gentle hold pattern only) and adds it as a `custom-guide` sequence with a rule-based label. It never runs or accepts arbitrary text as code.

Export (`public/data/`):
- `poses.json` includes `bodyTargets` on every pose.
- `find.json` exports muscle groups, organ areas, aims (with honesty labels and planner pools), sort options, example queries, and the notes (`BODY_TARGET_NOTE`, `FIND_HONESTY_NOTE`, `PLANNER_NOTE`).
- `sequences.json` includes optional `aims`.
- `manifest.json` schema version is `1.7.0`; counts include `aims`, `muscleGroups`, and `organAreas`; `files` includes `find.json`; a `find` block records the method and honesty note.
