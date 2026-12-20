import type { PracticeSequence, SequenceBreathPattern, Style } from "./types";
import type { VayuId } from "./vayus";

export const STYLE_ORDER: Style[] = ["hatha", "vinyasa", "kundalini", "tantra", "kemetic", "yin", "restorative"];

export const STYLE_LABELS: Record<Style, string> = {
  hatha: "Hatha",
  vinyasa: "Vinyasa",
  yin: "Yin",
  kundalini: "Kundalini",
  tantra: "Tantra",
  kemetic: "Kemetic",
  restorative: "Restorative",
};

export const STYLE_NOTES: Record<Style, string> = {
  hatha: "Steady poses held with the breath. Good for learning alignment and slowing down.",
  vinyasa: "Poses linked in a flow with the breath. Move at a pace you can control.",
  yin: "Long, quiet holds with support. Keep every hold gentle and stop if you feel pain.",
  restorative: "Restful, supported shapes for settling the body and breath.",
  kundalini: "Breath-led practice with shared shapes and a gentle traditional pranayama hold. No pose is tagged as a Kundalini posture; this is an educational sequence, not a lineage class.",
  tantra: "Tantric Hatha-style sequences that pair shared library shapes with a gentle traditional pranayama hold. No pose is tagged as Tantric, and this is an educational sequence, not a lineage initiation.",
  kemetic: "Poses from the modern Kemetic Yoga tradition, developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images. These are modern interpretations, not ancient instructions; claims of an unbroken ancient lineage are traditional and debated. Energy and channel notes are traditional / symbolic.",
};

export interface StyleVayuOverlay {
  title: string;
  emphasis: VayuId[];
  note: string;
  practiceCue: string;
}

// Lineage-adapted directional overlay for Guided practice. Keyed by the same
// Style ids as the sequences, so the overlay always follows the sequence style
// and cannot drift from it. Winds are a traditional / symbolic model, not
// measured anatomy; cues stay gentle and none are timed locks.
export const STYLE_VAYU_OVERLAY: Record<Style, StyleVayuOverlay> = {
  hatha: {
    title: "Steady, balanced winds",
    emphasis: ["prana", "apana", "samana"],
    note: "Hatha pairs steady poses with balanced breath. The map gives even weight to inward lift (Prana), core gathering (Samana), and grounding (Apana).",
    practiceCue: "Keep the breath even and the body steady.",
  },
  vinyasa: {
    title: "Breath-led flow",
    emphasis: ["prana", "vyana", "apana"],
    note: "Vinyasa links movement to the breath. Inhale lifts Prana and spreads Vyana outward; exhale grounds Apana as you move.",
    practiceCue: "Let the breath lead the movement: inhale to lift and spread, exhale to settle.",
  },
  kundalini: {
    title: "Rising spinal activation",
    emphasis: ["prana", "udana", "samana"],
    note: "Kundalini-style practice draws attention up the spine. Inhale lifts Prana and Udana from the core toward the crown; Samana gathers at the navel.",
    practiceCue: "With the inhale, let attention rise from the navel through the throat toward the crown.",
  },
  tantra: {
    title: "Subtle channels, seals, and gentle locks",
    emphasis: ["apana", "samana", "udana"],
    note: "Tantric Hatha works with subtle channels and gentle seals. The map emphasizes the three locks (bandhas): root pelvic lift (Apana), navel gathering (Samana), and throat seal (Udana).",
    practiceCue: "Mudra and bandha cues: rest the hands and let a gentle seal follow the breath. Soft root pelvic lift (Apana), light navel draw (Samana), easy throat seal (Udana). Never squeeze or hold forcefully; these are cues, not timed locks.",
  },
  yin: {
    title: "Quiet, grounded release",
    emphasis: ["apana", "samana"],
    note: "Yin holds are long and quiet. The map emphasizes downward release (Apana) and a soft core (Samana) while the breath stays slow.",
    practiceCue: "Let the exhale soften and settle downward; keep the hold gentle.",
  },
  restorative: {
    title: "Rest and settle",
    emphasis: ["apana", "vyana"],
    note: "Restorative practice favors rest and release. The map emphasizes grounding (Apana) with a soft spread of ease to the limbs (Vyana).",
    practiceCue: "Let the exhale ground you and let ease spread to the arms and legs.",
  },
  kemetic: {
    title: "Aligned spine, steady breath",
    emphasis: ["prana", "samana", "udana"],
    note: "Kemetic Yoga pairs upright alignment with steady breath. The map emphasizes the central axis: Prana in the chest, Samana at the navel, and Udana through the throat toward the crown.",
    practiceCue: "Lengthen the spine and keep the breath steady along the central axis.",
  },
};

export const KUNDALINI_NOTE =
  "Kundalini here means a breath-led practice sequence that uses shared shapes already in this 109-pose library with traditional pranayama breathing (4 in / 2 hold / 6 out). No pose in this library is sourced or tagged as a Kundalini posture, and this is not a lineage-specific Kundalini class or kriya. Move gently, keep holds short and optional, and skip anything that does not feel safe.";

export const TANTRA_NOTE =
  "Tantra here means safe, non-sexual practices drawn from Tantric Hatha and subtle-body traditions: shared asana shapes, gentle pranayama, symbolic attention to the chakras, and simple mantra or gazing. No pose in this library is sourced or tagged as a Tantric posture. These are educational sequences, not a lineage initiation, ritual, or teacher training. Move gently, keep holds short and optional, and skip anything that does not feel safe.";

export const KEMETIC_NOTE =
  "Kemetic Yoga is a modern system developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep in Chicago from their reading of ancient Egyptian temple images and hieroglyphic texts. Claims that it preserves an unbroken tradition older than Indian yoga are traditional and debated (SAGE Encyclopedia of African Cultural Heritage in North America, 2015; Wikipedia, 'Kemetic yoga', accessed 19 December 2026). This app presents it as a living modern tradition inspired by ancient Egypt. The eight Kemetic poses here are project illustrations of modern Kemetic Yoga shapes. Energy and channel language is a traditional / symbolic cross-map, not measured anatomy or medical advice.";

export const GENTLE_KUMBHAKA_ID = "gentle-kumbhaka-4-2-6";

export const GENTLE_KUMBHAKA: SequenceBreathPattern = {
  id: GENTLE_KUMBHAKA_ID,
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

export const KEMETIC_RULE_OF_FOUR_ID = "kemetic-rule-of-four-gentle";

export const KEMETIC_RULE_OF_FOUR: SequenceBreathPattern = {
  id: KEMETIC_RULE_OF_FOUR_ID,
  name: "Rule of Four (gentle)",
  label: "traditional",
  description:
    "The Kemetic Yoga Rule of Four Breathing divides each breath into inhale, pause, exhale, and pause. This app keeps each pause to 1 second, and both pauses are optional; breathe out sooner if you feel any strain.",
  phases: [
    { kind: "inhale", seconds: 4 },
    { kind: "hold-in", seconds: 1 },
    { kind: "exhale", seconds: 6 },
    { kind: "hold-out", seconds: 1 },
  ],
  sourceRef:
    "Kemetic Yoga Rule of Four Breathing (Yirser Ra Hotep, Gaia 2016; yogajala.com Kemetic Yoga guide); pauses shortened to 1 second for safety",
};

// Curated flows built only from pose ids in the 109-pose library. They use each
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
    aims: ["flexibility", "strength"],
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
    aims: ["flexibility", "calm"],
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
    aims: ["strength", "balance"],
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
    aims: ["warm-up"],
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
    aims: ["strength", "core"],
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
    aims: ["flexibility", "calm"],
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
    aims: ["calm", "sleep"],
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
    aims: ["vital-force", "calm"],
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
    aims: ["light-body", "calm"],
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
    aims: ["light-body", "calm", "sleep"],
    poses: [
      "sukhasana",
      "dandasana",
      "janu-sirsasana",
      "supta-baddha-konasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "warm-up-before-exercise",
    style: "vinyasa",
    title: "Warm-Up Before Exercise",
    level: "beginner",
    suggestedBreaths: 3,
    summary:
      "A short general warm-up: gentle standing shapes, cat-cow, and easy lunges to raise blood flow and loosen joints. It is not a sport-specific warm-up. Move at an easy pace and stop if anything hurts.",
    aims: ["warm-up"],
    poses: [
      "tadasana",
      "urdhva-hastasana",
      "marjaryasana-bitilasana",
      "adho-mukha-svanasana",
      "anjaneyasana",
      "virabhadrasana-i",
      "utkatasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "cool-down-and-recover",
    style: "hatha",
    title: "Cool-Down and Recover",
    level: "beginner",
    suggestedBreaths: 5,
    summary:
      "Quiet shapes and slower breath for after exercise. Rest in each shape, use supports, and leave out anything that feels sharp or strained.",
    aims: ["cool-down"],
    poses: [
      "balasana",
      "marjaryasana-bitilasana",
      "uttanasana",
      "anjaneyasana",
      "setu-bandhasana",
      "supta-matsyendrasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "desk-reset",
    style: "hatha",
    title: "Desk Reset — Neck, Shoulders, and Back",
    level: "beginner",
    suggestedBreaths: 4,
    summary:
      "A short movement break for the neck, shoulders, upper back, and hips after sitting. It is a general reset, not a treatment for pain or posture problems.",
    aims: ["desk-reset"],
    poses: [
      "sukhasana",
      "tadasana",
      "urdhva-hastasana",
      "garudasana",
      "marjaryasana-bitilasana",
      "bhujangasana",
      "ardha-matsyendrasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "strong-core-and-balance",
    style: "hatha",
    title: "Strong Core and Balance",
    level: "intermediate",
    suggestedBreaths: 4,
    summary:
      "A steady sequence for the trunk, hips, and standing balance. Take the modifications shown, rest between shapes, and skip arm balances if your wrists or shoulders need care.",
    aims: ["core", "strength", "balance"],
    poses: [
      "tadasana",
      "utkatasana",
      "navasana",
      "dandasana",
      "vasisthasana",
      "virabhadrasana-iii",
      "setu-bandhasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "hips-and-legs",
    style: "hatha",
    title: "Hips and Legs",
    level: "mixed",
    suggestedBreaths: 5,
    summary:
      "A mixed-length sequence for the hips, inner thighs, hamstrings, and legs. Move slowly, never force a stretch, and shorten any hold that feels like strain.",
    aims: ["flexibility", "strength"],
    poses: [
      "anjaneyasana",
      "utkatasana",
      "prasarita-padottanasana",
      "baddha-konasana",
      "janu-sirsasana",
      "upavistha-konasana",
      "setu-bandhasana",
      "savasana",
    ],
  },
  {
    id: "spine-and-back-care",
    style: "hatha",
    title: "Spine and Back Movement",
    level: "beginner",
    suggestedBreaths: 4,
    summary:
      "Gentle movement for the spine, back, and posture: cat-cow, easy backbends, and slow twists. This is not a treatment for back pain or a spinal condition. Stop if you feel sharp pain or numbness.",
    aims: ["back-care"],
    poses: [
      "marjaryasana-bitilasana",
      "tadasana",
      "urdhva-hastasana",
      "bhujangasana",
      "salabhasana",
      "ardha-matsyendrasana",
      "supta-matsyendrasana",
      "balasana",
      "savasana",
    ],
  },
  {
    id: "prana-vital-force",
    style: "kundalini",
    title: "Prana and Vital Force — Breath-Led Practice",
    level: "beginner",
    suggestedBreaths: 3,
    summary:
      "Prana or vital force is a traditional idea, not a measured substance. This breath-led sequence pairs shared library shapes with a gentle traditional pranayama hold (4 in / 2 hold / 6 out). Slow-breathing research sits beside the traditional framing. No pose is tagged as a Kundalini posture, and this is not a lineage class or a claim to awaken kundalini.",
    aims: ["vital-force"],
    breathPattern: GENTLE_KUMBHAKA,
    poses: [
      "sukhasana",
      "marjaryasana-bitilasana",
      "salabhasana",
      "matsyasana",
      "setu-bandhasana",
      "ardha-matsyendrasana",
      "supta-baddha-konasana",
      "savasana",
    ],
  },
  {
    id: "subtle-body-light-body",
    style: "tantra",
    title: "Subtle Body (Light Body) — Gentle Practice",
    level: "beginner",
    suggestedBreaths: 4,
    summary:
      "The light or etheric body is a traditional subtle-body idea, not anatomy. This gentle Tantric Hatha-style sequence uses shared shapes, slow breath, symbolic attention along the spine, and optional quiet mantra or gaze. It makes no claim to build, measure, or see a light body, and it is not a lineage initiation or ritual.",
    aims: ["light-body"],
    breathPattern: GENTLE_KUMBHAKA,
    poses: [
      "sukhasana",
      "dandasana",
      "baddha-konasana",
      "bhujangasana",
      "matsyasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "wind-down-for-rest",
    style: "restorative",
    title: "Wind Down for Rest",
    level: "beginner",
    suggestedBreaths: 6,
    summary:
      "Quiet, supported shapes with long exhales before rest. Use cushions and blankets, keep every hold gentle, and stop if you feel uncomfortable. This is not a treatment for insomnia.",
    aims: ["sleep", "calm"],
    poses: [
      "balasana",
      "supta-baddha-konasana",
      "supta-matsyendrasana",
      "viparita-karani",
      "savasana",
    ],
  },
  {
    id: "surya-namaskar-basics",
    style: "vinyasa",
    title: "Sun Salutation, Step by Step",
    level: "beginner",
    suggestedBreaths: 2,
    summary:
      "A slow, step-by-step Sun Salutation (Surya Namaskar) round built from library shapes. Each pose is shown once so you can learn the order; in a flowing round you return through the same shapes to Mountain Pose. Step instead of jumping and rest whenever you need.",
    aims: ["warm-up", "flexibility", "balance"],
    poses: [
      "tadasana",
      "urdhva-hastasana",
      "uttanasana",
      "anjaneyasana",
      "adho-mukha-svanasana",
      "ashtanga-namaskara",
      "bhujangasana",
      "savasana",
    ],
  },
  {
    id: "kemetic-temple-series",
    style: "kemetic",
    title: "Kemetic Yoga — Temple Series",
    level: "mixed",
    suggestedBreaths: 4,
    summary:
      "A gentle eight-shape series in the modern Kemetic Yoga tradition: standing breath, chest opening, seated and kneeling twists, and a quiet lotus seat. Move slowly, keep every pause soft and optional, and skip anything that does not feel safe. Kemetic Yoga was developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images; claims of an unbroken ancient lineage are traditional and debated.",
    aims: ["flexibility", "calm"],
    breathPattern: KEMETIC_RULE_OF_FOUR,
    poses: [
      "pose-of-selkhet",
      "pose-of-ka",
      "pose-of-ausar",
      "geb-pose",
      "maat-pose",
      "pose-of-immortality",
      "pose-of-anpu",
      "nefertem-lotus",
    ],
  },
];
