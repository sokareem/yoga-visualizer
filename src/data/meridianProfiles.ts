import type {
  CenterId,
  ChannelId,
  EmotionResearchNote,
  MeridianOpening,
  PoseEmotions,
  TraditionalEmotion,
} from "./types";
import {
  TCM_CHANNELS,
  TCM_FIVE_EMOTIONS,
  CHAKRA_EMOTION_THEME,
  YOGA_ANXIETY_REVIEW,
  YOGA_STRESS_REVIEW,
  YOGA_TRAUMA_REVIEW,
  KEMETIC_TRADITIONAL_CROSSMAP,
} from "./sources";

// Traditional channel and emotion profiles for every pose.
// Every entry here is traditional / symbolic, except the single
// `emotions.research` note, which says what research does and does not show.
// No study shows that a pose releases a specific emotion.

export interface MeridianProfile {
  meridianOpenings: MeridianOpening[];
  emotions: PoseEmotions;
}

const O = (
  channel: ChannelId,
  points: string[],
  note: string,
  ref: string = TCM_CHANNELS,
): MeridianOpening => ({ channel, points, note, sourceType: "traditional", sourceRef: ref });

const tcm = (emotion: string, channel: ChannelId | undefined, note: string): TraditionalEmotion => ({
  emotion,
  framework: "tcm-five-emotions",
  ...(channel ? { channel } : {}),
  note,
  sourceType: "traditional",
  sourceRef: TCM_FIVE_EMOTIONS,
});

const chakra = (emotion: string, center: CenterId, note: string): TraditionalEmotion => ({
  emotion,
  framework: "chakra-theme",
  center,
  note,
  sourceType: "traditional",
  sourceRef: CHAKRA_EMOTION_THEME,
});

const TCM_ORG_NOTE = "TCM organs are functional systems, not anatomical organs.";

const RESEARCH_MOVE: EmotionResearchNote = {
  note: "No study shows that this pose releases a specific emotion. Reviews of whole yoga practice find small average benefits for anxiety and stress, with low to moderate certainty. The traditional links above are symbolic, not clinical claims.",
  sourceType: "research",
  sourceRef: YOGA_ANXIETY_REVIEW,
};

const RESEARCH_CALM: EmotionResearchNote = {
  note: "No study shows that this pose releases a specific emotion. Calmer practices may support mood through slower breathing, rest, and attention. Reviews rate evidence for whole yoga practices as modest and low to moderate certainty.",
  sourceType: "research",
  sourceRef: YOGA_STRESS_REVIEW,
};

const RESEARCH_HIP: EmotionResearchNote = {
  note: "Some people report strong feelings during hip or back opening, but research finds no evidence that emotions are stored in specific muscles or fascia. Trauma-sensitive yoga reviews do not support an 'emotional release' mechanism.",
  sourceType: "research",
  sourceRef: YOGA_TRAUMA_REVIEW,
};

export const MERIDIAN_PROFILES: Record<string, MeridianProfile> = {
  // ---------- Standing ----------
  tadasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The tall, upright spine and lifted crown are symbolically linked with the Governing Vessel on the back midline."),
      O("kidney", ["KI-1"], "Rooting through the feet is traditionally linked with the Kidney channel point on the sole."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and safety", "muladhara", "Contemporary Root chakra theme: feeling grounded."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "virabhadrasana-i": {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The front lunge leg and hip flexor are traditionally linked with the Stomach channel on the front of the leg."),
      O("spleen", ["SP-6"], "The inner leg and hip are traditionally linked with the Spleen channel."),
      O("lung", ["LU-1"], "Open arms and lifted chest are traditionally linked with the Lung channel across the chest and inner arm."),
    ],
    emotions: {
      traditional: [
        chakra("Confidence and will", "manipura", "Contemporary Solar Plexus theme: personal power and steadiness."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "virabhadrasana-ii": {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The bent front leg is traditionally linked with the Stomach channel."),
      O("gallbladder", ["GB-30"], "The wide hip and outer leg line are traditionally linked with the Gallbladder channel."),
      O("heart", ["HT-1"], "Open arms and broad chest are traditionally linked with the Heart channel from the armpit down the inner arm."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and confidence", "manipura", "Contemporary Solar Plexus theme: will and self-esteem."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  vrksasana: {
    meridianOpenings: [
      O("kidney", ["KI-1"], "Standing on one foot is traditionally linked with the Kidney channel starting at the sole."),
      O("spleen", ["SP-6"], "The standing inner leg and hip are traditionally linked with the Spleen channel."),
      O("lung", ["LU-1"], "Arms lifted overhead are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Groundedness and balance", "muladhara", "Contemporary Root chakra theme: stability."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  utkatasana: {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The bent thighs are traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The inner thigh line is traditionally linked with the Spleen channel."),
      O("large-intestine", ["LI-4"], "Extended arms are traditionally linked with the Large Intestine channel on the outer arm."),
    ],
    emotions: {
      traditional: [
        chakra("Will and confidence", "manipura", "Contemporary Solar Plexus theme: strength and effort."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  trikonasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The side line of hip and outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-14"], "The side stretch at the ribs is traditionally linked with the Liver channel."),
      O("stomach", ["ST-36"], "The straight front leg is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
        chakra("Steadiness and confidence", "manipura", "Contemporary Solar Plexus theme: clear effort and direction."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "virabhadrasana-iii": {
    meridianOpenings: [
      O("governing-vessel", ["GV-4", "GV-20"], "The long horizontal line of the spine is traditionally linked with the Governing Vessel."),
      O("bladder", ["BL-23", "BL-40"], "The standing leg and lower back are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1"], "Balancing on one foot is traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: balance under effort."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  anjaneyasana: {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The deep front lunge is traditionally linked with the Stomach channel."),
      O("kidney", ["KI-3"], "The inner leg and hip flexor line are traditionally linked with the Kidney channel."),
      O("heart", ["HT-1"], "The lifted chest and overhead arms are traditionally linked with the Heart channel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
        chakra("Acceptance and compassion", "anahata", "Contemporary Heart chakra theme: opening the chest."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  garudasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The wrapped arms and rounded upper back are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The outer shoulder and elbow are traditionally linked with the Large Intestine channel."),
      O("pericardium", ["PC-8"], "Wrapped hands and forearms are traditionally linked with the Pericardium channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: steady focus."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  uttanasana: {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The long line down the back and hamstrings is traditionally linked with the Bladder channel."),
      O("kidney", ["KI-3"], "The inner leg line is traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
        chakra("Groundedness", "muladhara", "Contemporary Root chakra theme: letting the head drop and settling down."),
      ],
      research: RESEARCH_CALM,
    },
  },

  // ---------- Floor ----------
  "adho-mukha-svanasana": {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The long back line and hamstrings are traditionally linked with the Bladder channel."),
      O("lung", ["LU-1"], "The lifted chest and strong arms are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The outer arms and shoulders are traditionally linked with the Large Intestine channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Groundedness", "muladhara", "Contemporary Root chakra theme: pressing through the hands and feet."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  balasana: {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The rounded back and folded legs are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-3"], "The folded inner legs are traditionally linked with the Kidney channel."),
      O("governing-vessel", ["GV-20"], "The resting forehead and rounded spine are traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Safety and rest", "muladhara", "Contemporary Root chakra theme: feeling held by the ground."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  bhujangasana: {
    meridianOpenings: [
      O("stomach", ["ST-25"], "The long front of the abdomen and thighs is traditionally linked with the Stomach channel."),
      O("lung", ["LU-1"], "The open chest is traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The lifted breastbone and open shoulders are traditionally linked with the Heart channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Compassion and acceptance", "anahata", "Contemporary Heart chakra theme: opening the chest."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "setu-bandhasana": {
    meridianOpenings: [
      O("conception-vessel", ["CV-17"], "The lifted front of the chest is traditionally linked with the Conception Vessel."),
      O("stomach", ["ST-25"], "The lengthened front abdomen and thighs are traditionally linked with the Stomach channel."),
      O("lung", ["LU-1"], "The open chest is traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Compassion and acceptance", "anahata", "Contemporary Heart chakra theme: opening the chest."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "marjaryasana-bitilasana": {
    meridianOpenings: [
      O("governing-vessel", ["GV-4", "GV-14"], "Rounding and arching the spine along the back midline are traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "The soft belly and front midline are traditionally linked with the Conception Vessel."),
      O("bladder", ["BL-23"], "The lower back and paravertebral muscles are traditionally linked with the Bladder channel."),
    ],
    emotions: {
      traditional: [
        chakra("Ease and flow", "svadhisthana", "Contemporary Sacral theme: moving with the breath."),
        tcm("Fear", undefined, `In TCM, fear is linked with the Kidney system (Water), paired with the Bladder channel. ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  savasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20"], "Resting the whole back body is traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "Soft breathing in the belly is traditionally linked with the Conception Vessel."),
      O("kidney", ["KI-1"], "Letting the feet and legs rest is traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Peace and rest", "sahasrara", "Contemporary Crown theme: quiet and spacious rest."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water); rest is pictured as settling it. ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "viparita-karani": {
    meridianOpenings: [
      O("kidney", ["KI-1"], "The raised legs and inverted feet are traditionally linked with the Kidney channel."),
      O("bladder", ["BL-40"], "The back of the legs and pelvis are traditionally linked with the Bladder channel."),
      O("conception-vessel", ["CV-4"], "The resting belly and front midline are traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Clarity and calm", "ajna", "Contemporary Third Eye theme: quiet perspective."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  salabhasana: {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-13"], "The lifted back line beside the spine is traditionally linked with the Bladder channel."),
      O("governing-vessel", ["GV-4", "GV-14"], "The lifted spine on the back midline is traditionally linked with the Governing Vessel."),
      O("kidney", ["KI-3"], "The lower back and inner leg support are traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Confidence and will", "manipura", "Contemporary Solar Plexus theme: back strength and effort."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "supta-matsyendrasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The twist through hip and outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3", "LR-14"], "The twist through the ribs and inner leg is traditionally linked with the Liver channel."),
      O("stomach", ["ST-25"], "The rotated abdomen is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Ease and release of tension", "svadhisthana", "Contemporary Sacral theme: letting go in the hips and lower back."),
      ],
      research: RESEARCH_MOVE,
    },
  },

  // ---------- Seated ----------
  paschimottanasana: {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The long back line and hamstrings are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1", "KI-3"], "The inner leg line and soles are traditionally linked with the Kidney channel."),
      O("spleen", ["SP-6"], "The inner thigh and leg line are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
        chakra("Insight and turning inward", "ajna", "Contemporary Third Eye theme: quiet attention inward."),
      ],
      research: RESEARCH_CALM,
    },
  },
  sukhasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The crossed inner legs are traditionally linked with the Spleen channel."),
      O("stomach", ["ST-36"], "The folded legs and grounded seat are traditionally linked with the Stomach channel."),
      O("governing-vessel", ["GV-20"], "The tall, easy spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
        chakra("Safety and steadiness", "muladhara", "Contemporary Root chakra theme: a stable seat."),
      ],
      research: RESEARCH_CALM,
    },
  },
  dandasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20"], "The tall seated spine is traditionally linked with the Governing Vessel."),
      O("stomach", ["ST-36"], "The straight, active legs are traditionally linked with the Stomach channel."),
      O("kidney", ["KI-1"], "The flexed feet and leg line are traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and safety", "muladhara", "Contemporary Root chakra theme: seated stability."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  navasana: {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The strong front thighs and hip flexors are traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The inner leg line is traditionally linked with the Spleen channel."),
      O("conception-vessel", ["CV-4"], "The active belly and front midline are traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
        chakra("Will and confidence", "manipura", "Contemporary Solar Plexus theme: core strength and focus."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "ardha-matsyendrasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The seated twist through hip and outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3", "LR-14"], "The twist through the ribs and inner leg is traditionally linked with the Liver channel."),
      O("stomach", ["ST-25"], "The rotated abdomen is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Confidence and will", "manipura", "Contemporary Solar Plexus theme: steady effort in the twist."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "baddha-konasana": {
    meridianOpenings: [
      O("liver", ["LR-3"], "The open inner groin and inner leg are traditionally linked with the Liver channel."),
      O("kidney", ["KI-3"], "The inner leg line is traditionally linked with the Kidney channel."),
      O("spleen", ["SP-6"], "The inner thigh and leg line are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
        chakra("Creativity and ease", "svadhisthana", "Contemporary Sacral theme: softness in the hips."),
      ],
      research: RESEARCH_HIP,
    },
  },

  // ---------- Extension: new standing poses ----------
  "ardha-chandrasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The side line of hip and standing outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-14"], "The long side stretch at the ribs is traditionally linked with the Liver channel."),
      O("kidney", ["KI-1"], "Balancing on one foot is traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: balance and direction."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "parivrtta-baddha-parsvakonasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The lunge and twist through hip and outer leg are traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3", "LR-14"], "The revolved ribs and inner leg are traditionally linked with the Liver channel."),
      O("lung", ["LU-1"], "The bound arms and open chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Focus and will", "manipura", "Contemporary Solar Plexus theme: steady effort in a deep twist."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "parivrtta-trikonasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The twist through hip and outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3", "LR-14"], "The revolved ribs and inner leg are traditionally linked with the Liver channel."),
      O("stomach", ["ST-25"], "The rotated abdomen and front leg are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Focus and will", "manipura", "Contemporary Solar Plexus theme: steady effort in a twist."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "prasarita-padottanasana": {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The wide forward fold along the back and hamstrings is traditionally linked with the Bladder channel."),
      O("liver", ["LR-3"], "The wide inner leg line is traditionally linked with the Liver channel."),
      O("spleen", ["SP-6"], "The inner thigh line is traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
        chakra("Groundedness", "muladhara", "Contemporary Root chakra theme: wide, stable feet."),
      ],
      research: RESEARCH_CALM,
    },
  },
  parsvakonasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The side line of the hip and outer leg is traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-14"], "The side stretch at the ribs is traditionally linked with the Liver channel."),
      O("stomach", ["ST-36"], "The bent front leg is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Confidence and will", "manipura", "Contemporary Solar Plexus theme: steady strength."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  malasana: {
    meridianOpenings: [
      O("stomach", ["ST-25", "ST-36"], "The deep squat through hips and front thighs is traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The inner groin and leg line are traditionally linked with the Spleen channel."),
      O("conception-vessel", ["CV-4"], "The compressed lower abdomen is traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
        chakra("Groundedness and safety", "muladhara", "Contemporary Root chakra theme: close to the earth."),
      ],
      research: RESEARCH_HIP,
    },
  },
  natarajasana: {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The standing front leg is traditionally linked with the Stomach channel."),
      O("heart", ["HT-1"], "The open chest and lifted arms are traditionally linked with the Heart channel."),
      O("kidney", ["KI-1"], "The one-foot balance is traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        tcm("Joy", "heart", `In TCM, joy is linked with the Heart system (Fire). ${TCM_ORG_NOTE}`),
        chakra("Confidence and balance", "manipura", "Contemporary Solar Plexus theme: bold balance."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "urdhva-hastasana": {
    meridianOpenings: [
      O("lung", ["LU-1"], "The lifted chest and overhead arms are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The raised outer arms and shoulders are traditionally linked with the Large Intestine channel."),
      O("governing-vessel", ["GV-20"], "The long line from base to lifted hands is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Openness and compassion", "anahata", "Contemporary Heart chakra theme: reaching upward with an open chest."),
      ],
      research: RESEARCH_MOVE,
    },
  },

  // ---------- Extension: new floor poses ----------
  "chaturanga-dandasana": {
    meridianOpenings: [
      O("lung", ["LU-1"], "The strong arms and chest are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The bent elbows and outer arms are traditionally linked with the Large Intestine channel."),
      O("stomach", ["ST-36"], "The active front legs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Will and confidence", "manipura", "Contemporary Solar Plexus theme: steady strength."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "urdhva-mukha-svanasana": {
    meridianOpenings: [
      O("lung", ["LU-1"], "The lifted, open chest is traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The open shoulders and heart space are traditionally linked with the Heart channel."),
      O("stomach", ["ST-25"], "The lengthened front abdomen and thighs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Compassion and acceptance", "anahata", "Contemporary Heart chakra theme: lifting the chest."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  dhanurasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The open chest and lifted arms are traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The lifted heart space is traditionally linked with the Heart channel."),
      O("stomach", ["ST-25"], "The lengthened front thighs and abdomen are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Joy", "heart", `In TCM, joy is linked with the Heart system (Fire). ${TCM_ORG_NOTE}`),
        chakra("Openness and compassion", "anahata", "Contemporary Heart chakra theme: a full chest opening."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  ustrasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The broad, lifted chest is traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The open heart space is traditionally linked with the Heart channel."),
      O("stomach", ["ST-25"], "The long front thigh and abdomen are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Truth and self-expression", "vishuddha", "Contemporary Throat chakra theme: an open throat in the backbend."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  matsyasana: {
    meridianOpenings: [
      O("lung", ["LU-1", "LU-9"], "The expanded chest and open arms are traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The lifted heart space is traditionally linked with the Heart channel."),
      O("conception-vessel", ["CV-17"], "The open front midline of the chest is traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
        chakra("Truth and self-expression", "vishuddha", "Contemporary Throat chakra theme: the stretched front of the throat."),
      ],
      research: RESEARCH_MOVE,
    },
  },
  halasana: {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The long folded back line and hamstrings are traditionally linked with the Bladder channel."),
      O("governing-vessel", ["GV-4", "GV-14"], "The rounded spine on the back midline is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", undefined, `In TCM, fear is linked with the Kidney system (Water), paired with the Bladder channel. ${TCM_ORG_NOTE}`),
        chakra("Clarity and insight", "ajna", "Contemporary Third Eye theme: turning inward in the folded shape."),
      ],
      research: RESEARCH_CALM,
    },
  },
  sarvangasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-14"], "The long, lifted spine and neck support are traditionally linked with the Governing Vessel."),
      O("bladder", ["BL-13"], "The upper back and shoulder support are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1"], "The raised legs and feet are traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
        chakra("Truth and confidence", "vishuddha", "Contemporary Throat chakra theme: the base of support at the throat."),
      ],
      research: RESEARCH_CALM,
    },
  },
  "supta-baddha-konasana": {
    meridianOpenings: [
      O("liver", ["LR-3"], "The open inner groin and inner leg are traditionally linked with the Liver channel."),
      O("kidney", ["KI-3"], "The inner leg line is traditionally linked with the Kidney channel."),
      O("spleen", ["SP-6"], "The inner thigh and leg line are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
        chakra("Creativity and ease", "svadhisthana", "Contemporary Sacral theme: softness and rest in the hips."),
      ],
      research: RESEARCH_HIP,
    },
  },
  kakasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The strong arms and upper chest are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The bent elbows and outer arms are traditionally linked with the Large Intestine channel."),
      O("stomach", ["ST-36"], "The tucked legs and core effort are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and confidence", "manipura", "Contemporary Solar Plexus theme: steady courage in a balance."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  sirsasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The long inverted spine and crown on the floor are traditionally linked with the Governing Vessel."),
      O("bladder", ["BL-13", "BL-23"], "The back line beside the spine is traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1"], "The inverted legs and feet are traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Clarity and perspective", "ajna", "Contemporary Third Eye theme: turning attention inward and seeing differently."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "eka-pada-rajakapotasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The deep hip rotation and outer hip are traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3", "LR-14"], "The inner groin and side waist are traditionally linked with the Liver channel."),
      O("lung", ["LU-1"], "The lifted chest and reaching arms are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Ease and release", "svadhisthana", "Contemporary Sacral theme: deep hip opening."),
      ],
      research: RESEARCH_HIP,
    },
  },
  "urdhva-dhanurasana": {
    meridianOpenings: [
      O("lung", ["LU-1"], "The wide, open chest and strong arms are traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The lifted heart space is traditionally linked with the Heart channel."),
      O("stomach", ["ST-36"], "The strong front thighs and legs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        tcm("Joy", "heart", `In TCM, joy is linked with the Heart system (Fire). ${TCM_ORG_NOTE}`),
        chakra("Openness and compassion", "anahata", "Contemporary Heart chakra theme: a full upward opening."),
      ],
      research: RESEARCH_MOVE,
    },
  },

  // ---------- Extension: new seated poses ----------
  "janu-sirsasana": {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-40"], "The long back and extended leg hamstring are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-3"], "The folded inner leg is traditionally linked with the Kidney channel."),
      O("liver", ["LR-3"], "The bent knee and inner groin are traditionally linked with the Liver channel."),
    ],
    emotions: {
      traditional: [
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
        chakra("Insight and turning inward", "ajna", "Contemporary Third Eye theme: quiet attention inward."),
      ],
      research: RESEARCH_CALM,
    },
  },
  "upavistha-konasana": {
    meridianOpenings: [
      O("liver", ["LR-3"], "The wide inner leg and groin are traditionally linked with the Liver channel."),
      O("kidney", ["KI-3"], "The inner leg line is traditionally linked with the Kidney channel."),
      O("spleen", ["SP-6"], "The inner thigh line is traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
        chakra("Groundedness", "muladhara", "Contemporary Root chakra theme: a wide, steady base."),
      ],
      research: RESEARCH_HIP,
    },
  },
  padmasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The crossed inner legs and ankles are traditionally linked with the Spleen channel."),
      O("liver", ["LR-3"], "The folded inner groin is traditionally linked with the Liver channel."),
      O("governing-vessel", ["GV-20"], "The long, still spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
        chakra("Peace and connection", "sahasrara", "Contemporary Crown theme: steady, quiet meditation."),
      ],
      research: RESEARCH_CALM,
    },
  },
  vajrasana: {
    meridianOpenings: [
      O("stomach", ["ST-25", "ST-36"], "The kneeling front thighs and folded legs are traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The folded inner legs are traditionally linked with the Spleen channel."),
      O("conception-vessel", ["CV-4"], "The relaxed lower belly is traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
        chakra("Safety and steadiness", "muladhara", "Contemporary Root chakra theme: a calm, grounded seat."),
      ],
      research: RESEARCH_CALM,
    },
  },
  gomukhasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The crossed knees and outer hip are traditionally linked with the Gallbladder channel."),
      O("lung", ["LU-1"], "The shoulder stretch across the chest is traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The bent elbow and outer shoulder are traditionally linked with the Large Intestine channel."),
    ],
    emotions: {
      traditional: [
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
        chakra("Openness and compassion", "anahata", "Contemporary Heart chakra theme: opening the chest and shoulders."),
      ],
      research: RESEARCH_HIP,
    },
  },

  // ---------- Expansion (101-pose library) ----------
  "pincha-mayurasana": {
    meridianOpenings: [
      O("governing-vessel", ["GV-14", "GV-20"], "The inverted, upright spine and lifted legs are symbolically linked with the Governing Vessel on the back midline."),
      O("large-intestine", ["LI-11", "LI-4"], "The strong arms and pressed hands are traditionally linked with the Large Intestine channel on the outer arm."),
      O("lung", ["LU-1"], "The lifted chest and open shoulders are traditionally linked with the Lung channel across the chest."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "ajna", "Contemporary Third Eye theme: steady focus upside down."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  mayurasana: {
    meridianOpenings: [
      O("conception-vessel", ["CV-4", "CV-17"], "The pressed belly and lifted chest are symbolically linked with the Conception Vessel on the front midline."),
      O("large-intestine", ["LI-11", "LI-4"], "The straight arms and planted hands are traditionally linked with the Large Intestine channel."),
      O("governing-vessel", ["GV-4"], "The lifted legs and long back line are traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Confidence and will", "manipura", "Contemporary Solar Plexus theme: core strength and steadiness."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "padma-mayurasana": {
    meridianOpenings: [
      O("conception-vessel", ["CV-4", "CV-17"], "The pressed belly and lifted chest are symbolically linked with the Conception Vessel."),
      O("liver", ["LR-3"], "The folded inner groins and crossed legs are traditionally linked with the Liver channel."),
      O("large-intestine", ["LI-11"], "The straight supporting arms are traditionally linked with the Large Intestine channel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: strength and concentration."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  bhujapidasana: {
    meridianOpenings: [
      O("large-intestine", ["LI-4", "LI-11"], "The planted hands and strong arms are traditionally linked with the Large Intestine channel."),
      O("spleen", ["SP-6"], "The lifted, bent legs and inner thighs are traditionally linked with the Spleen channel."),
      O("governing-vessel", ["GV-14"], "The strengthened upper back is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: balance and inner strength."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  parsvottanasana: {
    meridianOpenings: [
      O("bladder", ["BL-40", "BL-60"], "The long hamstrings and back of the legs are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1"], "The grounded feet are traditionally linked with the Kidney channel on the sole."),
      O("governing-vessel", ["GV-20"], "The long forward-folding spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Groundedness and balance", "muladhara", "Contemporary Root chakra theme: steady feet and a folding spine."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "utthita-hasta-padangusthasana": {
    meridianOpenings: [
      O("kidney", ["KI-1"], "Balancing on one foot is traditionally linked with the Kidney channel on the sole."),
      O("bladder", ["BL-40", "BL-60"], "The lifted straight leg and hamstring are traditionally linked with the Bladder channel."),
      O("liver", ["LR-3"], "The raised inner thigh and hip are traditionally linked with the Liver channel."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and confidence", "manipura", "Contemporary Solar Plexus theme: balance and will."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "ubhaya-padangusthasana": {
    meridianOpenings: [
      O("kidney", ["KI-1"], "Holding the big toes is traditionally linked with the Kidney channel starting on the sole."),
      O("bladder", ["BL-40"], "The lifted straight legs stretch the hamstrings, traditionally linked with the Bladder channel."),
      O("governing-vessel", ["GV-4"], "The balanced spine on the sitting bones is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: core balance and focus."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  virasana: {
    meridianOpenings: [
      O("stomach", ["ST-36", "ST-25"], "The folded knees and front thighs are traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The folded inner legs are traditionally linked with the Spleen channel."),
      O("governing-vessel", ["GV-20"], "The tall, easy spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Safety and steadiness", "muladhara", "Contemporary Root chakra theme: a grounded seat."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "supta-virasana": {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The stretched front thighs and hip flexors are traditionally linked with the Stomach channel."),
      O("spleen", ["SP-6"], "The folded inner legs are traditionally linked with the Spleen channel."),
      O("conception-vessel", ["CV-17"], "The opening chest is symbolically linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Openness and compassion", "anahata", "Contemporary Heart chakra theme: opening the front body."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  bharadvajasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-4", "GV-14"], "The rotated spine is traditionally linked with the Governing Vessel on the back midline."),
      O("gallbladder", ["GB-30", "GB-34"], "The folded legs and outer hip are traditionally linked with the Gallbladder channel."),
      O("large-intestine", ["LI-11"], "The turning shoulder and bent elbow are traditionally linked with the Large Intestine channel."),
    ],
    emotions: {
      traditional: [
        chakra("Ease and release of tension", "manipura", "Contemporary Solar Plexus theme: releasing tension through a gentle twist."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "akarna-dhanurasana": {
    meridianOpenings: [
      O("bladder", ["BL-40", "BL-60"], "The long straight leg and hamstring are traditionally linked with the Bladder channel."),
      O("liver", ["LR-3"], "The folded inner groin and lifted leg are traditionally linked with the Liver channel."),
      O("lung", ["LU-1"], "The reaching arm and open chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: aim and controlled effort."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  koundinyasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-34", "GB-30"], "The twisted torso and extended side leg are traditionally linked with the Gallbladder channel."),
      O("large-intestine", ["LI-11", "LI-4"], "The strong supporting arms and hands are traditionally linked with the Large Intestine channel."),
      O("governing-vessel", ["GV-14"], "The twisted upper back is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: courage in a strong balance."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  astavakrasana: {
    meridianOpenings: [
      O("large-intestine", ["LI-11", "LI-4"], "The planted hands and strong arms are traditionally linked with the Large Intestine channel."),
      O("bladder", ["BL-23", "BL-40"], "The long back line and stretched hamstrings are traditionally linked with the Bladder channel."),
      O("liver", ["LR-3"], "The hooked inner groin and twisted side are traditionally linked with the Liver channel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: playful strength and focus."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  kukkutasana: {
    meridianOpenings: [
      O("large-intestine", ["LI-4", "LI-11"], "The pressing hands and straight arms are traditionally linked with the Large Intestine channel."),
      O("spleen", ["SP-6"], "The folded Lotus legs and inner thighs are traditionally linked with the Spleen channel."),
      O("conception-vessel", ["CV-4"], "The lifted base of the body is symbolically linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: balance and core power."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  lolasana: {
    meridianOpenings: [
      O("large-intestine", ["LI-4", "LI-11"], "The pressing hands and straight arms are traditionally linked with the Large Intestine channel."),
      O("governing-vessel", ["GV-14"], "The rounded upper back is traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "The tucked belly and lifted knees are symbolically linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: core strength and lift."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  tolasana: {
    meridianOpenings: [
      O("large-intestine", ["LI-4", "LI-11"], "The pressing hands and straight arms are traditionally linked with the Large Intestine channel."),
      O("spleen", ["SP-6"], "The folded Lotus legs and inner thighs are traditionally linked with the Spleen channel."),
      O("governing-vessel", ["GV-20"], "The tall, lifted spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and confidence", "manipura", "Contemporary Solar Plexus theme: lightness and balance."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  garbhasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The deeply folded inner legs are traditionally linked with the Spleen channel."),
      O("lung", ["LU-1"], "The rounded chest and bound shoulders are traditionally linked with the Lung channel."),
      O("governing-vessel", ["GV-14"], "The rounded back is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Insight and turning inward", "ajna", "Contemporary Third Eye theme: turning attention inward."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  yoganidrasana: {
    meridianOpenings: [
      O("liver", ["LR-3"], "The deeply folded inner groins and hips are traditionally linked with the Liver channel."),
      O("bladder", ["BL-23", "BL-40"], "The rounded back and stretched back of the legs are traditionally linked with the Bladder channel."),
      O("governing-vessel", ["GV-4", "GV-14"], "The rounded spine in the deep fold is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Peace and rest", "sahasrara", "Contemporary Crown theme: deep rest and inward quiet."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  makarasana: {
    meridianOpenings: [
      O("conception-vessel", ["CV-4", "CV-17"], "The belly resting on the floor and the calm chest are symbolically linked with the Conception Vessel."),
      O("kidney", ["KI-1"], "The relaxed legs and resting feet are traditionally linked with the Kidney channel."),
      O("governing-vessel", ["GV-4"], "The resting lower back is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Safety and rest", "muladhara", "Contemporary Root chakra theme: supported rest on the earth."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "ardha-salabhasana": {
    meridianOpenings: [
      O("bladder", ["BL-23", "BL-13"], "The lifted back beside the spine is traditionally linked with the Bladder channel."),
      O("governing-vessel", ["GV-4", "GV-14"], "The lifted spine on the back midline is traditionally linked with the Governing Vessel."),
      O("stomach", ["ST-36"], "The lifted leg and front thigh are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Will and confidence", "manipura", "Contemporary Solar Plexus theme: steady effort and back strength."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  hanumanasana: {
    meridianOpenings: [
      O("bladder", ["BL-40", "BL-60"], "The long front hamstring is traditionally linked with the Bladder channel."),
      O("stomach", ["ST-36"], "The stretched back hip and thigh are traditionally linked with the Stomach channel."),
      O("liver", ["LR-3"], "The lengthened inner groin is traditionally linked with the Liver channel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and confidence", "manipura", "Contemporary Solar Plexus theme: courage and devotion, like Hanuman's leap."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  kurmasana: {
    meridianOpenings: [
      O("bladder", ["BL-40", "BL-23"], "The folded back and stretched hamstrings are traditionally linked with the Bladder channel."),
      O("lung", ["LU-1"], "The arms sliding under the knees and open chest are traditionally linked with the Lung channel."),
      O("spleen", ["SP-6"], "The wide inner legs are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        chakra("Insight and turning inward", "ajna", "Contemporary Third Eye theme: withdrawing the senses like a tortoise."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "parivrtta-janu-sirsasana": {
    meridianOpenings: [
      O("liver", ["LR-14", "LR-3"], "The side stretch along the ribs and inner leg is traditionally linked with the Liver channel."),
      O("gallbladder", ["GB-34", "GB-20"], "The turning torso and side body are traditionally linked with the Gallbladder channel."),
      O("bladder", ["BL-40"], "The extended leg and hamstring are traditionally linked with the Bladder channel."),
    ],
    emotions: {
      traditional: [
        chakra("Ease and release of tension", "anahata", "Contemporary Heart chakra theme: opening the side ribs and chest."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  vasisthasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The lifted top arm and open side chest are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11", "LI-4"], "The supporting arm and planted hand are traditionally linked with the Large Intestine channel."),
      O("gallbladder", ["GB-30", "GB-34"], "The outer hip and long side leg line are traditionally linked with the Gallbladder channel."),
    ],
    emotions: {
      traditional: [
        chakra("Will and confidence", "manipura", "Contemporary Solar Plexus theme: side strength and steadiness."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  pasasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "The twisted squat and outer hips are traditionally linked with the Gallbladder channel."),
      O("large-intestine", ["LI-11"], "The bound arms and turning shoulder are traditionally linked with the Large Intestine channel."),
      O("governing-vessel", ["GV-14"], "The twisted upper back is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and confidence", "manipura", "Contemporary Solar Plexus theme: contained strength in a deep twist."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  // ---------- Added from the Wikipedia List of asanas ----------
  "adho-mukha-vrksasana": {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The long inverted spine and lifted crown are traditionally linked with the Governing Vessel."),
      O("lung", ["LU-1"], "The strong arms and upper chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Trust and focus", "sahasrara", "Contemporary Crown theme: steadiness upside down."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  anantasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30"], "The side hip and outer leg are traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3"], "The inner thigh and groin are traditionally linked with the Liver channel."),
      O("lung", ["LU-1"], "The lifted arm and open side chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Calm and balance", "svadhisthana", "Contemporary Sacral theme: relaxed flow and balance."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "ashtanga-namaskara": {
    meridianOpenings: [
      O("governing-vessel", ["GV-14"], "The rounded upper back and lowered spine are traditionally linked with the Governing Vessel."),
      O("lung", ["LU-1"], "The chest near the floor and the arms are traditionally linked with the Lung channel."),
      O("stomach", ["ST-36"], "The kneeling legs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Humility and steadiness", "anahata", "Contemporary Heart theme: opening gently to the earth."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  bakasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The straight strong arms and upper chest are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The straight elbows and outer arms are traditionally linked with the Large Intestine channel."),
      O("stomach", ["ST-36"], "The tucked legs and core effort are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and confidence", "manipura", "Contemporary Solar Plexus theme: steady courage in a balance."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  bhairavasana: {
    meridianOpenings: [
      O("liver", ["LR-3"], "The deep hip and groin fold is traditionally linked with the Liver channel."),
      O("gallbladder", ["GB-30"], "The outer hip and folded leg are traditionally linked with the Gallbladder channel."),
      O("governing-vessel", ["GV-20"], "The long reclining spine is traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Letting go and depth", "ajna", "Contemporary Third Eye theme: turning inward in a deep fold."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  bhekasana: {
    meridianOpenings: [
      O("bladder", ["BL-23"], "The arched back and kidney region are traditionally linked with the Bladder channel."),
      O("lung", ["LU-1"], "The open chest and shoulders are traditionally linked with the Lung channel."),
      O("stomach", ["ST-36"], "The stretched front thighs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and warmth", "anahata", "Contemporary Heart theme: opening the chest."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  durvasasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The tall upright spine and lifted crown are traditionally linked with the Governing Vessel."),
      O("kidney", ["KI-1"], "Rooting through the standing foot is traditionally linked with the Kidney channel point on the sole."),
    ],
    emotions: {
      traditional: [
        chakra("Will and balance", "manipura", "Contemporary Solar Plexus theme: steady will in a high balance."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  gorakshasana: {
    meridianOpenings: [
      O("conception-vessel", ["CV-4"], "The pelvic floor and lower abdomen are traditionally linked with the Conception Vessel."),
      O("governing-vessel", ["GV-20"], "The upright seated spine is traditionally linked with the Governing Vessel."),
      O("spleen", ["SP-6"], "The crossed inner legs are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        chakra("Stillness and grounding", "muladhara", "Contemporary Root theme: contained, steady energy."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "jathara-parivartanasana": {
    meridianOpenings: [
      O("gallbladder", ["GB-30"], "The knees drawn to the side are traditionally linked with the Gallbladder channel at the hip."),
      O("liver", ["LR-3"], "The twist through the side waist is traditionally linked with the Liver channel."),
      O("stomach", ["ST-25"], "The abdomen turned by the twist is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Release and letting go", "svadhisthana", "Contemporary Sacral theme: letting the hips and belly soften."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  kapotasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The lifted chest and open shoulders are traditionally linked with the Lung channel."),
      O("bladder", ["BL-23"], "The deep backbend is traditionally linked with the Bladder channel along the back."),
      O("stomach", ["ST-36"], "The stretched front thighs are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Opening and trust", "anahata", "Contemporary Heart theme: opening the chest in a deep backbend."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  karnapidasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-14"], "The folded neck and upper back are traditionally linked with the Governing Vessel."),
      O("bladder", ["BL-13"], "The upper back and shoulder support are traditionally linked with the Bladder channel."),
      O("kidney", ["KI-1"], "The raised feet and inverted legs are traditionally linked with the Kidney channel."),
    ],
    emotions: {
      traditional: [
        chakra("Truth and calm", "vishuddha", "Contemporary Throat theme: the folded base at the throat."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  kraunchasana: {
    meridianOpenings: [
      O("bladder", ["BL-40"], "The lifted leg and hamstrings are traditionally linked with the Bladder channel behind the knee."),
      O("kidney", ["KI-3"], "The inner ankle and leg line are traditionally linked with the Kidney channel."),
      O("spleen", ["SP-6"], "The inner leg and groin are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and focus", "muladhara", "Contemporary Root theme: a grounded seat."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  mandukasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The wide inner thighs are traditionally linked with the Spleen channel."),
      O("stomach", ["ST-36"], "The kneeling fronts of the legs are traditionally linked with the Stomach channel."),
      O("governing-vessel", ["GV-20"], "The upright spine and lifted crown are traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Grounding and calm", "muladhara", "Contemporary Root theme: stability in a wide base."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  marichyasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30"], "The bent hip and twist are traditionally linked with the Gallbladder channel."),
      O("liver", ["LR-3"], "The twist through the belly and inner leg is traditionally linked with the Liver channel."),
      O("stomach", ["ST-25"], "The abdomen turned by the twist is traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Release and confidence", "manipura", "Contemporary Solar Plexus theme: steady confidence in a twist."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  muktasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The crossed inner legs are traditionally linked with the Spleen channel."),
      O("governing-vessel", ["GV-20"], "The upright seated spine is traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "The lower belly and pelvic floor are traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Stillness and ease", "muladhara", "Contemporary Root theme: quiet, steady energy."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  parighasana: {
    meridianOpenings: [
      O("gallbladder", ["GB-30"], "The outer hip and side body are traditionally linked with the Gallbladder channel."),
      O("spleen", ["SP-6"], "The outstretched inner leg is traditionally linked with the Spleen channel."),
      O("lung", ["LU-1"], "The lifted arm and open side chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Openness and balance", "anahata", "Contemporary Heart theme: room to breathe on the side body."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  samakonasana: {
    meridianOpenings: [
      O("liver", ["LR-3"], "The inner thighs and groin are traditionally linked with the Liver channel."),
      O("spleen", ["SP-6"], "The wide inner leg line is traditionally linked with the Spleen channel."),
      O("gallbladder", ["GB-30"], "The outer hips are traditionally linked with the Gallbladder channel."),
    ],
    emotions: {
      traditional: [
        chakra("Groundedness and release", "svadhisthana", "Contemporary Sacral theme: letting the hips open."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_HIP,
    },
  },
  siddhasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20"], "The upright seated spine and crown are traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "The pelvic floor and lower belly are traditionally linked with the Conception Vessel."),
      O("spleen", ["SP-6"], "The folded inner legs are traditionally linked with the Spleen channel."),
    ],
    emotions: {
      traditional: [
        chakra("Stillness and concentration", "muladhara", "Classical Hatha meditation seat: steady, contained energy at the root."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  simhasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The open chest and strong exhale are traditionally linked with the Lung channel."),
      O("stomach", ["ST-36"], "The kneeling legs and upright torso are traditionally linked with the Stomach channel."),
      O("governing-vessel", ["GV-20"], "The lifted head and spine are traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Expression and confidence", "vishuddha", "Contemporary Throat theme: fearless expression."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "supta-padangusthasana": {
    meridianOpenings: [
      O("bladder", ["BL-40"], "The lifted leg and hamstrings are traditionally linked with the Bladder channel behind the knee."),
      O("spleen", ["SP-6"], "The inner leg line is traditionally linked with the Spleen channel."),
      O("liver", ["LR-3"], "The inner groin and leg are traditionally linked with the Liver channel."),
    ],
    emotions: {
      traditional: [
        chakra("Calm and release", "svadhisthana", "Contemporary Sacral theme: letting the hips soften while supported."),
        tcm("Anger", "liver", `In TCM, anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  svastikasana: {
    meridianOpenings: [
      O("spleen", ["SP-6"], "The crossed inner legs are traditionally linked with the Spleen channel."),
      O("governing-vessel", ["GV-20"], "The upright seated spine is traditionally linked with the Governing Vessel."),
      O("conception-vessel", ["CV-4"], "The lower belly and pelvic floor are traditionally linked with the Conception Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and ease", "muladhara", "Contemporary Root theme: stable, easy breathing."),
        tcm("Worry / overthinking", "spleen", `In TCM, worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  tittibhasana: {
    meridianOpenings: [
      O("lung", ["LU-1"], "The strong arms and upper chest are traditionally linked with the Lung channel."),
      O("large-intestine", ["LI-11"], "The straight elbows and outer arms are traditionally linked with the Large Intestine channel."),
      O("stomach", ["ST-36"], "The extended legs and core effort are traditionally linked with the Stomach channel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and playfulness", "manipura", "Contemporary Solar Plexus theme: light, steady courage in a balance."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  trivikramasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The tall upright spine and lifted crown are traditionally linked with the Governing Vessel."),
      O("kidney", ["KI-1"], "Rooting through the standing foot is traditionally linked with the Kidney channel point on the sole."),
    ],
    emotions: {
      traditional: [
        chakra("Focus and balance", "ajna", "Contemporary Third Eye theme: steady focus in a high balance."),
        tcm("Fear", "kidney", `In TCM, fear is linked with the Kidney system (Water). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "viparita-dandasana": {
    meridianOpenings: [
      O("lung", ["LU-1"], "The arched chest and open shoulders are traditionally linked with the Lung channel."),
      O("heart", ["HT-1"], "The open chest and inner arms are traditionally linked with the Heart channel."),
      O("governing-vessel", ["GV-20"], "The inverted crown and spine are traditionally linked with the Governing Vessel."),
    ],
    emotions: {
      traditional: [
        chakra("Courage and openness", "anahata", "Contemporary Heart theme: opening the chest in a deep arch."),
        tcm("Joy", "heart", `In TCM, joy is linked with the Heart system (Fire). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "viparita-virabhadrasana": {
    meridianOpenings: [
      O("stomach", ["ST-36"], "The lunge legs are traditionally linked with the Stomach channel."),
      O("lung", ["LU-1"], "The lifted arm and open chest are traditionally linked with the Lung channel."),
      O("gallbladder", ["GB-30"], "The outer hip and side waist are traditionally linked with the Gallbladder channel."),
    ],
    emotions: {
      traditional: [
        chakra("Openness and confidence", "anahata", "Contemporary Heart theme: an open chest in a gentle backbend."),
        tcm("Anger", "gallbladder", `In TCM, anger is linked with the Liver system and its paired Gallbladder channel (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  vrischikasana: {
    meridianOpenings: [
      O("governing-vessel", ["GV-20", "GV-14"], "The inverted spine and curved back are traditionally linked with the Governing Vessel."),
      O("lung", ["LU-1"], "The strong arms and open chest are traditionally linked with the Lung channel."),
    ],
    emotions: {
      traditional: [
        chakra("Insight and focus", "ajna", "Contemporary Third Eye theme: focused balance upside down."),
        tcm("Grief / sadness", "lung", `In TCM, grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },

  // ---------- Kemetic Yoga ----------
  // The channel and emotion entries here are the app's shared symbolic TCM /
  // chakra cross-map for display. They are not classical Kemetic teachings and
  // not measured findings. The pose descriptions come from modern Kemetic Yoga.
  "pose-of-selkhet": {
    meridianOpenings: [
      O("governing-vessel", ["GV-20"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the tall standing spine is linked with the Governing Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("lung", ["LU-1"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the lifted arms and open chest are linked with the Lung channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("kidney", ["KI-1"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): grounded standing feet are linked with the Kidney channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and open attention", "anahata", "App-level symbolic Heart theme (not a classical Kemetic teaching): open chest and lifted palms."),
        tcm("Grief / sadness", "lung", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "pose-of-ka": {
    meridianOpenings: [
      O("governing-vessel", ["GV-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the open upper spine is linked with the Governing Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("lung", ["LU-1"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the lifted arms and open chest are linked with the Lung channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("large-intestine", ["LI-11"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the bent elbows and outer arms are linked with the Large Intestine channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Openness and confidence", "anahata", "App-level symbolic Heart theme (not a classical Kemetic teaching): an open chest with raised arms."),
        tcm("Grief / sadness", "lung", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "pose-of-ausar": {
    meridianOpenings: [
      O("liver", ["LR-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the turning chest is linked with the Liver channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("conception-vessel", ["CV-17"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): hands at the heart center are linked with the Conception Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("governing-vessel", ["GV-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the tall upper spine is linked with the Governing Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Presence and self-trust", "manipura", "App-level symbolic Solar Plexus theme (not a classical Kemetic teaching): a tall, turning stance."),
        tcm("Anger", "liver", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "geb-pose": {
    meridianOpenings: [
      O("gallbladder", ["GB-30", "GB-34"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the seated twist through hip and outer leg is linked with the Gallbladder channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("liver", ["LR-3", "LR-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the turn through ribs and inner leg is linked with the Liver channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("stomach", ["ST-25"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the rotated abdomen is linked with the Stomach channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Steadiness and ease", "manipura", "App-level symbolic Solar Plexus theme (not a classical Kemetic teaching): a steady seated twist."),
        tcm("Anger", "liver", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "maat-pose": {
    meridianOpenings: [
      O("lung", ["LU-1"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the wide-open arms are linked with the Lung channel across the chest.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("liver", ["LR-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the gently turning ribs are linked with the Liver channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("stomach", ["ST-25"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the seated twist is linked with the Stomach channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Balance and openness", "anahata", "App-level symbolic Heart theme (not a classical Kemetic teaching): open arms and a wide seat."),
        tcm("Anger", "liver", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): anger is linked with the Liver system (Wood). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "pose-of-immortality": {
    meridianOpenings: [
      O("stomach", ["ST-36"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the front lunge leg and hip are linked with the Stomach channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("spleen", ["SP-6"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the kneeling inner leg is linked with the Spleen channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("liver", ["LR-14"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the twisting chest is linked with the Liver channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Grounded effort", "manipura", "App-level symbolic Solar Plexus theme (not a classical Kemetic teaching): steady effort in a low lunge."),
        tcm("Worry / overthinking", "spleen", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_MOVE,
    },
  },
  "pose-of-anpu": {
    meridianOpenings: [
      O("conception-vessel", ["CV-17"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the hand on the heart center is linked with the Conception Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("lung", ["LU-1"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the lifted arm and open chest are linked with the Lung channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("stomach", ["ST-36"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the kneeling legs are linked with the Stomach channel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Courage and compassion", "anahata", "App-level symbolic Heart theme (not a classical Kemetic teaching): a hand on the heart and an arm lifted."),
        tcm("Grief / sadness", "lung", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): grief is linked with the Lung system (Metal). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
  "nefertem-lotus": {
    meridianOpenings: [
      O("spleen", ["SP-6"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the folded inner legs are linked with the Spleen channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("stomach", ["ST-36"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the grounded seated legs are linked with the Stomach channel.", KEMETIC_TRADITIONAL_CROSSMAP),
      O("governing-vessel", ["GV-20"], "App-level symbolic TCM cross-map (not part of Kemetic Yoga): the tall seated spine is linked with the Governing Vessel.", KEMETIC_TRADITIONAL_CROSSMAP),
    ],
    emotions: {
      traditional: [
        chakra("Clarity and calm", "ajna", "App-level symbolic Third Eye theme (not a classical Kemetic teaching): quiet attention inward."),
        tcm("Worry / overthinking", "spleen", `App-level symbolic TCM cross-map (not part of Kemetic Yoga): worry is linked with the Spleen system (Earth). ${TCM_ORG_NOTE}`),
      ],
      research: RESEARCH_CALM,
    },
  },
};
