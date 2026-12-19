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
