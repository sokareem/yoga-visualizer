import type { PracticeSequence, Style } from "./types";

export const STYLE_ORDER: Style[] = ["hatha", "vinyasa", "yin", "restorative", "kundalini"];

export const STYLE_LABELS: Record<Style, string> = {
  hatha: "Hatha",
  vinyasa: "Vinyasa",
  yin: "Yin",
  kundalini: "Kundalini",
  restorative: "Restorative",
};

export const STYLE_NOTES: Record<Style, string> = {
  hatha: "Steady poses held with the breath. Good for learning alignment and slowing down.",
  vinyasa: "Poses linked in a flow with the breath. Move at a pace you can control.",
  yin: "Long, quiet holds with support. Keep every hold gentle and stop if you feel pain.",
  restorative: "Restful, supported shapes for settling the body and breath.",
  kundalini: "Not available yet: no pose in this library is sourced or tagged as a Kundalini practice.",
};

export const KUNDALINI_UNAVAILABLE_NOTE =
  "No Kundalini sequences are available yet. No pose in this library is tagged or sourced as a Kundalini practice, and we do not relabel Hatha poses as Kundalini. You can use the Breathwork guide or try the Hatha, Vinyasa, Yin, or Restorative sequences.";

// Curated flows built only from pose ids in the 50-pose library. They use each
// pose's own breath cue and difficulty; they are not a teacher-training course.
export const PRACTICE_SEQUENCES: PracticeSequence[] = [
  {
    id: "hatha-foundations",
    style: "hatha",
    title: "Hatha Foundations",
    level: "beginner",
    suggestedBreaths: 5,
    summary:
      "A steady beginner sequence for learning the basic shapes. Link each pose to a slow breath and rest whenever you need.",
    poses: [
      "tadasana",
      "marjaryasana-bitilasana",
      "adho-mukha-svanasana",
      "uttanasana",
      "virabhadrasana-i",
      "virabhadrasana-ii",
      "trikonasana",
      "vrksasana",
      "bhujangasana",
      "setu-bandhasana",
      "baddha-konasana",
      "savasana",
    ],
  },
  {
    id: "hatha-slow-open",
    style: "hatha",
    title: "Hatha Slow Open",
    level: "mixed",
    suggestedBreaths: 5,
    summary:
      "A quieter seated and supine sequence. Move slowly, use supports, and shorten or skip any shape that does not feel right.",
    poses: [
      "sukhasana",
      "dandasana",
      "paschimottanasana",
      "janu-sirsasana",
      "baddha-konasana",
      "upavistha-konasana",
      "supta-baddha-konasana",
      "setu-bandhasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "hatha-balance-strength",
    style: "hatha",
    title: "Hatha Balance and Strength",
    level: "intermediate",
    suggestedBreaths: 4,
    summary:
      "A longer Hatha sequence with standing strength, balance, and backbends. Take the modifications shown and rest between poses.",
    poses: [
      "tadasana",
      "utkatasana",
      "virabhadrasana-ii",
      "virabhadrasana-iii",
      "parsvakonasana",
      "malasana",
      "navasana",
      "kakasana",
      "bhujangasana",
      "ustrasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "vinyasa-basics",
    style: "vinyasa",
    title: "Vinyasa Basics",
    level: "beginner",
    suggestedBreaths: 4,
    summary:
      "A simple breath-led flow using beginner shapes. Swipe to the next slide when you are ready; let the side breath timer set the pace.",
    poses: [
      "marjaryasana-bitilasana",
      "adho-mukha-svanasana",
      "urdhva-hastasana",
      "virabhadrasana-i",
      "virabhadrasana-ii",
      "parsvakonasana",
      "prasarita-padottanasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "vinyasa-strength-flow",
    style: "vinyasa",
    title: "Vinyasa Strength Flow",
    level: "intermediate",
    suggestedBreaths: 4,
    summary:
      "A stronger flow with low plank, up dog, standing balances, and core work. Rest in Child's Pose at any time.",
    poses: [
      "urdhva-hastasana",
      "adho-mukha-svanasana",
      "chaturanga-dandasana",
      "urdhva-mukha-svanasana",
      "virabhadrasana-i",
      "virabhadrasana-ii",
      "virabhadrasana-iii",
      "utkatasana",
      "navasana",
      "ardha-chandrasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "yin-quiet-hold",
    style: "yin",
    title: "Yin Quiet Hold",
    level: "mixed",
    suggestedBreaths: 8,
    summary:
      "Longer, quiet holds in seated and supine shapes. Keep every hold gentle, support the body, and come out sooner if you feel pain.",
    poses: [
      "supta-baddha-konasana",
      "baddha-konasana",
      "janu-sirsasana",
      "paschimottanasana",
      "supta-matsyendrasana",
      "upavistha-konasana",
      "gomukhasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "restorative-reset",
    style: "restorative",
    title: "Restorative Reset",
    level: "beginner",
    suggestedBreaths: 6,
    summary:
      "A restful sequence with supported shapes and a long rest. Use cushions and blankets so the body can settle.",
    poses: [
      "balasana",
      "sukhasana",
      "baddha-konasana",
      "supta-baddha-konasana",
      "supta-matsyendrasana",
      "viparita-karani",
      "savasana",
    ],
  },
];
