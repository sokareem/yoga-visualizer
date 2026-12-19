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

## 9. Traditional channels and emotions layer (109-pose library)

`src/data/channels.ts` defines 14 TCM channels (`TCM_CHANNELS`), 33 representative acupoints (`ACUPOINTS`), and 10 research items (`CHANNEL_RESEARCH`). `src/data/meridianProfiles.ts` attaches 1–3 `meridianOpenings` and 1–2 `traditional` emotions plus one `research` note to every pose. `src/data/poses/index.ts` merges the base pose arrays with these profiles and throws if any profile is missing.

Rules enforced by `src/validation.ts`:
- Every pose id has exactly one profile; unknown profile ids fail.
- Each opening names a valid channel, and its `points` exist in the acupoint registry and belong to the same channel. Duplicate channels in one pose fail.
- Every opening and traditional emotion has `sourceType: "traditional"` and a non-empty `sourceRef`.
- `emotions.research` must have a non-empty `text` and `sourceRef`. No pose claims that a study shows it releases a specific emotion.
- Research items have a certainty label (`well-studied`, `emerging`, `traditional`, `unproven`) and a URL or citation.
- These fields are exported in `public/data/poses.json`; channels, acupoints, and research items are exported in `public/data/channels.json`. Manifest schema version is `1.11.0`, with `activeEnergyPointDetector`, `find`, and `session` metadata (see §12); the Kemetic note and source strings are in `sequences.json` (see §17).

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
- Sequences, style metadata, optional `aims`, optional breath patterns, the Kundalini note, the Tantra note, and the Kemetic note are exported in `public/data/sequences.json`; the manifest lists `sequences.json`, `counts.sequences`, and schema version `1.11.0`.
- `aims` is optional. When present it must be a non-empty array of unique `AimId` values (`warm-up`, `cool-down`, `strength`, `flexibility`, `balance`, `core`, `back-care`, `desk-reset`, `calm`, `sleep`, `vital-force`, `light-body`).

Labels: sequences are educational flows assembled from the library's own poses. Energy framing on sequence slides stays **Traditional / symbolic**. Every practice slide also renders the pose's energy-center overlay on the photo, the schematic meridian-line diagram (`meridianSvg`), channel chips, the acupoint opening list, the active energy-center scores, and the meridian tradition line beside the research status, drawn from the same pose data as the pose cards.

---

## 11. Body targets, aims, and the Find page

`src/data/bodyTargets.ts` defines 20 muscle groups (`MUSCLE_GROUPS`), 12 organ / body areas (`ORGAN_AREAS`), role and note-kind labels, and `BODY_TARGETS` keyed by pose id. `src/data/poses/index.ts` attaches `bodyTargets` when it builds each `Pose` and throws if a pose is missing. `src/data/aims.ts` defines 12 `AimId` categories (`AIMS`) with a label, description, honesty class, keywords, a seed guide, an ordered planner `pool`, `planStyle`, and `breaths`. `src/search.ts` derives its aim pools, plan styles, breath counts, and traditional-symbolic aim list from `AIMS`, so each aim lives in one place. `src/data/themes.ts` defines 18 practice themes (`THEMES`, `ThemeDef`) for plain and obscure query words, and `src/data/meditations.ts` defines 9 guided meditations (`MEDITATIONS`), 3 slow breath patterns (`MEDITATION_BREATHS`), and the length options `[1, 3, 5, 10, 15, 20, 30]`. See §16.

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
- `interpretQuery(text)` matches aim, muscle, organ, theme, and named-center keyword phrases (plus a few generic aliases such as "hips" or "back") and returns remaining free keywords. It is keyword and rule matching, not AI. It also detects health or symptom words (`symptoms`), symbolic energy-center queries (`symbolicCenter`, `centers`), themes (`themes`, `themeHits`), parsed length (`minutes`), close spelling matches (`corrections`), and unmatched long words (`unmatchedTokens`). For a named center such as "heart chakra" or "third eye", organ and aim keyword matches are skipped and the center becomes a filter. Generic "chakras" or "energy centers" leave no pose tokens; they match subtle-body guides and themes only. Theme keywords consume their words and add to the theme score; theme pose boosts apply only to poses in the theme `posePool`.
- `searchLibrary(poses, sequences, filters, variant)` applies facet filters (AND across facet types, OR inside a type), including named energy centers, scores free keywords with weights over name (14), muscle (9), organ (9), benefit (6), style (4), breath cue (3), physiology (3), level (2), energy flow (2), energy centers (2), and channels (1), and gives caution organ notes (for example "challenges steady breathing") lower weight than positive notes. Energy and channel fields stay traditional / symbolic.
- Sorts: `best`, `easiest`, `hardest`, `energy` (sum of active symbolic energy scores), `focus` (fewest muscle groups), `name`.
- `matchCuratedSequences` ranks sequences by aim overlap (primary aim weighted higher, seed guide bonus), style match (when a style filter is set), theme links (+10), keyword matches in title/summary, a symbolic center / subtle-body theme match, how many sequence poses fit the active muscle / organ filters, and closeness to the chosen length (`estimatedMinutes` from `sequenceEstimatedMinutes`). `matchMeditations` ranks guided meditations by theme (+12), aim (+10), free keywords (+4), style (+3), or length-only browsing, picks the nearest offered meditation length, and reports exact breaths. The top 6 are returned in `SearchResult.meditations`.
- `planCustomSequence(poses, filters, interpreted, variant)` builds a deterministic custom guide from library poses only. Aim-led plans use the aim pool; if muscle, organ, or named-center filters are active, only target-matching poses stay, plus one closing rest shape, and the plan gets shorter with a note. Targeted / free-text plans rank all poses at or below the level ceiling (beginner + intermediate by default; all levels when Level is advanced). Rest-only lookups (for example "savasana") do not make a filler guide. Plans have a reason for each pose, planner `notes` (including `PLANNER_NOTE`), 3 variants, and `suggestedBreaths`. Without a chosen length, plans keep the default 2–7 poses. With a chosen length (`filters.minutes` or `interpreted.minutes`), `fitPlanDuration` searches 1–10 main poses and 2–14 breaths per pose to minimise `|estimate - target| + |breaths - baseBreaths| * 3`; `estimatePlanSeconds` assumes 10 s per breath (12 s with the gentle hold) plus 20 s entry per main pose and 10 s for the closing rest. Aim, targeted, and theme plans all fit the length and report `estimatedMinutes`, `targetMinutes`, and `breathsPerPose`. A theme plan (mode `"theme"`) is used when no aim and no body target is active; it pools `theme.posePool` then related aim pools, keeps the theme honest limit and research note in the summary/notes, uses the theme honesty label, and returns `themeIds`. `vital-force` and `light-body` plans set `breathPatternId` to `gentle-kumbhaka-4-2-6` and use styles `kundalini` and `tantra`; other aims use `vinyasa`, `hatha`, or `restorative`. Named-center plans are labelled **Traditional / symbolic**.
- Symptom guard: when `interpreted.symptoms` is not empty (including "health", so "sexual health" is covered), `searchLibrary` sets `plan` to `null`, explains the notice in `planReason`, and never builds or titles a treatment-shaped plan. Themes, guided meditations, curated guides, and poses stay visible. Other `null` plans also get a plain `planReason` (advanced pose above the level ceiling, rest-only match, length-only query, filters with no plan, or no named center).
- `buildPracticeUrl(plan)` produces `/practice.html?plan=<ids>&title=...&style=...&breaths=...&pattern=...` plus one repeated `why=<pose-id>=<reason>` parameter per pose (plain text, trimmed to 220 characters, see §12). `src/practice.ts` validates that link (2–12 unique known pose ids, valid style, breaths 1–14, gentle hold pattern only, known pose ids and escaped short reasons for `why`) and adds it as a `custom-guide` sequence with a rule-based label. It never runs or accepts arbitrary text as code.

Export (`public/data/`):
- `poses.json` includes `bodyTargets` on every pose.
- `find.json` exports muscle groups, organ areas, aims (with honesty labels and planner pools), sort options, example queries, theme search note, theme honesty labels, practice length options, and the notes (`BODY_TARGET_NOTE`, `FIND_HONESTY_NOTE`, `PLANNER_NOTE`). `themes.json` exports the 18 themes and `meditations.json` exports the 9 guided meditations with breath patterns, durations, honesty labels, and notes.
- `sequences.json` includes optional `aims`.
- `manifest.json` schema version is `1.11.0`; counts include `aims`, `muscleGroups`, `organAreas`, `glossaryTerms`, `practiceViews`, `themes`, and `meditations`; `files` include `find.json`, `glossary.json`, `access.json`, `themes.json`, and `meditations.json`; `find`, `session`, and `activeEnergyPointDetector` blocks record method and honesty notes.

---

## 12. Session controls, energy glossary, and practice views

`src/glossaryUI.ts` and `src/data/glossary.ts`:
- 12 energy words: `kundalini`, `prana`, `vital-force`, `nadi`, `chakra`, `bandha`, `dharana`, `subtle-body`, `light-body`, `meridian`, `acupoint`, `kumbhaka`. Each entry has a one-line plain meaning, the traditional meaning, the research status, an optional caution, and a link to a page where the reader can learn more. All energy words are labelled **Traditional / symbolic** and never claim a measured force.
- `term(id, label?)` renders an inline chip button; `glossaryBar(ids, intro?)` renders a row of chips. `initGlossary()` installs one floating explainer popover (role `dialog`) that opens on chip click, closes on Escape or an outside click, and repositions on scroll and resize. The same buttons appear on the practice, Find, Breathwork, Tantra, channels, pose card, pose table, meditation, and Energy Journey pages.

`src/data/accessViews.ts`:
- Three views: `standard`, `chair`, `supported` (`PRACTICE_VIEWS`).
- Every one of the 109 poses has a `chair` and a `supported` option in `POSE_ACCESS`: `{ cue: string, skip?: true }`. `skip: true` marks shapes with no safe version in that view (for example arm balances and inversions in the chair view, or Headstand and Shoulder Stand in the supported view); the UI shows a clear "Skip in this view" note with a safer alternative. A skip cue starts with "Skip". Options are general movement teaching cues, not medical or physiotherapy advice.
- `viewCoverage(poseIds, view)` (`available`, `total`, `skipped`) and `viewLabel(view)` support the practice page. `available` counts only options without `skip`. The chosen view is saved in `localStorage` (`yoga-visualizer:practice-view`).
- In a view, every slide shows that view's option near the top. Sequence cards show a coverage line ("Chair and seated view: 10 of 12 poses have an option") and sequences with more options are listed first. The full pose modifications stay visible.

`src/breathEnergy.ts`:
- Shared symbolic breath marker used by `/breath.html` and the `/practice.html` session: `mountBreathEnergyDiagram(svg)` draws the body outline, seven centers, and a gold `.breath-energy-dot`; `setBreathEnergyDot(root, t)` moves the dot along the spine; `breathEnvelope(kind, progress)` returns `{ scale, dotT, env }` (inhale rises, hold-in rests at the crown, exhale settles, hold-out rests at the base).

Practice session (`src/practice.ts`):
- **One shared session:** the side panel holds the breath circle, readout, and the breath marker. A draggable divider (`role="separator"`, keyboard arrows and Home, double-click reset) resizes the breath panel; the width is saved in `localStorage` (`yoga-visualizer:session-panel-width`, 260–560 px). Text size (Standard / Large) toggles `#app.text-large` and is saved under `yoga-visualizer:text-size`. On stacked mobile layouts the compact timer row stays above the slides; on a phone in landscape the breath panel stays in a column beside the slides.
- **Breath pulse on the pose:** while the timer runs, active nodes on the current slide overlay brighten and grow slightly with the breath envelope, and a gold breath marker moves along the pose's spine line (rising on the inhale, resting at the crown during a gentle hold, settling on the exhale). Under reduced motion the marker rests still and no pulse runs. Traditional / symbolic only.
- **Why this pose?:** custom guides carry the planner's own reason per pose in the practice link as repeated `why=<pose-id>=<reason>` parameters (plain text, trimmed to 220 characters, escaped on display). `buildPracticeUrl` adds them. Curated sequences show a reason derived from the pose's first benefit and its place in the sequence (opening pose, rest shape, closing rest, both-sides pose). No URL text is executed.
- **Practice views:** each slide renders hidden option blocks for `chair` and `supported`; choosing a view shows the matching block. The segmented buttons for Practice view and Text size live in the slideshow settings.

Export and validation:
- **Asana-list expansion (1.9.0):** 26 poses from Wikipedia's "List of asanas" live in `src/data/poses/asanasList.ts` (`ASANA_LIST_POSES`), attached in `poses/index.ts`, with meridian profiles, body targets, practice-view options, aim-pool entries, and search coverage. List rows already covered by existing poses: Garbha Pindasana (`garbhasana`, renamed `Garbhasana (Garbha Pindasana)`), Matsyendrasana (by the half variant, `ardha-matsyendrasana`), Rajakapotasana (by the one-legged variant, `eka-pada-rajakapotasana`), and Bakasana/Kakasana (`kakasana`, plus the new `bakasana` for the straight-arm Crane shape). `PoseImage.kind` (`"photo"` by default, `"illustration"` for artwork) drives the visible "Photo" / "Illustration" label through `src/imageCredit.ts`; the validator requires `kind: "illustration"` for own-work images and rejects illustration alt text that starts with "Photo:". `validatePoses` also requires two different traditional emotion frameworks on each pose. A step-by-step sequence `surya-namaskar-basics` covers Sun Salutation (Surya Namaskar) with unique library poses. Three added images are public-domain 19th-century manuscript illustrations (Bhairavasana, Gorakshasana, Svastikasana) and are captioned as illustrations. Manifest schema is `1.9.0`; counts are 101 poses and 20 sequences.
- `validateAccessViews(poses)` requires both options for every pose, rejects unknown pose keys, and requires the `skip` flag to match the cue wording (a cue that starts with "Skip" must have `skip: true`, and a `skip: true` cue must start with "Skip"). `validateGlossary()` requires unique kebab-case ids and non-empty fields with a local link. Both run in `npm run validate` and block `npm run export`.
- `public/data/glossary.json` holds the energy words. `public/data/access.json` holds the view definitions and `poseOptions`. `poses.json` includes `accessViews` per pose. `manifest.json` adds `session` metadata and schema version `1.9.0`.

---

## 16. Search themes, guided meditations, and practice length (1.10.0)

`src/data/themes.ts` defines 18 practice themes (`THEMES`, `ThemeDef`, `THEME_HONESTY_LABELS`, `THEME_SEARCH_NOTE`). A theme has an id (`ThemeId`), label, short label, description, honesty class (`modern`, `mixed`, `traditional-symbolic`, `context-only`), plain keywords, related aims (the first sets the theme-plan style and base breaths), optional traditional / symbolic centers, optional styles, an ordered `posePool` of real pose ids, optional `sequenceIds`, `meditationIds`, an optional `gentleMeditationId` (a gentle first suggestion for health / no-plan length-fit panels; validation requires it to be in `meditationIds`), a `contextNote` (honest limit, always shown), and a `researchNote` (existing research only). Themes are practice categories, not diagnoses or treatment indications.

`src/data/meditations.ts` defines 9 guided meditations (`MEDITATIONS`, `MeditationPractice`) and three slow breath patterns (`MEDITATION_BREATHS`: `slow-nasal` 4 in / 6 out, `gentle-hold` 4 in / 2 hold / 6 out, `extended-exhale` 4 in / 8 out). Each practice has an id (`MeditationId`), title, short label, summary, honesty class (`traditional-symbolic`, `modern`, `context-only`), themes, aims, breath pattern, `defaultMinutes`, 2+ stages (`name`, `share`, `text`; shares sum to 1), `contextNote`, `researchNote`, `sourceRefs`, and `safetyNote`. `MEDITATION_DURATIONS` is `[1, 3, 5, 10, 15, 20, 30]`; `nearestMeditationMinutes()` chooses the closest offered length; `meditationBreathsFor(id, minutes)` gives the breath count from the practice cycle (`meditationCycleSeconds`).

Search engine changes (`src/search.ts`):
- `FindFilters.minutes` holds the chosen length (0 = any); `PRACTICE_LENGTH_OPTIONS` lists 0, 5, 10, 15, 20, 30.
- Theme matching runs on the normalized query after health words, duration, aims, muscles, organs, and aliases. Matched keyword words are consumed, long phrases score higher, and theme hits add to `InterpretedQuery.themes` and `themeHits`. Each theme is checked independently, so a multi-theme query (for example "sexual health, dreaming, altered consciousness") keeps every matched theme instead of collapsing to one.
- `InterpretedQuery` also carries `corrections` (close spelling matches), `unmatchedTokens`, and `minutes` (from "20 minutes", "20 min", "20-minute", or "half an hour").
- Fuzzy spelling: `FUZZY_VOCAB` is built from theme labels, keywords, descriptions, meditation practice text, aim labels and keywords, pose names and Sanskrit names, styles, muscle and organ labels and keywords, center names, and sequence titles. The vocabulary also includes symptom words and common -ing forms. Tokens of 5–7 letters allow one edit; tokens of 8+ letters allow two (`editDistance`). A token with a direct vocabulary match (after simple plural / -ing stemming) is never corrected. A corrected single-word theme keyword can activate its theme, even when the corrected word is a symptom word; a corrected symptom word is added to `symptoms` and blocks a custom plan. Corrections never chain.
- Theme pose boost: only poses in a theme's `posePool` get a score boost (`themePoseBoost`, up to 12 + 2 for a listed theme center), with a reason and label `Theme: <short> (<honesty label>)`. Other poses are not boosted.
- `matchCuratedSequences(..., allPoses, effectiveMinutes)` adds a theme-sequence bonus (+10), a length-proximity bonus (`Math.max(0, 8 - distance * 1.5)`), and `estimatedMinutes` from `sequenceEstimatedMinutes`. `sequenceEstimatedMinutes` uses the sequence breath pattern cycle, or each pose's own inhale + exhale seconds, times `suggestedBreaths`, times 2 for two-sided poses, plus 15 seconds per pose.
- `matchMeditations(interpreted, filters, activeAims, activeMuscles, activeOrgans, effectiveMinutes)` scores by theme (+12 each), aim (+10 each), free keywords (+4 each), style (+3), or length-only browsing; picks the nearest offered meditation length; reports exact breaths and reasons; returns the top 6. Each match also carries `matchedThemes` (the understood themes that include it). A match through a `context-only` theme adds the reason "Context only theme: ... (no altered-state claim)". A query that only gives a length returns all 9 meditations ordered by closeness to that length.
- Health words: `"health"` is in `SYMPTOM_TERMS`, so "sexual health" gets no custom plan. The notice says themes, guided meditations, pre-curated guides, and poses remain visible. Generic "chakras" / "energy centers" still get no custom plan. When a health-word search has a chosen length (filter or words), the Find page shows a non-prescriptive length-fit block inside the notice: the top guided meditation at the nearest offered length with its breath count, the meditation named by the first matched theme's `gentleMeditationId` (for example Root and Sacral Grounding), and the top pre-curated guide with its estimated minutes and breaths per pose. The same block appears for a length-only search with no custom guide.
- `planCustomSequence`: a theme plan is used when no aim and no body target is active. It interleaves the matched themes' `posePool` lists, then their related aim pools, so every matched theme contributes poses, adds one closing rest shape, sets mode `"theme"`, lists every matched theme with its honesty label in the summary and notes, uses the theme's honesty label for a single theme ("Context only" if any matched theme is context-only, else "Theme-based plan (labels in summary)" for several), keeps each theme's honest limit and the first theme's research note, and returns all matched `themeIds`. A health word still blocks the theme plan. Aim, targeted, and theme plans now fit a chosen length with `fitPlanDuration(targetMinutes, availableMains, baseBreaths, cycleSec, hasCloser)`, which searches 1–10 main poses and 2–14 breaths per pose, minimising `|seconds - targetSeconds| + |breaths - baseBreaths| * 3` (then preferring more poses). `estimatePlanSeconds` = mains × (breaths × cycleSec + 20 s entry) + closer × (breaths × cycleSec + 10 s). Cycle is 12 s when the gentle hold pattern is used, else 10 s. The plan reports `estimatedMinutes`, `targetMinutes`, and `breathsPerPose`; the plan outline is `estimatedMinutes` when no length is chosen. Length estimates are plain guides, not targets. When no duration is active, the default planner output is unchanged (2–7 poses; `MAX_PLAN_POSES = 7` for default mains, `PLAN_MAX_MAINS = 10` when fitting a length, so the URL never exceeds 12 poses).
- `SearchResult.meditations` holds the guided-meditation matches. `src/practice.ts` accepts `breaths` up to 14 (was 10), matching the planner limit.

Guided meditation page (`src/meditation.ts`): reads `?practice=<id>&minutes=<n>` (default `settle-breath`, 3 minutes), lists all 9 practices in a select, shows length buttons 1/3/5/10/15/20/30, renders the chosen practice's breath phases and stage script, highlights the active stage, announces stage changes politely, and writes the selection back to the URL with `history.replaceState`. One animation loop runs across re-renders. All earlier element ids are kept.

Find page (`src/find.ts`): adds the Practice length select (`#filter-minutes`), URL `minutes` param, 18 theme browse chips (`#theme-row`), theme cards (`.theme-card`) with pose / meditation / guide counts, guided-meditation cards (`.meditation-card`) with length links and matched-theme badges, recognition chips for themes, close matches, no-match words, parsed length, and health-related words, practice-length text in the active-filter line, "about N min" on plan and sequence cards, and updated help text. A dedicated "Themes understood from your words (N)" read-back block (`#theme-readback`) lists every matched theme with its honesty label once (theme chips are not repeated in `.recognized-row`), or says "Themes understood: none" when no theme matched: with results it notes that length, filters, or other words matched, without results it says no theme or practice matched, and close matches and unmatched words are added when present. Meditation cards matched through a Context only theme show that badge, a Context only badge in their matched-theme list, and a plain note that no altered state is claimed. The health notice and length-only no-plan notice include the length-fit block (`.length-fit`) described above.

Export and validation (`src/validation.ts`, `src/validate.ts`, `src/export.ts`):
- `validateThemes(poses, sequences, meditations, themes)` checks kebab-case unique ids, honesty class, non-empty text fields, unique keywords, valid aims, optional centers and styles, ≥1 real pose (no duplicates), real sequence ids, ≥1 real meditation id, and (when present) a valid `gentleMeditationId` listed in `meditationIds`.
- `validateMeditations(meditations, themes)` checks kebab-case unique ids, honesty class, non-empty text fields and source refs, known breath pattern, default length in `MEDITATION_DURATIONS`, valid themes and aims, ≥2 stages with non-empty text and positive shares that sum to 1 (±0.01). It also checks that `theme.meditationIds` and `meditation.themes` agree in both directions.
- `themes.json` exports themes, honesty labels, and `THEME_SEARCH_NOTE`. `meditations.json` exports practices with honesty labels, breath pattern, breaths by length, theme labels, breath patterns, durations, note, and safety note. `find.json` adds `themeSearchNote`, `themeHonestyLabels`, and `practiceLengthOptions`. `manifest.json` schema is `1.11.0` (see §17), adds `counts.themes` and `counts.meditations`, lists `themes.json` and `meditations.json` in `files`, and describes the theme layer, length estimates, and meditation matching in `find.method`.

Honest limits: themes and meditations use existing sources only (slow-breathing HRV sources in `src/data/sources.ts`; Farias et al. 2020 for meditation adverse events; Ahn et al. 2008 and NCCIH 2019 for the meridian line shown on pages). No new study, treatment claim, or altered-state claim is added. "Sexual health" is non-medical and non-sexual. "Altered consciousness" is context only. Theme keywords, duration parsing, and spelling correction are deterministic rules, not AI.

---

## 17. Kemetic Yoga poses and style (1.11.0)

`src/data/poses/kemetic.ts` defines 8 Kemetic Yoga poses (`KEMETIC_POSES`): `pose-of-selkhet`, `pose-of-ka`, `pose-of-ausar`, `geb-pose`, `maat-pose`, `pose-of-immortality`, `pose-of-anpu`, and `nefertem-lotus`. They are attached in `poses/index.ts` after the asana-list poses, with meridian/emotion profiles in `meridianProfiles.ts`, body targets in `bodyTargets.ts`, and chair/supported options in `accessViews.ts`. Each has an original project illustration under `public/poses/` (`license: "own"`, `kind: "illustration"`, creator "Yoga Visualizer project") because no openly licensed photo of the specific modern Kemetic shape was sourced.

Style: `Style` now includes `"kemetic"`; `STYLE_ORDER` is Hatha, Vinyasa, Kundalini, Tantra, Kemetic, Yin, Restorative. The Find style filter and Guided Practice tabs include Kemetic. The Kemetic poses are tagged only `["kemetic"]`. `names.sanskrit` holds the Kemetic name (for example "Kemetic: Heh posture") beside the English name; it is not Sanskrit.

Sequence: `kemetic-temple-series` ("Kemetic Yoga — Temple Series", style `kemetic`, level `mixed`, aims `flexibility` and `calm`) orders the 8 poses with `KEMETIC_RULE_OF_FOUR` (id `kemetic-rule-of-four-gentle`, label `traditional`): inhale 4 s, hold-in 1 s, exhale 6 s, hold-out 1 s. The 1-second pauses are a safety-shortened version of the tradition's Rule of Four Breathing and are optional; validation allows holds of 1–6 s. `KEMETIC_NOTE` (exported in `sequences.json` as `kemeticNote`) states the modern origin, the debated historical continuity claims, the project-made illustrations, and the symbolic status of energy/channel notes. `sequences.json` also exports `kemeticSources` (`tradition`, `history`, `poses`, `crossMap`) from `sources.ts`.

Honest framing: energy flows, energy centers, TCM channel links, and emotion themes for these poses are the app's shared symbolic cross-map (`KEMETIC_TRADITIONAL_CROSSMAP`), not classical Kemetic teaching and not measured anatomy. Every meridian note says it is an app-level TCM cross-map, not part of Kemetic Yoga. Pose descriptions come from modern Kemetic Yoga sources (`KEMETIC_YOGA_POSES`, `KEMETIC_YOGA_TRADITION`, `KEMETIC_YOGA_HISTORY` in `sources.ts`): Yirser Ra Hotep's Yoga Chicago instructions for the Pose of Immortality, his Gaia article, and secondary overviews (yogajala.com, goodnet.org). Claims of an ancient unbroken lineage are traditional and debated (Wikipedia flags the Kemetic yoga article's accuracy as disputed; the SAGE Encyclopedia of African Cultural Heritage in North America treats it as a modern North American practice grounded in ancient Kemet). The illustrations show gentle modern variations and the cue text matches them: Pose of Immortality is shown with palms at the heart (no elbow bind), Nefertem Lotus Pose as a comfortable cross-legged seat (full lotus optional), and Pose of Ka with softly bent elbows.

Style constraint rules (`src/search.ts`): the effective style is `filters.style` or, when no filter is set, the first style word in the query that has at least one tagged pose (for example "kemetic"). It filters pose cards and custom-guide pools. A style filter and a different style word together return no guide. The guide style uses the effective style when present; otherwise aim plans use `AIM_PLAN_STYLE` and theme plans use the theme's first style. Kemetic poses are in the `flexibility` and `calm` aim pools. Guide notes state "Style filter" or "Style word" when a style limits the pose pool. Manifest schema is `1.11.0`; counts are 109 poses (9 own illustrations) and 21 sequences.
