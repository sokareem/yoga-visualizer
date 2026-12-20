import type { AimId, BreathPhaseSeconds, MeditationId, ThemeId } from "./types";
import {
  INTEROCEPTION_REVIEW,
  MEDITATION_ADVERSE_EVENTS,
  SLOW_BREATHING_AUTONOMIC,
  SLOW_BREATHING_PHYSIOLOGY,
} from "./sources";

// Guided meditation practices for /meditation.html and the Find page. Each
// practice is a seated, no-pose session with a slow breath pattern, a short
// stage script, and honest limits. No fast breathing, no long holds, no
// medical claims. Traditional center themes are symbolic.

export type MeditationHonesty = "traditional-symbolic" | "modern" | "context-only";
export type MeditationBreathId = "slow-nasal" | "gentle-hold" | "extended-exhale";

export const MEDITATION_HONESTY_LABELS: Record<MeditationHonesty, string> = {
  "traditional-symbolic": "Traditional / symbolic",
  modern: "Modern technique",
  "context-only": "Context only",
};

export interface MeditationBreathDef {
  id: MeditationBreathId;
  name: string;
  shortLabel: string;
  label: "Traditional practice" | "Modern technique";
  description: string;
  phases: BreathPhaseSeconds[];
  sourceRef: string;
}

export const MEDITATION_BREATHS: Record<MeditationBreathId, MeditationBreathDef> = {
  "slow-nasal": {
    id: "slow-nasal",
    name: "Slow nasal breath",
    shortLabel: "4 in / 6 out",
    label: "Modern technique",
    description: "Quiet nose breathing with a longer exhale than inhale. About 6 breaths a minute.",
    phases: [
      { kind: "inhale", seconds: 4 },
      { kind: "exhale", seconds: 6 },
    ],
    sourceRef: SLOW_BREATHING_AUTONOMIC,
  },
  "gentle-hold": {
    id: "gentle-hold",
    name: "Gentle hold (kumbhaka)",
    shortLabel: "4 in / 2 hold / 6 out",
    label: "Traditional practice",
    description:
      "A short, soft pause after the inhale, then a longer exhale. Holds are optional; breathe out sooner if you feel any strain.",
    phases: [
      { kind: "inhale", seconds: 4 },
      { kind: "hold-in", seconds: 2 },
      { kind: "exhale", seconds: 6 },
    ],
    sourceRef: "Traditional pranayama (antar kumbhaka); guided in the Breathwork guide",
  },
  "extended-exhale": {
    id: "extended-exhale",
    name: "Extended exhale",
    shortLabel: "4 in / 8 out",
    label: "Modern technique",
    description: "A long, soft exhale twice as long as the inhale. About 5 breaths a minute.",
    phases: [
      { kind: "inhale", seconds: 4 },
      { kind: "exhale", seconds: 8 },
    ],
    sourceRef: SLOW_BREATHING_PHYSIOLOGY,
  },
};

export interface MeditationStage {
  name: string;
  share: number; // fraction of the session, stages sum to 1
  text: string;
}

export interface MeditationPractice {
  id: MeditationId;
  title: string;
  short: string;
  summary: string;
  honesty: MeditationHonesty;
  themes: ThemeId[];
  aims: AimId[];
  breath: MeditationBreathId;
  defaultMinutes: number;
  stages: MeditationStage[];
  contextNote: string; // honest limits, always shown
  researchNote: string; // existing research only
  sourceRefs: string[];
  safetyNote: string;
}

export const MEDITATION_NOTE =
  "Guided meditations are scripted seated breath practices with no poses. They use only the slow breathing and gentle short-hold rhythms from the Breathwork guide. They are practice aids, not treatment, therapy, or a cure. Traditional center themes are symbolic, not measured anatomy. Meditation is not always relaxing: a systematic review found adverse events in about 8% of participants across 83 studies (Farias et al. 2020). Stop if you feel anxious, spaced out, or overwhelmed.";

export const MEDITATION_SAFETY_NOTE =
  "Educational tool only — not medical advice. Breathe at your own pace. Breath holds are optional: keep them short (2 seconds here) and gentle, and never force or strain. Skip holds and breathe normally if you are pregnant or have a heart, breathing, eye, or seizure condition, high or low blood pressure, or a history of fainting or panic. Stop if you feel dizzy, lightheaded, anxious, chest pressure, or short of breath.";

export const MEDITATION_DURATIONS = [1, 3, 5, 10, 15, 20, 30];

export function nearestMeditationMinutes(minutes: number): number {
  return MEDITATION_DURATIONS.reduce(
    (best, d) => (Math.abs(d - minutes) < Math.abs(best - minutes) ? d : best),
    MEDITATION_DURATIONS[0],
  );
}

const SLOW_BREATH_RESEARCH =
  "Slow breathing at about 6 breaths a minute is linked with higher heart rate variability and a shift toward parasympathetic (rest and digest) activity in lab studies. Effect size varies from person to person, and evidence for specific techniques and holds is more limited.";
const MEDITATION_RESEARCH =
  "A systematic review of meditation practices found adverse events in about 8% of participants across 83 studies, most often anxiety, depression, and cognitive changes. People with trauma, psychosis, severe anxiety, or mania should choose gentle practices and work with a qualified teacher or clinician.";

const BASE_SAFETY =
  "Holds are optional; skip them if pregnant or with a heart, breathing, eye, or seizure condition, high or low blood pressure, or a history of fainting or panic. Stop if you feel dizzy, anxious, or short of breath.";

export const MEDITATIONS: MeditationPractice[] = [
  {
    id: "settle-breath",
    title: "Settle the Breath",
    short: "Breath basics",
    summary:
      "A simple seated breath session. Sit comfortably and let the circle guide a slow, gentle breath. No poses and no experience needed.",
    honesty: "modern",
    themes: ["sleep-dreams", "altered-states", "pelvic-sacral", "grounding-safety", "stress-release", "grief-loss", "anger-fire", "heart-courage", "focus-clarity", "creativity-expression", "crown-spirituality", "intention-habits", "energy-vitality", "yin-stillness", "meditation-basics"],
    aims: ["calm"],
    breath: "gentle-hold",
    defaultMinutes: 3,
    stages: [
      { name: "Arrive", share: 0.15, text: "Sit or lie down. Let the chair, cushion, or floor hold your weight. Let the jaw and shoulders soften." },
      { name: "Follow the breath", share: 0.4, text: "Follow the circle. Breathe in softly. Pause only if it feels easy. Breathe out longer and slower. If the count feels hard, let it go and breathe at your own pace." },
      { name: "Let the breath settle", share: 0.3, text: "Keep the same gentle rhythm. Notice the breath without trying to change it. If the mind wanders, come back to the next breath." },
      { name: "Return", share: 0.15, text: "Let the breath be natural again. Feel the hands, the feet, and the room. Open the eyes when you are ready." },
    ],
    contextNote:
      "A general breath and attention practice, not a treatment for anxiety, insomnia, or any health condition.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH}`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY, MEDITATION_ADVERSE_EVENTS],
    safetyNote: BASE_SAFETY,
  },
  {
    id: "long-exhale-wind-down",
    title: "Long Exhale Wind-Down",
    short: "Wind-down breath",
    summary:
      "A slow 4 in / 8 out breath to settle before rest. Use it at the end of the day or when you want to slow down.",
    honesty: "modern",
    themes: ["sleep-dreams", "grounding-safety", "stress-release", "anger-fire", "energy-vitality", "yin-stillness"],
    aims: ["calm", "sleep"],
    breath: "extended-exhale",
    defaultMinutes: 5,
    stages: [
      { name: "Unwind the day", share: 0.15, text: "Sit or lie down. Let the body get heavy. Let the day wait outside the room." },
      { name: "Long exhale", share: 0.4, text: "Breathe in for 4. Breathe out for 8, soft and slow. Let the shoulders sink on each exhale. If 8 feels too long, breathe out for 6." },
      { name: "Let go", share: 0.3, text: "Keep the long exhale easy. Picture the body letting go of the day. Let thoughts pass like clouds." },
      { name: "Rest", share: 0.15, text: "Let the breath return to normal. Rest for a moment. Get up slowly when you are ready." },
    ],
    contextNote:
      "A general relaxation practice. It is not a treatment for insomnia or sleep disorders. If sleep problems persist, talk to a doctor.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH}`,
    sourceRefs: [SLOW_BREATHING_PHYSIOLOGY, SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote:
      "Breathe at your own pace. The exhale is a guide, not a target. Stop if you feel dizzy, anxious, or short of breath.",
  },
  {
    id: "guided-rest",
    title: "Guided Rest (Yoga Nidra–style)",
    short: "Guided rest",
    summary:
      "A seated or lying rest with a gentle body scan and breath watch. It is a short modern script inspired by the traditional practice of yoga nidra.",
    honesty: "modern",
    themes: ["sleep-dreams", "altered-states", "stress-release", "grief-loss", "intuition-wisdom", "yin-stillness", "meditation-basics"],
    aims: ["sleep", "calm"],
    breath: "slow-nasal",
    defaultMinutes: 10,
    stages: [
      { name: "Settle", share: 0.1, text: "Lie down or sit back. Feel the floor or seat. Take a few slow breaths." },
      { name: "Body scan", share: 0.35, text: "Move attention slowly: right foot, left foot, right leg, left leg, hips, belly, chest, hands, arms, neck, face. Notice each area and move on." },
      { name: "Breath watch", share: 0.35, text: "Follow the slow 4 in / 6 out circle. Count breaths softly, from 10 down to 1, if that helps attention." },
      { name: "Return", share: 0.2, text: "Rest in the quiet. Then move the fingers and toes. Roll to one side and get up slowly." },
    ],
    contextNote:
      "A modern, short guided rest inspired by yoga nidra. It is not a lineage script, a ritual, or a treatment for insomnia, trauma, or any condition. If you feel sleepy, sit up or open the eyes.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH}`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote:
      "Some people feel emotional or spaced out during body-scan practice. Open the eyes, move, and ground yourself in the room if that happens.",
  },
  {
    id: "root-sacral-grounding",
    title: "Root and Sacral Grounding",
    short: "Root and sacral",
    summary:
      "A seated breath and body-awareness session. Attention rests at the base of the spine and the pelvis. Traditional root and sacral center themes are symbolic and non-sexual.",
    honesty: "traditional-symbolic",
    themes: ["pelvic-sacral", "grounding-safety", "creativity-expression", "elements-moon-sun", "kundalini-tantra"],
    aims: ["calm"],
    breath: "slow-nasal",
    defaultMinutes: 5,
    stages: [
      { name: "Settle", share: 0.15, text: "Sit on a chair or cushion. Feel the sitting bones and the feet. Let the spine grow tall." },
      { name: "Root", share: 0.25, text: "Feel the base of the spine and the ground below you. With each exhale, let the body sink a little more." },
      { name: "Sacral center", share: 0.35, text: "Bring gentle attention to the lower belly and pelvis. In tradition this is the water and flow center; treat it as a symbolic focus. Keep the belly soft and the pelvic floor easy. Do not squeeze hard." },
      { name: "Return", share: 0.25, text: "Let attention come back to the breath and the room. Move gently before you stand." },
    ],
    contextNote:
      "This practice is non-sexual. Sacral and root center themes are traditional / symbolic, not anatomy. The app gives no medical or sexual-health diagnosis, treatment, or advice. If you have pelvic pain, prolapse, or another concern, see a doctor or pelvic health clinician.",
    researchNote: `${SLOW_BREATH_RESEARCH} No reliable evidence shows chakras, nadis, or kundalini as measured anatomy or energy.`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote:
      "Keep the pelvic floor easy; do not squeeze hard. Skip if pelvic movement causes pain. " + BASE_SAFETY,
  },
  {
    id: "heart-center-gratitude",
    title: "Heart Center and Gratitude",
    short: "Heart and gratitude",
    summary:
      "A gentle breath session with attention at the chest and a short gratitude reflection. Traditional heart-center themes are symbolic.",
    honesty: "traditional-symbolic",
    themes: ["stress-release", "grief-loss", "anger-fire", "heart-courage", "crown-spirituality"],
    aims: ["calm"],
    breath: "gentle-hold",
    defaultMinutes: 5,
    stages: [
      { name: "Settle", share: 0.15, text: "Sit comfortably. Let the breath slow down. Let the face and jaw soften." },
      { name: "Heart center", share: 0.35, text: "Bring gentle attention to the center of the chest. In tradition this is the heart center; treat it as a symbolic focus. Let the breath widen the ribs." },
      { name: "Gratitude", share: 0.35, text: "Call to mind one small thing that went well today, or one person you are glad to know. Hold it lightly beside the breath. If sadness comes, let it be there without pushing it away." },
      { name: "Return", share: 0.15, text: "Let the image go. Return to the feeling of the hands and the breath. Open the eyes when ready." },
    ],
    contextNote:
      "Heart themes are traditional / symbolic. This is not grief therapy or a treatment for depression or heart disease. Grief and anger are normal; seek a counselor or doctor if they feel too heavy to carry alone.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH} The app makes no claim that emotions are stored in the chest or released by practice.`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote: BASE_SAFETY,
  },
  {
    id: "third-eye-focus",
    title: "Third Eye and Steady Focus",
    short: "Third eye focus",
    summary:
      "A seated breath session with attention at the brow. It pairs the traditional practice of dharana (one-point attention) with a slow breath. Third Eye themes are symbolic.",
    honesty: "traditional-symbolic",
    themes: ["altered-states", "focus-clarity", "intuition-wisdom", "kundalini-tantra"],
    aims: ["calm"],
    breath: "slow-nasal",
    defaultMinutes: 5,
    stages: [
      { name: "Settle", share: 0.15, text: "Sit tall. Let the eyes close or lower the gaze. Take three easy breaths." },
      { name: "Brow attention", share: 0.3, text: "Rest gentle attention at the point between the eyebrows. In tradition this is the third eye, a symbolic center of insight. Do not strain the eyes or frown." },
      { name: "One-point focus", share: 0.4, text: "Count breaths slowly from 1 to 10, then start again. When the mind wanders, notice it and return to 1. This is dharana, the practice of steady attention." },
      { name: "Return", share: 0.15, text: "Let the count go. Feel the breath in the belly. Open the eyes slowly." },
    ],
    contextNote:
      "Third Eye themes are traditional / symbolic. The app makes no claim about the pineal gland, psychic powers, or altered states. This is not a treatment for attention or mental-health conditions.",
    researchNote: `${MEDITATION_RESEARCH} ${SLOW_BREATH_RESEARCH}`,
    sourceRefs: [MEDITATION_ADVERSE_EVENTS, SLOW_BREATHING_AUTONOMIC],
    safetyNote:
      "Do not strain the eyes or hold a hard stare. If you feel spaced out, anxious, or overwhelmed, open the eyes and return to the room.",
  },
  {
    id: "throat-expression",
    title: "Throat and Expression",
    short: "Throat and expression",
    summary:
      "A slow breath session with attention at the throat and a soft, easy exhale. Traditional Throat center themes of voice and expression are symbolic.",
    honesty: "traditional-symbolic",
    themes: ["focus-clarity", "creativity-expression"],
    aims: ["calm"],
    breath: "slow-nasal",
    defaultMinutes: 5,
    stages: [
      { name: "Settle", share: 0.15, text: "Sit comfortably. Let the jaw, tongue, and throat relax. Breathe through the nose." },
      { name: "Throat center", share: 0.3, text: "Bring light attention to the throat. In tradition this is the center of voice and expression. Keep it soft. Do not strain the voice." },
      { name: "Soft exhale", share: 0.35, text: "On each exhale, let the breath be soft, as if you could hum. Feel the breath pass through the throat. If you like, hum once or twice on the exhale, gently." },
      { name: "Return", share: 0.2, text: "Let the breath return to normal. Feel the air in the room. Open the eyes when ready." },
    ],
    contextNote:
      "Throat themes are traditional / symbolic. The app gives no treatment for voice, speech, or communication concerns; see a qualified teacher or clinician for those.",
    researchNote: `${SLOW_BREATH_RESEARCH} Evidence for humming or chanting practices is limited and mixed.`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote: "Humming softly is optional. Stop if the throat feels dry, sore, or strained.",
  },
  {
    id: "stillness-intention",
    title: "Stillness and Intention",
    short: "Stillness and intention",
    summary:
      "A quiet seated session with a gentle hold pattern and a short intention, or sankalpa. Crown and subtle-body themes are traditional / symbolic.",
    honesty: "traditional-symbolic",
    themes: ["altered-states", "creativity-expression", "intuition-wisdom", "crown-spirituality", "intention-habits", "elements-moon-sun", "kundalini-tantra"],
    aims: ["light-body", "calm"],
    breath: "gentle-hold",
    defaultMinutes: 5,
    stages: [
      { name: "Settle", share: 0.15, text: "Sit tall. Let the breath settle. Let the shoulders drop." },
      { name: "Crown attention", share: 0.3, text: "Bring gentle attention to the top of the head, the traditional crown center. Keep the attention light. It is a symbolic focus, not a physical substance." },
      { name: "Intention", share: 0.35, text: "Think of one small, kind intention for today. Keep it short and simple. Let it rest beside the breath. If nothing comes, let that be fine." },
      { name: "Stillness", share: 0.2, text: "Let the words go. Sit in quiet for a few breaths. Then return to the hands, the feet, and the room." },
    ],
    contextNote:
      "Crown and subtle-body themes are traditional / symbolic, not measured. The app makes no claim of spiritual powers, kundalini awakening, or altered states. Intentions are a practice aid, not a promise.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH} No reliable evidence shows chakras or a subtle body as measured anatomy.`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote: BASE_SAFETY,
  },
  {
    id: "morning-wake",
    title: "Morning Breath and Wake-Up",
    short: "Morning wake-up",
    summary:
      "A slow breath session for the start of the day. It pairs gentle breathing with a simple body check-in. No poses and no experience needed.",
    honesty: "modern",
    themes: ["focus-clarity", "intention-habits", "energy-vitality", "elements-moon-sun", "meditation-basics"],
    aims: ["calm"],
    breath: "slow-nasal",
    defaultMinutes: 3,
    stages: [
      { name: "Arrive", share: 0.15, text: "Sit up or lie on your back. Take a slow breath in and a long breath out." },
      { name: "Wake the body", share: 0.35, text: "Notice the feet, hands, and face. Move them gently if you like. Stretch if it feels good." },
      { name: "Steady breath", share: 0.35, text: "Follow the circle: 4 in, 6 out. Let the breath wake you without forcing it." },
      { name: "Choose your focus", share: 0.15, text: "Pick one small thing you want to give attention to today. Then open your eyes and get up slowly." },
    ],
    contextNote:
      "A general morning breathing practice, not a treatment for fatigue or any health condition. If tiredness persists, talk to a doctor.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH}`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS],
    safetyNote: "Breathe at your own pace. Stop if you feel dizzy, anxious, or short of breath.",
  },
  {
    id: "open-presence",
    title: "Open Presence (non-dual somatic awareness)",
    short: "Open presence",
    summary:
      "A gentle seated practice in open, felt body awareness with slow breath. Inspired by non-dual themes in Buddhist and Tantric traditions, it stays at the level of breath and body sense. It is not deity yoga or inner heat, and it makes no claim of energy transmutation or attainment.",
    honesty: "traditional-symbolic",
    themes: ["meditation-basics", "kundalini-tantra"],
    aims: ["vital-force", "light-body"],
    breath: "slow-nasal",
    defaultMinutes: 5,
    stages: [
      { name: "Arrive", share: 0.2, text: "Sit comfortably. Feel the contact of the seat and the floor. Let the breath be natural and let the shoulders drop." },
      { name: "Anchor in breath and body", share: 0.25, text: "Follow the slow count: 4 in, 6 out. Feel the chest widen and the belly soften. If the mind wanders, return gently to one breath." },
      { name: "Open awareness", share: 0.3, text: "Let attention rest on the whole body and the breath together, without checking or fixing anything. Notice sounds, warmth, and movement as they come and go. There is nothing to attain; let experience be as it is." },
      { name: "Rest and return", share: 0.25, text: "Rest in open, felt presence for a few breaths. Then feel the hands, the seat, and the room. Open the eyes when you are ready." },
    ],
    contextNote:
      "A gentle breath-and-body awareness script inspired by non-dual themes in Buddhist and Tantric traditions. It is not deity yoga, inner heat (tummo), or a Vajrayana empowerment practice, and it makes no claim of energy transmutation, awakening, or spiritual attainment. Open awareness can bring up strong feelings or a sense of spacelessness: open the eyes, breathe normally, and ground yourself in the room if that happens.",
    researchNote: `${SLOW_BREATH_RESEARCH} ${MEDITATION_RESEARCH} Interoception research on attention to body sensation is modest and varies by person (Farb et al. 2015). No study measures non-dual realization, energy transmutation, or a subtle body.`,
    sourceRefs: [SLOW_BREATHING_AUTONOMIC, MEDITATION_ADVERSE_EVENTS, INTEROCEPTION_REVIEW],
    safetyNote:
      "Open awareness can bring up strong feelings or a sense of spaciness. Open the eyes and return to ordinary breath if that happens. " + BASE_SAFETY,
  },
];

export const MEDITATION_BY_ID = new Map(MEDITATIONS.map((m) => [m.id, m]));

export function meditationCycleSeconds(id: MeditationId): number {
  const med = MEDITATION_BY_ID.get(id);
  if (!med) return 10;
  return MEDITATION_BREATHS[med.breath].phases.reduce((sum, p) => sum + p.seconds, 0);
}

export function meditationBreathsFor(id: MeditationId, minutes: number): number {
  const cycle = meditationCycleSeconds(id);
  return Math.max(1, Math.round((minutes * 60) / Math.max(1, cycle)));
}

export function meditationPatternSummary(id: MeditationId): string {
  const med = MEDITATION_BY_ID.get(id);
  return med ? MEDITATION_BREATHS[med.breath].shortLabel : "4 in / 6 out";
}
