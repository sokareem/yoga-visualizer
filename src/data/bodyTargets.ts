import type {
  MuscleGroupId,
  MuscleRole,
  OrganAreaId,
  OrganNoteKind,
  PoseBodyTargets,
} from "./types";

// Body-target layer: which muscle groups a pose stretches, strengthens, or
// stabilizes, and which organ / body areas it touches. Muscle roles are modern
// anatomy labels based on the shape of the pose. Organ notes are mechanical
// (pressure or stretch of a region), research (with the limit stated), or
// traditional / symbolic. No pose detoxifies, heals, or treats an organ.

export interface MuscleGroupDef {
  id: MuscleGroupId;
  label: string;
  region: string;
  keywords: string[];
}

export interface OrganAreaDef {
  id: OrganAreaId;
  label: string;
  short: string;
  keywords: string[];
}

export const MUSCLE_GROUPS: MuscleGroupDef[] = [
  { id: "neck", label: "Neck", region: "Neck", keywords: ["neck", "cervical"] },
  { id: "shoulders", label: "Shoulders", region: "Shoulders", keywords: ["shoulder", "shoulders", "deltoid", "deltoids", "rotator cuff"] },
  { id: "upper-arms", label: "Upper arms", region: "Arms", keywords: ["biceps", "triceps", "upper arm", "upper arms"] },
  { id: "forearms-wrists", label: "Forearms and wrists", region: "Arms", keywords: ["forearm", "forearms", "wrist", "wrists", "grip"] },
  { id: "chest", label: "Chest", region: "Torso", keywords: ["chest", "pectorals", "pecs", "pectoral"] },
  { id: "upper-back", label: "Upper back", region: "Back", keywords: ["upper back", "trapezius", "traps", "rhomboids", "shoulder blades", "between the shoulder blades", "thoracic"] },
  { id: "lats", label: "Lats and side back", region: "Back", keywords: ["lats", "latissimus", "side back"] },
  { id: "lower-back", label: "Lower back", region: "Back", keywords: ["lower back", "low back", "lumbar", "erector spinae"] },
  { id: "abdominals", label: "Abdominals", region: "Core", keywords: ["abs", "abdominal", "abdominals", "rectus abdominis"] },
  { id: "deep-core", label: "Deep core", region: "Core", keywords: ["core", "deep core", "transverse abdominis", "trunk"] },
  { id: "obliques", label: "Waist and obliques", region: "Core", keywords: ["obliques", "side waist", "waist", "side body", "love handles"] },
  { id: "hip-flexors", label: "Hip flexors", region: "Hips", keywords: ["hip flexor", "hip flexors", "psoas"] },
  { id: "glutes", label: "Glutes", region: "Hips", keywords: ["glutes", "glute", "gluteal", "buttocks", "hip extensors"] },
  { id: "hip-rotators", label: "Outer hips and rotators", region: "Hips", keywords: ["hip rotators", "outer hips", "outer hip", "hip openers", "piriformis"] },
  { id: "adductors", label: "Inner thighs", region: "Legs", keywords: ["adductors", "inner thighs", "inner thigh", "groin"] },
  { id: "quads", label: "Front thighs (quads)", region: "Legs", keywords: ["quads", "quadriceps", "front thighs", "front of the thighs"] },
  { id: "hamstrings", label: "Hamstrings", region: "Legs", keywords: ["hamstrings", "hamstring", "back of the thighs", "back of thighs"] },
  { id: "calves", label: "Calves", region: "Legs", keywords: ["calves", "calf", "gastrocnemius", "soleus"] },
  { id: "ankles-feet", label: "Ankles and feet", region: "Legs", keywords: ["ankle", "ankles", "feet", "foot", "toes", "arches"] },
  { id: "pelvic-floor", label: "Pelvic floor", region: "Pelvis", keywords: ["pelvic floor", "pelvic diaphragm", "perineum", "mula bandha"] },
];

export const ORGAN_AREAS: OrganAreaDef[] = [
  { id: "brain-head", label: "Brain and head", short: "Head", keywords: ["brain", "head", "mind", "mental"] },
  { id: "eyes", label: "Eyes", short: "Eyes", keywords: ["eye", "eyes", "vision", "eye pressure", "glaucoma"] },
  { id: "throat", label: "Throat and neck region", short: "Throat", keywords: ["throat", "voice", "thyroid"] },
  { id: "heart-circulation", label: "Heart and circulation", short: "Heart", keywords: ["heart", "circulation", "blood pressure", "cardiovascular", "blood flow", "pulse"] },
  { id: "lungs-airways", label: "Lungs and airways", short: "Lungs", keywords: ["lungs", "lung", "airways", "respiratory", "asthma"] },
  { id: "stomach", label: "Stomach and upper digestion", short: "Stomach", keywords: ["stomach", "digestion", "digestive", "upper abdomen", "belly"] },
  { id: "intestines", label: "Intestines", short: "Intestines", keywords: ["intestines", "intestine", "colon", "gut", "constipation", "lower digestion", "digestive system"] },
  { id: "liver-gallbladder", label: "Liver and gallbladder region", short: "Liver", keywords: ["liver", "gallbladder", "detox", "detoxify"] },
  { id: "kidneys-adrenals", label: "Kidneys and adrenal region", short: "Kidneys", keywords: ["kidney", "kidneys", "adrenal", "adrenals", "adrenal glands"] },
  { id: "bladder-pelvis", label: "Bladder and pelvis", short: "Bladder and pelvis", keywords: ["bladder", "pelvis", "pelvic"] },
  { id: "reproductive-pelvis", label: "Reproductive and pelvic floor region", short: "Reproductive and pelvic region", keywords: ["reproductive", "menstrual", "period", "uterus", "prostate", "pelvic floor"] },
  { id: "nervous-system", label: "Nervous system", short: "Nervous system", keywords: ["nervous system", "nervous", "stress", "anxiety", "calm", "relax", "relaxation", "vagus", "vagal", "sleep"] },
];

export const MUSCLE_GROUP_BY_ID = new Map<string, MuscleGroupDef>(MUSCLE_GROUPS.map((m) => [m.id, m]));
export const ORGAN_AREA_BY_ID = new Map<string, OrganAreaDef>(ORGAN_AREAS.map((o) => [o.id, o]));

export const MUSCLE_ROLE_LABELS: Record<MuscleRole, string> = {
  stretch: "Stretch",
  strengthen: "Strengthen",
  stabilize: "Stabilize",
};

export const ORGAN_KIND_LABELS: Record<OrganNoteKind, string> = {
  mechanical: "Mechanical note",
  research: "Research note",
  traditional: "Traditional / symbolic",
};

export const BODY_TARGET_NOTE =
  "Muscle roles are modern anatomy labels based on the shape of the pose. Organ notes describe pressure, stretch, or breath effects in that region. No pose detoxifies, heals, or treats an organ. Traditional organ links are symbolic.";

export const BODY_TARGET_SHORT_NOTE =
  "Muscle roles are modern anatomy labels for the pose shape. Organ notes do not claim treatment or detox. Traditional links are symbolic.";

type MRow = [MuscleGroupId, MuscleRole];
type ORow = [OrganAreaId, OrganNoteKind, string];

const t = (muscles: MRow[], organs: ORow[]): PoseBodyTargets => ({
  muscles: muscles.map(([group, role]) => ({ group, role })),
  organs: organs.map(([area, kind, note]) => ({ area, kind, note })),
});

const INVERTED_EYE_NOTE =
  "Head-down poses raise eye pressure in studies (Baskaran et al. 2006; Jasien et al. 2015); skip with glaucoma or eye conditions.";
const MUSCLE_WORK_HEART_NOTE = "Muscle work raises heart rate and breathing rate (ACSM exercise guidelines).";
const SLOW_BREATH_HRV_NOTE =
  "Slow breathing and restful shapes are linked with calmer autonomic measures such as HRV in reviews; effect size varies (Zaccaro et al. 2018).";
const TWIST_LIVER_NOTE =
  "TCM channel maps link twists with the liver and gallbladder; no study shows a measured organ effect.";

export const BODY_TARGETS: Record<string, PoseBodyTargets> = {
  tadasana: t(
    [["quads", "stabilize"], ["glutes", "stabilize"], ["lower-back", "stabilize"], ["ankles-feet", "strengthen"], ["shoulders", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Upright posture lets the rib cage and diaphragm move with the breath."],
      ["nervous-system", "research", "Slow nasal breathing is linked with higher heart-rate variability (HRV) in lab studies (Zaccaro et al. 2018)."],
    ],
  ),
  "virabhadrasana-i": t(
    [["quads", "strengthen"], ["glutes", "strengthen"], ["hamstrings", "stretch"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["shoulders", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "Arms overhead and an open chest give the rib cage more room."],
    ],
  ),
  "virabhadrasana-ii": t(
    [["quads", "strengthen"], ["glutes", "strengthen"], ["adductors", "stretch"], ["chest", "stretch"], ["shoulders", "strengthen"], ["obliques", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "Open arms widen the chest and upper ribs."],
    ],
  ),
  vrksasana: t(
    [["quads", "stabilize"], ["glutes", "stabilize"], ["hip-rotators", "stretch"], ["adductors", "stretch"], ["ankles-feet", "strengthen"]],
    [
      ["brain-head", "mechanical", "Single-leg balance trains balance sensors and attention."],
      ["nervous-system", "research", "Steady balance with slow breath is linked with calmer autonomic measures."],
    ],
  ),
  utkatasana: t(
    [["quads", "strengthen"], ["glutes", "strengthen"], ["lower-back", "strengthen"], ["shoulders", "strengthen"], ["calves", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "Effort raises breathing demand; keep the breath steady."],
    ],
  ),
  trikonasana: t(
    [["hamstrings", "stretch"], ["adductors", "stretch"], ["obliques", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"], ["quads", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Open chest and side waist make room for the breath."],
      ["intestines", "mechanical", "Side stretch and mild twist press the belly gently."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  "virabhadrasana-iii": t(
    [["glutes", "strengthen"], ["hamstrings", "strengthen"], ["lower-back", "strengthen"], ["deep-core", "strengthen"], ["calves", "stabilize"], ["shoulders", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["nervous-system", "mechanical", "Balance under effort trains focus and steady breathing."],
    ],
  ),
  anjaneyasana: t(
    [["hip-flexors", "stretch"], ["quads", "stretch"], ["chest", "stretch"], ["glutes", "strengthen"], ["deep-core", "stabilize"], ["shoulders", "stretch"]],
    [
      ["lungs-airways", "mechanical", "Lifting the chest opens the front ribs."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  garudasana: t(
    [["glutes", "strengthen"], ["quads", "strengthen"], ["hip-rotators", "stretch"], ["adductors", "stretch"], ["shoulders", "stretch"], ["upper-back", "stretch"]],
    [
      ["brain-head", "mechanical", "Crossed limbs and balance train balance sensors and focus."],
      ["lungs-airways", "mechanical", "Wrapped arms stretch the upper back and ribs."],
    ],
  ),
  uttanasana: t(
    [["hamstrings", "stretch"], ["lower-back", "stretch"], ["calves", "stretch"], ["upper-back", "stretch"], ["neck", "stretch"]],
    [
      ["eyes", "research", "Head-below-heart positions can raise eye pressure briefly; skip with glaucoma or eye conditions."],
      ["brain-head", "mechanical", "Head below the heart changes blood flow and pressure at the head."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "adho-mukha-svanasana": t(
    [["hamstrings", "stretch"], ["calves", "stretch"], ["lats", "stretch"], ["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["upper-back", "stretch"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["brain-head", "mechanical", "A head-below-heart shape changes pressure at the head."],
      ["lungs-airways", "mechanical", "The inverted shape and steady breath expand the back ribs."],
    ],
  ),
  balasana: t(
    [["lower-back", "stretch"], ["glutes", "stretch"], ["hip-rotators", "stretch"], ["shoulders", "stretch"], ["ankles-feet", "stretch"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["lungs-airways", "mechanical", "The belly rests on the thighs; breath moves into the back ribs."],
      ["stomach", "mechanical", "Gentle pressure from the thighs on the belly."],
    ],
  ),
  bhujangasana: t(
    [["upper-back", "strengthen"], ["lower-back", "strengthen"], ["glutes", "strengthen"], ["chest", "stretch"], ["shoulders", "stretch"], ["hip-flexors", "stretch"]],
    [
      ["lungs-airways", "mechanical", "Lifting the chest opens the front ribs."],
      ["stomach", "mechanical", "The belly presses into the floor."],
      ["kidneys-adrenals", "mechanical", "Lower-back extension moves the region around the kidneys; no kidney treatment claim."],
    ],
  ),
  "setu-bandhasana": t(
    [["glutes", "strengthen"], ["hamstrings", "strengthen"], ["lower-back", "strengthen"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["deep-core", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Lifting the chest widens the front rib cage."],
      ["heart-circulation", "research", "A mild inversion; slow breathing in resting shapes is linked with HRV changes (Zaccaro et al. 2018)."],
    ],
  ),
  "marjaryasana-bitilasana": t(
    [["lower-back", "stretch"], ["upper-back", "stretch"], ["abdominals", "stretch"], ["neck", "stretch"], ["shoulders", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "Alternating arch and round gently moves the belly wall."],
      ["intestines", "mechanical", "Slow spinal movement moves the abdomen gently."],
      ["lungs-airways", "mechanical", "Arch opens the chest; round folds the ribs."],
    ],
  ),
  savasana: t(
    [],
    [
      ["nervous-system", "research", "Rest and slow breathing are linked with lower stress markers and calmer autonomic measures (Pascoe et al. 2017; Zaccaro et al. 2018)."],
      ["heart-circulation", "research", "Rest and slow breathing lower heart rate in lab studies; effect size varies."],
      ["brain-head", "mechanical", "Rest with soft attention; no measured brain change is claimed."],
    ],
  ),
  "viparita-karani": t(
    [["hamstrings", "stretch"], ["lower-back", "stretch"], ["calves", "stretch"], ["abdominals", "stretch"]],
    [
      ["eyes", "research", "Legs-up pose is gentler than headstand but can raise eye pressure slightly; skip with glaucoma (Jasien et al. 2015)."],
      ["heart-circulation", "research", "Legs above the heart briefly changes blood flow and pressure; it is not a treatment."],
      ["nervous-system", "research", "A restful inversion with slow breath is linked with calm (Zaccaro et al. 2018)."],
    ],
  ),
  salabhasana: t(
    [["lower-back", "strengthen"], ["glutes", "strengthen"], ["upper-back", "strengthen"], ["hamstrings", "strengthen"], ["shoulders", "strengthen"], ["neck", "stabilize"]],
    [
      ["stomach", "mechanical", "Lifting the chest and legs presses the belly toward the floor."],
      ["intestines", "mechanical", "Pressure on the lower belly is gentle and brief."],
      ["kidneys-adrenals", "mechanical", "Back extension moves the kidney region; no organ treatment claim."],
    ],
  ),
  "supta-matsyendrasana": t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["lower-back", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"]],
    [
      ["stomach", "mechanical", "The twist gently presses the belly."],
      ["intestines", "mechanical", "Traditional teachers link twists with digestion; the pressure here is mechanical."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  paschimottanasana: t(
    [["hamstrings", "stretch"], ["lower-back", "stretch"], ["calves", "stretch"], ["upper-back", "stretch"], ["glutes", "stretch"]],
    [
      ["stomach", "mechanical", "The fold presses the belly gently."],
      ["intestines", "mechanical", "Forward folds move the abdomen; no detox claim."],
      ["nervous-system", "research", "A forward fold with a long exhale is linked with calmer HRV measures (Zaccaro et al. 2018)."],
    ],
  ),
  sukhasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["deep-core", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "An upright seat lets the rib cage and belly move with the breath."],
      ["nervous-system", "research", "A comfortable seat with slow breathing is linked with calm and higher HRV (Zaccaro et al. 2018)."],
    ],
  ),
  dandasana: t(
    [["hamstrings", "stretch"], ["lower-back", "strengthen"], ["deep-core", "strengthen"], ["quads", "stabilize"], ["shoulders", "stabilize"]],
    [["lungs-airways", "mechanical", "A tall spine gives the ribs room to move with the breath."]],
  ),
  navasana: t(
    [["deep-core", "strengthen"], ["abdominals", "strengthen"], ["hip-flexors", "strengthen"], ["quads", "strengthen"], ["lower-back", "stabilize"]],
    [
      ["stomach", "mechanical", "Strong core work raises pressure in the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "Holding the shape challenges steady breathing."],
    ],
  ),
  "ardha-matsyendrasana": t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["shoulders", "stretch"], ["chest", "stretch"], ["lower-back", "stretch"]],
    [
      ["stomach", "mechanical", "The twist presses the belly gently."],
      ["intestines", "mechanical", "Traditional teachers say twists aid digestion after meals; the effect shown is mechanical pressure."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  "baddha-konasana": t(
    [["adductors", "stretch"], ["hip-rotators", "stretch"], ["lower-back", "stretch"], ["pelvic-floor", "stretch"]],
    [
      ["reproductive-pelvis", "mechanical", "Stretches the inner pelvis and groin; traditional practice links it with pelvic-floor awareness."],
      ["bladder-pelvis", "mechanical", "Gentle pressure in the pelvic region."],
      ["nervous-system", "research", "A grounded seat with slow breath is linked with calm."],
    ],
  ),
  "ardha-chandrasana": t(
    [["glutes", "strengthen"], ["deep-core", "strengthen"], ["obliques", "stabilize"], ["hamstrings", "stretch"], ["adductors", "stretch"], ["ankles-feet", "stabilize"]],
    [
      ["brain-head", "mechanical", "Single-leg balance trains balance sensors and focus."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The open side body widens the ribs."],
    ],
  ),
  "parivrtta-trikonasana": t(
    [["hamstrings", "stretch"], ["obliques", "stretch"], ["hip-rotators", "stretch"], ["shoulders", "stretch"], ["chest", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "Twist and fold press the belly gently."],
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  "prasarita-padottanasana": t(
    [["hamstrings", "stretch"], ["adductors", "stretch"], ["lower-back", "stretch"], ["calves", "stretch"], ["upper-back", "stretch"]],
    [
      ["eyes", "research", "A head-below-heart fold can raise eye pressure briefly; skip with glaucoma."],
      ["brain-head", "mechanical", "Head below the heart changes pressure at the head."],
      ["nervous-system", "research", "A wide fold with a long exhale is linked with calm."],
    ],
  ),
  parsvakonasana: t(
    [["quads", "strengthen"], ["glutes", "strengthen"], ["obliques", "stretch"], ["adductors", "stretch"], ["chest", "stretch"], ["shoulders", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "The open side waist and chest give the ribs room."],
      ["stomach", "mechanical", "Side bend and gentle twist compress one side of the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  malasana: t(
    [["adductors", "stretch"], ["hip-rotators", "stretch"], ["calves", "stretch"], ["ankles-feet", "stretch"], ["glutes", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The thighs fold against the belly."],
      ["intestines", "mechanical", "A deep squat raises pressure in the lower abdomen."],
      ["bladder-pelvis", "mechanical", "A squat presses the pelvis and pelvic floor."],
    ],
  ),
  natarajasana: t(
    [["glutes", "strengthen"], ["quads", "strengthen"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["deep-core", "stabilize"], ["lower-back", "strengthen"]],
    [
      ["brain-head", "mechanical", "Balance and backbend train focus under effort."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The open chest widens the front ribs."],
    ],
  ),
  "urdhva-hastasana": t(
    [["lats", "stretch"], ["shoulders", "stretch"], ["chest", "stretch"], ["upper-back", "stretch"], ["deep-core", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Arms overhead lift the rib cage and widen the chest."],
      ["heart-circulation", "research", "Gentle movement raises heart rate and blood flow to working muscles (ACSM)."],
    ],
  ),
  "parivrtta-baddha-parsvakonasana": t(
    [["quads", "strengthen"], ["glutes", "strengthen"], ["obliques", "stretch"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"]],
    [
      ["stomach", "mechanical", "A deep twist and lunge press the belly."],
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  kakasana: t(
    [["deep-core", "strengthen"], ["abdominals", "strengthen"], ["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["hip-flexors", "strengthen"]],
    [
      ["eyes", "research", "Head-down balance can raise eye pressure; skip with glaucoma or eye conditions."],
      ["brain-head", "mechanical", "Head-down balance changes pressure at the head."],
      ["stomach", "mechanical", "The tuck tightens the belly."],
    ],
  ),
  "chaturanga-dandasana": t(
    [["upper-arms", "strengthen"], ["chest", "strengthen"], ["deep-core", "strengthen"], ["abdominals", "strengthen"], ["shoulders", "stabilize"], ["quads", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "A strong plank line with steady breath loads the chest and shoulders."],
      ["stomach", "mechanical", "Core work raises belly pressure."],
    ],
  ),
  "urdhva-mukha-svanasana": t(
    [["upper-back", "strengthen"], ["upper-arms", "strengthen"], ["chest", "stretch"], ["shoulders", "stretch"], ["hip-flexors", "stretch"], ["abdominals", "stretch"]],
    [
      ["lungs-airways", "mechanical", "Lifting the chest opens the front ribs."],
      ["stomach", "mechanical", "The front of the belly stretches."],
      ["kidneys-adrenals", "mechanical", "Lower-back extension moves the kidney region; no organ treatment claim."],
    ],
  ),
  dhanurasana: t(
    [["upper-back", "strengthen"], ["lower-back", "strengthen"], ["glutes", "strengthen"], ["hamstrings", "strengthen"], ["hip-flexors", "stretch"], ["chest", "stretch"]],
    [
      ["lungs-airways", "mechanical", "The chest opens and the ribs lift."],
      ["stomach", "mechanical", "The belly presses into the floor."],
      ["kidneys-adrenals", "mechanical", "Strong back extension moves the kidney region; no organ treatment claim."],
    ],
  ),
  ustrasana: t(
    [["hip-flexors", "stretch"], ["quads", "stretch"], ["chest", "stretch"], ["abdominals", "stretch"], ["upper-back", "strengthen"], ["glutes", "strengthen"]],
    [
      ["lungs-airways", "mechanical", "The chest opens deeply and the ribs lift."],
      ["throat", "mechanical", "The front of the neck stretches; no study shows thyroid changes."],
      ["kidneys-adrenals", "mechanical", "Lower-back extension moves the kidney region; no organ treatment claim."],
    ],
  ),
  matsyasana: t(
    [["neck", "stretch"], ["chest", "stretch"], ["hip-flexors", "stretch"], ["upper-back", "strengthen"]],
    [
      ["throat", "mechanical", "The front of the throat stretches; no study shows thyroid changes."],
      ["lungs-airways", "mechanical", "The lifted chest widens the front ribs."],
      ["brain-head", "mechanical", "The crown of the head rests down in the full shape; skip with neck or head problems."],
    ],
  ),
  halasana: t(
    [["hamstrings", "stretch"], ["lower-back", "stretch"], ["upper-back", "stretch"], ["shoulders", "stretch"], ["neck", "stretch"], ["deep-core", "strengthen"]],
    [
      ["eyes", "research", "A full inversion raises eye pressure in studies (Baskaran et al. 2006); skip with glaucoma, neck or back problems."],
      ["brain-head", "mechanical", "A full inversion increases pressure at the head."],
      ["throat", "mechanical", "The chin lock presses the throat region."],
    ],
  ),
  sarvangasana: t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["deep-core", "strengthen"], ["quads", "strengthen"], ["hamstrings", "stretch"], ["neck", "stretch"]],
    [
      ["eyes", "research", "Shoulder stand raises eye pressure in studies (Baskaran et al. 2006); skip with glaucoma, neck or back problems."],
      ["brain-head", "mechanical", "An inverted shape increases pressure at the head."],
      ["throat", "mechanical", "Chin-to-chest press compresses the throat region; no thyroid claim."],
    ],
  ),
  "urdhva-dhanurasana": t(
    [["upper-arms", "strengthen"], ["upper-back", "strengthen"], ["glutes", "strengthen"], ["quads", "strengthen"], ["chest", "stretch"], ["hip-flexors", "stretch"]],
    [
      ["lungs-airways", "mechanical", "The chest opens wide and the ribs lift."],
      ["heart-circulation", "research", "An inverted backbend raises heart rate and blood pressure briefly (ACSM)."],
      ["eyes", "research", "Head-below-heart inversions raise eye pressure; skip with glaucoma or eye conditions."],
    ],
  ),
  "supta-baddha-konasana": t(
    [["adductors", "stretch"], ["hip-rotators", "stretch"], ["pelvic-floor", "stretch"], ["chest", "stretch"], ["lower-back", "stretch"]],
    [
      ["reproductive-pelvis", "mechanical", "Gently opens the inner pelvis and groin."],
      ["lungs-airways", "mechanical", "Reclining opens the chest for fuller breathing."],
      ["nervous-system", "research", "Rest with slow breath is linked with calmer HRV measures (Zaccaro et al. 2018)."],
    ],
  ),
  "eka-pada-rajakapotasana": t(
    [["hip-rotators", "stretch"], ["glutes", "stretch"], ["hip-flexors", "stretch"], ["quads", "stretch"], ["chest", "stretch"], ["upper-back", "strengthen"]],
    [
      ["reproductive-pelvis", "mechanical", "Deep hip opening stretches the outer pelvis and groin."],
      ["lungs-airways", "mechanical", "The backbend opens the chest."],
      ["kidneys-adrenals", "mechanical", "The backbend moves the kidney region; no organ treatment claim."],
    ],
  ),
  sirsasana: t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["deep-core", "strengthen"], ["abdominals", "strengthen"], ["upper-back", "strengthen"], ["neck", "stabilize"]],
    [
      ["eyes", "research", "Headstand raises eye pressure in studies (Baskaran et al. 2006); skip with glaucoma, neck or back problems."],
      ["brain-head", "mechanical", "Headstand changes blood flow and pressure at the head."],
      ["heart-circulation", "research", "Inversion changes blood pressure at the head and heart."],
    ],
  ),
  "janu-sirsasana": t(
    [["hamstrings", "stretch"], ["calves", "stretch"], ["adductors", "stretch"], ["hip-rotators", "stretch"], ["lower-back", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The fold presses the belly gently."],
      ["intestines", "mechanical", "Forward folds move the abdomen; no detox claim."],
      ["nervous-system", "research", "A seated fold with a long exhale is linked with calm."],
    ],
  ),
  "upavistha-konasana": t(
    [["adductors", "stretch"], ["hamstrings", "stretch"], ["calves", "stretch"], ["lower-back", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The fold presses the belly gently."],
      ["intestines", "mechanical", "The wide fold moves the abdomen; no detox claim."],
      ["reproductive-pelvis", "mechanical", "The wide-leg fold stretches the inner pelvis and groin."],
    ],
  ),
  padmasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["ankles-feet", "stretch"], ["deep-core", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "An upright seat gives the ribs room to move with the breath."],
      ["nervous-system", "research", "A steady seat with slow breath is linked with calm."],
    ],
  ),
  vajrasana: t(
    [["quads", "stretch"], ["ankles-feet", "stretch"], ["deep-core", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["stomach", "mechanical", "An upright kneeling seat leaves the belly free to move with the breath."],
      ["lungs-airways", "mechanical", "A tall spine gives the ribs room to move."],
    ],
  ),
  gomukhasana: t(
    [["hip-rotators", "stretch"], ["glutes", "stretch"], ["shoulders", "stretch"], ["upper-arms", "stretch"], ["chest", "stretch"], ["lower-back", "stabilize"]],
    [
      ["reproductive-pelvis", "mechanical", "Deep hip rotation stretches the outer pelvis."],
      ["lungs-airways", "mechanical", "The top arm stretches the chest and ribs."],
    ],
  ),
  "pincha-mayurasana": t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["deep-core", "strengthen"], ["upper-back", "strengthen"], ["lower-back", "stabilize"], ["neck", "stabilize"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["brain-head", "mechanical", "Forearm balance changes pressure at the head."],
      ["heart-circulation", "research", "Inversion changes blood pressure at the head and heart."],
    ],
  ),
  mayurasana: t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["abdominals", "strengthen"], ["upper-back", "strengthen"]],
    [
      ["stomach", "mechanical", "The elbows press into the upper abdomen; skip after meals or with abdominal problems."],
      ["liver-gallbladder", "mechanical", "Strong temporary pressure on the upper belly near the liver; no detox claim."],
      ["lungs-airways", "mechanical", "Pressure on the belly limits the breath; skip if you feel strain."],
    ],
  ),
  "padma-mayurasana": t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["hip-rotators", "stretch"], ["adductors", "stretch"], ["ankles-feet", "stretch"]],
    [
      ["stomach", "mechanical", "The elbows press into the upper abdomen; skip after meals or with abdominal problems."],
      ["liver-gallbladder", "mechanical", "Strong temporary pressure near the liver; no detox claim."],
    ],
  ),
  bhujapidasana: t(
    [["upper-arms", "strengthen"], ["shoulders", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["hip-rotators", "stretch"], ["adductors", "stretch"]],
    [
      ["stomach", "mechanical", "The thighs press against the shoulders and the belly tightens."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The compact shape challenges steady breathing."],
    ],
  ),
  parsvottanasana: t(
    [["hamstrings", "stretch"], ["calves", "stretch"], ["lower-back", "stretch"], ["upper-back", "stretch"], ["hip-flexors", "stretch"], ["deep-core", "stabilize"]],
    [
      ["brain-head", "mechanical", "Head below the heart changes pressure at the head."],
      ["eyes", "research", "A head-below-heart fold can raise eye pressure briefly; skip with glaucoma."],
      ["nervous-system", "research", "A forward fold with slow breath is linked with calm."],
    ],
  ),
  "utthita-hasta-padangusthasana": t(
    [["glutes", "strengthen"], ["deep-core", "strengthen"], ["hamstrings", "stretch"], ["calves", "stretch"], ["ankles-feet", "stabilize"]],
    [
      ["brain-head", "mechanical", "Single-leg balance trains balance sensors and focus."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  "ubhaya-padangusthasana": t(
    [["deep-core", "strengthen"], ["abdominals", "strengthen"], ["hip-flexors", "strengthen"], ["hamstrings", "stretch"], ["calves", "stretch"], ["lower-back", "stabilize"]],
    [
      ["stomach", "mechanical", "Balancing on the sitting bones tightens the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["brain-head", "mechanical", "Balance on the sitting bones trains focus."],
    ],
  ),
  virasana: t(
    [["quads", "stretch"], ["ankles-feet", "stretch"], ["lower-back", "stabilize"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "An upright kneeling seat leaves the belly free to move."],
      ["lungs-airways", "mechanical", "A tall spine gives the ribs room to move."],
      ["nervous-system", "research", "Quiet seated breathing is linked with calm."],
    ],
  ),
  "supta-virasana": t(
    [["quads", "stretch"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["abdominals", "stretch"], ["ankles-feet", "stretch"]],
    [
      ["lungs-airways", "mechanical", "The chest opens and the ribs lift."],
      ["stomach", "mechanical", "The reclining backbend stretches the front of the belly."],
      ["kidneys-adrenals", "mechanical", "The lower back arches near the kidney region; no organ treatment claim."],
    ],
  ),
  bharadvajasana: t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["shoulders", "stretch"], ["chest", "stretch"], ["lower-back", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The seated twist presses the belly gently."],
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  "akarna-dhanurasana": t(
    [["hamstrings", "stretch"], ["adductors", "stretch"], ["hip-rotators", "stretch"], ["upper-arms", "strengthen"], ["shoulders", "stretch"], ["deep-core", "stabilize"]],
    [
      ["reproductive-pelvis", "mechanical", "The seated hip opening stretches the inner pelvis."],
      ["stomach", "mechanical", "The seated fold presses the belly."],
      ["intestines", "mechanical", "The fold moves the abdomen gently."],
    ],
  ),
  koundinyasana: t(
    [["upper-arms", "strengthen"], ["obliques", "strengthen"], ["deep-core", "strengthen"], ["shoulders", "stabilize"], ["hip-rotators", "stretch"], ["hamstrings", "stretch"]],
    [
      ["stomach", "mechanical", "The twisting arm balance presses the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "Twist and belly pressure challenge the breath."],
    ],
  ),
  astavakrasana: t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["obliques", "strengthen"], ["deep-core", "strengthen"], ["hamstrings", "stretch"], ["hip-rotators", "stretch"]],
    [
      ["stomach", "mechanical", "The legs hook the arm and press near the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The bent shape challenges steady breathing."],
    ],
  ),
  kukkutasana: t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["hip-rotators", "stretch"], ["adductors", "stretch"]],
    [
      ["stomach", "mechanical", "The arms press against the belly inside the Lotus shape; skip if that pressure feels wrong."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  lolasana: t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["abdominals", "strengthen"], ["hip-flexors", "strengthen"], ["shoulders", "stabilize"]],
    [
      ["stomach", "mechanical", "The tuck tightens the belly."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The compact tuck makes the breath shorter."],
    ],
  ),
  tolasana: t(
    [["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["hip-rotators", "stretch"], ["adductors", "stretch"], ["shoulders", "stabilize"]],
    [
      ["stomach", "mechanical", "The arms press down beside the hips and the belly tightens."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  garbhasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["shoulders", "stretch"], ["upper-arms", "stretch"], ["deep-core", "strengthen"]],
    [
      ["stomach", "mechanical", "The folded shape presses the thighs against the belly."],
      ["reproductive-pelvis", "mechanical", "The hip opening stretches the inner pelvis."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  yoganidrasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["hamstrings", "stretch"], ["shoulders", "stretch"], ["upper-back", "stretch"]],
    [
      ["stomach", "mechanical", "The folded shape presses the belly."],
      ["reproductive-pelvis", "mechanical", "The deep hip opening stretches the inner pelvis."],
      ["nervous-system", "research", "Slow, quiet breath in a resting shape is linked with calm."],
    ],
  ),
  makarasana: t(
    [],
    [
      ["lungs-airways", "mechanical", "The belly rests on the floor; breath moves into the back and sides of the ribs."],
      ["stomach", "mechanical", "Gentle pressure on the belly from the floor."],
      ["nervous-system", "research", "Prone rest with slow breath is linked with calm."],
    ],
  ),
  "ardha-salabhasana": t(
    [["lower-back", "strengthen"], ["glutes", "strengthen"], ["upper-back", "strengthen"], ["hamstrings", "strengthen"], ["shoulders", "stabilize"]],
    [
      ["kidneys-adrenals", "mechanical", "One-sided back extension moves the kidney region; no organ treatment claim."],
      ["stomach", "mechanical", "The belly presses into the floor."],
      ["lungs-airways", "mechanical", "The chest opens on one side."],
    ],
  ),
  hanumanasana: t(
    [["hamstrings", "stretch"], ["hip-flexors", "stretch"], ["quads", "stretch"], ["glutes", "stretch"], ["adductors", "stretch"], ["deep-core", "stabilize"]],
    [
      ["reproductive-pelvis", "mechanical", "The split stretches the hip flexors and inner pelvis; stop if the groin pinches."],
      ["brain-head", "mechanical", "The long hold and balance need steady focus."],
    ],
  ),
  kurmasana: t(
    [["hamstrings", "stretch"], ["adductors", "stretch"], ["lower-back", "stretch"], ["upper-back", "stretch"], ["shoulders", "stretch"]],
    [
      ["stomach", "mechanical", "The deep fold presses the belly."],
      ["intestines", "mechanical", "Forward folds move the abdomen; no detox claim."],
      ["nervous-system", "research", "A quiet forward fold with slow breath is linked with calm."],
    ],
  ),
  "parivrtta-janu-sirsasana": t(
    [["hamstrings", "stretch"], ["obliques", "stretch"], ["adductors", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The seated twist and fold press the belly."],
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  vasisthasana: t(
    [["shoulders", "strengthen"], ["deep-core", "strengthen"], ["obliques", "strengthen"], ["glutes", "strengthen"], ["forearms-wrists", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "The top side of the chest opens."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["brain-head", "mechanical", "Balance on one arm trains focus."],
    ],
  ),
  pasasana: t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["ankles-feet", "stretch"], ["quads", "strengthen"], ["deep-core", "stabilize"]],
    [
      ["stomach", "mechanical", "The deep twist in a squat presses the belly."],
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  // ---------- Added from the Wikipedia List of asanas ----------
  "adho-mukha-vrksasana": t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["glutes", "stabilize"], ["quads", "stabilize"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["brain-head", "mechanical", "Upside-down balance changes pressure at the head and trains focus."],
    ],
  ),
  anantasana: t(
    [["obliques", "stretch"], ["adductors", "stretch"], ["hamstrings", "stretch"], ["hip-rotators", "stretch"], ["glutes", "strengthen"], ["shoulders", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The side-lying position and lifted arm open one side of the rib cage."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "ashtanga-namaskara": t(
    [["upper-arms", "strengthen"], ["chest", "strengthen"], ["shoulders", "stabilize"], ["deep-core", "stabilize"], ["quads", "strengthen"], ["hip-flexors", "stretch"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The low position with the chest near the floor limits full rib movement."],
    ],
  ),
  bakasana: t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["abdominals", "strengthen"], ["hip-flexors", "stretch"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["stomach", "mechanical", "The tucked shape presses the belly."],
      ["brain-head", "mechanical", "Balance on straight arms trains focus."],
    ],
  ),
  bhairavasana: t(
    [["hip-rotators", "stretch"], ["glutes", "stretch"], ["hamstrings", "stretch"], ["obliques", "stretch"], ["lower-back", "stretch"], ["deep-core", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["intestines", "mechanical", "The reclining twist moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  bhekasana: t(
    [["quads", "stretch"], ["hip-flexors", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"], ["upper-back", "strengthen"], ["glutes", "strengthen"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The lifted chest opens the front ribs."],
      ["stomach", "mechanical", "The front body arches and lengthens the belly."],
    ],
  ),
  durvasasana: t(
    [["hip-rotators", "stretch"], ["hamstrings", "stretch"], ["adductors", "stretch"], ["quads", "strengthen"], ["glutes", "stabilize"], ["deep-core", "strengthen"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["brain-head", "mechanical", "Standing balance with a high leg trains focus."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  gorakshasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["deep-core", "stabilize"], ["pelvic-floor", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["reproductive-pelvis", "traditional", "Seated root seals are traditionally linked with the pelvic floor; symbolic only, not a measured effect."],
      ["lungs-airways", "mechanical", "Upright seated posture lets the diaphragm move freely."],
    ],
  ),
  "jathara-parivartanasana": t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["lower-back", "stretch"], ["abdominals", "stretch"], ["deep-core", "stabilize"]],
    [
      ["intestines", "mechanical", "Rotation moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  kapotasana: t(
    [["hip-flexors", "stretch"], ["quads", "stretch"], ["chest", "stretch"], ["abdominals", "stretch"], ["upper-back", "strengthen"], ["glutes", "strengthen"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The deep arch opens the front ribs and chest."],
      ["throat", "mechanical", "The dropped head stretches the front of the throat; no thyroid claim."],
    ],
  ),
  karnapidasana: t(
    [["neck", "stretch"], ["upper-back", "stretch"], ["lower-back", "stretch"], ["hamstrings", "stretch"], ["glutes", "stretch"], ["shoulders", "strengthen"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["brain-head", "mechanical", "The inverted fold increases pressure at the head."],
      ["throat", "mechanical", "The folded neck and chin press the throat region; no thyroid claim."],
    ],
  ),
  kraunchasana: t(
    [["hamstrings", "stretch"], ["hip-flexors", "stretch"], ["glutes", "stretch"], ["adductors", "stretch"], ["lower-back", "strengthen"], ["deep-core", "strengthen"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["intestines", "mechanical", "The seated forward fold presses the belly."],
    ],
  ),
  mandukasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["ankles-feet", "stretch"], ["quads", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["stomach", "mechanical", "The upright kneeling shape lengthens the front of the torso."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  marichyasana: t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["hamstrings", "stretch"], ["lower-back", "strengthen"], ["shoulders", "stretch"]],
    [
      ["intestines", "mechanical", "The seated twist moves the abdomen; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  muktasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["lower-back", "stabilize"], ["deep-core", "stabilize"], ["pelvic-floor", "stabilize"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["lungs-airways", "mechanical", "Upright seated posture lets the diaphragm move freely."],
      ["reproductive-pelvis", "traditional", "Cross-legged seats are traditionally linked with the pelvic floor; symbolic only."],
    ],
  ),
  parighasana: t(
    [["obliques", "stretch"], ["lats", "stretch"], ["adductors", "stretch"], ["hamstrings", "stretch"], ["quads", "stabilize"], ["shoulders", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "The lifted arm and open side widen one side of the rib cage."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  samakonasana: t(
    [["adductors", "stretch"], ["hamstrings", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["deep-core", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["reproductive-pelvis", "traditional", "Deep hip opening is traditionally linked with the pelvic region; symbolic only."],
    ],
  ),
  siddhasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["lower-back", "stabilize"], ["deep-core", "stabilize"], ["pelvic-floor", "stabilize"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["brain-head", "mechanical", "Steady seated posture and slow breath train attention."],
      ["reproductive-pelvis", "traditional", "Seated meditation seats are traditionally linked with the pelvic floor and root center; symbolic only."],
    ],
  ),
  simhasana: t(
    [["neck", "strengthen"], ["chest", "stretch"], ["shoulders", "stabilize"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["deep-core", "stabilize"]],
    [
      ["throat", "mechanical", "The open mouth and strong exhale engage the throat and face; no thyroid claim."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["lungs-airways", "mechanical", "A clear exhale empties the lungs before the next slow breath."],
    ],
  ),
  "supta-padangusthasana": t(
    [["hamstrings", "stretch"], ["calves", "stretch"], ["glutes", "stretch"], ["hip-flexors", "stretch"], ["adductors", "stretch"], ["deep-core", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  svastikasana: t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["lower-back", "stabilize"], ["deep-core", "stabilize"], ["pelvic-floor", "stabilize"]],
    [
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
      ["lungs-airways", "mechanical", "Upright cross-legged posture lets the diaphragm move freely."],
      ["reproductive-pelvis", "traditional", "Seated poses are traditionally linked with the pelvic floor; symbolic only."],
    ],
  ),
  tittibhasana: t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["forearms-wrists", "strengthen"], ["deep-core", "strengthen"], ["hamstrings", "stretch"], ["adductors", "stretch"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["stomach", "mechanical", "The folded legs press the belly."],
      ["brain-head", "mechanical", "Balance with legs extended trains focus."],
    ],
  ),
  trivikramasana: t(
    [["hamstrings", "stretch"], ["hip-flexors", "stretch"], ["adductors", "stretch"], ["glutes", "stretch"], ["quads", "stabilize"], ["deep-core", "stabilize"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["brain-head", "mechanical", "Standing balance with a high leg trains focus."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "viparita-dandasana": t(
    [["chest", "stretch"], ["shoulders", "stretch"], ["upper-back", "strengthen"], ["upper-arms", "strengthen"], ["hip-flexors", "stretch"], ["quads", "stretch"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["brain-head", "mechanical", "The head-down arch increases pressure at the head."],
      ["lungs-airways", "mechanical", "The arched chest opens the front ribs."],
    ],
  ),
  "viparita-virabhadrasana": t(
    [["obliques", "stretch"], ["lats", "stretch"], ["chest", "stretch"], ["hip-flexors", "stretch"], ["quads", "strengthen"], ["glutes", "strengthen"]],
    [
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
      ["lungs-airways", "mechanical", "The lifted arm and gentle backbend open the chest."],
    ],
  ),
  vrischikasana: t(
    [["shoulders", "strengthen"], ["upper-arms", "strengthen"], ["deep-core", "strengthen"], ["upper-back", "strengthen"], ["chest", "stretch"], ["hip-flexors", "stretch"]],
    [
      ["eyes", "research", INVERTED_EYE_NOTE],
      ["brain-head", "mechanical", "Head-down balance increases pressure at the head."],
      ["heart-circulation", "research", MUSCLE_WORK_HEART_NOTE],
    ],
  ),
  // ---------- Kemetic Yoga ----------
  "pose-of-selkhet": t(
    [["shoulders", "stabilize"], ["upper-back", "stabilize"], ["chest", "stretch"], ["quads", "stabilize"], ["ankles-feet", "strengthen"]],
    [
      ["lungs-airways", "mechanical", "Standing tall with open arms lets the rib cage move with the breath."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "pose-of-ka": t(
    [["chest", "stretch"], ["shoulders", "stretch"], ["upper-back", "strengthen"], ["quads", "stabilize"], ["lower-back", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Open arms and a lifted chest stretch the front rib cage."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "pose-of-ausar": t(
    [["obliques", "stretch"], ["chest", "stretch"], ["shoulders", "stretch"], ["upper-back", "stretch"], ["lower-back", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "The gentle standing turn moves the rib cage around a tall spine."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "geb-pose": t(
    [["obliques", "stretch"], ["hip-rotators", "stretch"], ["glutes", "stretch"], ["lower-back", "stretch"], ["shoulders", "stretch"]],
    [
      ["stomach", "mechanical", "The seated twist gently presses and moves the belly."],
      ["intestines", "mechanical", "Movement in the abdomen is mechanical; no detox claim."],
      ["liver-gallbladder", "traditional", TWIST_LIVER_NOTE],
    ],
  ),
  "maat-pose": t(
    [["chest", "stretch"], ["shoulders", "stretch"], ["obliques", "stretch"], ["hip-rotators", "stretch"], ["adductors", "stretch"]],
    [
      ["lungs-airways", "mechanical", "Open arms and a tall seat let the front ribs widen."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "pose-of-immortality": t(
    [["hip-flexors", "stretch"], ["quads", "stretch"], ["glutes", "stretch"], ["obliques", "stretch"], ["shoulders", "stretch"]],
    [
      ["stomach", "mechanical", "The low lunge and gentle turn move the belly."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "pose-of-anpu": t(
    [["chest", "stretch"], ["shoulders", "stretch"], ["upper-back", "strengthen"], ["hip-flexors", "stretch"], ["quads", "stretch"], ["deep-core", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "Lifting one arm and opening the chest widens the front ribs."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
  "nefertem-lotus": t(
    [["hip-rotators", "stretch"], ["adductors", "stretch"], ["lower-back", "stabilize"], ["deep-core", "stabilize"]],
    [
      ["lungs-airways", "mechanical", "An upright cross-legged seat lets the belly and ribs move with the breath."],
      ["nervous-system", "research", SLOW_BREATH_HRV_NOTE],
    ],
  ),
};
