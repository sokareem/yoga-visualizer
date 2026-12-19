import type { PoseBase } from "../types";
import {
  KEMETIC_TRADITIONAL_CROSSMAP,
  SLOW_BREATHING_AUTONOMIC,
  SLOW_BREATHING_PHYSIOLOGY,
  MUSCLE_LOAD_HEART_RATE,
  YOGA_ADVERSE_EVENTS,
} from "../sources";

// Eight Kemetic Yoga poses from the modern Kemetic Yoga tradition (developed
// by Dr. Asar Hapi and Yirser Ra Hotep in 1970s Chicago from their reading of
// ancient Egyptian temple images and hieroglyphic texts). These are modern
// interpretations of the shapes, not ancient instructions. Claims that the
// tradition is an unbroken practice older than Indian yoga are traditional and
// debated by historians. All energy and channel language is a traditional /
// symbolic cross-map for display, not measured anatomy or medical advice.
//
// Images are original flat illustrations made for this project (own work) and
// are labelled "Illustration" everywhere. The source list for pose shapes is
// KEMETIC_YOGA_POSES and KEMETIC_YOGA_TRADITION in sources.ts.

export const KEMETIC_POSES: PoseBase[] = [
  {
    id: "pose-of-selkhet",
    names: { english: "Pose of Selkhet", sanskrit: "Kemetic: Selkhet" },
    image: {
      src: "/poses/pose-of-selkhet.jpg",
      alt: "Illustration: a figure stands tall on a mat with feet hip-width apart and both arms lifted with open palms facing up.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.50, 0.08], base: [0.50, 0.50] },
    },
    energyFlow: {
      direction: "rising",
      name: "Rising flow",
      description:
        "In this app's symbolic map, the tall standing shape with open palms is pictured lifting the breath upward. This is a traditional / symbolic image, not a measured current or a classical Kemetic teaching.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    benefits: [
      "Trains steady standing balance",
      "Opens the chest and shoulders",
      "Gives a simple shape for slow, even breathing",
    ],
    commonMistakes: [
      "Locking the knees",
      "Lifting the shoulders toward the ears",
      "Arching the lower back as the arms lift",
    ],
    modifications: [
      "Keep the feet wider apart for steadiness",
      "Lift the arms only to a comfortable height",
      "Practise seated on a chair with the arms lifted gently",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Stand tall on the inhale. Let the shoulders soften and the palms open on the exhale.",
    },
    energyCenters: [
      { center: "anahata", activationScore: 0.64, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.52, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "manipura", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.42, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing with an open chest and steady standing",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_AUTONOMIC,
      },
      {
        metric: "muscle work",
        direction: "increase",
        driver: "standing with the arms lifted",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
    ],
  },
  {
    id: "pose-of-ka",
    names: { english: "Pose of Ka", sanskrit: "Kemetic: Ka" },
    image: {
      src: "/poses/pose-of-ka.jpg",
      alt: "Illustration: a figure stands tall on a mat with arms lifted wide to the sides, elbows softly bent, palms open, and chest lifted.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.50, 0.09], base: [0.50, 0.50] },
    },
    energyFlow: {
      direction: "expanding",
      name: "Expanding flow",
      description:
        "The lifted chest and raised arms are pictured opening the upper body and spreading the breath. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    benefits: [
      "Opens the chest and front shoulders",
      "Moves the upper back gently",
      "Pairs an open chest with slow breath",
    ],
    commonMistakes: [
      "Craning the neck back too far",
      "Letting the ribs flare and the lower back sag",
      "Shrugging the shoulders toward the ears",
    ],
    modifications: [
      "Keep the head level and look forward",
      "Keep the hands below shoulder height",
      "Do the arm shape seated on a chair",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Lift the chest and open the arms on the inhale. Keep the chin easy and soften on the exhale.",
    },
    energyCenters: [
      { center: "anahata", activationScore: 0.68, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.54, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "manipura", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.40, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing with an open chest",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_PHYSIOLOGY,
      },
      {
        metric: "muscle work",
        direction: "increase",
        driver: "holding the arms open at shoulder height",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
    ],
  },
  {
    id: "pose-of-ausar",
    names: { english: "Pose of Ausar", sanskrit: "Kemetic: Ausar" },
    image: {
      src: "/poses/pose-of-ausar.jpg",
      alt: "Illustration: a figure stands on a mat with both hands stacked on the center of the chest and the upper body turned slightly to one side.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.48, 0.09], base: [0.49, 0.52] },
    },
    energyFlow: {
      direction: "circulating",
      name: "Circulating flow",
      description:
        "The gentle upper-body turn with hands at the heart is pictured as a slow spiral around a tall spine. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    sides: 2,
    benefits: [
      "Gently turns the upper spine",
      "Opens the chest and shoulders",
      "Trains tall, steady standing",
    ],
    commonMistakes: [
      "Twisting from the lower back",
      "Letting the hips turn with the chest",
      "Pressing hard into the chest",
    ],
    modifications: [
      "Reduce the turn and keep the hips square",
      "Do the twist seated on a chair",
      "Rest one hand on the chest and the other on the ribs",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Grow tall on the inhale. Turn gently to one side on the exhale, then return and switch sides.",
    },
    energyCenters: [
      { center: "anahata", activationScore: 0.66, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "manipura", activationScore: 0.50, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.42, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "muscle work",
        direction: "increase",
        driver: "gentle standing twist with hands at the chest",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing in a tall standing shape",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_AUTONOMIC,
      },
    ],
  },
  {
    id: "geb-pose",
    names: { english: "Geb Pose", sanskrit: "Kemetic: Geb" },
    image: {
      src: "/poses/geb-pose.jpg",
      alt: "Illustration: a figure sits on a mat in a gentle spinal twist with one knee bent and crossed, torso turned toward the knee, and hands resting on the knee and mat.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.49, 0.16], base: [0.47, 0.64] },
    },
    energyFlow: {
      direction: "circulating",
      name: "Circulating flow",
      description:
        "The seated twist is pictured as a slow spiral through the waist and spine. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    sides: 2,
    benefits: [
      "Turns the spine and waist",
      "Stretches the hips and outer thigh",
      "Gives a steady seat for slow breath",
    ],
    commonMistakes: [
      "Rounding the lower back",
      "Pulling hard on the knee",
      "Forcing the twist toward the floor",
    ],
    modifications: [
      "Sit on a folded blanket to help the spine stay tall",
      "Keep the top knee bent and rest the hand on the knee",
      "Turn only a small amount toward the bent knee",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Lengthen the spine on the inhale. Turn a little on the exhale and keep the belly soft.",
    },
    energyCenters: [
      { center: "manipura", activationScore: 0.62, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "svadhisthana", activationScore: 0.54, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "anahata", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.40, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "muscle work",
        direction: "increase",
        driver: "upright seated twist",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing in a steady seated shape",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_PHYSIOLOGY,
      },
    ],
  },
  {
    id: "maat-pose",
    names: { english: "Maat Pose", sanskrit: "Kemetic: Maat" },
    image: {
      src: "/poses/maat-pose.jpg",
      alt: "Illustration: a figure sits cross-legged on a mat with a tall spine and both arms extended wide to the sides with open palms.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.50, 0.17], base: [0.50, 0.66] },
    },
    energyFlow: {
      direction: "expanding",
      name: "Expanding flow",
      description:
        "The open arms and wide seat are pictured spreading the breath across the chest and out through the hands. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    sides: 2,
    benefits: [
      "Opens the chest and shoulders",
      "Turns the upper spine gently",
      "Creates a wide, steady seated base",
    ],
    commonMistakes: [
      "Letting the arms drop and the chest collapse",
      "Twisting forcefully",
      "Rounding the back",
    ],
    modifications: [
      "Sit on a folded blanket or with the back near a wall",
      "Keep one or both hands lower",
      "Do the arm opening seated on a chair",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Open the arms wide on the inhale. Turn gently and lengthen the exhale.",
    },
    energyCenters: [
      { center: "anahata", activationScore: 0.66, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "manipura", activationScore: 0.52, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.48, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "svadhisthana", activationScore: 0.44, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.40, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing with open arms and a steady seat",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_AUTONOMIC,
      },
      {
        metric: "muscle work",
        direction: "increase",
        driver: "holding the arms open to the sides",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
    ],
  },
  {
    id: "pose-of-immortality",
    names: { english: "Pose of Immortality", sanskrit: "Kemetic: Heh posture" },
    image: {
      src: "/poses/pose-of-immortality.jpg",
      alt: "Illustration: a figure kneels in a low lunge on a mat with one foot forward, torso twisted, and palms pressed together at the chest.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "side",
      spine: { crown: [0.39, 0.18], base: [0.56, 0.56] },
    },
    energyFlow: {
      direction: "circulating",
      name: "Circulating flow",
      description:
        "The low kneeling twist is pictured drawing the breath up the spine as the chest turns. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "intermediate",
    sides: 2,
    benefits: [
      "Stretches the hip flexors and thighs",
      "Turns the spine from a low kneeling base",
      "Trains steady balance in a lunge",
    ],
    commonMistakes: [
      "Letting the front knee fall inward",
      "Twisting from the lower back only",
      "Hunching the shoulders as the chest turns",
    ],
    modifications: [
      "Pad the back knee with a folded blanket",
      "Keep the back knee lifted or use a smaller lunge",
      "Keep the palms at the heart, as shown; add an elbow bind only with a teacher and only if it is comfortable",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Sink into the lunge on the inhale. Turn the chest gently and press the palms together on the exhale.",
    },
    energyCenters: [
      { center: "manipura", activationScore: 0.66, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "anahata", activationScore: 0.54, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.44, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "muscle work",
        direction: "increase",
        driver: "low lunge and kneeling twist",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
      {
        metric: "injury risk",
        direction: "increase",
        driver: "knee pressure in a deep lunge if rushed",
        sourceType: "research",
        sourceRef: YOGA_ADVERSE_EVENTS,
      },
    ],
  },
  {
    id: "pose-of-anpu",
    names: { english: "Pose of Anpu", sanskrit: "Kemetic: Anpu" },
    image: {
      src: "/poses/pose-of-anpu.jpg",
      alt: "Illustration: a figure kneels upright on a mat with one hand resting on the chest and the other arm reaching straight up.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.50, 0.22], base: [0.50, 0.68] },
    },
    energyFlow: {
      direction: "centering",
      name: "Centering flow",
      description:
        "The kneeling shape with one hand on the heart and one arm lifted is pictured gathering breath at the center and reaching it upward. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    sides: 2,
    benefits: [
      "Opens the chest and shoulders",
      "Trains upright kneeling posture",
      "Pairs a steady seat with slow breath",
    ],
    commonMistakes: [
      "Arching the lower back as the arm lifts",
      "Leaning away from the kneeling base",
      "Shrugging the raised shoulder",
    ],
    modifications: [
      "Sit on a chair with one hand on the chest and the other arm lifted",
      "Place a folded blanket under the knees",
      "Lift the arm only to a comfortable height",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Lift the arm and open the chest on the inhale. Rest the hand on the heart and settle on the exhale.",
    },
    energyCenters: [
      { center: "anahata", activationScore: 0.68, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "ajna", activationScore: 0.50, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "vishuddha", activationScore: 0.46, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "manipura", activationScore: 0.42, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow breathing with an upright chest",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_AUTONOMIC,
      },
      {
        metric: "muscle work",
        direction: "increase",
        driver: "kneeling with one arm lifted",
        sourceType: "research",
        sourceRef: MUSCLE_LOAD_HEART_RATE,
      },
    ],
  },
  {
    id: "nefertem-lotus",
    names: { english: "Nefertem Lotus Pose", sanskrit: "Kemetic: Nefertem" },
    image: {
      src: "/poses/nefertem-lotus.jpg",
      alt: "Illustration: a figure sits cross-legged on a mat with a tall spine, eyes closed, and hands resting on the knees.",
      kind: "illustration",
      license: "own",
      creator: "Yoga Visualizer project",
      changes: "Original flat illustration made for this project; resized to fit within 900 px.",
      view: "front",
      spine: { crown: [0.50, 0.12], base: [0.50, 0.65] },
    },
    energyFlow: {
      direction: "centering",
      name: "Centering flow",
      description:
        "The quiet seated shape is pictured gathering the breath and attention along the center line. This is a traditional / symbolic image, not a measured current.",
      sourceType: "traditional",
      sourceRef: KEMETIC_TRADITIONAL_CROSSMAP,
    },
    styles: ["kemetic"],
    difficulty: "beginner",
    benefits: [
      "Opens the hips in a comfortable cross-legged seat",
      "Gives a stable base for slow breathing",
      "Lets the spine rest tall",
    ],
    commonMistakes: [
      "Forcing the feet onto the opposite thighs (full lotus is not needed)",
      "Rounding the lower back",
      "Letting the knees ache without support",
    ],
    modifications: [
      "Sit in the comfortable cross-legged seat shown, or in half-lotus; full lotus is optional and not needed",
      "Sit on a folded blanket or a chair",
      "Place cushions under the knees",
    ],
    breathCue: {
      pattern: "slow-nasal",
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      instruction: "Lengthen the spine on the inhale. Let the shoulders and jaw soften on the exhale.",
    },
    energyCenters: [
      { center: "ajna", activationScore: 0.64, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "anahata", activationScore: 0.52, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "muladhara", activationScore: 0.48, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "svadhisthana", activationScore: 0.44, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
      { center: "sahasrara", activationScore: 0.42, sourceType: "traditional", sourceRef: KEMETIC_TRADITIONAL_CROSSMAP },
    ],
    physiologyEffects: [
      {
        metric: "HRV",
        direction: "increase",
        driver: "slow nasal breathing in a comfortable seated shape",
        sourceType: "research",
        sourceRef: SLOW_BREATHING_PHYSIOLOGY,
      },
      {
        metric: "injury risk",
        direction: "increase",
        driver: "knee pressure if a lotus seat is forced",
        sourceType: "research",
        sourceRef: YOGA_ADVERSE_EVENTS,
      },
    ],
  },
];
