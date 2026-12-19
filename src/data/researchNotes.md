# Research Notes

Working notes for the physiology layer. **Status: needs human review before release.**

The pose data cites these references in `physiologyEffects`. Each one must be checked
against the published paper (title, year, journal, finding) before the app calls it "research".
If a claim is not supported, move it to `traditional` or remove it.

---

## 1. Slow breathing and HRV / autonomic balance

- **Zaccaro et al. 2018**, *Frontiers in Human Neuroscience*, "How Breath-Control Can Change Your Life: A Systematic Review on Psycho-Physiological Correlates of Slow Breathing".
  - Use for: slow breathing (about 6 breaths per minute or slower) raises HRV and shifts toward parasympathetic activity.
  - Used by: `slow-nasal`, `slow-breathing` driver.
- **Russo, Santarelli, O'Rourke 2017**, *Breathe*, "The physiological effects of slow breathing in the healthy human".
  - Use for: slow breathing and extended exhale increase HRV and vagal tone; breath rate falls.
  - Used by: `extended-exhale`, `slow-breathing` driver.
- **Bernardi et al. 2001**, *European Respiratory Journal*, slow breathing and baroreflex sensitivity.
  - Use for: slow breathing increases baroreflex sensitivity and HRV.
  - Used by: calming / rest entries.
- **Gerritsen & Band 2018**, *Frontiers in Human Neuroscience*, "Breath of Life: The Respiratory Vagal Stimulation Model of Contemplative Activity".
  - Use for: slow breathing and long exhale stimulate vagal (parasympathetic) pathways.
- **Tyagi & Cohen 2016**, *Frontiers in Psychology*, "Yoga and heart rate variability: A meta-analysis of controlled studies".
  - Use for: yoga practice is linked with higher HRV / vagal tone.
  - Used by: balance, steady-standing, and restorative entries.

## 2. Heart rate during muscle work

- **ACSM's Guidelines for Exercise Testing and Prescription** — standard reference for heart rate rising with muscle load.
  - Use for: `muscle-load` driver in strong standing, core, and back-strengthening poses.
  - Note: yoga muscle load is usually light to moderate. Say "tending up", not a precise number.

## 3. Placeholders to verify

- The weak `metric: "balance"` entries (which cited the yoga/HRV review) were removed from
  Tree, Warrior III, and Eagle. If balance claims return, cite a balance-specific study first.
- The `heart-rate: steady` entry on Mountain Pose was also removed for the same reason.
- Four `breath-rate: increase` entries (Warrior I, Warrior II, Chair, Boat) cited the ACSM
  heart-rate reference, which does not cover breath rate. They were removed. If breath-rate
  claims return, cite a breathing-specific source first.
- Joint angles in `src/data/poses/*.ts` are preliminary. They will be refined in Phase 6.

## 4. Evidence labels

`src/data/evidence.ts` maps every source to one of three honesty labels shown in the UI:
`well-studied`, `emerging`, `traditional / symbolic`. Energy-center scores are always
`traditional / symbolic`. If you add a source, add its evidence label there too.

For the channel and emotion layer, `src/data/evidence.ts` also accepts a fourth label
for channel research items: `unproven` (**Not established / unsupported**).

## 5. Breathwork visual guide

- **Slow breathing research:** Zaccaro et al. 2018 and Russo et al. 2017 support the
  pacer's default pace (about 4 in / 6 out, near 6 breaths a minute) as linked with
  higher HRV and parasympathetic activity in lab studies. Effects vary by person.
  This is a practice aid, not a treatment. The breath page shows these sources next
  to the guide and uses the `Well-studied` label.
- **Breath holds and pranayama:** the slow paces use only inhale and exhale counts.
  The pranayama presets add optional, short (2-4 second) holds and traditional
  techniques (Nadi Shodhana, Ujjayi, Dirga, Bhramari, gentle antar kumbhaka). Box
  breathing is a modern pacing method and is labelled modern. Holds are never forced,
  fast breathing is not included, the page carries hold safety notes, and reduced
  motion replaces the moving circle with words and a count. Evidence for specific
  pranayama techniques and holds is limited (see RESEARCH.md section 9). The guide
  cards separate practical instructions, common traditional aims, what each practice
  builds, symbolic chakra/energy framing (**Traditional / symbolic**), and a research
  note with limits. Clarity, focus, and emotional balance are framed as traditional
  aims or general slow-breathing findings, never as guaranteed outcomes.
- **Bandhas guide:** the breath page also has a Bandhas guide in the same card format
  (Mula, Uddiyana, Jalandhara, Maha Bandha), labelled **Traditional practice** with
  **Traditional / symbolic** energy views. The app does not time locks. The guide says
  no good research shows bandhas move energy, reverse blood flow, or treat disease; the
  pelvic floor lift of Mula Bandha is close to pelvic floor training (evidence for
  bladder control and pelvic support); breath holds raise pressure and can cause
  dizziness or fainting. The "other seven" or wider family claims are marked as
  tradition or lore, and safety cautions are shown beside the cards.
- **Meridians line:** "Meridians are a traditional model, not a measured anatomical
  structure." appears on the channels page, pose cards, breath page, and guided practice,
  with the research findings shown beside it.
- **Guided practice:** the practice timer follows each pose's `breathCue`, or the
  sequence's optional `breathPattern` when one is set. The Kundalini sequence uses a
  short gentle traditional hold (4 in / 2 hold / 6 out), labelled **Traditional
  practice**. No pose is sourced or tagged as Kundalini; the page says the sequence is
  not a lineage-specific class or kriya. Holds follow the same safety rules as above.

## 6. Channels, acupoints, and emotions layer

**Status: needs human review before release.** Full critical notes and citations are in
`RESEARCH.md`. Key rules:

- **TCM channels and acupoints** come from Chinese medicine (14 main channels, 361 standard
  points). Traditional functions and five-emotion correspondences are doctrine, not
  measured findings. The modern asana-to-channel links are a synthesis; no classical
  asana text contains them, and schools disagree.
- **Nadis and chakras** come from Indian yogic tradition. The seven-chakra scheme is a
  later synthesis; chakra emotional themes are contemporary wellness framing.
- **Research items** in `src/data/channels.ts` each carry a certainty label and citation
  (Ahn 2008, Vickers 2018, Mu 2020 Cochrane CD013814, Pascoe 2017, Baskaran 2006,
  Jasien 2015, and others). Do not upgrade a label without checking the study.
- **Emotions:** no study shows that a specific asana releases a specific emotion. Every
  pose's `emotions.research` must state this or give an equally honest caveat.
- **Safety:** inversions can raise eye pressure (Baskaran 2006; Jasien 2015); headstand
  and shoulder stand load the neck. See `RESEARCH.md` for cautions.

---

## 7. Tantra page and sequences

- **Context:** Tantra is a broad family of Hindu, Buddhist, and Jain traditions (roughly 6th–12th c. CE onward), not one school. Classical Tantra uses mantra, ritual, visualization, deity yoga, and subtle-body yoga, often received through initiation. Modern Western *neotantra* (late 1800s onward) is a different, mostly intimacy/wellness movement. The app covers only safe, non-sexual practices from Tantric Hatha and subtle-body traditions. See `RESEARCH.md` section 10.1.
- **Subtle body and research:** nadis, chakras, kundalini, and prana are traditional / symbolic, not measured anatomy. Research cards on `/channels.html#research-findings` cover kundalini/subtle body (not established; Frontiers in Psychology 2022 pilot survey of subjective experiences), trataka (2024 Yoga Mimamsa review; limited, small studies), and mantra repetition (2025 and 2023 systematic reviews; minimal-to-moderate effects, quality limits). The 2020 Farias et al. systematic review of meditation adverse events (about 8% prevalence across 83 studies) supports the safety caution.
- **Practices:** Nadi Shodhana, gentle antar kumbhaka, Mula Bandha (link to Bandhas guide), mantra japa (simple Om or So-ham), Chin Mudra, trataka, chakra dharana, and context-only notes on yantra and ritual. Cards carry **Traditional practice** or **Context only**; energy views carry **Traditional / symbolic**. No ritual, initiation, deity practice, advanced body mudra, fast breathing, forceful hold, or kundalini-awakening instruction is included.
- **Sequences:** `tantra-subtle-body-hatha` and `tantra-seated-centering` use shared library poses with the gentle hold pattern (4 in / 2 hold / 6 out). No pose is tagged as Tantric. `TANTRA_NOTE` and `STYLE_NOTES.tantra` state that these are educational, not a lineage initiation, ritual, or teacher training.
- **Mission:** `src/mission.ts` now starts the mission line with "Meridians are a traditional model, not a measured anatomical structure." Every page shows it, with research findings shown beside the traditional framing.

## 8. Active energy-point detector

- `src/energyDetection.ts` refines the curated Hatha chakra scores with symbolic rules from energy flow, spine-line orientation, breath cue, and traditional channel links (a symbolic TCM–chakra cross-map). It is traditional / symbolic only, never a measurement or body scan. See `RESEARCH.md` section 12.
- Bands: Strong 0.75+, Moderate 0.55–0.74, Gentle 0.40–0.54 (active), Subtle 0.25–0.39, Quiet below 0.25 or unlisted. At most 5 centers per pose and at least 1 active center (0.40+), enforced by `src/validation.ts`.
- UI shows the band badge, detection basis, and collapsible per-center reasons on the table, pose cards, and practice slides. Overlays draw active nodes filled, subtle points as open rings, and quiet centers as dashed rings. `public/data/manifest.json` exports the detector thresholds and method (schema 1.7.0).

## Rules for edits

1. Never invent a study. If you cannot verify the source, do not set `sourceType: "research"`.
2. Keep the physiology layer to direction + plain language ("HRV tending up"), unless a cited formula exists.
3. The energy layer stays `sourceType: "traditional"`. It is symbolic, not measured.

## 13. Body targets, prana, and the light body (review notes)

- `src/data/bodyTargets.ts` labels muscle roles (`stretch`, `strengthen`, `stabilize`) from the visible pose shape. These are modern anatomy teaching labels, not EMG or motion-capture measurements. Review a pose if its role labels look wrong for the shape.
- Organ notes are `mechanical` (pressure / stretch / breath effect in a region), `research` (cited finding with its limit stated), or `traditional` (TCM or yogic link, symbolic). Research notes reuse existing sources: Baskaran et al. 2006 and Jasien et al. 2015 for eye pressure in inversions; ACSM guidelines for heart-rate response to muscle work; Zaccaro et al. 2018 and Pascoe et al. 2017 for slow breathing, rest, and autonomic / stress measures. No note claims detox, healing, or organ treatment. Notes that mention traditional organ links include a plain "no measured organ effect" or "no detox claim" limit.
- Prana / vital force and the light (etheric / subtle) body are traditional concepts, not measurable anatomy. The Find page labels both aims **Traditional / symbolic**, states the limits in the aim description and planner summary, and shows slow-breathing research beside the traditional framing. Do not add claims of measurable vital force, kundalini awakening, or building or seeing a light body.
- The custom-guide planner (`src/search.ts`) is deterministic and rule-based, uses only pose ids from this library, and gives a reason for each pose. It is not AI, not a diagnosis, and not a personal prescription. Any new aim pool must use real pose ids (checked by `npm run validate`), and any new aim must have a seed guide.
- Find page export: `public/data/find.json` plus `bodyTargets` in `poses.json` and `aims` in `sequences.json`; manifest schema `1.7.0`.

## 14. Session controls, energy glossary, and practice views (review notes)

- **Shared breath marker:** `src/breathEnergy.ts` is the one source for the symbolic body outline, seven centers, gold dot, and breath envelope used by `/breath.html` and `/practice.html`. The marker and the active-node pulse are traditional / symbolic only. They follow the timer; they do not measure the user. Under reduced motion they rest still.
- **Why this pose?:** custom-guide reasons are the planner's own plain-text strings from `src/search.ts`, passed in the practice link as repeated `why=<pose-id>=<reason>` values. `src/practice.ts` accepts only known pose ids, trims each reason to 220 characters, escapes it, and never executes URL text. Curated-sequence reasons are built from the pose's first library benefit and its position in the sequence; they add no new claims.
- **Energy glossary:** `src/data/glossary.ts` defines 12 terms (kundalini, prana, vital force, nadi, chakra, bandha, dharana, subtle body, light body, meridian, acupoint, kumbhaka). Every entry labels the word **Traditional / symbolic**, states the research limit, and links to an existing page. Wording reuses the limits already in `RESEARCH.md` and `src/data/sources.ts`; no new studies are cited. Do not add a glossary entry that implies a measurable energy, a treatment, or kundalini awakening.
- **Practice views:** `src/data/accessViews.ts` gives a chair-and-seated and a wall-and-props option for every pose. Cues restate the pose's existing modifications in short form (chair, wall, block, blanket, strap, bolster) and mark poses with no safe version in that view (for example arm balances and inversions in the chair view, or Headstand and Shoulder Stand in the supported view) as `skip` with a safer alternative. A skip cue starts with "Skip", and validation requires the cue wording and the `skip` flag to match, so coverage counts and sequence sorting stay honest. These are general movement teaching cues, not medical or physiotherapy advice, and they do not replace a doctor or qualified teacher. Review any cue that seems to add a new movement claim.
- **Export:** `public/data/glossary.json` and `public/data/access.json`; `accessViews` in `poses.json`; manifest schema `1.8.0` with a `session` block. Validation for both new data sets runs in `npm run validate` and blocks `npm run export` on failure.

## 15. Asana-list expansion: Wikipedia List of asanas (review notes)

- **Source list:** all 91 pose rows on Wikipedia's "List of asanas" (https://en.wikipedia.org/wiki/List_of_asanas, retrieved 19 December 2026) were compared with the 75-pose library. 26 poses were missing and were added in `src/data/poses/asanasList.ts`; 65 rows were already covered (including Garbha Pindasana → `garbhasana`; Matsyendrasana, covered by its half variant `ardha-matsyendrasana`; Rajakapotasana, covered by its one-legged variant `eka-pada-rajakapotasana`; and Bakasana/Kakasana → `kakasana`, with the straight-arm Crane shape added separately as `bakasana`). Sun Salutation (Surya Namaskar) is a sequence row, not a single pose, and is covered by the step-by-step sequence `surya-namaskar-basics`.
- **New pose content:** each added pose has the full schema (names, benefits, common mistakes, modifications, breath cue, symbolic energy flow and center scores, physiology effects, meridian openings, traditional emotions, research note, body targets, practice-view cues, and aim-pool entries). Physiology effects reuse the existing cited sources only (`MUSCLE_LOAD_HEART_RATE`, `INVERSION_IOP`, `YOGA_ADVERSE_EVENTS`, `SLOW_BREATHING_AUTONOMIC`, `SLOW_BREATHING_PHYSIOLOGY`, `YOGA_STRESS_REVIEW`); no new study or treatment claim was added. Energy scores and all channel/emotion links are traditional / symbolic, built from the pose's shape and traditional themes.
- **Images:** 26 files under `public/poses/` were downloaded from Wikimedia Commons and resized to fit within 900 px. Licenses and creators were read from each Commons file page (CC BY 2.5/3.0/4.0, CC BY-SA 3.0/4.0, CC0, public domain). Three are public-domain 19th-century manuscript illustrations: Bhairavasana from the Sritattvanidhi, and Gorakshasana and Svastikasana from an 1830 Jogapradipika manuscript. They carry `kind: "illustration"`, so credits, badges, table tooltips, and practice slides label them "Illustration" (alt text also starts with "Illustration:"). Trivikramasana uses a CC BY-SA 4.0 photo of a temple relief of Trivikrama; Viparita Dandasana uses a PD-self photo; the others are modern photos. Each image was checked against the named pose before use. Images smaller than 900 px were upscaled to fit the card size (Anantasana, Durvasasana, Muktasana, Trivikramasana, Gorakshasana, and Svastikasana).
- **Spine lines:** `image.spine` crown and base points for each added image were estimated by eye against a 10% coordinate grid and should be rechecked if an image is replaced.
- **Practice-view cues:** chair and wall/props cues restate each pose's modifications; shapes with no safe version in a view start with "Skip" and carry `skip: true` (for example Handstand, Crane, Pigeon, Side Splits, Firefly, Standing Splits, Scorpion, and the deep folds), so coverage counts stay honest. All are general movement cues, not medical advice.
- **Schema:** manifest schema is `1.9.0`; counts are 101 poses (42 CC BY, 42 CC BY-SA, 6 CC0, 10 public domain, 1 own) and 20 practice sequences. `validateAccessViews` keeps skip wording and flags in sync; `validatePoses` checks every new record, image file, image kind, and the rule that each pose uses two different traditional emotion frameworks.
## 16. Search themes, guided meditations, and practice length (review notes)

- **Themes (`src/data/themes.ts`):** 18 keyword themes expand plain and obscure words (dreaming, altered consciousness, sexual health, grief, and more) into real library poses, curated sequences, and guided meditations. A theme is a practice category, not a diagnosis, treatment indication, or therapy. Each theme carries a plain `contextNote` that states its limit; these are always shown on theme cards and in theme-plan summaries and notes.
- **Obscure-query safety:** "altered consciousness" is **Context only**. It gives gentle seated breath and attention practices only and makes no claim that any pose or breath produces an altered state. It gives no instructions for fasting, sleep deprivation, intense breathwork, or psychoactive substances, and says to stop and ground if spaced out or overwhelmed. "sexual health" maps to the non-medical, non-sexual hips/pelvis/sacral theme. Because "health" is a health word, no custom plan is built; the notice points to the theme, gentle meditations, and pre-curated guides. The theme says the app gives no medical or sexual-health diagnosis, treatment, or advice and points to a doctor or pelvic health clinician for concerns. No theme gives treatment, detox, hormonal, fertility, or sexual-function claims.
- **Guided meditations (`src/data/meditations.ts`):** 9 seated practices use only the three slow breath patterns already described in the Breathwork guide (4 in / 6 out; 4 in / 2 hold / 6 out, labelled Traditional practice, hold optional; 4 in / 8 out). Holds stay at 2 seconds and are always optional; no fast breathing. Each practice is labelled Traditional / symbolic, Modern technique, or Context only, and each carries an honest limit, research note, source refs, and safety note. The default practice keeps the earlier 3-minute, 15-breath 4 in / 2 hold / 6 out session.
- **Research:** no new study is added. Reused sources: slow breathing and HRV (`SLOW_BREATHING_AUTONOMIC`, `SLOW_BREATHING_PHYSIOLOGY`), meditation adverse events (Farias et al. 2020: at least one adverse event in 55 of 83 studies; pooled prevalence 8.3%, 95% CI 5–12%; most often anxiety, depression, and cognitive anomalies), and the meridian line beside research (Ahn et al. 2008; NCCIH 2019). Meditation is not always relaxing; people with trauma, psychosis, severe anxiety, or mania should choose gentle practices and get qualified support.
- **Length and breath estimates:** `fitPlanDuration` assumes about 10 seconds per slow breath (12 seconds with the 2-second gentle hold) plus 20 seconds to settle into each main pose and 10 seconds for the closing rest shape. Guided-meditation breath counts divide the session length by the practice's breath cycle (for example 12 s for gentle hold, so 15 breaths in 3 minutes and 120 breaths in 20 minutes for 4 in / 6 out at 10 s). These estimates are plain planning guides, not prescriptions or targets, and the UI says so. Default plans without a chosen length keep the earlier 2–7 pose output.
- **Multi-theme queries and read-back:** each theme keyword or phrase is checked independently, so "sexual health, dreaming, altered consciousness" keeps all three themes (hips/pelvis non-medical, sleep and dreams, altered states) and returns poses, guides, and meditations across them. The Find page shows a "Themes understood from your words (N)" row with each honesty label, or "Themes understood: none" with close matches and unmatched words. Meditation cards show matched-theme badges, and a match through a Context only theme carries that label and a plain note that no altered state is claimed. A multi-theme custom plan pools poses from all matched themes; a health word still blocks any custom plan.
- **Health-word length fit:** when a health word blocks a custom plan and a length is chosen (for example "sexual health 20 minutes" or "sexual health, dreaming, altered consciousness 20 minutes"), the notice shows a non-prescriptive length-fit block: the top guided meditation at the nearest offered length with its breath count, the gentle meditation named by a matched theme's `gentleMeditationId` (hips/pelvis names Root and Sacral Grounding) when present, and the top pre-curated guide with its estimated minutes and breaths per pose. It is a general practice suggestion, not a treatment plan.
- **Rules and spelling:** theme matching, duration parsing ("20 minutes", "half an hour"), and close spelling matches (edit distance 1 for 5–7 letters, 2 for 8+ letters, only when no direct vocabulary match exists) are deterministic rules, not AI. A close match is always shown as "Close match: X → Y"; unknown words are shown as "No match" and do not hide theme results. The planner remains rule-based, uses only library poses, and never executes URL text.
- **Export and validation:** `themes.json` and `meditations.json` are exported with honesty labels and notes; `find.json` adds theme and length fields; manifest schema is `1.10.0` with counts for 18 themes and 9 guided meditations. `validateThemes` and `validateMeditations` run in `npm run validate` and block `npm run export` on failure. `src/practice.ts` accepts up to 14 breaths per pose in custom-guide links (planner limit 10 main poses + closer, within the 12-pose URL limit).

## 17. Kemetic Yoga poses and style (review notes)

- **Sources and history:** Kemetic Yoga is a modern system developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep in Chicago from readings of ancient Egyptian temple images and hieroglyphic texts (Yirser Ra Hotep, Gaia, 26 October 2016; YogaSkills School of Kemetic Yoga, "Kemetic Yoga Origins," 2022). Claims that it preserves an unbroken tradition older than or the origin of Indian yoga are traditional and debated; the SAGE Encyclopedia of African Cultural Heritage in North America (2015) treats Kemetic Yoga as a modern North American practice grounded in ancient Kemet, and Wikipedia marks its "Kemetic yoga" article as having disputed accuracy (accessed 19 December 2026). The app presents it as a living modern tradition inspired by ancient Egypt.
- **Pose shapes:** descriptions draw on modern Kemetic Yoga sources only: Yirser Ra Hotep's *Yoga Chicago* instructions for the Pose of Immortality (2004), his Gaia article (2016), and secondary overviews (yogajala.com updated 2026, goodnet.org 2021). The eight shapes are Pose of Selkhet, Pose of Ka, Pose of Ausar, Geb Pose, Maat Pose, Pose of Immortality, Pose of Anpu, and Nefertem Lotus Pose. The illustrations show gentle variations and the cue text matches them: Pose of Immortality has palms at the heart (no elbow bind), Nefertem Lotus Pose is a comfortable cross-legged seat with full lotus optional, and Pose of Ka has softly bent elbows. No ancient text is quoted as a pose instruction, and no medical or energy effect is claimed for any shape.
- **Images:** all eight images were made for this project with an image-generation tool and reviewed by eye for pose shape and consistent style. They are stored as JPEG files in `public/poses/` with `license: "own"`, `kind: "illustration"`, creator "Yoga Visualizer project", and alt text that starts "Illustration:". No openly licensed photo of the specific modern shapes was found, and no historical manuscript image is represented as a photo of the modern pose.
- **Symbolic layers:** energy centers, energy flows, physiology effects, TCM channel links, acupoints, and emotion frameworks use the app's shared symbolic cross-map (`KEMETIC_TRADITIONAL_CROSSMAP`), not classical Kemetic teaching. Each meridian note says plainly that it is an app-level TCM cross-map and not part of Kemetic Yoga. General research notes (slow breathing and HRV, gentle movement, twist pressure) reuse existing sourced entries and are labelled as such. Meridians remain a traditional model, not measured anatomy.
- **Breath and safety:** the sequence breath pattern `KEMETIC_RULE_OF_FOUR` (`kemetic-rule-of-four-gentle`) is labelled traditional and uses 4 s inhale, 1 s hold in, 6 s exhale, 1 s hold out. The pauses are shortened for safety from the traditional Rule of Four Breathing and are optional; the note tells users to breathe out sooner if they feel strain. Poses with two sides carry `sides: 2` in their records.
- **Export and validation:** manifest schema is `1.11.0`; counts are 109 poses (42 CC BY, 42 CC BY-SA, 6 CC0, 10 public domain, 9 own) and 21 practice sequences, with 7 styles including `kemetic`. `sequences.json` adds `kemeticNote`, `kemeticSources`, and the Rule of Four pattern. `validatePoses`, `validateMeridianProfiles`, `validateBodyTargets`, `validateAccessViews`, and `validateSequences` check the new records, files, acupoint codes, two emotion frameworks, image kind, and breath pattern. These are documentation and data checks, not a clinical review.
- **Find style handling:** style filter or query style words (such as "kemetic") constrain pose cards, custom-guide pose pools, and the guide style. Kemetic poses are in the `flexibility` and `calm` aim pools. A style filter with a different style word returns no guide. Guide notes state when a style limited the pool.
