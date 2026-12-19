import "./styles.css";
import { CENTERS } from "./data/centers";
import { SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY } from "./data/sources";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { isSoundEnabled, playCue, setSoundEnabled, unlockAudio } from "./audio";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type PhaseKind = "inhale" | "hold-in" | "exhale" | "hold-out";

interface BreathPhase {
  kind: PhaseKind;
  seconds: number;
  label: string;
  hint: string;
  announce: string;
}

interface BreathPreset {
  id: string;
  name: string;
  counts: string;
  group: "pose" | "slow" | "pranayama";
  note: string;
  phases: BreathPhase[];
}

const inPhase = (
  seconds: number,
  label = "Breathe in",
  hint = "Let the breath come in softly through the nose.",
  announce = `Breathe in for ${seconds} seconds.`,
): BreathPhase => ({ kind: "inhale", seconds, label, hint, announce });

const outPhase = (
  seconds: number,
  label = "Breathe out",
  hint = "Let the breath leave slowly and softly.",
  announce = `Breathe out for ${seconds} seconds.`,
): BreathPhase => ({ kind: "exhale", seconds, label, hint, announce });

const holdInPhase = (
  seconds: number,
  label = "Hold gently",
  hint = "Stay soft at the top. Keep the hold short and easy. Breathe out sooner if you need to.",
  announce = `Hold gently for ${seconds} seconds. Breathe out sooner if you need to.`,
): BreathPhase => ({ kind: "hold-in", seconds, label, hint, announce });

const holdOutPhase = (
  seconds: number,
  label = "Hold out gently",
  hint = "Stay soft and still. Breathe in sooner if you need to.",
  announce = `Hold gently for ${seconds} seconds. Breathe in sooner if you need to.`,
): BreathPhase => ({ kind: "hold-out", seconds, label, hint, announce });

const SLOW_PRESETS: BreathPreset[] = [
  {
    id: "calm",
    name: "Calm",
    counts: "4 in / 6 out",
    group: "slow",
    note: "Calm: 4 in / 6 out. A soft inhale and a longer, easy exhale. About 6 breaths a minute. No holds.",
    phases: [inPhase(4), outPhase(6)],
  },
  {
    id: "gentle",
    name: "Gentle",
    counts: "3 in / 5 out",
    group: "slow",
    note: "Gentle: 3 in / 5 out. Shorter counts, if 4 in and 6 out feel too long. No holds.",
    phases: [inPhase(3), outPhase(5)],
  },
  {
    id: "even",
    name: "Even",
    counts: "4 in / 4 out",
    group: "slow",
    note: "Even: 4 in / 4 out. Equal, steady counts in and out. No holds.",
    phases: [inPhase(4), outPhase(4)],
  },
  {
    id: "long",
    name: "Long exhale",
    counts: "4 in / 8 out",
    group: "slow",
    note: "Long exhale: 4 in / 8 out. A slower exhale. Use it only if it feels comfortable. No holds.",
    phases: [inPhase(4), outPhase(8)],
  },
];

const PRANAYAMA_PRESETS: BreathPreset[] = [
  {
    id: "nadi-shodhana",
    name: "Nadi Shodhana",
    counts: "4 in / 2 hold / 6 out, each side",
    group: "pranayama",
    note: "Alternate nostril breathing (Nadi Shodhana), a traditional pranayama. Breathe in through one nostril, pause for a short, gentle hold, then breathe out through the other. Repeat on the other side. Keep the breath quiet and easy.",
    phases: [
      inPhase(
        4,
        "Breathe in (left)",
        "Close the right nostril gently with a finger or thumb. Breathe in softly through the left nostril.",
        "Breathe in through the left nostril for 4 seconds.",
      ),
      holdInPhase(2),
      outPhase(
        6,
        "Breathe out (right)",
        "Close the left nostril. Breathe out slowly through the right nostril.",
        "Breathe out through the right nostril for 6 seconds.",
      ),
      inPhase(
        4,
        "Breathe in (right)",
        "Close the left nostril gently with a finger or thumb. Breathe in softly through the right nostril.",
        "Breathe in through the right nostril for 4 seconds.",
      ),
      holdInPhase(2),
      outPhase(
        6,
        "Breathe out (left)",
        "Close the right nostril. Breathe out slowly through the left nostril.",
        "Breathe out through the left nostril for 6 seconds.",
      ),
    ],
  },
  {
    id: "ujjayi",
    name: "Ujjayi",
    counts: "4 in / 6 out",
    group: "pranayama",
    note: "Ujjayi (ocean breath), a traditional pranayama used in many Hatha and Vinyasa classes. Softly narrow the back of the throat and keep a quiet whisper. No hold in this timer.",
    phases: [
      inPhase(
        4,
        "Breathe in (ocean)",
        "Breathe in through the nose with a soft, slight narrowing in the throat.",
        "Breathe in with a soft ocean whisper for 4 seconds.",
      ),
      outPhase(
        6,
        "Breathe out (ocean)",
        "Breathe out slowly with a quiet ocean-like whisper. Keep it soft.",
        "Breathe out with a soft ocean whisper for 6 seconds.",
      ),
    ],
  },
  {
    id: "dirga",
    name: "Dirga",
    counts: "4 in / 6 out",
    group: "pranayama",
    note: "Dirga Pranayama (three-part breath), a traditional pranayama. Fill the belly, then the ribs, then the chest. No holds.",
    phases: [
      inPhase(
        4,
        "Breathe in (three parts)",
        "Breathe in slowly: fill the belly, then the ribs, then the chest.",
        "Breathe in for 4 seconds: belly, ribs, then chest.",
      ),
      outPhase(
        6,
        "Breathe out (soften)",
        "Breathe out softly: let the chest, ribs, and belly soften.",
        "Breathe out and soften for 6 seconds.",
      ),
    ],
  },
  {
    id: "bhramari",
    name: "Bhramari",
    counts: "4 in / 6 out hum",
    group: "pranayama",
    note: "Bhramari (humming bee breath), a traditional pranayama. Keep the hum soft and easy on the exhale. No holds.",
    phases: [
      inPhase(4, "Breathe in", "Breathe in softly through the nose. Keep the jaw and face easy."),
      outPhase(
        6,
        "Hum out",
        "Breathe out with a soft humming sound. Keep the hum gentle.",
        "Breathe out with a gentle hum for 6 seconds.",
      ),
    ],
  },
  {
    id: "kumbhaka",
    name: "Gentle hold",
    counts: "4 in / 2 hold / 6 out",
    group: "pranayama",
    note: "Antar kumbhaka, a traditional pause after the inhale. The hold is short (2 seconds), optional, and never forced. Breathe out sooner if you feel any strain.",
    phases: [inPhase(4), holdInPhase(2), outPhase(6)],
  },
  {
    id: "box",
    name: "Box breath",
    counts: "4 in / 4 hold / 4 out / 4 hold",
    group: "pranayama",
    note: "Box breathing: equal counts with a soft pause after the inhale and after the exhale. This is a modern pacing method, not classical pranayama. Keep the pauses easy and skip them if they feel uncomfortable.",
    phases: [inPhase(4), holdInPhase(4), outPhase(4), holdOutPhase(4)],
  },
];

const GROUP_ORDER: BreathPreset["group"][] = ["pose", "slow", "pranayama"];
const GROUP_LABELS: Record<BreathPreset["group"], string> = {
  pose: "Pose rhythm",
  slow: "Slow breathing paces (no holds)",
  pranayama: "Pranayama practices",
};

// A pose or sequence can link here with ?in=4&out=6 (and optional
// &holdIn=2&holdOut=2). Accept safe, slow counts and short gentle holds only.
function readPosePreset(): BreathPreset | null {
  const params = new URLSearchParams(window.location.search);
  const inhale = Number(params.get("in"));
  const exhale = Number(params.get("out"));
  const holdIn = Number(params.get("holdIn") ?? "0");
  const holdOut = Number(params.get("holdOut") ?? "0");
  const ok = (n: number): boolean => Number.isInteger(n) && n >= 2 && n <= 20;
  const holdOk = (n: number): boolean => Number.isInteger(n) && n >= 0 && n <= 6;
  if (!ok(inhale) || !ok(exhale) || !holdOk(holdIn) || !holdOk(holdOut)) return null;
  const phases: BreathPhase[] = [inPhase(inhale)];
  if (holdIn > 0) phases.push(holdInPhase(holdIn));
  phases.push(outPhase(exhale));
  if (holdOut > 0) phases.push(holdOutPhase(holdOut));
  const parts: string[] = [`${inhale} in`];
  if (holdIn > 0) parts.push(`${holdIn} hold`);
  parts.push(`${exhale} out`);
  if (holdOut > 0) parts.push(`${holdOut} hold out`);
  const hasHold = holdIn > 0 || holdOut > 0;
  return {
    id: "pose",
    name: "Pose rhythm",
    counts: parts.join(" / "),
    group: "pose",
    note: `Pose rhythm: ${parts.join(" / ")}. The breath rhythm from the practice you picked. ${
      hasHold ? "Includes a short, gentle hold. Keep it optional." : "No holds."
    }`,
    phases,
  };
}

const POSE_PRESET = readPosePreset();
const PRESETS: BreathPreset[] = [
  ...(POSE_PRESET ? [POSE_PRESET] : []),
  ...SLOW_PRESETS,
  ...PRANAYAMA_PRESETS,
];

interface PranayamaCard {
  presetId: string;
  title: string;
  english: string;
  label: string;
  labelClass: string;
  counts: string;
  body: string;
  how: string[];
  helps: string[];
  builds: string[];
  energy: string;
  research: string;
}

const PRANAYAMA_GUIDE: PranayamaCard[] = [
  {
    presetId: "nadi-shodhana",
    title: "Nadi Shodhana",
    english: "Alternate Nostril Breathing",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    counts: "4 in / 2 hold / 6 out, each side",
    body: "A traditional pranayama that breathes through one nostril at a time. The timer repeats both sides.",
    how: [
      "Sit comfortably. Use a finger or thumb to close one nostril gently.",
      "Breathe in through the open nostril for 4 seconds, hold softly for 2, then breathe out through the other nostril for 6.",
      "Change sides and repeat. Keep the breath quiet and easy. If the nose is blocked, breathe normally and skip this practice.",
    ],
    helps: [
      "Traditional aim: clearer thinking, steadier attention, and emotional balance before meditation or study.",
      "Commonly used when the mind feels scattered or pulled in two directions.",
      "The gentle count gives attention one simple task. Keep the breath soft and never force it.",
    ],
    builds: [
      "Attention and a steady count",
      "Emotional balance and patience",
      "Nostril awareness and a quiet breath",
    ],
    energy:
      "In yogic tradition, the two nostrils are linked with ida (cool, lunar) and pingala (warm, solar) nadis. Alternating sides is pictured as balancing these currents and settling prana along the central sushumna channel. This is a traditional symbolic map, not a measured energy system.",
    research:
      "Slow breathing near 6 breaths a minute is linked with higher heart rate variability and parasympathetic activity in lab studies. Small studies of alternate nostril breathing report modest effects on attention and blood pressure, but specific evidence is limited and mixed.",
  },
  {
    presetId: "ujjayi",
    title: "Ujjayi",
    english: "Ocean Breath",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    counts: "4 in / 6 out, no hold",
    body: "A soft, slightly narrowed throat breath with a quiet whisper. It is often used in Hatha and Vinyasa classes.",
    how: [
      "Breathe through the nose. Softly narrow the back of the throat, as if fogging a mirror.",
      "Keep a quiet ocean-like whisper on the inhale and exhale. The timer uses 4 in / 6 out and no hold.",
      "Keep the sound soft. Stop if the throat feels dry or strained.",
    ],
    helps: [
      "Traditional aim: steady focus and an even rhythm through a Hatha or Vinyasa practice.",
      "Commonly used to pace movement and keep attention on the breath.",
      "The soft sound gives the mind a simple point to return to.",
    ],
    builds: [
      "Breath rhythm and control",
      "Focus and stamina",
      "A calm, steady sound",
    ],
    energy:
      "In yogic tradition, the soft throat whisper is linked with vishuddha, the throat center, and with steadying prana through the upper body. It is pictured as gathering the breath and attention inward. Traditional / symbolic, not measured.",
    research:
      "Slow breathing with a longer exhale is linked with higher heart rate variability in lab studies. Evidence for Ujjayi specifically is limited. Keep the throat relaxed and never force the sound.",
  },
  {
    presetId: "dirga",
    title: "Dirga Pranayama",
    english: "Three-Part Breath",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    counts: "4 in / 6 out, no hold",
    body: "A slow breath that fills the belly, then the ribs, then the chest, and softens in reverse on the exhale.",
    how: [
      "Breathe in slowly through the nose in three parts: belly, then ribs, then chest.",
      "Breathe out softly in reverse: chest, ribs, then belly. The timer uses 4 in / 6 out and no hold.",
      "Follow only as much as feels comfortable. The count is a guide, not a target.",
    ],
    helps: [
      "Traditional aim: a fuller, calmer breath and steady body awareness.",
      "Commonly used to slow down and reconnect with the body before meditation.",
      "Good for learning to notice where the breath moves.",
    ],
    builds: [
      "Body awareness",
      "A fuller, slower breath",
      "Concentration and calm",
    ],
    energy:
      "In yogic tradition, filling belly, ribs, and chest is pictured as drawing prana through the whole torso and grounding the lower centers while opening the heart center. Traditional / symbolic, not measured.",
    research:
      "Slow breathing near 6 breaths a minute is linked with higher heart rate variability and parasympathetic activity in lab studies. Evidence for three-part breath specifically is limited.",
  },
  {
    presetId: "bhramari",
    title: "Bhramari",
    english: "Humming Bee Breath",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    counts: "4 in / 6 out with a soft hum",
    body: "A soft humming sound on the exhale. Keep the hum gentle and stop if it feels straining.",
    how: [
      "Breathe in softly through the nose. Keep the jaw and face easy.",
      "Breathe out with a soft humming sound, like a bee. Keep the hum gentle and steady for 6 seconds.",
      "The timer uses 4 in / 6 out hum and no hold. Stop if the hum feels straining.",
    ],
    helps: [
      "Traditional aim: calm, inward focus, and release of tension before rest or meditation.",
      "Commonly used when the mind is busy or the body feels tight.",
      "The hum gives the exhale a clear, steady shape.",
    ],
    builds: [
      "Calm and inward focus",
      "Emotional balance",
      "A long, steady exhale",
    ],
    energy:
      "In yogic tradition, the humming bee sound is linked with the crown and third-eye centers. It is used to draw attention inward and quiet the mind. Traditional / symbolic, not measured.",
    research:
      "Humming may support calm and heart-rate variability in small studies, but evidence for Bhramari specifically is limited. Slow exhalation is the clearest general finding. Keep the hum soft and stop if it feels straining.",
  },
  {
    presetId: "kumbhaka",
    title: "Gentle Hold",
    english: "Antar Kumbhaka",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    counts: "4 in / 2 hold / 6 out",
    body: "Kumbhaka means breath retention. Here it is a short 2-second pause after the inhale only. Holds are optional and never forced.",
    how: [
      "Breathe in through the nose for 4 seconds. Pause softly at the top for 2 seconds. Breathe out for 6 seconds.",
      "The hold is short and optional. Never force it or squeeze the breath in.",
      "Breathe out sooner if you feel any strain, dizziness, or anxiety.",
    ],
    helps: [
      "Traditional aim: steadiness, focus, and a sense of containment.",
      "Commonly used as a gentle pause to steady attention after the inhale.",
      "Not for everyone. Skip holds if you are pregnant or have a heart, breathing, eye, or seizure condition, or a history of fainting or panic.",
    ],
    builds: [
      "Steadiness and focus",
      "Comfort with stillness",
      "Awareness of breath pauses",
    ],
    energy:
      "In classical Hatha teaching, kumbhaka is pictured as holding prana and steadying the central channel. The hold here is a short traditional practice, not a medical treatment. Traditional / symbolic, not measured.",
    research:
      "Evidence for breath holds is limited. Holds can cause dizziness, lightheadedness, or fainting and are not safe for everyone. The hold is optional and short; breathe normally if you skip it.",
  },
  {
    presetId: "box",
    title: "Box Breathing",
    english: "Equal counts with pauses",
    label: "Modern technique",
    labelClass: "badge-diff",
    counts: "4 in / 4 hold / 4 out / 4 hold",
    body: "Equal counts with a pause after the inhale and after the exhale. It is a modern pacing method, not classical pranayama.",
    how: [
      "Breathe in for 4 seconds, hold softly for 4, breathe out for 4, and hold softly for 4.",
      "Keep the counts even and the pauses easy. The timer follows 4-4-4-4.",
      "This is a modern pacing method, not classical pranayama. Skip the pauses if they feel uncomfortable.",
    ],
    helps: [
      "Modern aim: steady focus under stress and a simple count to anchor attention.",
      "Commonly used when you want a clear, even rhythm for focus or a pause before a task.",
      "Keep it gentle. It is not a test and not a treatment.",
    ],
    builds: [
      "Focus under stress",
      "Rhythm and self-regulation",
      "A steady count",
    ],
    energy:
      "Box breathing is a modern pacing method. It has no classical chakra or nadi map. Any energy framing is symbolic, not a measured finding.",
    research:
      "Box breathing has less direct research than slow breathing generally. Slow paced breathing is linked with higher heart rate variability in lab studies, but evidence for this specific 4-4-4-4 pattern is limited.",
  },
];

interface BandhaCard {
  title: string;
  english: string;
  label: string;
  labelClass: string;
  form: string;
  body: string;
  how: string[];
  helps: string[];
  builds: string[];
  energy: string;
  research: string;
}

const BANDHAS_GUIDE: BandhaCard[] = [
  {
    title: "Mula Bandha",
    english: "Root Lock",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "A soft lift, held for a few easy breaths",
    body: "A gentle lift of the pelvic floor, like stopping the flow of urine, but softer. It is the most widely taught lock.",
    how: [
      "Sit or stand comfortably. Breathe normally at first.",
      "Gently lift the pelvic floor, as if you were stopping urine, but softer. Keep the belly, thighs, and jaw easy.",
      "Hold the soft lift for a few easy breaths, then release. Do not squeeze hard. Stop if you feel strain.",
    ],
    helps: [
      "Traditional aim: steadiness, grounding, and gathering attention at the base of the body.",
      "Commonly paired with seated breathing, standing poses, and gentle holds.",
      "The muscle action is close to a pelvic floor lift. Pelvic floor training has evidence for bladder control and pelvic support, but that research is about the muscle, not about bandhas as a spiritual practice.",
    ],
    builds: [
      "Pelvic floor awareness",
      "Grounded, steady attention",
      "Body awareness at the base of the torso",
    ],
    energy:
      "In yogic tradition, Mula Bandha is linked with muladhara (the Root center) and with apana, the downward-moving air. The lock is pictured as turning apana upward to join prana, steadying the base of the central channel. Traditional / symbolic, not measured.",
    research:
      "No good studies show that bandhas move energy or treat disease. The gentle lift is close to pelvic floor training, which has evidence for incontinence and pelvic support. Learn the lift from a qualified teacher or pelvic floor physiotherapist if you are unsure. Do not squeeze hard, and talk to a doctor first if you are pregnant.",
  },
  {
    title: "Uddiyana Bandha",
    english: "Upward Lock",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "Brief hold on an empty exhale (advanced)",
    body: "A lock made after a breath out, with the breath held out. You draw the belly in and up under the ribs. This is an advanced practice.",
    how: [
      "Do this lock only after breathing out, with the breath held out. Never do it on an inhale or on a full breath.",
      "Empty the lungs softly. Hold the breath out gently. Draw the navel in and up toward the ribs, then soften.",
      "Release the belly first, then breathe in. Keep the hold brief. Do not push or strain. Learn it in person from a qualified teacher first.",
    ],
    helps: [
      "Traditional aim: kindling the digestive fire, strengthening the core, and lifting energy upward.",
      "Commonly used to build control of the abdominal muscles and to prepare for longer breath holds.",
      "The app does not time this lock. It raises pressure in the belly and chest, so beginners should not push it.",
    ],
    builds: [
      "Abdominal awareness and control",
      "Steadiness with breath holds (advanced)",
      "Gentle core strength",
    ],
    energy:
      "In yogic tradition, Uddiyana means to fly up. It is shown as lifting prana upward through the torso, linked with manipura (the solar plexus center) and the fire of digestion. Traditional / symbolic, not measured.",
    research:
      "There is little research on Uddiyana Bandha itself. Breath holds and raised abdominal pressure can raise blood pressure and cause dizziness or fainting. Skip it if you are pregnant, have high blood pressure, heart problems, a hernia, an eye condition, or recent abdominal surgery. Learn it in person from a qualified teacher.",
  },
  {
    title: "Jalandhara Bandha",
    english: "Throat Lock",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "Light chin drop during a gentle hold",
    body: "A gentle chin drop toward the chest during a breath hold, with the shoulders soft.",
    how: [
      "Sit comfortably with a tall spine. Breathe in or out gently.",
      "During the gentle hold, lower the chin toward the notch at the base of the throat, without pulling the head down hard. Keep the shoulders soft.",
      "Lift the chin before you breathe normally again. Do not force the neck.",
    ],
    helps: [
      "Traditional aim: sealing the throat, calming the mind, and steadying the breath.",
      "Commonly used during gentle breath holds and to keep attention from scattering upward.",
      "Done softly, the chin drop slows the breath and relaxes the jaw and neck.",
    ],
    builds: [
      "Neck and jaw awareness",
      "Focus and steadiness during holds",
      "A calm, still posture",
    ],
    energy:
      "In yogic tradition, Jalandhara Bandha is linked with vishuddha (the throat center). It is pictured as locking the upper opening so prana does not escape upward, and as steadying the head and neck. Traditional / symbolic, not measured.",
    research:
      "Little direct research exists on Jalandhara Bandha. The chin drop and breath hold raise pressure in the head and neck a little. Skip it if you have high blood pressure, glaucoma, a heart condition, or a neck injury, unless a doctor or qualified teacher says it is safe. Keep the chin drop light.",
  },
  {
    title: "Maha Bandha",
    english: "Great Lock",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "All three locks, on a held-out breath (advanced)",
    body: "The great lock combines Mula, Uddiyana, and Jalandhara on one gentle breath out. It is an advanced practice.",
    how: [
      "Breathe out softly. Hold the breath out.",
      "Apply Jalandhara (chin drop) and Mula (pelvic lift), then Uddiyana (belly lifts in and up). Keep each one light.",
      "Release in reverse: belly, pelvic floor, chin. Breathe in normally. The full practice needs a teacher. The app does not time it.",
    ],
    helps: [
      "Traditional aim: combining the three locks to gather and steady prana in one practice.",
      "Traditionally said to build focus, steadiness, and control of the breath.",
      "It is an advanced practice. It is not for beginners, during pregnancy or illness, or without a teacher.",
    ],
    builds: [
      "Advanced breath and lock control",
      "Focus and steadiness (traditional aim)",
      "Skill in the three separate locks first",
    ],
    energy:
      "In yogic tradition, Maha Bandha is shown as uniting apana and prana and drawing them into the central sushumna channel. It is called the great seal of Hatha yoga. Traditional / symbolic, not measured.",
    research:
      "No good research shows the benefit of Maha Bandha as a combined lock. It includes breath holds and raised pressure in the belly, chest, and head. Learn it in person from a qualified teacher. Skip it if you are pregnant or have high blood pressure, a heart, eye, hernia, or breathing condition.",
  },
];

const PRANAYAMA_IDS = new Set(PRANAYAMA_PRESETS.map((p) => p.id));

const requestedPreset = new URLSearchParams(window.location.search).get("preset");
let current: BreathPreset = PRESETS.find((p) => p.id === requestedPreset) ?? PRESETS[0];
let started = false;
let playing = false;
let elapsedMs = 0;
let lastNow = performance.now();
let lastLive = "";
let soundOn = isSoundEnabled();
let lastAudioKey = "";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Symbolic energy diagram (synchronised with the breath) ----------

const SVG_NS = "http://www.w3.org/2000/svg";
const BASE: [number, number] = [96, 282];
const CROWN: [number, number] = [96, 66];

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function spinePoint(t: number): [number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [BASE[0] + (CROWN[0] - BASE[0]) * u, BASE[1] + (CROWN[1] - BASE[1]) * u];
}

function buildEnergyDiagram(svg: SVGSVGElement): void {
  svg.setAttribute("viewBox", "0 0 192 330");
  svg.replaceChildren();

  const g = svgEl("g", {
    class: "body-outline",
    fill: "none",
    stroke: "#c7c7d4",
    "stroke-width": 7,
    "stroke-linecap": "round",
    opacity: 0.95,
  });
  g.appendChild(svgEl("circle", { cx: 96, cy: 40, r: 22 }));
  g.appendChild(svgEl("path", { d: "M96 62 L96 78" }));
  g.appendChild(svgEl("path", { d: "M96 78 C72 80 66 114 70 154 C74 196 74 220 76 250 L116 250 C118 220 118 196 122 154 C126 114 120 80 96 78" }));
  g.appendChild(svgEl("path", { d: "M72 94 L48 162" }));
  g.appendChild(svgEl("path", { d: "M120 94 L144 162" }));
  g.appendChild(svgEl("path", { d: "M82 250 L74 310" }));
  g.appendChild(svgEl("path", { d: "M110 250 L118 310" }));
  svg.appendChild(g);

  // Central channel (spine line), dashed.
  svg.appendChild(
    svgEl("line", {
      x1: BASE[0], y1: BASE[1], x2: CROWN[0], y2: CROWN[1],
      stroke: "#8a86a8", "stroke-width": 2.5, "stroke-dasharray": "6 6",
    }),
  );

  // Seven chakras along the central channel.
  for (const c of CENTERS) {
    const [x, y] = spinePoint(c.spineAnchor);
    const gNode = svgEl("g", {});
    const title = svgEl("title", {});
    title.textContent = `${c.english} (${c.sanskrit}) — traditional / symbolic`;
    gNode.appendChild(title);
    gNode.appendChild(
      svgEl("circle", {
        cx: x, cy: y, r: 5,
        fill: `hsl(${c.hue} 75% 55%)`,
        stroke: "rgba(255,255,255,0.95)",
        "stroke-width": 1.5,
      }),
    );
    svg.appendChild(gNode);
  }

  // Gold dot: symbolic energy movement, paced by the breath.
  const [x0, y0] = spinePoint(0.5);
  svg.appendChild(
    svgEl("circle", {
      id: "energy-dot",
      cx: x0, cy: y0, r: 7,
      fill: "#ffd56b",
      stroke: "#8a6d1a",
      "stroke-width": 1.5,
      "pointer-events": "none",
      "aria-hidden": "true",
    }),
  );
}

function setEnergyDot(t: number): void {
  const el = document.getElementById("energy-dot");
  if (!el) return;
  const [x, y] = spinePoint(t);
  el.setAttribute("cx", x.toFixed(1));
  el.setAttribute("cy", y.toFixed(1));
}

// ---------- Breath timing ----------

const smooth = (t: number): number => t * t * (3 - 2 * t);

interface PhaseInfo {
  phase: BreathPhase;
  elapsedMs: number;
  durationMs: number;
  progress: number;
  index: number;
}

function cycleMs(): number {
  return current.phases.reduce((sum, p) => sum + p.seconds * 1000, 0);
}

function phaseInfo(): PhaseInfo {
  const total = cycleMs();
  const p = total > 0 ? elapsedMs % total : 0;
  let acc = 0;
  for (let i = 0; i < current.phases.length; i++) {
    const phase = current.phases[i];
    const dur = phase.seconds * 1000;
    if (p < acc + dur) {
      return {
        phase,
        elapsedMs: p - acc,
        durationMs: dur,
        progress: dur > 0 ? (p - acc) / dur : 1,
        index: i,
      };
    }
    acc += dur;
  }
  const last = current.phases[current.phases.length - 1];
  return {
    phase: last,
    elapsedMs: last.seconds * 1000,
    durationMs: last.seconds * 1000,
    progress: 1,
    index: current.phases.length - 1,
  };
}

function breathAudioKey(info: PhaseInfo): string {
  return `${current.id}|${info.index}|${info.phase.kind}|${info.phase.label}`;
}

function maybePlayBreathCue(): void {
  if (!playing) return;
  const info = phaseInfo();
  const key = breathAudioKey(info);
  if (key === lastAudioKey) return;
  lastAudioKey = key;
  playCue(info.phase.kind);
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function announce(text: string): void {
  if (text === lastLive) return;
  lastLive = text;
  const el = document.getElementById("breath-live");
  if (el) el.textContent = text;
}

function updateFrame(): void {
  const orb = document.getElementById("pacer-orb") as HTMLElement | null;
  if (!orb) return;

  if (!started) {
    setText("breath-phase", "Ready");
    setText("breath-count", "—");
    setText(
      "breath-hint",
      `${current.name} (${current.counts}). Press Start when you are ready. Breathe at your own pace.`,
    );
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    setEnergyDot(0.5);
    announce(`Ready. ${current.name}. ${current.counts}.`);
    return;
  }

  const info = phaseInfo();
  const ph = info.phase;
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));
  const kindClass =
    ph.kind === "inhale" ? "is-inhale" : ph.kind === "exhale" ? "is-exhale" : "is-hold";

  setText("breath-phase", playing ? ph.label : "Paused");
  setText("breath-count", String(remaining));
  setText(
    "breath-hint",
    playing ? ph.hint : "Paused. Press Resume to continue when you are ready.",
  );
  orb.className = `pacer-orb ${kindClass}`;

  if (!reduced.matches) {
    const eased = smooth(info.progress);
    let scale = 1;
    let dotT = 0.5;
    if (ph.kind === "inhale") {
      scale = 0.64 + 0.36 * eased;
      dotT = eased;
    } else if (ph.kind === "hold-in") {
      scale = 1;
      dotT = 1;
    } else if (ph.kind === "exhale") {
      scale = 1 - 0.36 * eased;
      dotT = 1 - eased;
    } else {
      scale = 0.64;
      dotT = 0;
    }
    orb.style.setProperty("--pacer-scale", scale.toFixed(3));
    // Inhale: the gold dot rises along the central channel. Hold: it rests.
    // Exhale: it settles back down. Hold out: it rests at the base.
    setEnergyDot(dotT);
  }

  announce(playing ? ph.announce : "Paused. Press Resume to continue.");
}

function updatePlayUi(): void {
  const btn = document.getElementById("breath-toggle");
  if (btn) btn.textContent = playing ? "Pause" : started ? "Resume" : "Start";
}

function updateReducedNote(): void {
  const note = document.getElementById("reduced-note");
  if (note) note.hidden = !reduced.matches;
}

function resetGuide(): void {
  started = false;
  playing = false;
  elapsedMs = 0;
  lastNow = performance.now();
  lastLive = "";
  lastAudioKey = "";
  updatePlayUi();
  updateFrame();
}

function selectPreset(preset: BreathPreset): void {
  current = preset;
  document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.preset === preset.id));
  });
  const note = document.getElementById("pattern-note");
  if (note) note.textContent = preset.note;
  resetGuide();
}

function render(): void {
  const app = document.getElementById("app")!;

  const presetButton = (p: BreathPreset): string =>
    `<button type="button" data-preset="${esc(p.id)}" aria-pressed="${p.id === current.id}">` +
    `<span class="preset-name">${esc(p.name)}</span>` +
    `<span class="preset-counts">${esc(p.counts)}</span></button>`;

  const patternGroups = GROUP_ORDER.map((group) => {
    const list = PRESETS.filter((p) => p.group === group);
    if (list.length === 0) return "";
    return `<div class="pattern-group">
      <h3 class="pattern-group-title">${esc(GROUP_LABELS[group])}</h3>
      <div class="pattern-row" role="group" aria-label="${esc(GROUP_LABELS[group])}">${list.map(presetButton).join("")}</div>
    </div>`;
  }).join("");

  const list = (items: string[]): string => `<ul class="plain small">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const pranayamaCards = PRANAYAMA_GUIDE.map(
    (card) => `
      <article class="pranayama-card">
        <div class="pranayama-card-head">
          <h3>${esc(card.title)} <span class="muted">(${esc(card.english)})</span></h3>
          <span class="badge ${card.labelClass}">${esc(card.label)}</span>
        </div>
        <p class="small"><strong>Counts:</strong> ${esc(card.counts)}</p>
        <p class="small">${esc(card.body)}</p>
        <h4>How it works</h4>
        ${list(card.how)}
        <h4>What it may help with</h4>
        ${list(card.helps)}
        <h4>What it builds</h4>
        ${list(card.builds)}
        <div class="pranayama-energy">
          <h4>Chakra and energy alignment <span class="badge badge-traditional">Traditional / symbolic</span></h4>
          <p class="small">${esc(card.energy)}</p>
        </div>
        <p class="muted small"><strong>Research note:</strong> ${esc(card.research)}</p>
        <button type="button" data-preset-jump="${esc(card.presetId)}">Use this timer</button>
      </article>`,
  ).join("");

  const bandhaCards = BANDHAS_GUIDE.map(
    (card) => `
      <article class="pranayama-card">
        <div class="pranayama-card-head">
          <h3>${esc(card.title)} <span class="muted">(${esc(card.english)})</span></h3>
          <span class="badge ${card.labelClass}">${esc(card.label)}</span>
        </div>
        <p class="small"><strong>Form:</strong> ${esc(card.form)}</p>
        <p class="small">${esc(card.body)}</p>
        <h4>How it works</h4>
        ${list(card.how)}
        <h4>What tradition says it helps with</h4>
        ${list(card.helps)}
        <h4>What it may build</h4>
        ${list(card.builds)}
        <div class="pranayama-energy">
          <h4>Chakra and energy alignment <span class="badge badge-traditional">Traditional / symbolic</span></h4>
          <p class="small">${esc(card.energy)}</p>
        </div>
        <p class="muted small"><strong>Research note:</strong> ${esc(card.research)}</p>
      </article>`,
  ).join("");

  app.innerHTML = `
    <a class="skip" href="#breath-guide">Skip to breath guide</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/breath.html" aria-current="page">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Breathwork and Pranayama — A simple visual breathing guide</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Follow the circle: it grows as you breathe in, holds steady during a gentle hold, and softens as you
        breathe out. The words and the count guide you, so you can match only as much as feels comfortable.
        Crystal bowl chimes mark each phase, so you can follow with your eyes closed. The slow paces use no
        holds. The pranayama practices add short, optional holds and traditional techniques. No fast breathing.
      </p>
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Breathe at your own pace. Breath holds are
      optional: keep them short and gentle and never force or strain. Breathe normally and stop if you feel dizzy,
      lightheaded, anxious, chest pressure, or short of breath. Talk to a doctor first if you are pregnant, have high
      or low blood pressure, a heart, breathing, eye, or seizure condition, or a history of fainting or panic.
      Fast breathing is not included.</p>
    </section>

    <section id="breath-guide" class="breath-layout" aria-label="Visual breathing guide">
      <div class="diagram-panel breath-panel">
        <h2>Follow the circle</h2>
        <div class="pattern-groups">${patternGroups}</div>
        <p id="pattern-note" class="muted small pattern-note">${esc(current.note)}</p>

        <div class="pacer-stage" aria-hidden="true">
          <div class="pacer-orb is-idle" id="pacer-orb"></div>
          <div class="pacer-readout">
            <div class="breath-phase" id="breath-phase">Ready</div>
            <div class="breath-count" id="breath-count">—</div>
          </div>
        </div>

        <div class="breath-controls">
          <button type="button" id="breath-toggle">Start</button>
          <button type="button" id="breath-reset">Reset</button>
        </div>
        <div class="sound-row">
          <label class="sound-toggle"><input type="checkbox" id="breath-sound-toggle"${soundOn ? " checked" : ""} /> <span>Sound cues</span></label>
          <button type="button" id="breath-sound-test" class="small-btn">Test chime</button>
        </div>
        <p class="muted small sound-legend">Crystal bowl chimes: Breathe in = bright bowl · Hold = soft short bowl · Breathe out = low, long bowl. Turn Sound cues off to mute.</p>
        <p id="breath-hint" class="breath-hint">Press Start when you are ready. Breathe at your own pace.</p>
        <p id="breath-live" class="sr-only" aria-live="polite"></p>
        <p id="reduced-note" class="muted small" hidden>
          Reduced motion is on. The circle and dot stay still; follow the words and the count instead.
        </p>
      </div>

      <div class="explain-panel breath-side">
        <h2>Energy and the breath <span class="badge badge-traditional">Traditional / symbolic</span></h2>
        <div class="breath-energy-wrap">
          <svg id="breath-energy" role="img" aria-label="Symbolic body diagram: seven chakra centers along the spine, with a gold dot that rises on the inhale, rests at the crown during a gentle hold, and settles down on the exhale. Traditional and symbolic, not anatomy."></svg>
          <p class="small">
            In yogic tradition, energy is pictured rising along the central channel on the inhale,
            resting at the crown during a gentle hold, and settling down on the exhale. Prana is also
            pictured moving with the breath. The gold dot follows the same breath cycle as the circle.
            This is a symbolic map, not a measured finding.
          </p>
        </div>
        <p class="muted small">With reduced motion on, the circle and dot rest still. The words and count still guide each phase.</p>

        <h3>If matching the circle is hard</h3>
        <ul class="plain small">
          <li>Breathe at your own pace. Matching the circle is optional.</li>
          <li>Follow only the words or the count if the moving circle distracts you.</li>
          <li>Listen for the chimes: bright bowl for breathe in, soft short bowl for a hold, low long bowl for breathe out.</li>
          <li>Choose a shorter no-hold pace (Gentle 3 in / 5 out) if holds feel hard.</li>
          <li>Holds are optional. Breathe out or in sooner, or choose a no-hold pace, if you feel strain or discomfort. Never force a breath.</li>
          <li>Press Pause at any time and return to normal breathing if you feel uncomfortable.</li>
        </ul>
        <p class="small">
          <a href="/poses.html">Pose cards</a> · <a href="/">Pose table</a> ·
          <a href="/practice.html">Guided practice</a> ·
          <a href="/meditation.html">Guided meditation</a> ·
          <a href="/journey.html">Energy journey</a> · <a href="/channels.html">Body &amp; channels</a>
        </p>
      </div>
    </section>

    <section id="pranayama" class="panel pranayama-panel" aria-label="Pranayama guide">
      <div class="pranayama-head">
        <h2>Pranayama — traditional breath practices <span class="badge badge-traditional">Traditional practice</span></h2>
        <p>
          Pranayama is the yogic practice of guiding the breath. It comes from Indian traditions, and classical
          texts describe kumbhaka (breath retention) as part of the practice. The versions here use simple
          counts and are educational only. They are not a teacher training and do not replace a qualified teacher.
        </p>
      </div>
      <div class="pranayama-summary">
        <div>
          <h3>How breath practices work</h3>
          <p class="small">Pranayama guides the breath through slow counts, nasal breathing, soft holds, sound, or alternate nostrils. Slow breathing near 6 breaths a minute is linked with higher heart rate variability and a shift toward parasympathetic ("rest and digest") activity in lab studies. Specific techniques and holds have less research.</p>
        </div>
        <div>
          <h3>Clarity and focus</h3>
          <p class="small">A steady count and a simple sound give attention one place to rest. Traditional practices use alternate nostrils, an ocean whisper, or even counts to train attention and steady the mind.</p>
        </div>
        <div>
          <h3>Emotional balance</h3>
          <p class="small">A slower breath with a longer exhale is linked with calmer arousal in lab studies. Pairing the breath with soft shoulders and an easy pace may help you settle. It is a practice aid, not a treatment.</p>
        </div>
        <div>
          <h3>Chakra and energy alignment <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <p class="small">In yogic tradition, breath is pictured moving prana through the nadis and chakras. Each technique has a symbolic focus: balancing ida and pingala, steadying the throat, filling the torso, drawing inward, or resting in the central channel. This is a traditional map, not a measured finding. Meridians are a traditional model, not a measured anatomical structure. Research is shown beside them below.</p>
        </div>
      </div>
      <div class="pranayama-grid">${pranayamaCards}</div>
      <section class="safety compact holds-note" role="note" aria-label="Breath hold safety">
        <p><strong>About breath holds (kumbhaka):</strong> Holds are optional. Keep them short and gentle, and never
        force or strain. Skip the holds and choose a no-hold pace if you feel dizzy, anxious, or short of breath,
        or if you are pregnant or have a heart, breathing, eye, or seizure condition. Talk to a doctor first if you
        are unsure.</p>
      </section>
      <p class="small muted">
        Research note: slow breathing at about 6 breaths a minute has the clearest evidence for raising heart rate
        variability and shifting toward parasympathetic ("rest and digest") activity in lab studies. Evidence for
        specific pranayama techniques and for breath holds is more limited and varies by person. These practices
        are a practice aid, not a treatment.
      </p>
    </section>

    <section id="bandhas" class="panel pranayama-panel bandhas-panel" aria-label="Bandhas guide">
      <div class="pranayama-head">
        <h2>Bandhas — traditional locks <span class="badge badge-traditional">Traditional practice</span></h2>
        <p>
          Bandhas are the yogic locks, from Indian Hatha traditions. They pair a gentle muscle hold with a breath
          hold. The app does not time these locks. This guide explains them so you can learn safely with a
          qualified teacher. It is educational only and not a teacher training.
        </p>
      </div>
      <div class="pranayama-summary">
        <div>
          <h3>How locks work</h3>
          <p class="small">A bandha (lock) pairs a gentle muscle hold with a breath hold. Classical Hatha texts (for example the Hatha Yoga Pradipika and Gheranda Samhita) describe locks as ways to gather breath and energy. In modern terms, they are muscle actions done with the breath, and the breath holds change pressure in the body.</p>
        </div>
        <div>
          <h3>Clarity, focus, and emotional balance</h3>
          <p class="small">Tradition says locks steady attention, build focus, and calm the mind, especially when paired with slow breathing. The app does not promise these results. The clearest modern evidence is for pelvic floor training (close to Mula Bandha) for bladder control and pelvic support. Breath holds have real effects on heart rate and blood pressure, which is also why they can be risky.</p>
        </div>
        <div>
          <h3>The wider family of locks</h3>
          <p class="small">The Gheranda Samhita names four practices: Maha Mudra, Maha Bandha, Maha Vedha, and Uddiyana. Later traditions name more locks and give them claims such as stopping poison, moving elemental energies, or reversing blood flow. These are traditional or symbolic claims. No measured evidence supports them. Do not try to reverse blood flow or force a lock.</p>
        </div>
        <div>
          <h3>Chakra and energy alignment <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <p class="small">In yogic tradition, locks are pictured as directing prana through the nadis and chakras. Mula Bandha is linked with the Root center, Uddiyana with the solar plexus, Jalandhara with the throat, and Maha Bandha with the central sushumna channel. This is a traditional map, not a measured finding. Meridians are a traditional model, not a measured anatomical structure. Research is shown beside them below.</p>
        </div>
      </div>
      <div class="pranayama-grid">${bandhaCards}</div>
      <section class="safety compact holds-note" role="note" aria-label="Bandha safety">
        <p><strong>About bandhas and safety:</strong> Locks are advanced practices for most people. Learn them in
        person from a qualified teacher. Never force a hold or squeeze hard. Skip bandhas if you are pregnant or
        have high or low blood pressure, a heart, breathing, eye, or seizure condition, a hernia, recent surgery,
        or a history of fainting or panic. Talk to a doctor first if you are unsure.</p>
      </section>
      <p class="small muted">
        Research note: no high-quality study shows that bandhas move energy, reverse blood flow, or cure disease.
        Pelvic floor training (close to Mula Bandha) has evidence for bladder control and pelvic support. Breath
        holds have real effects on heart rate and blood pressure, and can cause dizziness or fainting. These
        practices are a practice aid, not a treatment. <a href="/channels.html#research-findings">Read the cited research notes</a>.
      </p>
    </section>

    <section class="panel" aria-label="What research says about slow breathing and meridians">
      <div>
        <h2>What research says about slow breathing <span class="badge badge-well-studied">Well-studied</span></h2>
        <p>
          Slow breathing at about 6 breaths a minute (for example, 4 seconds in and 6 seconds out) is linked
          with higher heart rate variability and a shift toward parasympathetic ("rest and digest") activity
          in lab studies. Effect size varies from person to person.
        </p>
        <p class="muted small">
          Sources: ${esc(SLOW_BREATHING_AUTONOMIC)}; ${esc(SLOW_BREATHING_PHYSIOLOGY)}.
        </p>
        <p class="small">
          Slow breathing is a practice aid, not a treatment or cure. The count is a guide, not a target.
          This app does not replace a teacher, doctor, or therapist.
        </p>
      </div>
      <div>
        <h2>Meridians, tradition, and research</h2>
        <p><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> They come from Chinese medicine. We show them as symbolic maps
        and place current research findings beside them.</p>
        <p class="small muted">Current evidence: no high-quality study shows meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019). <a href="/channels.html#research-findings">Read the cited research notes in the Body &amp; channels guide</a>.</p>
      </div>
    </section>

    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, pranayama, nadis, chakras, and the idea of channels that carry energy come from Indian traditions.
        Meridian and acupoint theory comes from Chinese medicine. We credit both openly and do not claim to represent
        any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). This is a non-commercial, open-benefit project.</p>
    </footer>
  `;

  const svg = document.getElementById("breath-energy") as unknown as SVGSVGElement;
  buildEnergyDiagram(svg);

  document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
      if (preset) selectPreset(preset);
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-preset-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS.find((p) => p.id === btn.dataset.presetJump);
      if (!preset) return;
      selectPreset(preset);
      document.getElementById("breath-guide")?.scrollIntoView({
        behavior: reduced.matches ? "auto" : "smooth",
        block: "start",
      });
      document.getElementById("breath-toggle")?.focus({ preventScroll: true });
    });
  });

  document.getElementById("breath-toggle")!.addEventListener("click", () => {
    if (!started) {
      started = true;
      elapsedMs = 0;
    }
    playing = !playing;
    if (playing) {
      lastNow = performance.now();
      lastAudioKey = "";
      if (soundOn) {
        unlockAudio();
        const info = phaseInfo();
        playCue(info.phase.kind);
        lastAudioKey = breathAudioKey(info);
      }
    } else {
      lastAudioKey = "";
    }
    updatePlayUi();
    updateFrame();
  });

  document.getElementById("breath-reset")!.addEventListener("click", resetGuide);

  const soundToggle = document.getElementById("breath-sound-toggle") as HTMLInputElement | null;
  if (soundToggle) {
    soundToggle.checked = soundOn;
    soundToggle.addEventListener("change", () => {
      soundOn = soundToggle.checked;
      setSoundEnabled(soundOn);
      if (soundOn) {
        unlockAudio();
        lastAudioKey = "";
      }
    });
  }
  document.getElementById("breath-sound-test")?.addEventListener("click", () => {
    if (!soundOn) return;
    unlockAudio();
    playCue("test");
  });

  reduced.addEventListener("change", () => {
    updateReducedNote();
    updateFrame();
  });

  updateReducedNote();
  resetGuide();
  lastNow = performance.now();
  requestAnimationFrame(function loop(now: number) {
    const dt = Math.min(now - lastNow, 100);
    lastNow = now;
    if (playing) elapsedMs += dt;
    maybePlayBreathCue();
    updateFrame();
    requestAnimationFrame(loop);
  });
}

render();
