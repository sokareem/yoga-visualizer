import type { PracticeSequence, SequenceBreathPattern, Style } from "./types";

export const STYLE_ORDER: Style[] = ["hatha", "vinyasa", "kundalini", "tantra", "yin", "restorative"];

export const STYLE_LABELS: Record<Style, string> = {
  hatha: "Hatha",
  vinyasa: "Vinyasa",
  yin: "Yin",
  kundalini: "Kundalini",
  tantra: "Tantra",
  restorative: "Restorative",
};

export const STYLE_NOTES: Record<Style, string> = {
  hatha: "Steady poses held with the breath. Good for learning alignment and slowing down.",
  vinyasa: "Poses linked in a flow with the breath. Move at a pace you can control.",
  yin: "Long, quiet holds with support. Keep every hold gentle and stop if you feel pain.",
  restorative: "Restful, supported shapes for settling the body and breath.",
  kundalini: "Breath-led practice with shared shapes and a gentle traditional pranayama hold. No pose is tagged as a Kundalini posture; this is an educational sequence, not a lineage class.",
  tantra: "Tantric Hatha-style sequences that pair shared library shapes with a gentle traditional pranayama hold. No pose is tagged as Tantric, and this is an educational sequence, not a lineage initiation.",
};

export const KUNDALINI_NOTE =
  "Kundalini here means a breath-led practice sequence that uses shared shapes already in this 75-pose library with traditional pranayama breathing (4 in / 2 hold / 6 out). No pose in this library is sourced or tagged as a Kundalini posture, and this is not a lineage-specific Kundalini class or kriya. Move gently, keep holds short and optional, and skip anything that does not feel safe.";

export const TANTRA_NOTE =
  "Tantra here means safe, non-sexual practices drawn from Tantric Hatha and subtle-body traditions: shared asana shapes, gentle pranayama, symbolic attention to the chakras, and simple mantra or gazing. No pose in this library is sourced or tagged as a Tantric posture. These are educational sequences, not a lineage initiation, ritual, or teacher training. Move gently, keep holds short and optional, and skip anything that does not feel safe.";

const GENTLE_KUMBHAKA: SequenceBreathPattern = {
  id: "gentle-kumbhaka-4-2-6",
  name: "Gentle hold (kumbhaka)",
  label: "traditional",
  description:
    "A short, soft pause after the inhale, then a longer exhale. Holds are optional; breathe out sooner if you feel any strain.",
  phases: [
    { kind: "inhale", seconds: 4 },
    { kind: "hold-in", seconds: 2 },
    { kind: "exhale", seconds: 6 },
  ],
  sourceRef: "Traditional pranayama (antar kumbhaka); guided in the Breathwork guide and RESEARCH.md section 9",
};

// Curated flows built only from pose ids in the 75-pose library. They use each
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
  {
    id: "kundalini-gentle-breath-flow",
    style: "kundalini",
    title: "Kundalini Breath-Led Practice",
    level: "beginner",
    suggestedBreaths: 3,
    summary:
      "A slow, breath-led sequence that pairs shared shapes from this library with a gentle pranayama hold (4 in / 2 hold / 6 out). It is not a lineage-specific Kundalini class or kriya, and no pose is tagged as a Kundalini posture.",
    breathPattern: GENTLE_KUMBHAKA,
    poses: [
      "sukhasana",
      "marjaryasana-bitilasana",
      "bhujangasana",
      "salabhasana",
      "setu-bandhasana",
      "baddha-konasana",
      "ardha-matsyendrasana",
      "savasana",
    ],
  },
  {
    id: "tantra-subtle-body-hatha",
    style: "tantra",
    title: "Tantric Hatha — Subtle Body Flow",
    level: "beginner",
    suggestedBreaths: 4,
    summary:
      "A slow Tantric Hatha-style sequence that pairs shared library shapes with a gentle pranayama hold (4 in / 2 hold / 6 out). It uses symbolic attention to the spine and centers, and it is not a lineage initiation or ritual.",
    breathPattern: GENTLE_KUMBHAKA,
    poses: [
      "sukhasana",
      "baddha-konasana",
      "bhujangasana",
      "ardha-matsyendrasana",
      "setu-bandhasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "tantra-seated-centering",
    style: "tantra",
    title: "Tantra — Seated Centering",
    level: "beginner",
    suggestedBreaths: 5,
    summary:
      "A quiet seated and supine sequence for breath-led centering. Pause between poses, follow the side breath timer, and add a silent mantra or simple gaze only if it feels steady and comfortable.",
    poses: [
      "sukhasana",
      "dandasana",
      "janu-sirsasana",
      "supta-baddha-konasana",
      "viparita-karani",
      "savasana",
    ],
  },
];
