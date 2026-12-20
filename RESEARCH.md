# Research Notes: Body, Energy Channels, and Emotions

Status: written for the app on 16 December 2026. It summarises published reviews and
reference works. It is **not** a systematic review and **not** medical advice.
A clinician or qualified teacher should still check the wording before clinical use.

## How to read the labels

| Label | Meaning in this app |
|---|---|
| **Well-studied** | Repeated, consistent research support in published studies. |
| **Emerging** | Some research, but limited, small, debated, or modest. |
| **Traditional / symbolic** | Inherited tradition or a modern traditional synthesis. Not a measured finding. |
| **Not established / not supported** | Current evidence does not establish the claim, or contradicts it. |

## Core rules used in the app

1. Energy-center scores, energy flows, channel links, acupoints, and emotion links are
   always marked **Traditional / symbolic**.
2. Research notes are marked separately. No study is invented.
3. The app does not claim that a pose opens a meridian, moves qi, releases an emotion,
   or treats an organ.
4. Where evidence is absent or weak, the text says so.
5. Meridians are a traditional model, not a measured anatomical structure. The app
   presents them as symbolic maps from Chinese medicine and shows current research
   findings beside that framing.
6. Slow-breathing research (e.g. Zaccaro et al. 2018; Russo et al. 2017) supports the
   breathwork pacer as a practice aid only. It does not show that breathwork moves qi,
   opens meridians, or treats disease. Effects vary by person.

---

## 1. What are meridians and acupoints?

In traditional Chinese medicine (TCM), *jing-luo* is the channel and collateral network.
The 14 main channels are the 12 regular channels plus two extraordinary vessels:
Ren Mai (Conception Vessel, CV) and Du Mai (Governing Vessel, GV). WHO lists 361
standard acupoints on these 14 channels. The International Standard Terminologies on
Traditional Chinese Medicine (WHO, 2022) defines these terms for clear communication.
WHO standardisation sets names and locations for teaching and safety. It is **not**
evidence that the channels are anatomical structures.

Rough traditional pathways (schematic; simplified from WHO and standard TCM teaching):

| Channel | Rough superficial pathway | Traditional paired organ system |
|---|---|---|
| Lung (LU) | Upper chest → inner (thumb-side) arm → thumb | Lung, paired with Large Intestine |
| Large Intestine (LI) | Index finger → outer arm and shoulder → neck → opposite side of nose | Large Intestine, paired with Lung |
| Stomach (ST) | Face → neck, chest, abdomen → front of leg → second toe | Stomach, paired with Spleen |
| Spleen (SP) | Big toe → inner leg → abdomen → side of chest | Spleen, paired with Stomach |
| Heart (HT) | Armpit → inner (little-finger-side) arm → little finger | Heart, paired with Small Intestine |
| Small Intestine (SI) | Little finger → back of arm and shoulder → neck, cheek, ear | Small Intestine, paired with Heart |
| Urinary Bladder (BL) | Inner eye → over head → two lines beside spine → back of leg → little toe | Bladder, paired with Kidney |
| Kidney (KI) | Sole → inner leg → abdomen → upper chest | Kidney, paired with Bladder |
| Pericardium (PC) | Chest → middle of inner arm → middle finger | Pericardium, paired with Triple Burner |
| Triple Burner (TE) | Ring finger → back of arm → shoulder, neck, ear | Triple Burner, paired with Pericardium |
| Gallbladder (GB) | Outer eye → side of head → side of body and leg → fourth toe | Gallbladder, paired with Liver |
| Liver (LR) | Big toe → inner leg → groin → lower ribs | Liver, paired with Gallbladder |
| Conception Vessel (CV) | Perineum → front midline → chin | No organ pair; "Sea of Yin" |
| Governing Vessel (GV) | Tailbone → back midline → over head → upper lip | No organ pair; "Sea of Yang" |

Source: WHO (2022); WHO Regional Office for the Western Pacific (2008); Chinese Medicine
Hospital of Hong Kong, *Meridian Theory*; Macioca, *The Eight Extraordinary Vessels*.
Tradition varies by lineage and translation. The drawings in the app are schematics.

Key acupoints used in the app, with WHO-style approximate locations and **traditional**
uses, are listed in `src/data/channels.ts` and exported to `public/data/channels.json`.
Examples: BL-23 Shenshu (lower back, L2 level), BL-40 Weizhong (middle of knee crease),
GB-30 Huantiao (buttock), GB-34 Yanglingquan (below fibular head), GB-20 Fengchi
(base of skull), ST-36 Zusanli (below knee, beside shin), SP-6 Sanyinjiao (inner lower
leg), KI-1 Yongquan (sole), KI-3 Taixi (inner ankle), CV-4 Guanyuan (lower abdomen),
GV-4 Mingmen (lower back midline), LU-1 Zhongfu (upper chest), PC-6 Neiguan (inner
forearm), LI-4 Hegu (hand). Traditional texts caution against needling LI-4, SP-6, and
CV-4 in pregnancy. This app gives no needling or acupressure instructions.

## 2. Do meridians exist as body structures?

**Label: Not established.**

- No high-quality study shows meridians or acupoints as discrete, reproducible
  anatomical structures.
- **Fascia hypothesis:** Langevin & Yandow (2002, *Anat Rec*) found about 80%
  correspondence between acupuncture points on the arm and intermuscular connective
  tissue planes. This is interesting but limited: connective tissue planes are everywhere,
  the sample was small, and correlation does not establish channels.
- **Electrical hypothesis:** Ahn et al. (2008, *Bioelectromagnetics* 29(4):245–256,
  doi:10.1002/bem.20403) systematically reviewed electrical resistance/capacitance
  studies. Only 5 of 9 point studies and 7 of 9 meridian studies were positive. The
  authors concluded the evidence is inconclusive.
- **Histology:** Maurer et al. (2019) reported fascial correlates in cadavers but found
  no histological difference between meridian and placebo sites.
- **Interstitium / primo-vascular ideas** remain hypotheses, not replicated proof.
- NCCIH states that how acupuncture works is not fully understood. Evidence points to
  nervous system, local tissue, connective tissue, and non-specific effects such as
  expectation and the treatment context.

## 3. What does acupuncture research show?

Clinical benefit for a symptom does not prove that meridians exist. Even so, the
clinical evidence is worth knowing because seekers may ask about it.

| Topic | Key finding | Label |
|---|---|---|
| Chronic pain | Vickers et al. 2018, *J Pain* (39 RCTs, 20,827 patients): acupuncture is better than no treatment by about 0.5 SD and better than sham by about 0.2 SD. Effects are modest and not specific to meridians. doi:10.1016/j.jpain.2017.11.005 | **Emerging · modest** |
| Chronic low back pain | Mu et al. 2020, *Cochrane Database Syst Rev* CD013814 (33 trials, 8,270 participants): versus sham, pain improved by about 9 points out of 100 (95% CI −13.82 to −4.61), below the 15-point clinical threshold; versus no treatment about 20 points. Low to moderate certainty. doi:10.1002/14651858.CD013814 | **Emerging · low certainty** |
| Postoperative nausea and vomiting | Lee et al. 2015, *Cochrane Database Syst Rev* (59 trials, 7,667 participants): PC-6 stimulation reduced nausea (RR 0.68) and vomiting (RR 0.60) versus sham; low quality evidence. | **Emerging · low certainty** |
| Anxiety | Hong et al. 2023, *Front Psychol* (37 RCTs) and Lai et al. 2025, *Ann Gen Psychiatry* (41 RCTs): small reductions on anxiety scales; high heterogeneity; few sham-controlled trials. | **Emerging · low certainty** |
| Acupressure | Small reviews with high heterogeneity; auricular acupressure for musculoskeletal pain had very low certainty. | **Emerging · very low certainty** |

Caveats: blinding is difficult; sham controls differ; effects are often small and
short-term; trials vary in point choice and technique; publication bias is common;
non-specific effects are important. Safety: acupuncture is generally low-risk when
done properly, but serious adverse effects (infection, organ puncture, nerve injury)
have been reported with unsafe practice.

## 4. TCM five emotions

**Label: Traditional only.**

Classical TCM links five emotions with five functional organ systems (Huangdi Neijing,
Suwen, chapter 5):

| Phase | Organ system | Emotion |
|---|---|---|
| Wood | Liver | Anger |
| Fire | Heart | Joy / over-joy |
| Earth | Spleen | Worry / overthinking / pensiveness |
| Metal | Lung | Grief / sadness |
| Water | Kidney | Fear |

Important points:
- TCM organs are **functional systems**, not identical to anatomical organs.
- Later TCM uses seven emotions, and traditional texts vary. A text-mining study of the
  Korean *DongUiBoGam* found broader links (for example, fear linked with kidneys, heart,
  liver, and gallbladder).
- There is no high-quality evidence that a specific emotion causes disease in a specific
  anatomical organ in this fivefold pattern.
- In the app, these links are used only as traditional symbolic themes. They are never
  presented as biomedical diagnosis or as "anger damages your liver."

Source: Chinese Medicine Hospital of Hong Kong, *The Five Zang Organs and
Emotional-mental Activity*; Maciocia, *Shen* (online); *Chinese Medicine and Culture*
(2025) review of Zang Xiang.

## 5. Yogic nadis and chakras

**Label: Traditional / symbolic. Not established as anatomy.**

- Nadis are channels of prana in the subtle body of Hindu tantric and hatha-yoga
  traditions. Traditional texts describe many (commonly 72,000) with three principal:
  ida (often left, cool, lunar), pingala (often right, warm, solar), and sushumna
  (central, along the spinal axis).
- Chakras are meditative "wheels" or "lotuses" along the central axis. Historical
  chakra systems varied. The modern seven-chakra scheme is a later synthesis shaped by
  tantric texts such as the *Kubjikamatatantra* / *Sat-cakra-nirupana* and by modern
  Theosophical works (Woodroffe, *The Serpent Power*, 1919; Leadbeater, *The Chakras*, 1927).
- Classical texts describe locations, syllables, elements, and deities. Whole-chakra
  psychological labels such as "root = survival" or "solar plexus = willpower" are
  modern Western associations, not classical Sanskrit teachings.
- Research: no reliable evidence that nadis or chakras are discrete anatomical
  structures. Equating sushumna with the spinal cord, ida/pingala with sympathetic and
  parasympathetic nerves, or chakras with nerve plexuses or endocrine glands is an
  interpretive overlay, not established science.

Modern chakra emotional themes used in the app (from contemporary wellness sources, for
example Cleveland Clinic's patient explainer) are labelled "modern chakra theme" in every
pose. They are not classical facts and not clinical findings.

Meridians and nadis are **not the same system**:

| | TCM channels | Yogic nadis / chakras |
|---|---|---|
| Origin | Chinese medicine | Hindu tantric and hatha-yoga traditions |
| Key idea | Qi and blood in jing-luo | Prana in the subtle body |
| Count | 14 main channels; 361 standard points | 3 principal nadis; 6 or 7 chakras in common schemes |
| Use | Acupuncture, moxibustion, herbal medicine | Pranayama, meditation, visualisation |
| Anatomy | Not demonstrated | Not demonstrated |

## 6. How poses are linked to meridians

**Label: Modern traditional synthesis; varies by school.**

- No classical TCM text and no classical Hatha Yoga text assigns asanas to meridians.
- The pose–channel links come from modern Yin and Meridian Yoga teaching (for example
  Paul Grilley, Sarah Powers, Bernie Clark, and Lee Herrera's *Meridian Systems Yoga*).
- Sources disagree. Examples:
  - Forward folds: most often Urinary Bladder; also Kidney, Liver, Spleen, Governing Vessel.
  - Backbends: Stomach/Spleen, Lung, Heart/Pericardium, Conception Vessel; lumbar
    compression may be linked with Kidney. There is no single agreed list.
  - Twists: most often Gallbladder, often with Liver; some add Spleen, Stomach, Kidney, Bladder.
  - Hip openers: Liver/Gallbladder, Spleen/Stomach, and Kidney/Bladder are all used by
    different schools.
  - Standing/grounding poses: no stable TCM mapping. Tree pose is mapped to Small
    Intestine by one teaching site and to root grounding by chakra-based sources.
  - Inversions: Herrera groups plow with Urinary Bladder and Governing Vessel; no robust
    general link to Conception Vessel.
  - Arm and shoulder poses: inner arm channels (Lung, Heart, Pericardium) or outer arm
    channels (Large Intestine, Small Intestine, Triple Burner), depending on rotation.
- Herrera notes it is "nearly impossible to target single meridians through a yoga
  practice," because each shape loads several regions and channels.

The app therefore says "traditionally associated with" or "traditionally pictured as
engaged," never "stimulates," "opens qi," "detoxifies," or "treats." The channel map on
each pose is one common teaching choice, explicitly labelled Traditional / symbolic.

Sources: Herrera, *Meridian Systems Yoga*; Yoga Journal, "Yin Yoga 101: 3 poses that
build strong, healthy qi"; Yoga International, Yin sequences; YogaEasy, "Meridian theory
and yin yoga"; Sivananda NYC, "Half Spinal Twist".

## 7. Yoga and emotions: what research shows

### 7.1 Mood, anxiety, and stress

- **Anxiety:** Cramer et al. 2018, *Depression and Anxiety* (RCT meta-analysis):
  yoga reduced anxiety versus no treatment (SMD −0.43, 95% CI −0.74 to −0.11) and versus
  active comparators (SMD −0.86, wide CI). There was **no effect** in people with
  diagnosed anxiety disorders. Few trials reported safety. doi:10.1002/da.22762
- **Depression:** Moosburner et al. 2024, *Depression and Anxiety* (24 studies):
  SMD −0.43 versus passive control (significant) but −0.22 versus active control (not
  significant). GRADE moderate to very low.
- **Perceived stress:** *Frontiers in Psychiatry* 2024 meta-analysis (13 RCTs, n=1,026):
  short-term SMD −0.69 versus passive controls, low quality; no significant difference
  versus active controls.
- **Pattern:** effects are larger against waitlists/no treatment and shrink or vanish
  against active controls (exercise, education, established therapy). Trials are mostly
  unblinded and report few adverse events.

### 7.2 Autonomic and physiological measures

- **HRV:** meta-analyses link yoga with modest shifts in autonomic measures (for example
  Tai Chi/Yoga meta-analysis 2018: normalised HF g = 0.37; LF/HF g = −0.58). Tyagi &
  Cohen 2016 review yoga and HRV. "Vagal tone" is not a validated measure of emotional
  regulation. Polyvagal theory is actively debated; Grossman 2023 argued its five basic
  premises are untenable. The app should say "modest shifts in autonomic measures," not
  "tones the vagus nerve and releases trauma."
- **Cortisol / HPA axis:** Pascoe, Thompson & Ski 2017, *Psychoneuroendocrinology*
  86:152–168 (meta-analysis): yoga reduced evening cortisol, waking cortisol, ambulatory
  systolic blood pressure, and resting heart rate versus active controls; interventions
  were heterogeneous. doi:10.1016/j.psyneuen.2017.08.008
- **Blood pressure:** PLOS ONE 2025 (30 RCTs, n=2,983) found small reductions versus
  waitlist (very low quality, I² ≈ 90%); versus active control, effects were small and
  not significant. A 2014 *Am J Hypertens* review found no effect versus exercise.
- **GABA:** small single-session studies (Streeter et al. 2007, 2010) reported mood
  benefits and GABA correlations, but between-group GABA differences were not always
  significant. Treat "yoga raises GABA" as a hypothesis, not established mechanism.
- **Interoception:** self-reported body awareness often improves; objective accuracy
  (heartbeat detection) results are mixed and often negative.

### 7.3 "Emotions stored in the hips", "trauma release", "meridian opening"

**Label: Not supported by current evidence.**

- No study shows that emotions are stored in specific muscles, joints, hips, or fascia,
  or that a specific asana releases a specific emotion.
- Qualitative studies report that participants *describe* "releasing trapped emotion."
  That is testimony about subjective experience, not a storage mechanism.
- Reviews of trauma narratives find key claims of *The Body Keeps the Score* are not
  supported by current research (BJPsych Bulletin 2026). Kotler et al. 2026, *Frontiers in
  Systems Neuroscience* (doi:10.3389/fnsys.2026.1812957) argue that the body does not
  store trauma; the brain re-enacts it through maladaptive inference, and somatic symptoms
  are mis-calibrated feedback, not remnants frozen in muscle or fascia.
- Trauma-sensitive yoga has some clinical support as an **adjunct**, with modest,
  non-specific effects. Examples: van der Kolk et al. 2014, *J Clin Psychiatry*
  (n=60; 52% vs 21% no longer met PTSD criteria; between-group symptom trajectory
  d = −0.34); Kelly et al. 2023, *JAMA Network Open* (TCTSY equivalent to CPT within
  bounds; large attrition); Cramer et al. 2018, *BMC Psychiatry* (SMD −1.10 vs no
  treatment, low quality; SMD −0.31 vs attention control, not significant). A 2024
  meta-analysis found no significant effect on clinician-rated PTSD.
- "Meridian opening" is traditional TCM / yogic nadi language. It is not a physiological
  process that has been measured.
- Safety: strong feelings can arise during yoga. Teachers should allow choice, avoid
  pressure, and refer to a clinician or therapist when needed. Do not promise "release."

## 8. Pose-family evidence and safety

| Family | Evidence | Label | Documented cautions |
|---|---|---|---|
| Inversions (legs up, plow, shoulder stand, downward dog, standing forward fold) | Eye pressure rises in head-down poses: about 2× in headstand (Baskaran et al. 2006) and 16–70% in four common head-down poses (Jasien et al. 2015, doi:10.1371/journal.pone.0144505) | **Well-documented risk** | Glaucoma, eye surgery, or eye disease: avoid inversions. Neck loading in shoulder stand and plow. High blood pressure: do not hold inversions long. |
| Backbends (cobra, upward dog, bow, camel, wheel, fish) | No pose-specific RCTs for mood or emotion; spinal extension exercise is a standard low-back approach. Benefits for mood are inferred from whole-practice studies | Emotion claims **unsupported**; general flexibility **emerging** | Neck caution in camel/fish; avoid end-range extension with osteoporosis; wheel can aggravate wrist/shoulder issues. |
| Twists (seated, supine, standing) | No evidence for "detox" or emotional release; rotational range of motion is generic flexibility | Emotion claims **unsupported** | Osteoporosis: avoid end-range twists. Avoid forcing with disc injury or recent abdominal surgery. |
| Forward folds | No pose-specific emotion evidence | Emotion claims **unsupported** | Osteoporosis: avoid deep folds. Hamstring/lower-back strain with forcing. |
| Hip openers (pigeon, bound angle, cow face) | No evidence for emotional release | Emotion claims **unsupported** | Knee and hip injury risk with forcing; osteoporosis guidance advises modifying deep hip rotation. |
| Balances (tree, half moon, dancer, eagle) | Yoga improves balance in healthy adults in a 2024 systematic review, low certainty | **Emerging** | Fall risk in older or frail adults; support from a wall. |
| Prone back extensions (locust, bow) | No pose-specific RCTs | Emotion claims **unsupported** | Osteoporosis end-range extension caution; neck strain when lifting the head too high. |
| Restorative / supine (corpse, legs up, supine twist, child's pose) | Whole-practice yoga reduces stress measures modestly; slow breathing affects HRV | **Emerging** | Comfort first; modify with cushions; avoid inversions in glaucoma. |

Broader safety: Cramer, Krucoff & Dobos 2013, *PLOS ONE* (doi:10.1371/journal.pone.0075515)
reviewed yoga adverse events. Serious injuries are uncommon but can happen, mostly with
headstand, shoulderstand, forceful pranayama, and in people with pre-existing
vulnerabilities. McArthur et al. 2016 (*J Altern Complement Med*,
doi:10.1089/acm.2014.0397) linked yoga-related vertebral compression fractures mostly to
flexed postures in people with osteoporosis. Beginners should avoid headstand, lotus, and
forceful breathing until taught well.

## 9. Pranayama and breath holds

**Label: Traditional practice; slow-breathing physiology is Well-studied; specific pranayama techniques and holds are Emerging or limited.**

- **What pranayama is:** the yogic practice of guiding the breath, from Indian traditions. Classical Hatha texts (for example the *Hatha Yoga Pradipika*) describe pranayama and kumbhaka (breath retention). Practice styles and instructions vary by lineage and teacher.
- **Practices shown in the app:** Nadi Shodhana (alternate nostril), Ujjayi (ocean breath), Dirga (three-part breath), Bhramari (humming), and a short gentle antar kumbhaka (hold after the inhale). Box breathing (equal 4-4-4-4) is a modern pacing method, not classical pranayama, and is labelled **Modern technique** in the app.
- **Kundalini sequence honesty:** the 109-pose library has no pose sourced or tagged as Kundalini. The Kundalini sequence in `/practice.html` is a breath-led educational sequence that pairs shared Hatha shapes with the traditional gentle hold above (4 in / 2 hold / 6 out). It is not a lineage-specific Kundalini class, kriya, or teacher training. The sequence summary and page note say this plainly, and no pose is relabeled as Kundalini.
- **Evidence:** slow breathing near 6 breaths a minute is linked with higher heart rate variability and parasympathetic activity in lab studies (Zaccaro et al. 2018; Russo et al. 2017). Research on specific pranayama techniques is smaller and less consistent, and evidence for breath holds is limited. The app presents these practices as a practice aid, not a treatment.
- **Safety:** breath holds can cause dizziness, lightheadedness, or fainting and are not safe for everyone. Holds in the app are optional, short (2-4 seconds), and never forced. People who are pregnant or have high or low blood pressure, a heart, breathing, eye, or seizure condition, or a history of fainting or panic should skip holds and talk to a doctor first. Fast breathing (such as breath of fire) is not included. Forceful pranayama is listed among yoga adverse events (Cramer, Krucoff & Dobos 2013).
- **Label rule:** traditional techniques say "traditional practice" and never claim to move qi, open meridians, or cure disease. Effect claims stay separate and linked to slow-breathing sources only. The breath page guide cards separate how each technique works, common traditional aims, what it builds, symbolic chakra/energy framing (labelled **Traditional / symbolic**), and a research note with limits.
- **Bandha guide:** the same breath page has a Bandhas guide (Mula, Uddiyana, Jalandhara, Maha Bandha) in the same card format. It is a guide only; the app does not time locks. See section 9.1.

### 9.1 Bandhas (yogic locks)

**Label: Traditional practice; evidence is limited or not established for energy and treatment claims.**

- **What bandhas are:** locks from Indian Hatha traditions. Classical texts (Hatha Yoga Pradipika, Gheranda Samhita) describe them as ways to gather breath and prana. The Gheranda Samhita names four practices: Maha Mudra, Maha Bandha, Maha Vedha, and Uddiyana. Later traditions name more locks and give them claims such as stopping poison, moving elemental energies, or reversing blood flow. Those claims are tradition or lore, not measured findings.
- **Practices shown in the app:** Mula Bandha (root lock), Uddiyana Bandha (upward lock), Jalandhara Bandha (throat lock), and Maha Bandha (great lock, all three on a held-out breath). The app explains them in a guide only and does not time them.
- **Evidence:** no good research shows that bandhas move energy or treat disease. The gentle pelvic floor lift of Mula Bandha is close to pelvic floor muscle training, which has evidence for incontinence and pelvic support; that research is about the muscle, not about bandhas as a spiritual practice. There is little direct research on Uddiyana, Jalandhara, or Maha Bandha. Breath holds and raised pressure in the belly, chest, and head can cause dizziness or fainting. "Reversing the flow of blood in the heart" is not a safe or measured practice.
- **Safety:** locks are advanced practices for most people and should be learned in person from a qualified teacher. Never force a hold or squeeze hard. Skip bandhas during pregnancy, with high or low blood pressure, a heart, breathing, eye, or seizure condition, a hernia, recent surgery, or a history of fainting or panic. Forceful pranayama is listed among yoga adverse events (Cramer, Krucoff & Dobos 2013).
- **Label rule:** all bandha cards carry **Traditional practice** and **Traditional / symbolic** for the energy view. The guide repeats the meridian line with research beside it and links to the cited notes.

## 10. Acupoints: traditional cautions

- LI-4 Hegu, SP-6 Sanyinjiao, and CV-4 Guanyuan are traditionally cautioned against
  needling in pregnancy. This app gives no needling or pressing instructions.
- Acupoints near the chest (LU-1, CV-17, KI-27, LR-14) must never be needled except by a
  trained practitioner; needling there carries risk of lung injury.
- The app describes points for cultural and educational understanding only.

### 10.1 Tantra (Tantric Hatha and subtle-body practices)

**Label: Traditional context for history and practice; not established for energy or medical claims.**

- **What Tantra is:** a broad family of South Asian religious traditions and scriptures found in Hindu, Buddhist, and Jain settings, taking shape from roughly the middle of the first millennium CE. Major streams include Shaiva, Shakta (Goddess-centered), Vaishnava, and Buddhist Vajrayana tantra. They share practices such as mantra, ritual, visualization, deity yoga, and subtle-body yoga, but differ greatly in texts, deities, and rules. Students traditionally receive specific practices through initiation from a teacher in a lineage. Sources: White (ed.), *Tantra in Practice* (Princeton, 2000); *The Oxford Handbook of Tantric Studies* (2022); SOAS Hatha Yoga Project; Hatley, "Tantra, Overview" (Springer, 2022).
- **Classical Tantra vs neotantra:** sexual ritual was a small, esoteric part of some classical lineages and required initiation; it was never the main content of Tantra. The popular Western meaning of tantra as intimacy workshops comes mostly from modern *neotantra*, a Western reinterpretation from the late 1800s onward. The app does not include sexual practices or neotantra. It covers safe, non-sexual practices from Tantric Hatha and subtle-body traditions.
- **Subtle body:** nadis, chakras, kundalini, and prana are traditional models from Hindu Tantric and Hatha traditions. No reliable evidence shows them as discrete anatomical structures or a measurable energy substance. Equating sushumna with the spinal cord, ida/pingala with sympathetic and parasympathetic nerves, or chakras with nerve plexuses or endocrine glands is an interpretive overlay, not established science. Meridians (Chinese medicine) and nadis (Indian traditions) are different maps.
- **Kundalini experiences:** people report sensory, motor, and affective changes during intensive meditation, sometimes called kundalini. A 2022 exploratory pilot study surveyed 80 volunteers at Ananda Marga retreats and found positive mood shifts and motor and sensory experiences were common; frequency was not related to practice amount or trait measures. Self-report cannot show an energy substance. Some intensive practices can bring unwanted adverse effects.
- **Meditation adverse events:** Farias et al. 2020 (*Acta Psychiatrica Scandinavica* 142(5):374–393, doi:10.1111/acps.13225) systematically reviewed 83 studies. At least one adverse event was reported in 55 studies (65%), with a total prevalence of 8.3% (95% CI 5–12%); most common were anxiety, depression, and cognitive anomalies. Events occurred in people with no prior mental health history. People with trauma, psychosis, severe anxiety, or mania should choose gentle practices and get qualified support.
- **Trataka:** a 2024 review in *Yoga Mimamsa* (56(2)) notes some positive findings for eye and mental health but says studies are few, small, and low in quality, with a need for high-quality RCTs. Flame gazing carries eye-strain risk. Skip it with eye disease, recent eye surgery, or sensitivity to light or flicker; keep sessions short (1–3 minutes).
- **Mantra:** a 2025 systematic review of Gayatri mantra practices reports minimal to moderate effects on stress, anxiety, and depression, with risk of bias limiting confidence. A 2023 systematic review of silent mantram repetition reports positive mental and psychosocial health benefits and calls for stronger efficacy trials. Evidence concerns the practice as a whole, not measurable energy or divine power.
- **Mudra, bandha, yantra, ritual:** no good evidence shows hand mudras, bandhas, yantras, or rituals move energy or treat disease. The app explains them as traditional practices and focus aids. It does not simulate rituals, initiations, or deity practice, and it does not teach advanced body seals.
- **Practices shown in the app:** Nadi Shodhana, gentle antar kumbhaka, Mula Bandha, mantra japa (simple Om or So-ham), Chin Mudra, trataka, chakra dharana, and context-only notes on yantra and ritual. Two Tantra sequences on `/practice.html` use shared library shapes with the gentle 4 in / 2 hold / 6 out pattern. No pose is tagged or sourced as Tantric.
- **Safety:** keep holds short, optional, and never forced. Fast breathing, breath of fire, forceful kumbhaka, and strong kundalini-awakening practices are not included. Skip holds in pregnancy or with heart, breathing, eye, or seizure conditions, high or low blood pressure, hernia, recent surgery, or a history of fainting or panic, unless a doctor or qualified teacher approves. The page shows the safety notice, mental-health cautions, and a plain list of what the app does not include.

## 11. Limitations and review status

- This is a summary, not a systematic review. Search was targeted, not exhaustive.
- Certainty labels simplify nuanced evidence. GRADE ratings vary by outcome.
- Traditional pathways, acupoints, and emotion links vary by lineage and school. The app
  shows one common teaching choice per pose and says so.
- Some cited studies are small, short, unblinded, or use self-report outcomes.
- Research on yoga and emotions changes over time. Re-check sources before using this app
  for teaching or clinical decisions.
- Human review still needed: a qualified yoga teacher for pose accuracy and photographs,
  and a clinician or researcher for research wording.

## 12. Active energy-point detector (symbolic rules)

**Label: Traditional / symbolic. Not a measurement, body scan, or sensor reading.**

- The app's active chakra scores are not measured data. They are a symbolic teaching map. To make them consistent and explainable, `src/energyDetection.ts` applies a transparent rule-based detector to the curated Hatha seed scores at pose assembly time.
- **Inputs:** (1) the pose's traditional `energyFlow.direction`; (2) the orientation of its spine line in the image (upright, inverted or folded, level); (3) its breath cue pattern (Ujjayi, extended exhale, slow nasal); and (4) its traditional TCM channel links, mapped to chakra centers by a modern interpretive cross-map. TCM channels and Indian chakras are different traditional systems; the cross-map is not classical in either one.
- **Refinement:** listed scores move by at most about 0.07 from the curated value, based on how strongly the symbolic signals support that center. A missing center is added only when the signal is 0.48 or more (max 5 listed centers). Scores are capped to 0.25–1.00, rounded to two decimals, and sorted strongest first. Example additions include Heart for Eagle Pose, Crown for Locust Pose, Solar Plexus for Easy Seated Pose, and Heart for Monkey Pose.
- **Bands:** Strong 0.75+, Moderate 0.55–0.74, Gentle 0.40–0.54 (active), Subtle 0.25–0.39, Quiet below 0.25 or not listed. Active threshold is 0.40. Across the 109 poses the average is 3.4 active points per pose (range 2–5).
- **What the detector is not:** it does not analyse the photo, measure the body, detect nerves or glands, or produce medical information. No reliable evidence shows chakras, nadis, or prana as discrete anatomy or measurable energy; this is the same position as section 5. The detector only makes the existing traditional / symbolic layer consistent and gives plain reasons for each score. UI labels, tooltips, and the export manifest all say this.
- **Export:** `public/data/manifest.json` (schema version 1.7.0) includes the detector thresholds and method under `activeEnergyPointDetector`; `public/data/poses.json` contains the refined `energyCenters` scores.

## 13. Body targets, vital force, and the light body

**Labels: Modern anatomy (muscles); Mechanical note, Research note, or Traditional / symbolic (organs); Traditional / symbolic (prana, vital force, light body).**

- **Muscle groups are labels, not measurements.** `src/data/bodyTargets.ts` assigns each of the 109 poses up to six muscle groups with a role (stretch, strengthen, stabilize). These labels come from the visible shape of the pose and standard anatomy teaching (for example, a forward fold lengthens the hamstrings). The app has no EMG, motion-capture, or load data. Individual bodies differ, so users should treat these labels as a guide to where a shape usually works.
- **Organ notes describe regions, not cures.** Most notes are mechanical: a twist presses the belly, a backbend opens the front ribs, a forward fold compresses the abdomen, an inversion changes pressure at the head and eyes. Research notes appear only where a study or review fits: raised intraocular pressure in head-down poses (Baskaran et al. 2006; Jasien et al. 2015), heart-rate response to muscle work (ACSM), and slow breathing or rest with autonomic measures such as HRV (Zaccaro et al. 2018; Pascoe et al. 2017). Traditional links, such as TCM twist–liver/gallbladder associations, are labelled **Traditional / symbolic** and carry the line "no study shows a measured organ effect." **No pose in this library detoxifies, heals, or treats an organ, and the app never says it does.** Fixed phrases in the organ notes state these limits (for example "no detox claim", "no thyroid claim", "no kidney treatment claim").
- **Prana and vital force (prana aim).** Prana, qi, and vital force are traditional ideas in Indian and Chinese traditions. There is no measured substance or device reading that shows "vital force." The app's vital-force sequences and custom guides pair gentle shared shapes with slow breathing and a short, optional traditional pause after the inhale (4 in / 2 hold / 6 out). The research support is for the breath and rest components (slow breathing and HRV; yoga and stress markers), not for a measurable vital force. The aim is labelled **Traditional / symbolic**, and every hold keeps the safety note: keep it short and optional, and breathe out sooner if you feel strain. No kundalini-awakening claim is made.
- **Light body / etheric body (light-body aim).** The light, etheric, or subtle body is a traditional subtle-body concept found in Tantric Hatha and other South Asian traditions. It is not an anatomical structure and cannot be measured by current science. The app offers gentle, non-sexual practices that traditions associate with subtle-body work: seated and reclining shared shapes, slow breath, symbolic attention along the spine, and optional quiet mantra or simple gaze. It makes no claim that a light body can be built, measured, or seen, and it is not a lineage initiation, ritual, deity practice, or teacher training. The aim is labelled **Traditional / symbolic**.
- **Search and custom guides are rule-based.** `src/search.ts` matches keywords and filters and builds custom plans from this library only. It does not diagnose, personalize to medical data, or take the place of a teacher or doctor. The Find page labels each aim's framing (Modern movement, Research + traditional, or Traditional / symbolic), shows the planner note, and gives a reason for every chosen pose.
- **Export:** `public/data/poses.json` includes `bodyTargets`; `public/data/find.json` exports the muscle groups, organ areas, aims, labels, and planner notes; `public/data/manifest.json` (schema version 1.7.0) includes `counts.aims`, `counts.muscleGroups`, `counts.organAreas`, and `find` metadata.

## 14. Kemetic Yoga: modern origin and symbolic framing

**Labels: Traditional / symbolic for energy centers, channels, and flow; Research note only where general existing evidence applies.**

- **What Kemetic Yoga is:** a modern system developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep in Chicago from their reading of ancient Egyptian temple images and hieroglyphic texts (Yirser Ra Hotep, Gaia, 2016; YogaSkills, "Kemetic Yoga Origins," 2022). It is practised today as a living tradition.
- **Historical debate:** claims that Kemetic Yoga preserves an unbroken tradition older than or the origin of Indian yoga are traditional and debated. The SAGE Encyclopedia of African Cultural Heritage in North America (2015) describes it as a modern North American practice grounded in ancient Kemet, and Wikipedia marks its "Kemetic yoga" article as having disputed accuracy (accessed 19 December 2026). This app does not present those claims as settled history.
- **Poses and illustrations:** the eight poses in this library (Pose of Selkhet, Pose of Ka, Pose of Ausar, Geb Pose, Maat Pose, Pose of Immortality, Pose of Anpu, Nefertem Lotus Pose) use modern descriptive sources, including Yirser Ra Hotep's *Yoga Chicago* instructions for the Pose of Immortality (2004). All eight images are original project illustrations, not photos or ancient manuscripts.
- **Energy and channel layers:** chakras, nadis, TCM channels, acupoints, and emotion pairs shown on these poses are the app's shared symbolic cross-map, not classical Kemetic teaching and not measured anatomy. Each meridian note says this plainly. No study shows a measurable energy, organ, or medical effect specific to these named Kemetic shapes; general slow-breathing, gentle movement, and twist notes reuse existing sources and labels.
- **Breath:** the Temple Series uses a gentle Rule of Four pattern (4 in / 1 hold / 6 out / 1 hold). The 1-second pauses are shorter than the traditional count, are optional, and carry the standard hold safety note.

## 15. Vitals check: remote pulse, HRV, breathing rate, and symbolic center mapping

**Measured layer vs symbolic layer.** Heart rate, HRV, and breathing rate can be measured (or entered from a device). The app's calm-to-activated score and its seven energy-center states are a symbolic mapping layer built from traditional associations; they are not a measurement of chakras, nadis, meridians, nerves, or "energy". The page labels every mapping "Symbolic mapping of measured vitals" and says this beside the gauge, center list, comparison, and method tables.

**Remote pulse (rPPG).** The webcam check uses CardioCam's local rPPG pipeline (POS, CHROM, and green-channel transforms with ROI sampling). These methods are peer-reviewed: POS (plane-orthogonal-to-skin) was introduced by Wang et al. 2017 [57]; CHROM (chrominance-based) by de Haan and Jeanne 2013 [58]; and remote plethysmography in ambient light with a consumer camera by Verkruysse et al. 2008 [59]. In the CHROM paper, the authors reported good agreement (±1.96σ) with contact PPG in 92% of 117 stationary subjects, with weaker performance during motion. rPPG accuracy falls with head motion, uneven or changing light, low camera quality, video compression, and skin-tone and lighting interactions. The webcam numbers in this app are wellness estimates, not medical measurements. No live-face validation study of this app has been done, so its accuracy is unknown.

**Breathing rate.** CardioCam also estimates breathing rate from low-frequency modulation of the facial video signal. Verkruysse et al. 2008 [59] showed that heart and respiration rates could be quantified from ambient-light camera recordings. A single 30-second webcam recording is noisier than a contact sensor and may fail to produce a stable breathing estimate. The app fills breathing rate from the webcam only when the engine marks it valid, otherwise it leaves the field blank with a note; manual entry is always available.

**HRV.** HRV is optional manual input from a wearable or device; the webcam does not estimate it. The 1996 Task Force standards [60] define time-domain and frequency-domain HRV measures such as RMSSD and set out the need for controlled recording conditions and careful interpretation. HRV varies widely with age, fitness, posture, breathing, sleep, device, and recording length, so the app uses broad display anchors and says they are not personal targets. A single HRV value is not a diagnosis. HRV anchors run in reverse (higher HRV maps toward calm; 20 ms maps to 100, 70 ms maps to 0) because higher resting HRV is commonly associated with recovery, while noting that individual variation is large.

**App anchors and weights are display choices.** The 0–100 scale uses app-chosen anchors, not clinical cut-offs: heart rate 60 bpm → 0 and 95 bpm → 100; breathing rate 8/min → 0 and 20/min → 100; HRV RMSSD 70 ms → 0 and 20 ms → 100. Overall weights are heart rate 40%, breathing rate 35%, HRV 25%, rescaled when optional inputs are missing. Bands are 0–34.99 calm / settled, 35–59.99 balanced, and 60–100 activated. Center blends (for example Heart = HRV 65% + breathing 35%; Root = breathing 60% + heart rate 40%) are transparent design choices linking measurable rhythms to traditional themes; they are not measured physiological constants. The full tables are exported in `public/data/vitals.json`.

**Slow breathing and the practice suggestions.** The activated rule suggests slow, supported sequences (Yin Quiet Hold, Restorative Reset, Tantra — Seated Centering), the 4 in / 6 out extended-exhale breath timer (about 6 breaths a minute), and the Long Exhale Wind-Down meditation. Slow breathing near 6 breaths a minute is associated with higher HRV and a shift toward parasympathetic activity in laboratory studies [38][40], and a meta-analysis linked yoga practice with higher HRV [37]. Effects vary between people, evidence for specific techniques and holds is more limited, and these suggestions are general wellness options, not treatment. Yoga and meditation can have adverse events [33][46], so the page keeps safety notes and tells users to stop if a practice feels strained.

**Symbolic Heart "opening".** The Heart center (Anahata) is mapped to HRV 65% and breathing rate 35%, echoing traditional themes of breath, compassion, connection, and circulation. After practice, a rise in HRV together with the Heart mapping moving toward calm displays a "symbolic opening shift". This is traditional / symbolic wording for a shift toward calm; it is not evidence that a chakra opened. Without HRV in both readings, no "opening" label is shown. Other center trend labels ("Toward calm", "Toward activation", "Steady") use the same symbolic mapping and thresholds.

**Learning from saved sessions.** Finished sessions stay in the browser's local storage. The history table groups them by practice and shows session counts, average activation change, and average vital changes. Within one rule's sequence list, this history is used only as an observational tie-breaker: a guide needs at least 2 saved sessions before it can move (average activation change ≤ −3 points moves it toward the top, ≥ +3 points moves it down), so one noisy session cannot reorder suggestions. Guides with one session or a steady average keep default order, and the count and average are shown. This is not a controlled trial, not proof that a practice caused a change, and it does not alter the vital bands, rules, or safety guard.

**Safety guard.** The page does not map or suggest practices when the user flags dizziness, faintness, shortness of breath, or chest pain now; when heart rate is outside the gentle suggestion range (45–120 bpm) or breathing rate outside 6–28/min; when a field is outside its possible range; or when a webcam signal is marked poor. Being outside the app's range is not a diagnosis. The guard text tells users to seek urgent medical care for chest pain, fainting, or severe shortness of breath. The app never reads a vital as a diagnosis.

**Review status.** Citations [57]–[60] were checked against IEEE Xplore, PubMed, Optica Publishing Group, and Circulation records on 19 December 2026. The mapping anchors, center weights, recommendation rules, and rPPG accuracy have not been clinically validated; review them before release.

## References

1. World Health Organization. *WHO International Standard Terminologies on Traditional Chinese Medicine*. Geneva: WHO; 2022. https://iris.who.int/handle/10665/352306
2. WHO Regional Office for the Western Pacific. *WHO Standard Acupuncture Point Locations in the Western Pacific Region*. Manila: WHO; 2008. https://iris.who.int/items/f188654a-d8a7-4519-9979-8e2de713c060
3. Chinese Medicine Hospital of Hong Kong. *Meridian Theory*; *The Five Zang Organs and Emotional-mental Activity*. https://www.cmhhk.org.hk/en/about_us/cmculturedisplays/meridians ; https://www.cmhhk.org.hk/en/about_us/cmculturedisplays/zangxiang_emotionsandzangfu
4. Maciocia G. *The Eight Extraordinary Vessels*; online extracts, 2019. http://giovanni-maciocia.com/wp-content/uploads/2019/02/8-extraordinary-vessels-maciocia-online.pdf
5. National Center for Complementary and Integrative Health (NCCIH). *Acupuncture: Effectiveness and Safety* (2022); *Traditional Chinese Medicine: What You Need To Know* (2019). https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety ; https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know
6. Ahn AC, Colbert AP, Anderson BJ, et al. Electrical properties of acupuncture points and meridians: a systematic review. *Bioelectromagnetics*. 2008;29(4):245–256. doi:10.1002/bem.20403
7. Langevin HM, Yandow JA. Relationship of acupuncture points and meridians to connective tissue planes. *Anat Rec*. 2002;269(6):257–265. doi:10.1002/ar.10185
8. Maurer N, et al. A new examination of the anatomical correlates of acupuncture meridians. *Evid Based Complement Alternat Med*. 2019. doi:10.1155/2019/6976892
9. Vickers AJ, Vertosick EA, Lewith G, et al. Acupuncture for chronic pain: update of an individual patient data meta-analysis. *J Pain*. 2018;19(5):455–474. doi:10.1016/j.jpain.2017.11.005
10. Mu J, Furlan AD, Lam WY, Hsu MY, Ning Z, Lao L. Acupuncture for chronic nonspecific low back pain. *Cochrane Database Syst Rev*. 2020;12:CD013814. doi:10.1002/14651858.CD013814
11. Lee A, Chan SKC, Fan LT. Stimulation of the wrist acupuncture point PC6 for preventing postoperative nausea and vomiting. *Cochrane Database Syst Rev*. 2015. doi:10.1002/14651858.CD003281.pub4
12. Yan X, et al. Acupuncture for chemotherapy-induced nausea and vomiting. *Cancer Med*. 2023.
13. Hong et al. 2023, *Front Psychol*; Lai et al. 2025, *Ann Gen Psychiatry* (acupuncture for anxiety meta-analyses).
14. Herrera L. *Meridian Systems Yoga*.
15. Yoga Journal. *Yin Yoga 101: 3 poses that build strong, healthy qi*. https://www.yogajournal.com/yoga-101/yin-yoga-101-3-poses-that-build-strong-healthy-qi
16. YogaEasy. *Meridian theory and yin yoga*. https://www.ekhartyoga.com/articles/wellbeing/introduction-to-meridian-theory-and-yin-yoga
17. Wallis C. *The Real Story on the Chakras*. https://hareesh.org/blog/2016/2/5/the-real-story-on-the-chakras
18. Hatley S. "Cakras." In *Routledge* volume on Hindu tantric yoga.
19. Woodroffe J. *The Serpent Power*. 1919; Leadbeater CW. *The Chakras*. 1927.
20. Cleveland Clinic. *Chakras*. https://health.clevelandclinic.org/chakras
21. Cramer H, Lauche R, Anheyer D, et al. Yoga for anxiety: a systematic review and meta-analysis of randomized controlled trials. *Depress Anxiety*. 2018. doi:10.1002/da.22762
22. Moosburner A, et al. Yoga for depressive disorders: meta-analysis. *Depress Anxiety*. 2024. doi:10.1155/da/6071055
23. Pascoe MC, Thompson DR, Ski CF. Yoga, mindfulness-based stress reduction and stress-related physiological measures: a meta-analysis. *Psychoneuroendocrinology*. 2017;86:152–168. doi:10.1016/j.psyneuen.2017.08.008
24. Front Psychiatry. 2024;15:1437902 (yoga and perceived stress meta-analysis). https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2024.1437902/full
25. Streeter CC, et al. 2007; Streeter CC, et al. 2010, *J Altern Complement Med*, doi:10.1089/acm.2010.0007.
26. Grossman P. Fundamental challenges and likely refutations of the five basic premises of the polyvagal theory. *Biol Psychol*. 2023. https://www.sciencedirect.com/science/article/pii/S0301051123001060
27. Kotler, Mannino, Fox & Friston. 2026, *Front Syst Neurosci*. doi:10.3389/fnsys.2026.1812957
28. BJPsych Bulletin. 2026. Review of neurobiological and treatment claims in *The Body Keeps the Score*. https://www.cambridge.org/core/journals/bjpsych-bulletin/article/evaluating-evidence-behind-popular-trauma-narratives-neurobiological-and-treatment-claims-in-the-body-keeps-the-score/5DE000F0254747495B1CAFF4051C3B75
29. van der Kolk BA, et al. Yoga as an adjunctive treatment for PTSD. *J Clin Psychiatry*. 2014;75(6):e559–e565. doi:10.4088/JCP.13m08561
30. Kelly U, et al. Trauma-sensitive yoga vs cognitive processing therapy for women veterans. *JAMA Netw Open*. 2023. doi:10.1001/jamanetworkopen.2023.44862
31. Cramer H, Anheyer D, Saha FJ, Dobos G. Yoga for posttraumatic stress disorder: a systematic review and meta-analysis. *BMC Psychiatry*. 2018. doi:10.1186/s12888-018-1650-x
32. de Kamp MM, et al. Body- and movement-oriented interventions for PTSD. *J Trauma Stress*. 2023. doi:10.1002/jts.22968
33. Cramer H, Krucoff C, Dobos G. Adverse events associated with yoga: a systematic review of published case reports and case series. *PLOS ONE*. 2013. doi:10.1371/journal.pone.0075515
34. McArthur C, et al. Yoga and vertebral fractures. *J Altern Complement Med*. 2016. doi:10.1089/acm.2014.0397
35. Baskaran M, Raman K, Ramani KK, Roy J, Vijaya L, Badrinath SS. Intraocular pressure changes and ocular biometry during Sirsasana (headstand posture) in yoga practitioners. *Ophthalmology*. 2006;113(8):1327–1332. doi:10.1016/j.ophtha.2006.02.063
36. Jasien JV, Jonas JB, de Moraes CG, Ritch R. Intraocular pressure rise in subjects with and without glaucoma during four common yoga positions. *PLOS ONE*. 2015;10(12):e0144505. doi:10.1371/journal.pone.0144505
37. Mooventhan & Nivethitha; Tyagi A, Cohen M. Yoga and heart rate variability: a meta-analysis. *Front Psychol*. 2016.
38. Zaccaro A, et al. How breath-control can change your life. *Front Hum Neurosci*. 2018.
39. Svatmarama. *Hatha Yoga Pradipika* (classical Hatha yoga text, 15th century CE), chapters on pranayama and kumbhaka.
40. Russo MA, Santarelli DM, O'Rourke D. The physiological effects of slow breathing in the healthy human. *Breathe*. 2017;13(4):298-309. doi:10.1183/20734735.009817
41. White DG, ed. *Tantra in Practice*. Princeton University Press; 2000.
42. *The Oxford Handbook of Tantric Studies*. Oxford University Press; 2022.
43. SOAS Hatha Yoga Project. Chapters on Yogic Seals (mudra) and Mantra. https://hyp.soas.ac.uk/chapters
44. Hatley S. Tantra, Overview. In: *Hinduism and Tribal Religions*, Encyclopedia of Indian Religions. Springer; 2022. doi:10.1007/978-94-024-1188-1_336
45. Characteristics of Kundalini-Related Sensory, Motor, and Affective Experiences During Tantric Yoga Meditation. *Frontiers in Psychology*. 2022;13:863091. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.863091/full
46. Farias M, Maraldi E, Wallenkampf KC, Lucchetti G. Adverse events in meditation practices and meditation-based therapies: a systematic review. *Acta Psychiatrica Scandinavica*. 2020;142(5):374-393. doi:10.1111/acps.13225
47. Tradition and science of Trataka kriya: a comprehensive review. *Yoga Mimamsa*. 2024;56(2). https://journals.lww.com/yomi/fulltext/2024/56020/tradition_and_science_of_trataka_kriya__a.10.aspx
48. Effect of Gayatri Mantra practices on health: a systematic review. *International Journal of Yoga* / LWW. 2025. https://journals.lww.com/ijsp/fulltext/2025/07000/effect_of_gayatri_mantra_practices_on_health__a.3.aspx
49. A systematic review of interventional trials reporting relationships between silent mantram repetition and health in adults. 2023. https://www.sciencedirect.com/science/article/abs/pii/S1744388122001773
50. Yirser Ra Hotep. "Kemetic Yoga: Resurrection of an African Legacy." Gaia, 26 October 2016. https://www.gaia.com/article/kemetic-yoga
51. Yirser Ra Hotep. "Pose of Immortality." Yoga Chicago, November/December 2004. https://yogachicago.com/2014/03/pose-of-immortality/
52. YogaSkills School of Kemetic Yoga. "Kemetic Yoga Origins." 1 March 2022. https://kemeticyogaskills.com/2022/03/kemetic-yoga-origins
53. Shujaa MJ, Shujaa KJ, eds. "Yoga, Kemetic." In *The SAGE Encyclopedia of African Cultural Heritage in North America*. SAGE, 2015.
54. Wikipedia. "Kemetic yoga." Accessed 19 December 2026. https://en.wikipedia.org/wiki/Kemetic_yoga
55. Bové L. "Kemetic Yoga Explained and Poses." yogajala.com. https://yogajala.com/kemetic-yoga
56. Dienstman AM. "Learn About Kemetic Yoga and Meditation From Ancient Egypt." Goodnet, 4 September 2021. https://www.goodnet.org/articles/learn-about-kemetic-yoga-meditation-from-ancient-egypt
57. Wang W, den Brinker AC, Stuijk S, de Haan G. Algorithmic principles of remote PPG. *IEEE Trans Biomed Eng*. 2017;64(7):1479–1491. doi:10.1109/TBME.2016.2609282
58. de Haan G, Jeanne V. Robust pulse rate from chrominance-based rPPG. *IEEE Trans Biomed Eng*. 2013;60(10):2878–2886. doi:10.1109/TBME.2013.2266196
59. Verkruysse W, Svaasand LO, Nelson JS. Remote plethysmographic imaging using ambient light. *Opt Express*. 2008;16(26):21434–21445. doi:10.1364/OE.16.021434
60. Task Force of the European Society of Cardiology and the North American Society of Pacing and Electrophysiology. Heart rate variability: standards of measurement, physiological interpretation, and clinical use. *Circulation*. 1996;93(5):1043–1065. doi:10.1161/01.CIR.93.5.1043
