// Pancha Vayus — the five winds. A traditional / symbolic map of how prana is
// pictured moving in five directions. Every entry pairs the traditional frame
// with a modern parallel and states plainly that vayus are not measured anatomy.

import {
  SLOW_BREATHING_PHYSIOLOGY,
  SLOW_BREATHING_AUTONOMIC,
  RESPIRATORY_VAGAL_MODEL,
  YOGA_VAGAL_TONE,
  INTEROCEPTION_REVIEW,
  FASCIA_MECHANICS,
} from "./sources";

export type VayuId = "prana" | "apana" | "samana" | "udana" | "vyana";
export type VayuPhaseKind = "inhale" | "hold-in" | "hold-out" | "exhale";

export interface VayuDef {
  id: VayuId;
  name: string;
  english: string;
  letter: string;
  direction: string;
  region: string;
  color: string;
  soft: string;
  cue: string;
  traditional: string;
  feel: string;
  modernTitle: string;
  modern: string;
  modernBadge: string;
  modernClass: string;
  research: string;
}

export const VAYU_NOTE =
  "The pancha vayus (five winds) are a traditional map from yogic and Ayurvedic teaching. They picture prana moving in five directions: inward and up, downward, gathering at the core, upward through the throat and crown, and outward to the limbs. They are not measured anatomical structures. Each wind is shown in its direction as a traditional / symbolic aid, with modern physiology beside it.";

export const VAYU_MAPPING_NOTE =
  "Traditions map the five winds in different ways. This page uses one simple teaching pattern for sensing direction: inhale lifts Prana inward and up and spreads Vyana outward; a gentle hold gathers Samana at the core and Udana toward the throat and crown; exhale grounds Apana down through the pelvis. It is a practice cue, not a fixed rule or a measured process.";

export const VAYU_SAFETY_NOTE =
  "Educational tool only — not medical advice. Breathe at your own pace. Breath holds are optional: keep them short and gentle and never force or strain. Use a no-hold pace if you feel dizzy, lightheaded, anxious, chest pressure, or short of breath. Talk to a doctor first if you are pregnant or have high or low blood pressure, a heart, breathing, eye, or seizure condition, or a history of fainting or panic. Fast breathing is not included.";

export const VAYU_LIMITS_NOTE =
  "No study measures vayus, prana, nadis, or chakras as physical structures or forces. The five winds are a traditional / symbolic map. Modern research on breathing, heart rate variability, the vagus nerve, interoception, and connective tissue describes real body processes, but it is placed beside the map as a parallel, not as proof. Effects vary by person, and this page is not treatment.";

export const VAYUS: VayuDef[] = [
  {
    id: "prana",
    name: "Prana",
    english: "Forward-moving wind",
    letter: "P",
    direction: "Inward and upward",
    region: "Chest, lungs, and heart",
    color: "#1f8a70",
    soft: "#e2f3ec",
    cue: "Let the breath draw inward and lift softly through the chest.",
    traditional:
      "Tradition pictures prana vayu as the breath and life force that moves inward and up. It is linked with the chest, lungs, and heart, with inhaling, and with taking in air, food, and impressions through the senses.",
    feel: "A soft widening of the ribs and chest as the breath comes in, with a gentle lift through the sternum.",
    modernTitle: "Breath in, chest expands",
    modern:
      "Breathing in uses the diaphragm and the muscles between the ribs. The chest wall expands and air flows in. Slow breathing near 6 breaths a minute is linked in lab studies with higher heart rate variability (HRV) and a shift toward parasympathetic (rest and digest) activity.",
    modernBadge: "Well-studied physiology",
    modernClass: "badge-well-studied",
    research:
      "Breathing mechanics and slow-breathing effects on HRV are well studied. The research is about breath and the nervous system, not about a measured prana force. Sources: Russo et al. 2017; Zaccaro et al. 2018.",
  },
  {
    id: "apana",
    name: "Apana",
    english: "Downward-moving wind",
    letter: "A",
    direction: "Downward and grounding",
    region: "Pelvis, lower belly, and base",
    color: "#a5622a",
    soft: "#f6e7d8",
    cue: "Let the exhale settle down through the belly into the pelvis and the ground.",
    traditional:
      "Tradition pictures apana vayu as the downward-moving wind. It is linked with the pelvis, elimination, release, and the exhale. Hatha teaching often pairs it with the root center and a soft pelvic floor.",
    feel: "The exhale dropping through the lower belly into the pelvis, with a sense of weight and contact with the floor.",
    modernTitle: "Exhale and settle",
    modern:
      "A longer, easy exhale is linked in lab studies with higher HRV and a shift toward parasympathetic activity. The pelvic floor and lower belly move gently with breath pressure. Effects vary by person.",
    modernBadge: "Emerging",
    modernClass: "badge-emerging",
    research:
      "Research on exhale and HRV is growing but varies by person and method. The pelvic floor response is physical; no study measures apana as a force. Sources: Russo et al. 2017; Zaccaro et al. 2018.",
  },
  {
    id: "samana",
    name: "Samana",
    english: "Balancing wind",
    letter: "S",
    direction: "Gathering inward at the core",
    region: "Navel and belly",
    color: "#a57a10",
    soft: "#fbf1d6",
    cue: "Gather attention softly at the navel and let the breath and body feel level.",
    traditional:
      "Tradition pictures samana vayu as the balancing or equalizing wind. It is linked with the navel and digestion, drawing energy inward and helping breath and body settle into balance. Many teachers place it at the pause or turning point of the breath.",
    feel: "A gathering at the center of the belly, as if breath and attention draw inward to one steady point.",
    modernTitle: "Core, breath, and felt sense",
    modern:
      "The diaphragm moves with every breath and changes pressure in the belly and chest. Interoception is the sense of the body's internal state. Pairing slow breath with attention to internal sensation is studied for body awareness; results are modest and vary by person.",
    modernBadge: "Emerging",
    modernClass: "badge-emerging",
    research:
      "Interoception research is active, but studies are small and use different methods. It does not measure a core energy or samana. Sources: Farb et al. 2015; Gerritsen & Band 2018.",
  },
  {
    id: "udana",
    name: "Udana",
    english: "Upward-moving wind",
    letter: "U",
    direction: "Upward through throat to crown",
    region: "Throat, neck, and crown",
    color: "#5550b0",
    soft: "#e9e7fb",
    cue: "Lengthen gently through the throat and let attention lift toward the crown.",
    traditional:
      "Tradition pictures udana vayu as the upward-moving wind. It is linked with the throat, speech, effort, and the crown. Classical teaching also ties it with the upward lift of attention and, in some texts, with the final exhale.",
    feel: "A gentle lengthening through the throat toward the crown, as if posture and attention lift up.",
    modernTitle: "Throat, voice, and upright posture",
    modern:
      "Speech, singing, and upright posture use the throat, neck, and trunk with the exhaled breath. Neck and throat muscles shape sound and support the head. No physiological structure matches an upward wind.",
    modernBadge: "Traditional / symbolic",
    modernClass: "badge-traditional",
    research:
      "No study measures udana or an upward subtle current. Voice and posture physiology is described separately. Keep the throat and jaw easy; do not strain or hold the breath to lift attention.",
  },
  {
    id: "vyana",
    name: "Vyana",
    english: "Pervading wind",
    letter: "V",
    direction: "Outward to the limbs",
    region: "Arms, legs, and whole body",
    color: "#ad4777",
    soft: "#f8e4ed",
    cue: "Let breath and warmth spread outward from the center to the arms, hands, legs, and feet.",
    traditional:
      "Tradition pictures vyana vayu as the pervading wind. It is linked with the whole body and with movement outward from the center to the arms, legs, and skin. It is pictured as the spread of prana through the body after the breath comes in.",
    feel: "Warmth, tingling, or space spreading from the center out to the arms, fingers, legs, and feet.",
    modernTitle: "Circulation, fascia, and limbs",
    modern:
      "Movement and breathing change blood flow and autonomic tone through the body. Connective tissue (fascia) carries mechanical tension and is richly supplied with sensory nerves, and muscles and skin send signals back to the brain. This describes tissue, not a measured wind.",
    modernBadge: "Emerging",
    modernClass: "badge-emerging",
    research:
      "Vascular, nerve, and fascia research is real but complex, and it does not show a pervading energy wind. Sources: Tyagi & Cohen 2016; Langevin et al. 2001.",
  },
];

export const VAYU_BY_ID = new Map<VayuId, VayuDef>(VAYUS.map((v) => [v.id, v]));

export interface VayuScienceNote {
  title: string;
  badge: string;
  cls: string;
  body: string;
  source: string;
}

// Modern research placed beside the traditional map. These describe physical
// and psychological processes, not the winds themselves.
export const VAYU_SCIENCE_NOTES: VayuScienceNote[] = [
  {
    title: "Respiratory physiology and HRV",
    badge: "Well-studied",
    cls: "badge-well-studied",
    body: "Breathing in uses the diaphragm and the muscles between the ribs; the chest expands and air flows in. Slow breathing near 6 breaths a minute is linked in lab studies with higher heart rate variability (HRV) and a shift toward parasympathetic (rest and digest) activity. Effects vary by person.",
    source: "Russo et al. 2017; Zaccaro et al. 2018",
  },
  {
    title: "Vagus nerve and slow breathing",
    badge: "Emerging",
    cls: "badge-emerging",
    body: "The vagus nerve is part of the parasympathetic system and carries signals between the brain and organs such as the heart and lungs. A leading model links slow breathing with respiratory vagal stimulation, but it is a model, not a proven mechanism for every effect. Yoga and HRV research is mixed.",
    source: "Gerritsen & Band 2018; Tyagi & Cohen 2016",
  },
  {
    title: "Interoception (felt sense)",
    badge: "Emerging",
    cls: "badge-emerging",
    body: "Interoception is the sense of the body's internal state. Pairing slow breath with attention to body sensation is studied as a way to support body awareness. Studies are modest, methods vary, and some people find body focus difficult or uncomfortable; go gently.",
    source: "Farb et al. 2015",
  },
  {
    title: "Myofascial mechanics (connective tissue)",
    badge: "Emerging",
    cls: "badge-emerging",
    body: "Muscles, fascia, and connective tissue carry mechanical tension and are richly supplied with sensory nerves. Gentle movement and stretch change tissue tension, and manual pressure can signal through connective tissue in lab models. This research is about physical tissue, not a subtle wind.",
    source: "Langevin et al. 2001",
  },
];

export const VAYU_SOURCES: string[] = [
  SLOW_BREATHING_PHYSIOLOGY,
  SLOW_BREATHING_AUTONOMIC,
  RESPIRATORY_VAGAL_MODEL,
  YOGA_VAGAL_TONE,
  INTEROCEPTION_REVIEW,
  FASCIA_MECHANICS,
];

// One simple teaching pattern that links each breath phase with a direction.
// Traditions map the five winds in different ways; this map is a practice cue.
export const VAYU_BREATH_MAP: Record<VayuPhaseKind, { label: string; ids: VayuId[]; text: string }> = {
  inhale: {
    label: "Inhale",
    ids: ["prana", "vyana"],
    text: "Prana draws inward and up through the chest. Vyana spreads out to the arms and legs.",
  },
  "hold-in": {
    label: "Gentle hold",
    ids: ["samana", "udana"],
    text: "Samana gathers at the core. Udana lifts through the throat toward the crown.",
  },
  exhale: {
    label: "Exhale",
    ids: ["apana"],
    text: "Apana settles downward through the pelvis and roots to the ground.",
  },
  "hold-out": {
    label: "Hold out",
    ids: ["apana", "samana"],
    text: "Apana rests at the base and Samana stays gathered.",
  },
};

export const VAYU_CUE_IDLE = "Inhale: Prana and Vyana. Hold: Samana and Udana. Exhale: Apana.";

// Short, single-line cue for the guided-practice breath panel and the page.
export function vayuCueText(kind: VayuPhaseKind | "idle"): string {
  if (kind === "idle") return VAYU_CUE_IDLE;
  const m = VAYU_BREATH_MAP[kind];
  return `${m.label}: ${m.text}`;
}
