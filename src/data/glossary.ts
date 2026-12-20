// Plain-language explainers for the energy words used across the app.
// Each entry gives the traditional meaning, the research status, a caution,
// and a page where the user can read more. Every entry is traditional /
// symbolic framing next to honest research limits, never a measured claim.

export type GlossaryId =
  | "kundalini"
  | "prana"
  | "vital-force"
  | "nadi"
  | "chakra"
  | "bandha"
  | "dharana"
  | "subtle-body"
  | "light-body"
  | "meridian"
  | "acupoint"
  | "kumbhaka"
  | "vayu";

export interface GlossaryTermDef {
  id: GlossaryId;
  term: string;
  short: string; // one-line plain meaning
  meaning: string; // traditional meaning in plain words
  research: string; // what research does and does not show
  caution?: string;
  linkHref: string;
  linkText: string;
}

export const GLOSSARY_NOTE =
  "Energy words on this site name traditional / symbolic ideas from Indian and Chinese traditions. They are not measured anatomy. Each entry shows the research status and a page where you can read more.";

export const GLOSSARY_TERMS: GlossaryTermDef[] = [
  {
    id: "kundalini",
    term: "Kundalini",
    short: "In yogic tradition, energy pictured as a coiled serpent at the base of the spine.",
    meaning:
      "Kundalini is a traditional Tantric and Hatha idea. It is pictured as a coiled energy at the base of the spine that can rise along the central channel. In this app, \"Kundalini\" names a slow breath-led sequence built from shared library shapes.",
    research:
      "No reliable evidence shows kundalini as a measurable force or structure. Some people report intense physical or emotional experiences in kundalini-style practices; that research relies on self-report.",
    caution:
      "This app does not teach kundalini awakening, forceful breathing, or kriya. Stop, breathe normally, and rest if you feel dizzy, shaky, or overwhelmed.",
    linkHref: "/tantra.html",
    linkText: "Read the Tantra guide",
  },
  {
    id: "prana",
    term: "Prana",
    short: "Breath or life force in Indian traditions.",
    meaning:
      "Prana is the traditional Yogic word for breath or life force. Pranayama means the practice of guiding the breath. Tradition pictures prana moving through channels called nadis and gathering at the chakras.",
    research:
      "Slow breathing has measurable effects on heart rate and the autonomic nervous system. Prana itself is not a measured substance, and the energy map is symbolic.",
    linkHref: "/breath.html",
    linkText: "Open the Breathwork guide",
  },
  {
    id: "vital-force",
    term: "Vital force",
    short: "A broad traditional idea of life energy. On this site, a practice category.",
    meaning:
      "Vital force is a general English term for traditional ideas of life energy, close to prana and qi. On this site it labels slow, breath-led sequences with a gentle optional pause after the inhale. It is a practice category, not a medical state.",
    research:
      "There is no measured quantity called vital force. The slow-breathing research shown beside this aim is about breath rate, heart rate variability, and relaxation, not about a vital force.",
    caution: "It is not a diagnosis, treatment, or test of health.",
    linkHref: "/find.html?aim=vital-force",
    linkText: "See the vital force aim and guides",
  },
  {
    id: "nadi",
    term: "Nadi",
    short: "Channels in yogic tradition that carry prana.",
    meaning:
      "Nadis are channels described in Hatha and Tantric traditions. Three are often named: ida (cool, lunar), pingala (warm, solar), and sushumna (central, along the spine). Nadi Shodhana is alternate-nostril breathing.",
    research:
      "No reliable anatomical evidence shows nadis as discrete structures. The app gives no medical or energy-channel claim.",
    linkHref: "/channels.html#research-findings",
    linkText: "Read the channel research notes",
  },
  {
    id: "chakra",
    term: "Chakra (energy center)",
    short: "Seven centers along the spine in modern yogic tradition.",
    meaning:
      "Chakras are meditative centers pictured along the central channel. This app uses the modern seven-center model as a symbolic attention map for poses and breath. Active points and scores are traditional / symbolic.",
    research:
      "No reliable evidence shows chakras as anatomical structures. Chakra-focused meditation research is limited. Scores in this app are relative symbolic labels, not measurements.",
    caution: "This app does not claim that a pose opens, balances, or heals a chakra.",
    linkHref: "/channels.html#research-findings",
    linkText: "Read the channel and chakra notes",
  },
  {
    id: "bandha",
    term: "Bandha",
    short: "A traditional yogic lock or seal.",
    meaning:
      "Bandhas are locks taught in Hatha traditions. Mula Bandha is a gentle lift of the pelvic floor. Classical teaching pairs locks with breath and says they gather prana. This app explains them and does not time them.",
    research:
      "No good studies show that bandhas move energy or treat disease. The gentle lift is close to pelvic floor exercise, which has evidence for bladder control and pelvic support. That research is about the muscle, not the spiritual practice.",
    caution:
      "Learn locks in person from a qualified teacher. Do not squeeze hard. Talk to a doctor first if you are pregnant or unsure.",
    linkHref: "/breath.html#bandhas",
    linkText: "Read the Bandhas guide",
  },
  {
    id: "dharana",
    term: "Dharana",
    short: "Concentration: holding attention on one point.",
    meaning:
      "Dharana is the yogic practice of concentrating or holding attention on one point, such as the breath, a sound, or a center along the spine. It is a step toward meditation (dhyana).",
    research:
      "Research on attention training and meditation is about attention and mood, not about chakras or energy. Effects are modest and depend on the practice.",
    linkHref: "/tantra.html",
    linkText: "Read the Chakra Dharana card",
  },
  {
    id: "subtle-body",
    term: "Subtle body",
    short: "A traditional map of the person beyond the physical body.",
    meaning:
      "The subtle body is a traditional yogic idea: a body of breath and mind mapped with prana, nadis, and chakras. Energy flow, centers, and channel links on this site belong to that symbolic map.",
    research:
      "The subtle body is not a measured anatomical structure. The app shows it as a traditional map for reflection and never as a body scan.",
    linkHref: "/tantra.html",
    linkText: "Read about the subtle body in Tantra",
  },
  {
    id: "light-body",
    term: "Light body (etheric)",
    short: "A traditional subtle-body idea of a body of light or vital force.",
    meaning:
      "Light body, or etheric body, is a traditional subtle-body idea found in several yogic and esoteric traditions. On this site it is a symbolic theme for gentle, breath-led sequences with attention along the spine.",
    research:
      "There is no measured light body or etheric body. The app makes no claim to build, measure, or see one. Research beside this aim is about slow breathing and gentle movement only.",
    caution: "It is a traditional / symbolic aim, not a health promise.",
    linkHref: "/find.html?aim=light-body",
    linkText: "See the light body aim and guides",
  },
  {
    id: "meridian",
    term: "Meridian",
    short: "A channel in traditional Chinese medicine. Not measured anatomy.",
    meaning:
      "Meridians are the channels of traditional Chinese medicine, with acupoints along them. They are not the same as the yogic nadis. This app shows a schematic map and traditional links beside research findings.",
    research:
      "Meridians are a traditional model, not a measured anatomical structure. No high-quality study shows them as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019).",
    linkHref: "/channels.html#research-findings",
    linkText: "Read the meridian research notes",
  },
  {
    id: "acupoint",
    term: "Acupoint",
    short: "A named point on a meridian in traditional Chinese medicine.",
    meaning:
      "Acupoints are specific locations on the traditional meridians, such as LU-1 or BL-23. The pose cards list points that tradition links with a pose.",
    research:
      "Acupoints are traditional locations, not measured anatomy. This app gives no needling, pressure, or self-treatment instructions.",
    linkHref: "/channels.html",
    linkText: "Open the channel and acupoint map",
  },
  {
    id: "kumbhaka",
    term: "Kumbhaka",
    short: "Breath retention in pranayama.",
    meaning:
      "Kumbhaka means a pause or hold of the breath in traditional pranayama. In this app it is only a short, soft pause after the inhale (2 seconds in the gentle hold pattern).",
    research:
      "Slow breathing has good research support. Breath holds have less, and forceful holds can be unsafe. Keep any hold short and optional.",
    caution:
      "Never force a hold. Breathe out sooner if you feel strain. Skip holds if you are pregnant or have a heart, breathing, eye, or seizure condition, high or low blood pressure, or a history of fainting or panic.",
    linkHref: "/breath.html#pranayama",
    linkText: "Read the pranayama guide",
  },
  {
    id: "vayu",
    term: "Vayu (five winds)",
    short: "Five traditional winds that picture how prana moves in different directions.",
    meaning:
      "Pancha vayus are five winds in yogic and Ayurvedic tradition: prana (inward and up), apana (down), samana (gathering at the core), udana (up through throat and crown), and vyana (outward to the limbs). The Five Winds page uses one simple breath pattern to help you sense each direction.",
    research:
      "Vayus are not measured anatomy. Research on breathing, heart rate variability, the vagus nerve, interoception, and connective tissue describes real body processes shown beside the map; it does not measure the winds.",
    caution: "Directional cues are a practice aid, not a diagnosis or treatment.",
    linkHref: "/vayus.html",
    linkText: "Open the Five Winds map",
  },
];

export const GLOSSARY_BY_ID = new Map<string, GlossaryTermDef>(GLOSSARY_TERMS.map((t) => [t.id, t]));
