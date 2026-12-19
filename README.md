# Yoga Visualizer

An open, non-commercial educational tool. It shows how yoga poses and breath patterns relate to the body, the breath, and the traditional energy centers (chakras). It now has 109 poses, including a series of eight Kemetic Yoga poses with a Kemetic practice style, traditional channel (meridian) and emotion notes, schematic body maps, and a research page with critical notes.

**Mission:** Meridians are a traditional model, not a measured anatomical structure. Bridge the gap between biological data and felt experience. Help people see and understand, clearly and intuitively, how energy is pictured moving in the body during spiritual practice, and make breathwork easy to follow with simple visual guides. Keep the human element, and show research findings beside the traditional framing.

**Meridians and tradition:** Meridians are a traditional model, not a measured anatomical structure. We present them as symbolic maps from Chinese medicine, with current research findings beside them.

---

## The four commitments

### 1. Accessibility and open data

- **Plain, text-first review.** The pose library is a plain table page. Content can be read, checked, and tested before any visuals exist. The text states every score as a number, so color is never the only signal.
- **Keyboard and screen-reader friendly.** Skip link, real table markup with headers and a caption, and text labels on score bars.
- **Different bodies and levels.** Every pose has modifications, including seated, supported, and lower-effort options. The original 25 starter poses are beginner level. Later added poses include beginner, intermediate, and advanced shapes, each with modifications.
- **Open data.** The pose library exports to plain JSON under `public/data/` with `npm run export`. Any researcher can reuse it under **CC BY 4.0** (credit required). Code is MIT licensed. See `LICENSE`.

Reduced motion is supported on every page. Crystal bowl sound cues are available for guided breath, Energy Journey, and guided practice. Planned for later: a high-contrast option.

### 2. Clear safety stance

- **This app is educational. It is not medical advice, diagnosis, or treatment.**
- Breathwork and some poses can be risky for some people. Talk to a doctor first if you:
  - are pregnant,
  - have high or low blood pressure, heart problems, or a breathing condition (asthma, COPD),
  - have glaucoma or a recent eye, ear, or head surgery,
  - have epilepsy, a history of fainting, or a panic or breathing disorder,
  - have a recent injury, surgery, or a herniated disc,
  - feel dizzy, faint, or short of breath.
- **Stop if you feel pain, dizziness, chest pressure, or numbness.** Return to normal breathing and rest.
- **Never force a breath hold or a fast breath.** Breath holds in this app are optional, short (2-4 seconds), and gentle. Fast breathing (for example "breath of fire") is not included.
- The app does not replace a teacher, doctor, or therapist. It does not treat or cure any condition.

### 3. Honesty about uncertainty

Every claim shows where it comes from and how well it is studied.

| Label | Meaning |
|---|---|
| **Well-studied** | Repeated research support in published physiology studies. |
| **Emerging** | Some research, still limited, debated, or model-based. |
| **Traditional / symbolic** | Inherited yogic tradition or energy framing. Not a measured finding. |

- **Energy centers (chakras) are always "traditional / symbolic."** Curated Hatha scores are refined by a rule-based symbolic detector from each pose's flow, spine line, breath cue, and traditional channel links. The app never presents them as measurements or a body scan.
- **Meridians are a traditional model, not a measured anatomical structure.** Meridian, nadis, and chakra links are symbolic. The app places current research findings next to that traditional framing, with certainty labels and sources.
- **Breathwork visuals are a practice aid, not a treatment.** Slow breathing research is shown beside the guide, and the guide says plainly that matching the circle is optional.
- **Physiology effects** cite published research and are labeled by evidence level. Every citation is still listed in `src/data/researchNotes.md` and needs a human check before release.
- **No fake precision.** Physiology is shown as a direction ("HRV tending up"), not a made-up number. Activation scores are relative within the app, not absolute measurements.
- **We removed weak claims.** Claims we could not back (for example, balance gains citing a heart-rate review) were removed rather than relabeled.

### 4. Respect for the traditions

- Yoga posture practice and the chakra system come from Indian traditions. We name this openly and we do not sell or gatekeep it.
- Sanskrit names (Tadasana, Adho Mukha Svanasana, and others) are kept beside the English names. The eight Kemetic Yoga poses show their Kemetic names and are labelled Traditional / symbolic. Kemetic Yoga is a modern tradition developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images; claims of an unbroken ancient lineage are traditional and debated.
- The energy layer is credited to classical Hatha teaching and the yogic tradition as a whole. We do not claim to represent any lineage or teacher's authority.
- When teacher or text content is added later, each pose will carry a credited source. No invented quotes or invented studies.
- The app is free of commercial wellness hype, paywalls, and proprietary claims.

---

## Run it

```bash
cd yoga-visualizer
npm install
npm run dev       # http://127.0.0.1:5173/  (table page)
                  # /poses.html (pose cards: photo, energy points, channels, emotions)
                  # /practice.html (guided practice: sequences, swipe slides, side breath timer)
                  # /meditation.html (guided meditation: seated breath timer, no poses)
                  # /journey.html (energy journey)
                  # /breath.html (breathwork and pranayama visual guide)
                  # /channels.html (body & energy channels: traditions + research)
                  # /tantra.html (Tantra practices, traditions, and research)
                  # /quad.html (GLSL smoke test)
npm run validate  # check pose data against the schema rules
npm run export    # write open JSON to public/data/
npm run build     # typecheck + production build
```

## Pose photos, overlay, channels, and emotions

- **Pages:** `/poses.html` shows one card per pose: the body image, an SVG overlay with seven center nodes, the active-center list with intensity bands, the detection basis and reasons, a schematic channel map with acupoints, traditional emotion themes, a research note, and the image credit. `/` is the full table. `/channels.html` explains the two traditional maps (TCM channels and yogic nadis/chakras) with diagrams and critical research notes.
- **Overlay:** filled nodes are active points (score 0.40 and above), sized and glowing by score. Color is the center's fixed hue. Subtle points listed below 0.40 get a small open ring; quiet centers (not listed, score 0) get a small dashed ring. The overlay reads only the pose data, so the image can later be swapped for a skeleton without changing the overlay.
- **Active energy-point detector (`src/energyDetection.ts`):** refined and improved detection system for all 109 poses. It combines the pose's traditional energy flow, spine-line orientation (upright, inverted or folded, level), breath cue (Ujjayi, extended exhale, slow nasal), and traditional channel links (a symbolic TCM–chakra cross-map). Curated Hatha scores get a small rule-based adjustment, and a missing center is added only when the symbolic signals are strong. Output stays sorted, capped at 5 centers, rounded to two decimals, with at least one active point per pose. Bands: **Strong** 0.75+, **Moderate** 0.55–0.74, **Gentle** 0.40–0.54 (active), **Subtle** 0.25–0.39, **Quiet** below 0.25 or not listed. Active threshold is 0.40. The table, pose cards, and practice slides show the band, the detection basis, and a collapsible "why each active point scored this way" list with plain reasons. Each pose averages 3.4 active points (range 2–5). This is a rule-based symbolic map, not a body scan, sensor reading, or measurement. Channel-to-chakra links are an interpretive cross-map, not classical in either tradition. Manifest schema version is `1.11.0`.
- **Image status:** all 109 poses have a real image. 100 poses use a sourced, openly licensed image (6 CC0, 10 public domain, 42 CC BY, and 42 CC BY-SA). Of these, 97 are photos and 3 are public-domain 19th-century manuscript illustrations from Wikimedia Commons (Bhairavasana, Gorakshasana, Svastikasana), captioned "Illustration" in the app. 9 poses use original flat illustrations made for this project (license `own`), also captioned "Illustration": Supine Twist (`supta-matsyendrasana`) and the eight Kemetic Yoga poses (`pose-of-selkhet`, `pose-of-ka`, `pose-of-ausar`, `geb-pose`, `maat-pose`, `pose-of-immortality`, `pose-of-anpu`, `nefertem-lotus`). No placeholder remains. The 25 expansion poses and the 26 poses added from Wikipedia's List of asanas use sourced images from Wikimedia Commons and Flickr; each was checked against the named pose before use.
- **Why some images are illustrations:** the only openly licensed supine-twist photo found (Wikimedia Commons, "Waist Rotating Pose") shows a two-knee variation (Jathara Parivartanasana), not the one-knee Supta Matsyendrasana described in the pose data. No openly licensed photo of that specific pose was found on Wikimedia Commons or Openverse, so Supine Twist uses an accurate project illustration. Three poses from the Wikipedia list (Formidable Pose, Cowherd's Pose, Auspicious Pose) use public-domain 19th-century manuscript illustrations. The three manuscript images and the nine project illustrations (Supine Twist and the eight Kemetic Yoga poses) set `kind: "illustration"` and are labelled "Illustration" in credits, badges, table tooltips, and practice slides. No openly licensed photo of a specific modern Kemetic Yoga shape was used; those eight images are original project illustrations, not photos or historical manuscripts.
- **Licensing:** each record stores `creator`, `license`, `alt`, `changes`, and the spine line used by the overlay. Sourced images also store `licenseUrl` and `sourceUrl`; the validator requires them for every sourced image. Illustrations also set `kind: "illustration"` (photos default to `photo`); the validator checks the kind and requires it for own-work images. Credits and source links appear under each image and in the exported `poses.json`.
- **Framing:** every photo was chosen after checking that it shows the named pose. Photos come from Wikimedia Commons or Flickr; each file page was checked for its license and creator before use. Files are stored locally in `public/poses/` (no hotlinking) and resized to fit within 900 px.

Image credits (base 50 poses):

| Pose | Creator | License | Source |
|---|---|---|---|
| Tree Pose (`vrksasana`) | U.S. Fleet Forces Command | Public Domain Mark | Flickr |
| Triangle Pose (`trikonasana`) | Wonderlane | CC0 | Flickr |
| Downward-Facing Dog (`adho-mukha-svanasana`) | Joshua Tree National Park | Public Domain Mark | Flickr |
| Child's Pose (`balasana`) | Joshua Tree National Park | Public Domain Mark | Flickr |
| Easy Pose (`sukhasana`) | Matthew Henry | CC0 | StockSnap |
| Seated Forward Fold (`paschimottanasana`) | Community Archives of Belleville & Hastings County | CC0 | Flickr |
| Bound Angle Pose (`baddha-konasana`) | Nicholas_T | CC0 | Flickr |
| Mountain Pose (`tadasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tadasana_Yoga-Asana_Nina-Mel.jpg) |
| Warrior I (`virabhadrasana-i`) | Lilianwhite | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Rocket-yoga-01-1200px.jpg) |
| Warrior II (`virabhadrasana-ii`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Virabhadrasana_II_-_Warrior_II_Pose.jpg) |
| Chair Pose (`utkatasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Utkatasana_Yoga-Asana_Nina-Mel.jpg) |
| Warrior III (`virabhadrasana-iii`) | Robert Lindermayr | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tuladandasana_-_Virabhadrasana_III_(cropped).jpg) |
| Low Lunge (`anjaneyasana`) | Julija Zora Mazover | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%C4%80%C3%B1janey%C4%81sana,_Julija_Zora_Mazover,_2023.jpg) |
| Eagle Pose (`garudasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Garu%E1%B8%8D%C4%81sana_-_Eagle_Pose_2_in_side_view.jpg) |
| Standing Forward Fold (`uttanasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Uttanasana...jpg) |
| Cobra Pose (`bhujangasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bhujangasana_Yoga-Asana_Nina-Mel.jpg) |
| Bridge Pose (`setu-bandhasana`) | Rutvi Bhimani | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Setubandhasan.jpg) |
| Cat-Cow Pose (`marjaryasana-bitilasana`) | Mary O'Neill (U.S. National Park Service) | Public Domain (PD-USGov-NPS) | [Commons](https://commons.wikimedia.org/wiki/File:Yoga_at_Your_Park_-_Bidalasana.jpg) |
| Corpse Pose (`savasana`) | Alintoft | Public Domain (PD-self) | [Commons](https://commons.wikimedia.org/wiki/File:Helen_yoga2.jpg) |
| Legs-Up-the-Wall Pose (`viparita-karani`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Viparita-Karani_Yoga-Asana_Nina-Mel.jpg) |
| Locust Pose (`salabhasana`) | Nikiwiki242 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Salabhasana_(cropped).jpg) |
| Supine Twist (`supta-matsyendrasana`) | Yoga Visualizer project | Project illustration (own work) | Local illustration (no photo source) |
| Staff Pose (`dandasana`) | Jemasty | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dandasana_yoga_posture.jpg) |
| Boat Pose (`navasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Paripurna-Navasana_Yoga-Asana_Nina-Mel.jpg) |
| Seated Twist (`ardha-matsyendrasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ardha-Matsyendrasana_Yoga-Asana_Nina-Mel.jpg) |
| Half Moon Pose (`ardha-chandrasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ardha-Chandrasana_Yoga-Asana_Nina-Mel.jpg) |
| Revolved Triangle Pose (`parivrtta-trikonasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Parivrtta-Trikonasana_Yoga-Asana_Nina-Mel.jpg) |
| Wide-Legged Forward Fold (`prasarita-padottanasana`) | Nicholas A. Tonelli | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Practice_(1)_(16383984312).jpg) |
| Extended Side Angle Pose (`parsvakonasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Utthita-Parshvakonasana_Yoga-Asana_Nina-Mel.jpg) |
| Garland Pose (`malasana`) | robzabelyoga.com | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:M%C4%81l%C4%81sana_heel_grab_side.jpg) |
| Dancer Pose (`natarajasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Natarajasana_Yoga-Asana_Nina-Mel.jpg) |
| Upward Salute (`urdhva-hastasana`) | Joseph RENGER | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:2Urdva_Hastasana.JPG) |
| Revolved Bound Side Angle Pose (`parivrtta-baddha-parsvakonasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Parivrtta-Baddha-Parsvakonasana_Yoga-Asana_Nina-Mel.jpg) |
| Crow Pose (`kakasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kakasana_Yoga-Asana_Nina-Mel.jpg) |
| Four-Limbed Staff Pose (`chaturanga-dandasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Chaturanga-Dandasana_low_Yoga-Asana_Nina-Mel.jpg) |
| Upward-Facing Dog Pose (`urdhva-mukha-svanasana`) | Joseph RENGER | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:7urdhva_mukha_shvanasana.JPG) |
| Bow Pose (`dhanurasana`) | Joseph RENGER | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dhanurasana.jpg) |
| Camel Pose (`ustrasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ustrasana_-_Camel_Pose.jpg) |
| Fish Pose (`matsyasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Matsyasana_Yoga-Asana_Nina-Mel.jpg) |
| Plow Pose (`halasana`) | Andrew Krizhanovsky | Public Domain (PD-user) | [Commons](https://commons.wikimedia.org/wiki/File:Halasana_Sergey_Kukalev_2010_19_Sep.jpg) |
| Shoulder Stand (`sarvangasana`) | Robin Lambrecht | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sarvangasana,_Julija_Zora_Mazover,_2022.jpg) |
| Wheel Pose (`urdhva-dhanurasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Chakrasana_Yoga-Asana_Nina-Mel.jpg) |
| Reclining Bound Angle Pose (`supta-baddha-konasana`) | Yogacharya kashinath | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kashinath_asana.jpg) |
| One-Legged King Pigeon Pose (`eka-pada-rajakapotasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Eka_Pada_Rajakapotasana_-_One_Legged_Royal_Pigeon_Pose.jpg) |
| Head-to-Knee Forward Bend (`janu-sirsasana`) | Nicholas A. Tonelli | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Forward_(9180160288).jpg) |
| Wide-Angle Seated Forward Fold (`upavistha-konasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Upavisha_Konasana....jpg) |
| Lotus Pose (`padmasana`) | UmaPrykhodko | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Padmasana_.jpg) |
| Thunderbolt Pose (`vajrasana`) | Biswarup Ganguly | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:S_Selvaraj_in_Vajrasana_-_Kolkata_2017-06-21_2406.JPG) |
| Cow Face Pose (`gomukhasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Gomukhasana_Yoga-Asana_Nina-Mel.jpg) |
| Headstand (`sirsasana`) | Mohan Yoga India | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sirsasana_2.jpg) |

Image credits (25 expansion poses, poses 51-75):

| Pose | Creator | License | Source |
|---|---|---|---|
| Forearm Stand (`pincha-mayurasana`) | David Yglesias | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Pincha_Mayurasana_Peacock_Pose_Yoga_Yajnavalkya.jpg) |
| Peacock Pose (`mayurasana`) | DayakSibiriak | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mayurasana_by_Dr_Igor_Popov.jpg) |
| Lotus Peacock Pose (`padma-mayurasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Padma_May%C5%ABr%C4%81sana.jpg) |
| Shoulder-Pressing Pose (`bhujapidasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bhujapidasana..jpg) |
| Pyramid Pose (`parsvottanasana`) | Joseph RENGER | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Parshvottanasana.jpg) |
| Extended Hand-to-Big-Toe Pose (`utthita-hasta-padangusthasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Utthita_Hasta_Padangusthasana_-_Standing_Big_Toe_Hold.jpg) |
| Both Big Toe Pose (`ubhaya-padangusthasana`) | Eli Christman | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Project_Yoga_Richmond_1_Ubhaya_Padangusthasana.jpg) |
| Hero Pose (`virasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Virasana_Yoga-Asana_Nina-Mel.jpg) |
| Reclining Hero Pose (`supta-virasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Supta-Virasana_Yoga-Asana_Nina-Mel.jpg) |
| Bharadvaja's Twist (`bharadvajasana`) | Iveto | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bharadvajasana1.JPG) |
| Archer Pose (`akarna-dhanurasana`) | LYUvivekkarangiya | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Vivek_Akarna_dhanurasana.jpg) |
| Koundinya's Pose (`koundinyasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Pose_Dedicated_to_the_Sage_aka_Eka_Pada_Koundiyanasana_I.jpg) |
| Eight-Angle Pose (`astavakrasana`) | Jemasty | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Astavakrasana.jpg) |
| Rooster Pose (`kukkutasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kukkutasana_Yoga-Asana_Nina-Mel.jpg) |
| Pendant Pose (`lolasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Lolasana.jpg) |
| Scale Pose (`tolasana`) | Jemasty | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tulasana_yoga_pose.JPG) |
| Fetus Pose (`garbhasana`) | Nicholas A. Tonelli | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Flickr_-_Nicholas_T_-_Pretzel.jpg) |
| Yogic Sleep Pose (`yoganidrasana`) | Mr. Yoga | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mr-yoga-yogic-sleep-pose.jpg) |
| Crocodile Pose (`makarasana`) | Satheesan.vn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Crocodile_pose.JPG) |
| Half Locust Pose (`ardha-salabhasana`) | Satheesan.vn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Half-locust_pose.jpg) |
| Monkey Pose (`hanumanasana`) | lululemon athletica | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hanumanasana_-_Monkey_Pose_-_Side_view.jpg) |
| Tortoise Pose (`kurmasana`) | Koddem | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kurmasana.jpg) |
| Revolved Head-to-Knee Pose (`parivrtta-janu-sirsasana`) | ejmc | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/31821378@N00/10980920183) |
| Side Plank Pose (`vasisthasana`) | Evan-Lovely | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/70797980@N00/2470550220) |
| Noose Pose (`pasasana`) | gbSk | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/72236921@N00/5010699829) |

Image credits (8 Kemetic Yoga poses, poses 102-109): each image is an original flat illustration made for this project by the Yoga Visualizer project (license `own`, own work), labelled "Illustration" with the credit "Yoga Visualizer project · Project illustration (own work)". No external photo is used.

Image credits (26 poses added from Wikipedia's List of asanas, poses 76-101):

| Pose | Creator | License | Source |
|---|---|---|---|
| Handstand (`adho-mukha-vrksasana`) | Earl Mcgehee | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Handstand_(119653409).jpeg) |
| Vishnu's Couch Pose (`anantasana`) | Witold Fitz-Simon | CC BY 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Anantasana_wfs.jpg) |
| Eight-Limbed Salutation (`ashtanga-namaskara`) | Joseph RENGER | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ashtanga_Namaskara_(cropped).JPG) |
| Crane Pose (`bakasana`) | Iveto | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bakasana1.JPG) |
| Formidable Pose (`bhairavasana`) | Mummadi Krishnaraja Wodeyar III | Public domain (19th-century illustration) | [Commons](https://commons.wikimedia.org/wiki/File:Ankusasana_from_Sritattvanidhi_(cropped).jpg) |
| Reclining Frog Pose (`bhekasana`) | Iveto | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bhekasana1.JPG) |
| Durvasa's Pose (`durvasasana`) | Bookyogatherapy | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Durvasasana_demo_in_Rishikesh.jpg) |
| Cowherd's Pose (`gorakshasana`) | Jogapradipika manuscript illustrator, c. 1830 | Public domain (1830 illustration) | [Commons](https://commons.wikimedia.org/wiki/File:Jogapradipika_22_Bhadragorakhasana_(cropped).jpg) |
| Belly Twist (`jathara-parivartanasana`) | Satheesan.vn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Waist_Rotating_Pose.jpg) |
| Pigeon Pose (`kapotasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kapotasana_Yoga-Asana_Nina-Mel.jpg) |
| Ear-Pressing Pose (`karnapidasana`) | Drchirag patel | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Karnapidasana.jpg) |
| Heron Pose (`kraunchasana`) | Elisa Frediani | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Kraunchasana_(Leon_black_background.jpg) |
| Frog Pose (`mandukasana`) | LYU ykpatel | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Yagnesh_Uttanmandukasan.jpg) |
| Marichi's Pose (`marichyasana`) | Yogini Asha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Marichyasana....jpg) |
| Liberated Pose (`muktasana`) | Marcocarvalho | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Samanasana.jpg) |
| Gate Pose (`parighasana`) | Nikiwiki242 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Gate_Pose_(cropped).jpg) |
| Side Splits (`samakonasana`) | Yelpseggs | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Samakonasana_(Side_Split)_Szpagat_poprzeczny.jpg) |
| Accomplished Pose (`siddhasana`) | Jemasty | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sidhasana.JPG) |
| Lion Pose (`simhasana`) | Kennguru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Simhasana_Yoga-Asana_Nina-Mel.jpg) |
| Reclining Hand-to-Big-Toe Pose (`supta-padangusthasana`) | Satheesan.vn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ardha_maerudhandaasana.jpg) |
| Auspicious Pose (`svastikasana`) | Jogapradipika manuscript illustrator, c. 1830 | Public domain (1830 illustration) | [Commons](https://commons.wikimedia.org/wiki/File:Jogapradipika_1_Svastikasana_(detail).jpg) |
| Firefly Pose (`tittibhasana`) | Mr. Yoga | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mr-yoga-firefly-pose-1.jpg) |
| Standing Splits (`trivikramasana`) | Ismoon | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Trivikramasana_temple_statue.JPG) |
| Inverted Staff Pose (`viparita-dandasana`) | Mobiusinversion at English Wikipedia | Public domain (PD-self) | [Commons](https://commons.wikimedia.org/wiki/File:Dwi_Pada_Viparita_Dandasana.jpg) |
| Reverse Warrior (`viparita-virabhadrasana`) | MilenaGlebova1989 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Reverse_warrior_pose.jpg) |
| Scorpion Pose (`vrischikasana`) | Mr. Yoga | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mr-yoga-stretched-out-scorpion.png) |

## Body & energy channels (traditional layer + research)

- **`/channels.html`** explains Chinese medicine channels (14 main channels, acupoints) and the yogic subtle body (ida, pingala, sushumna; seven chakras) as two different traditional maps. They are **not** presented as measured anatomy.
- **Diagrams:** an interactive front/back schematic body map highlights each channel and lists its key acupoints with traditional uses. A second diagram shows the central channel, ida/pingala curves, and seven chakras.
- **Per pose:** every pose record has `meridianOpenings` (1–3 traditionally linked channels with acupoint codes and a plain note) and `emotions` (1–2 traditional emotion links plus one research note). Every pose card shows a schematic channel map with the linked channels highlighted, the acupoints, the emotion themes, and the research context.
- **Labels:** channel links, acupoint names, traditional emotions, and chakra themes always carry **Traditional / symbolic**. The research note states plainly that no study shows that a pose releases a specific emotion.
- **Critical research:** `RESEARCH.md` summarises the evidence and limits: no established anatomy for meridians/nadis/chakras; modest, mostly non-specific acupuncture effects; TCM five emotions as traditional doctrine; yoga's small average effects on anxiety/stress; no evidence for "emotions stored in the hips"; and documented safety cautions (eye pressure in inversions, neck loading, osteoporosis). The channels page has *How to read the labels* with a fourth label: **Not established / unsupported**.
- **Open data:** `channels.json` exports the 14 channels, acupoints, and research notes; `poses.json` includes the new fields with evidence labels.

## Guided practice sequences

`/practice.html` (linked in the main nav on every page) lets users choose a practice style and run a curated sequence with auto-advancing pose slides and a breath timer kept in view on the side.

- **Styles:** 21 sequences: Hatha (8), Vinyasa (4), Kundalini (2), Tantra (3), Kemetic (1), Yin (1), and Restorative (2). Sequences are curated from existing pose IDs in `src/data/sequences.ts`, and the validator checks every ID, duplicate, and required field. Sequences can carry `aims` (Find-page categories such as warm-up, desk reset, vital force, or light body).
- **Kundalini:** no pose in this 109-pose library is sourced or tagged as a Kundalini posture. The Kundalini sequence is an honest breath-led sequence that pairs shared library shapes with a traditional gentle hold (4 in / 2 hold / 6 out). It says plainly that it is not a lineage-specific Kundalini class or kriya, and no pose is relabeled as Kundalini.
- **Tantra:** two safe, non-sexual Tantric Hatha-style sequences pair shared library shapes with the same gentle traditional hold (4 in / 2 hold / 6 out): *Tantric Hatha — Subtle Body Flow* and *Tantra — Seated Centering*. No pose is sourced or tagged as a Tantric posture. `STYLE_NOTES.tantra` and `TANTRA_NOTE` state plainly that these are educational sequences, not a lineage initiation, ritual, or teacher training.
- **Kemetic Yoga:** eight poses in the Kemetic style (`pose-of-selkhet`, `pose-of-ka`, `pose-of-ausar`, `geb-pose`, `maat-pose`, `pose-of-immortality`, `pose-of-anpu`, `nefertem-lotus`) and one curated guide, *Kemetic Yoga — Temple Series* (`kemetic-temple-series`, 8 poses). The guide uses a gentle Rule of Four breath pattern (4 in / 1 hold / 6 out / 1 hold; each pause is 1 second and optional). The poses are tagged only `kemetic`, show a Kemetic name beside the English name, and are labelled **Traditional / symbolic**. Energy and channel notes are a shared symbolic chakra/TCM cross-map, not classical Kemetic teaching. Kemetic Yoga is presented as a modern 1970s tradition developed by Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images; claims of an unbroken ancient lineage are traditional and debated. `KEMETIC_NOTE` says this on the practice page and in the export. All eight images are original project illustrations showing gentle variations, with cue text that matches them (for example, Pose of Immortality uses palms at the heart without an elbow bind, and Nefertem Lotus Pose is shown as a comfortable cross-legged seat).
- **Auto-advance slideshow:** pressing Start runs the breath timer and advances the pose slides by themselves after the selected breaths per pose (default: the sequence's suggested count). Users can set the get-into-pose time (0-15 s), change breaths per pose, or turn auto-advance off. A status line tracks breaths and time left in the current pose and sequence. Pause stops both the timer and auto-advance; Resume continues where it stopped; Previous/Next, dots, swipe, drag, and arrow keys jump manually and reset the timer to the new pose's inhale without losing the running or paused state; Exit practice stops the timer, clears the run, and returns to the picker.
- **Swipe slides:** each pose is a slide in a horizontal carousel. Users can swipe or drag on touch and mouse, use the Previous/Next buttons, click a dot, or use the left and right arrow keys. Offscreen slides are `inert` and `aria-hidden`, a progress bar shows the current position, and a live region announces pose changes.
- **Pose content:** every slide reuses that pose's photo or illustration, the energy-center overlay on the photo, a collapsible muscle-group and organ-note block (modern anatomy labels), a schematic meridian-line diagram with the traditionally linked channels highlighted, the channel chips and acupoint list, the active energy-center list with scores (plus centers scored 0), energy flow, credit, breath cue, suggested stay, modifications, common mistakes, and a link to the full pose card. The meridian diagram and block repeat "Meridians are a traditional model, not a measured anatomical structure" beside the research status and a link to full citations. Energy and channel labels stay **Traditional / symbolic**.
- **Side breath timer:** the timer follows each slide's own `breathCue` (inhale and exhale seconds), or the sequence's optional `breathPattern` when one is set. Sequence holds are honored: the timer shows a "Hold gently" phase with a steady orb and count and keeps the same hold safety note. The circular orb stays still under reduced motion while the words and count still guide the breath. It offers a link to `/breath.html?in=..&out=..` (with hold params when present). On narrow screens (980 px and below), the compact timer sits above the pose slide in normal flow, so it stays reachable and never covers the slide.
- **One shared session:** pose slides stay on one side and the breath circle, breath marker, and timer stay on the other. A divider between them resizes the breath panel (260–560 px; drag, or focus the divider and use the arrow keys; double-click or Home resets it); the width is saved in the browser. A Text size switch (Standard / Large) enlarges the slide and panel text and is saved. On stacked mobile layouts the compact timer row stays above the slides; on a phone held sideways, the breath panel stays beside the slides.
- **Breath pulse on the pose and side marker:** the side panel includes the same symbolic body outline and gold dot as the Breathwork page (shared `src/breathEnergy.ts`). The dot rises along the spine on the inhale, rests at the crown during a gentle hold, and settles on the exhale. While the timer runs, the active nodes on the pose photo brighten with the breath, and a gold breath marker moves along the pose's spine line. Under reduced motion both markers rest still and no pulse runs. All of it is labelled **Traditional / symbolic**.
- **Why this pose?:** every slide explains why the pose is in the plan. Custom guides from Find show the planner's own reason for that pose (carried in the practice link as plain-text `why` parameters, validated and escaped). Curated sequences show a reason built from the pose's library data and its place in the flow (opening pose, rest shape, closing rest, or a both-sides pose).
- **Full Wikipedia asana list covered:** every pose row on Wikipedia's [List of asanas](https://en.wikipedia.org/wiki/List_of_asanas) (retrieved 19 December 2026) maps to a pose or practice sequence in the library and search. 26 missing poses were added (Handstand, Crane, Pigeon, Gate, Firefly, Scorpion, Siddhasana, and others) with sourced images, body targets, practice-view cues, and Find-page aim pools. Garbha Pindasana maps to Fetus Pose; Matsyendrasana is covered by its half variant (Seated Twist); Rajakapotasana is covered by its one-legged variant (One-Legged King Pigeon); Bakasana and Kakasana both have entries. Sun Salutation (Surya Namaskar) is a step-by-step practice sequence, `surya-namaskar-basics`. The library now has 109 poses and 21 sequences (including the eight Kemetic Yoga poses above). Manifest schema version is `1.11.0`.
- **Practice views for real bodies:** a Practice view setting offers Standard, **Chair and seated**, and **Wall and props**. In a view, every slide shows that view's option near the top, and the pose's usual modifications stay visible. Shapes with no safe version in that view (for example arm balances and inversions on a chair, or Headstand and Shoulder Stand in the wall-and-props view) show a clear "Skip in this view" note with a safer alternative; these count as skipped in the coverage line. Sequence cards show how many poses have an option for the view, and guides with more options are listed first. Options are general teaching cues, not medical or physiotherapy advice.
- **Energy word explainers:** small chips with a dotted underline open a plain-language popover for 12 energy words: kundalini, prana, vital force, nadi, chakra, bandha, dharana, subtle body, light body (etheric), meridian, acupoint, and kumbhaka. Each popover gives the traditional meaning, what research shows, a caution where needed, a **Traditional / symbolic** label, and a link to a source page. The same explainer chips appear on the Find, Breathwork, Tantra, channels, pose cards, table, meditation, Energy Journey, and practice pages.
- **Breath pattern labels:** a sequence-level breath pattern carries **Traditional practice** or **Modern technique** beside its counts. The Kundalini sequence's gentle hold is labeled **Traditional practice**.
- **Sound cues:** synthesized crystal singing-bowl chimes (Web Audio API, no audio files) mark each breath phase so users can follow when facing away from the screen: a bright bowl for inhale, a soft short bowl for a hold, and a low, long bowl for exhale. A double bell marks a new pose, a two-note chime panned left or right marks a side change, and three rising bowls mark completion. A Sound cues switch and Test chime button sit in the breath timer panel; audio starts only after a user gesture and keeps playing through auto-advance. The switch setting is saved in the browser and persists across pages and reloads. The same cues and controls are on `/breath.html` and `/journey.html`.
- **Side alternation:** one-sided poses carry `sides: 2` in the pose data (28 poses). The practice player runs the left side first, then sounds the side-change chime and resets the timer for the right side before moving to the next pose. A side indicator on the slide and in the timer panel shows the active side, and a Switch side button changes sides by hand. Centered poses have `sides: 1`.
- **Honesty:** these are educational sequences assembled from the library's own poses. They are not a teacher training, a lineage transmission, or medical treatment. The page repeats the safety notice, mission line, and meridian tradition line.
- **Custom guide:** a plan from `/find.html` opens here through `?plan=<pose ids>&title=...&style=...&breaths=...&pattern=...`. The player checks the ids against the library (2 to 12 unique poses), adds a rule-based custom sequence card, and keeps the plan parameters in the URL so a reload rebuilds it. The slide header marks it "Custom guide · rule-based".
- **Open data:** `public/data/sequences.json` exports the sequences, style metadata, optional aims, optional sequence breath patterns, the Kundalini note, the Tantra note, the Kemetic note (`kemeticNote`), and the Kemetic source strings (`kemeticSources`). Pose records include `sides`, `bodyTargets`, refined `energyCenters`, and `accessViews` (chair and wall/props options). `glossary.json` exports the 12 energy words and `access.json` exports the practice views and per-pose options. The manifest schema version is `1.11.0` and includes `activeEnergyPointDetector`, `find`, and `session` metadata.

## Find a practice (body targets, search, and custom guides)

`/find.html` (linked in the main nav on every page) helps users target specific muscle groups and organs, search the library, and get a practice for a goal.

- **Body targets on every pose:** `src/data/bodyTargets.ts` gives each of the 109 poses 0–6 muscle targets with a role (**stretch**, **strengthen**, **stabilize**) and 1–3 organ / body-area notes. There are 20 muscle groups (for example hamstrings, hip flexors, deep core, shoulders, pelvic floor) and 12 organ / body areas (for example lungs and airways, heart and circulation, stomach, intestines, liver and gallbladder region, kidneys and adrenal region, nervous system). `src/data/poses/index.ts` attaches `bodyTargets` at assembly time. The same block appears on pose cards, the pose table (new column), and practice slides.
- **Honest labels:** muscle roles are **Modern anatomy** labels based on the shape of the pose, not EMG data. Each organ note carries one of three badges: **Mechanical note** (pressure, stretch, or breath effect in that region), **Research note** (a cited finding with its limit, for example eye pressure in inversions or HRV with slow breathing), or **Traditional / symbolic** (for example TCM twist–liver links). Every organ note says plainly that no pose detoxifies, heals, or treats an organ. `BODY_TARGET_NOTE` repeats this on the pages and in the export.
- **Search and sorting:** `src/search.ts` interprets a plain-language query with keyword lists, synonyms, and phrase rules, then applies facet filters. Users can search by text or select chips for 12 aims, 20 muscle groups, and 12 organ areas, plus style, level, and sort. Within one filter type, chips are OR; across filter types, filters are AND. Sort options: Best match (weighted score over name, muscle, organ, aim, benefit, style, level, breath cue, physiology, and symbolic energy / channel fields), Easiest first, Hardest first, Strongest symbolic energy score, Most focused (fewest muscle groups), and Name A–Z. Pure keyword searches show only matching poses; filter searches show all passing poses in sorted order. Caution organ notes (for example "challenges steady breathing") count less than positive notes when ranking. Queries such as "breathing" map to the Calm aim, and "energy" maps to Vital force. "Heart chakra" and other named centers search by the symbolic energy-center label instead of the organ area; generic "chakras" or "energy centers" point to the subtle-body guides and make no custom plan. The query and filters stay in the URL, so results are shareable and reloadable. No AI and no tracking.
- **Theme layer for plain and obscure words:** `src/data/themes.ts` defines 18 practice themes (Sleep, dreams, and deep rest; Altered states of consciousness; Hips, pelvis, and sacral center (non-medical); Grounding and feeling steady; Stress, tension, and letting go; Grief, loss, and consolation; Anger, frustration, and fire; Heart, courage, and self-worth; Focus, attention, and clarity; Creativity, voice, and expression; Intuition, insight, and purpose; Spirituality, devotion, and gratitude; Intention, discipline, and new beginnings; Energy, vitality, and wake-up; Sun, moon, and the elements; Slow, held, and supported practice; Meditation and breath awareness; Kundalini and Tantric practice (traditional / symbolic)). Each theme has plain keywords (for example "dreaming", "altered consciousness", "grief", "sexual health"), related aims, an ordered pose pool, curated sequences, guided meditations, and a plain honest limit. A theme adds matching poses (with a "Theme: ..." tag), theme cards, guided meditations, and pre-curated guides, and builds a theme-based custom guide when no aim or body target is active. Themes are practice categories, not diagnoses or treatment indications. A **Context only** theme gives general gentle practices and a clear limit, with no claim that a practice produces an altered state. The "sexual health" search is non-medical and non-sexual: it maps to the hips and sacral theme, returns no custom plan because "health" is a health word, and shows the pelvic-health clinician note. "altered consciousness" returns **Context only** guidance with no fasting, sleep-deprivation, intense breathwork, or substance instructions. The browser shows 18 clickable theme chips. Theme and guided-meditation links must agree in both directions (checked by `npm run validate`), so every theme lists its meditations and every meditation lists its themes. A multi-theme query keeps every matched theme: the Find page lists them in a "Themes understood from your words (N)" read-back row with each honesty label (or says "Themes understood: none" with close matches and unmatched words), and shows theme cards with pose / meditation / guide counts. Meditation cards show badges for the matched themes, and a match through a Context only theme shows that label and a plain note that no altered state is claimed.
- **Close spelling matches and words with no match:** unmatched words of 5+ letters get a small edit-distance check against a library vocabulary (practice names, themes, aims, poses, body targets, breath and stage names). A close match is shown as "Close match: meditaton → meditation" and the corrected word can activate a theme. A corrected health word (for example "anxety" to "anxiety") still blocks a custom plan and shows the health notice. Words with no match are shown plainly ("No match") while theme results still display. This is still rule matching, not AI.
- **Practice length:** choose Any length, About 5, 10, 15, 20, or 30 minutes in the filter, or type a length such as "20 minutes" or "half an hour". The chosen length is saved in the URL (`?minutes=20`) and passed to the planner and the guided-meditation matches.
- **Guided meditations in results:** `src/search.ts` matches the 9 guided meditations by theme, aim, keywords, style, or chosen length alone (a query such as "20 minutes" browses all 9 by closeness to the length). Up to 6 cards show the practice, honesty badge, matched theme badges, breath pattern and label, length, exact breath count, number of stages, why it matched, honest limit, length links for 1/3/5/10/15/20/30 minutes, and a link to `/meditation.html?practice=<id>&minutes=<n>`. A card matched through a Context only theme also shows a Context only badge and says no altered state is claimed. The section repeats the meditation note and safety note.
- **Symptom and health words:** if a query includes a health or symptom word (for example pain, injury, sciatica, arthritis, rehab, insomnia, anxiety, or pregnancy), the app does not build a custom guide and does not title anything after the symptom. It shows a clear notice that it gives no treatment plan, diagnosis, or cure, and tells the user to talk to a doctor or qualified teacher. Matching practice themes, guided meditations, pre-curated guides, and poses stay visible for browsing. When a health-word search has a chosen length (filter or words such as "20 minutes"), the notice shows a general, non-prescriptive length-fit block: the top guided meditation at the nearest offered length with its breath count, the gentle meditation named by the matched theme's `gentleMeditationId` when set (for example Root and Sacral Grounding), and the top pre-curated guide with its estimated minutes and breaths per pose. No custom treatment plan is built. The planner notes list says why a plan was shortened or not built (for example an advanced pose above the level ceiling, or a rest-only query such as "savasana").
- **Example queries:** "warm up for a run", "build more vital force", "I'd like to build my light body (etheric)", "desk reset for neck and shoulders", "tight hamstrings", "wind down for sleep", "core strength", "hip openers", "dreaming", "altered consciousness", "sexual health", "sexual health, dreaming, altered consciousness".
- **Pre-curated guides:** the search matches the 21 sequences by their `aims`, theme links, title, summary, style, the poses that fit the active muscle / organ filters, and closeness to a chosen length. A style filter also surfaces the guides for that style. For Kundalini and Tantra, no single pose carries the style tag, so the page says that and shows the matching sequences above. The Kemetic style has its own eight tagged poses and one curated guide, so the Kemetic filter shows both. A style filter, and style words such as "kemetic" or "hatha" in the query, also limit pose cards and the custom guide to that style; the guide style matches, and the guide says when a style limited its pose pool. Each matching guide card shows why it matched, its estimated length ("about N min"), and links to `/practice.html?sequence=<id>`.
- **Custom guides:** a deterministic, rule-based planner builds a 2–7 pose sequence (up to 11 poses, 10 main poses plus a closing rest, when fitting a chosen length) from this library only. `src/data/aims.ts` holds each aim's keywords, curated seed guide, planner pool, plan style, and breath count in one place. Aim-led plans use the ordered aim pool; when muscle, organ, or named-center filters are also active, the plan keeps only poses that match those targets plus one closing rest shape, so the plan gets shorter and says so in its notes. Targeted plans rank poses by muscle / organ / center hits, keyword score, level, and gentle prep shapes. The planner uses beginner and intermediate poses unless Level is set to "All levels", gives a plain reason for each pose, lists its planner notes, and offers three variants with "New version". A theme plan is used when no aim or body target is active: for a multi-theme query it interleaves every matched theme's pose pool and related aim pools so each theme contributes poses, lists each theme with its honesty label in the summary and notes, and keeps each theme's honest limit; the plan badge reads **Context only** if any matched theme is context-only (a health word still blocks the plan). With a chosen length (filter or words such as "20 minutes"), the planner fits the number of poses and breaths per pose (2–14) to the length, estimates about 10 seconds per slow breath (12 seconds with the gentle hold) plus about 20 seconds to settle into each pose, and shows "about N min" on the plan. Vital force and light-body plans use the gentle traditional hold pattern (4 in / 2 hold / 6 out) and link to Guided practice.
- **Vital force, prana, and the light (etheric) body:** `src/data/aims.ts` defines 12 aims with honesty labels. "Vital force (prana)" and "Light body (etheric / subtle body)" are marked **Traditional / symbolic**. The page states that prana and the light body are traditional ideas, not measured anatomy, and that the app makes no claim that a light body can be built, measured, or seen. Slow-breathing research (HRV, calm) is shown beside the traditional framing. "Calm" and "wind down" are marked **Research + traditional**; movement aims are marked **Modern movement**. None is a medical indication.
- **Links:** the planner's "Open in Guided practice" button passes the chosen pose ids, title, style, breaths, optional hold pattern, and a plain-text planner reason per pose to `/practice.html`. The practice page validates and escapes every value, shows the custom guide with a rule-based badge, and keeps the side breath session, breath pulse, swipe slides, and per-slide "Why this pose?" reason.

## Tantra guide

`/tantra.html` (linked in the main nav on every page) gives a careful, non-sexual introduction to Tantra and safe practices from Tantric Hatha and subtle-body traditions.

- **Context:** explains that Tantra is a broad family of Hindu, Buddhist, and Jain traditions, not one school. Distinguishes classical Tantra (mantra, ritual, visualization, deity yoga, subtle-body yoga, received through initiation) from modern Western *neotantra* (intimacy and wellness, from the late 1800s onward). Says clearly that this app does not include sexual practices, rituals, initiations, deity practice, advanced body seals, fast breathing, forceful holds, or kundalini-awakening claims.
- **Practice cards:** Nadi Shodhana, gentle Antar Kumbhaka, Mula Bandha (context link to the Bandhas guide), Mantra Japa (simple Om or So-ham), Chin Mudra, Trataka (steady gazing), Chakra Dharana (symbolic attention along the spine), and Yantra/Ritual (context only, needs a teacher). Each card gives safe instructions, what tradition says, an energy view labelled **Traditional / symbolic**, and a separate research note with limits.
- **Links:** opens the two Tantra sequences on `/practice.html`, the Nadi Shodhana and gentle hold timers on `/breath.html?preset=...` (the breath page now reads `?preset=`), guided meditation, and the Bandhas guide.
- **Research beside tradition:** repeats the verbatim meridian line, says nadis, chakras, and kundalini are traditional models and not measured anatomy, and shows research findings beside them: subjective kundalini-type reports (Frontiers in Psychology 2022 pilot survey), meditation adverse events (Farias et al. 2020, about 8% across 83 studies), limited evidence for trataka and mantra repetition, and slow-breathing research. New research cards for these topics were added to `/channels.html#research-findings`.
- **Safety:** the page carries the safety notice, hold cautions, eye cautions for trataka, mental-health cautions for intense focus practices, and a summary of what the app does not include.

## Guided meditation

`/meditation.html` (linked in the main nav on every page) holds 9 guided seated practices with no poses. Users sit or lie down and follow the breath timer, the stage script, and the crystal bowl cues.

- **Practice library (`src/data/meditations.ts`):** 9 practices — Settle the Breath, Long Exhale Wind-Down, Guided Rest (Yoga Nidra–style), Root and Sacral Grounding, Heart Center and Gratitude, Third Eye and Steady Focus, Throat and Expression, Stillness and Intention, and Morning Breath and Wake-Up. Each practice has a title, summary, **honesty label** (Traditional / symbolic, Modern technique, or Context only), linked themes and aims, a slow breath pattern, a default length, a 4-stage script, an honest-limit note, a research note, source references, and a safety note.
- **Breath patterns:** three slow rhythms from the Breathwork guide — Slow nasal breath (4 in / 6 out, 10-second cycle; **Modern technique**), Gentle hold (4 in / 2 hold / 6 out, 12-second cycle; **Traditional practice**, the hold is optional and short), and Extended exhale (4 in / 8 out, 12-second cycle; **Modern technique**). No fast breathing and no long holds.
- **Length, breaths, and stages:** choose 1, 3, 5, 10, 15, 20, or 30 minutes. Length buttons show the exact breath count for the chosen practice (for example, 3 minutes of Settle the Breath is 15 breaths; 20 minutes of Guided Rest is 120 breaths). The default is Settle the Breath at 3 minutes. Each stage shows its own clock time and highlight; the current stage name, text, and time left in the stage appear under the circle, and screen readers hear each new stage. Links work directly, for example `/meditation.html?practice=guided-rest&minutes=20`; choosing a practice or length updates the page URL.
- **Timer and cues:** the circle grows on the inhale, holds steady, and softens on the exhale, with phase words, a countdown, breaths completed, and time left. Crystal bowl cues mark inhale, hold, and exhale, and three rising bowls mark completion. A Sound cues switch and Test chime button use the same saved preference as the other pages.
- **Controls and safety:** Start, Pause, Resume, Restart, and Reset. The session repeats the safety notice, says holds are optional, and tells users to breathe at their own pace. Reduced motion keeps the circle still while words, count, and chimes still guide. The practice details panel shows the practice's honest limit, research note, safety note, and breath pattern.
- **Tradition and research:** the page shows the mission line, the symbolic energy-and-breath note with **Traditional / symbolic** label, the verbatim meridian line with the research finding beside it and a link to cited sources, and the slow-breathing research panel. Meditation adverse events are noted honestly from Farias et al. 2020 (about 8% across 83 studies).

## Energy movement (symbolic layer)

Each pose carries an `energyFlow` record: a direction, a short name, and one plain sentence that describes how energy is pictured moving. This supports the app's purpose: helping users understand how energy moves in the body during practice.

- **Directions:** `rising` (base to crown), `grounding` (crown to base), `circulating` (up on inhale, back on exhale), `expanding` (out from the middle), `centering` (in toward the middle), `still` (resting).
- **Label:** every flow is `traditional` and shows the **Traditional / symbolic** badge. The validator rejects any non-traditional flow.
- **Animation:** pose cards show one or two gold dots moving along the spine line, paced by the pose's own breath cue (inhale + exhale seconds). Poses marked `still` show no dot.
- **Reduced motion:** when the system asks for reduced motion, the dots rest still and the text description stays visible.
- **Table page:** each row shows the pose's energy flow name with the symbolic badge.
- **Open data:** `energyFlow` is included in `public/data/poses.json`.

## Energy Journey page

`/journey.html` (linked from the main nav on every page) explains how energy is pictured moving across a whole practice.

- **Central channel:** a plain-language intro to the spine as the central channel, with the Traditional / symbolic badge.
- **Meridian framing:** a panel states "Meridians are a traditional model, not a measured anatomical structure," shows the current research finding beside it, and links to the cited sources on the channels page.
- **Six directions:** grounding, rising, expanding, centering, circulating, and stillness. Each has a plain explanation, a breath note, and the symbolic badge.
- **Animated body diagram:** a simple body outline with the seven centers on the spine. Gold dots show the movement, paced by an inhale/exhale clock. Users can pause/play and switch pace (4 in / 6 out or 4 in / 4 out).
- **Five practice stages:** grounding to begin, rising through active poses, expanding or centering in held poses, circulating with breath, and settling into stillness. Stage pose lists, counts, and links are built from the `energyFlow` data, so they always match the library.
- **Sound cues:** the breath animation plays crystal bowl cues for inhale and exhale after a user gesture, with a Sound cues switch and Test chime button. The switch setting is saved in the browser and persists across pages and reloads.
- **Reduced motion:** the dots rest still, the play button is disabled, and all explanations and stage content stay readable.

## Breathwork and pranayama visual guide

`/breath.html` (linked in the main nav on every page) is a simple visual breathing guide for people who find it hard to match a breath rhythm, now with optional gentle breath holds and pranayama practices.

- **Pacer:** a large circle grows on the inhale, holds steady during a gentle hold, and softens on the exhale. A clear phase word ("Breathe in", "Hold gently", "Breathe out") and a large countdown number sit on the circle, so users can follow the circle, the words, or the count alone.
- **Paces:** four no-hold paces - Calm 4 in / 6 out (about 6 breaths a minute), Gentle 3 in / 5 out, Even 4 in / 4 out, and Long exhale 4 in / 8 out. Pose cards and the pose table link to the guide with that pose's own counts, for example `/breath.html?in=4&out=6`.
- **Pranayama practices:** Nadi Shodhana (alternate nostril, 4 in / 2 hold / 6 out each side), Ujjayi (ocean breath), Dirga (three-part breath), Bhramari (humming), a gentle 2-second hold after the inhale (antar kumbhaka), and modern Box breathing (4-4-4-4). Traditional practices carry the **Traditional practice** label; Box breathing is labelled **Modern technique** because it is not classical pranayama.
- **Pranayama guide details:** a summary explains how breath practices work and how they relate to clarity, focus, emotional balance, and the traditional chakra/energy map (labelled **Traditional / symbolic**). Each technique card then covers **How it works**, **What it may help with**, **What it builds**, its chakra and energy framing, and a separate research note with honest limits.
- **Bandhas guide:** the same page has a Bandhas guide in the same card format as the pranayama guide. It covers Mula Bandha (root lock), Uddiyana Bandha (upward lock), Jalandhara Bandha (throat lock), and Maha Bandha (great lock). Each card gives **How it works**, **What tradition says it helps with**, **What it may build**, its chakra and energy view (**Traditional / symbolic**), and a research note with limits. The summary boxes explain how locks work, what tradition says about clarity, focus, and emotional balance, the wider family of locks (including claims about poison, elemental energies, and reversing blood flow, marked as tradition or lore with no measured evidence), and the chakra/energy map with the meridian line. The app does not time locks. A safety note says to learn locks from a qualified teacher, never force them, and who should skip them.
- **Breath holds:** holds are optional, short (2-4 seconds), and never forced. The timer shows a pause phase with words and a count, keeps the circle steady, and rests the symbolic energy dot. A hold safety note says to skip holds and choose a no-hold pace if holds feel uncomfortable, and lists who should talk to a doctor first.
- **Sound cues:** synthesized crystal singing-bowl chimes mark each phase (bright bowl for inhale, soft short bowl for hold, low long bowl for exhale), with a Sound cues switch and Test chime button. Audio starts only after a user gesture. The switch setting is saved in the browser and persists across pages and reloads.
- **Control and safety:** Start, Pause, Resume, and Reset buttons. No fast breathing. The guide states that matching is optional, that holds are optional, and to stop and return to normal breathing if uncomfortable.
- **Energy next to the breath:** a small schematic body with seven centers shows a gold dot rising on the inhale, resting at the crown during a hold, and settling on the exhale. It carries the **Traditional / symbolic** label and says it is not a measured finding.
- **Reduced motion:** the circle and dot rest still, with a visible note. The words and count still guide each phase.
- **Research and honesty panel:** states what research finds for slow breathing (Well-studied label, with sources), says evidence for specific pranayama techniques and holds is more limited, says this is not treatment, and repeats the safety advice. It also notes that no good research shows bandhas move energy or treat disease, and links to the cited research notes.
- **Shared mission:** the header shows the mission line. The meridian panel repeats that meridians are a traditional model, not a measured anatomical structure, and links to the channel guide and research.
- **Data:** pose timings come from each pose's `breathCue`; the timer presets (slow paces and pranayama) and the pranayama guide cards live in `src/breath.ts`.
- **Practice page:** the side breath timer on `/practice.html` follows each pose's own inhale and exhale cue, or the sequence's breath pattern when one is set (for the Kundalini sequence, a gentle 2-second hold). It links to `/breath.html` for the full pranayama guide.

## Files

- `PLAN.md` — build plan and phases
- `DATA_MODEL.md` — data contract and rules
- `RESEARCH.md` — critical research notes, certainty labels, and citations
- `src/data/` — centers, breath patterns, 109 pose records (`poses/`; the 26 from Wikipedia's List of asanas are in `poses/asanasList.ts`, and the 8 Kemetic Yoga poses are in `poses/kemetic.ts`), channel and acupoint registry (`channels.ts`), traditional pose profiles (`meridianProfiles.ts`), body-target definitions and per-pose targets (`bodyTargets.ts`), aims (`aims.ts`), practice themes (`themes.ts`), guided meditations and breath patterns (`meditations.ts`), practice views (`accessViews.ts`), energy-word glossary (`glossary.ts`), source strings, evidence labels
- `src/glossaryUI.ts` — shared energy-word chips and explainer popover
- `src/breathEnergy.ts` — shared symbolic breath marker and breath envelope (Breathwork page + practice session)
- `src/data/researchNotes.md` — citation notes and review rules
- `src/energyDetection.ts` — symbolic active-point detector (flow, spine, breath, channel signals; bands, reasons, and score refinement)
- `src/search.ts` — Find engine (query parsing, theme and close-spelling matching, duration parsing, weighted scoring, sorting, guided-meditation matching, curated-guide matching, rule-based custom-guide planner with length fit)
- `src/bodyTargetsView.ts` — shared renderer for muscle groups and organ notes
- `src/mission.ts` — shared mission and tradition wording
- `src/audio.ts` — synthesized crystal singing-bowl sound cues (Web Audio API)
- `src/meridianDiagram.ts` — schematic body and chakra diagrams (SVG)
- `src/channels.ts` — Body & channels page (map, nadis/chakras, research cards)
- `breath.html`, `src/breath.ts` — Breathwork and pranayama visual guide (pacer with gentle holds, pranayama presets and guide cards, countdown, energy-flow dot, research notes)
- `meditation.html`, `src/meditation.ts` — Guided meditation (9 seated practices, 3 slow breath patterns, lengths 1–30 minutes with breath counts, stage script and stage list, bowl cues, session progress, research and safety notes)
- `practice.html`, `src/practice.ts`, `src/data/sequences.ts` — Guided practice (style tabs, 21 sequences, custom guide support with per-pose reasons, swipe slides, shared breath session with resizable panel, text-size switch, breath pulse and marker, "Why this pose?", practice views)
- `find.html`, `src/find.ts` — Find a practice (search, theme browse chips, close-match and health notices, practice-length filter, theme and guided-meditation cards, filters, sorting, custom-guide planner)
- `tantra.html`, `src/tantra.ts` — Tantra guide (context, safe practice cards, research beside tradition, links to Tantra sequences and timers)
- `src/validation.ts` — schema validator (also checks channel/point rules and image files)
- `src/export.ts` — open-data JSON export (poses, channels, sequences, find data, themes, guided meditations, manifest)
- `src/main.ts` — plain table page
- `src/gallery.ts` — pose cards page with overlay, channel map, emotions
- `src/journey.ts` — Energy Journey page (diagram, directions, stages)
- `public/poses/` — 109 images: 97 licensed photos (42 CC BY, 42 CC BY-SA, 7 public domain, 6 CC0), 3 public-domain manuscript illustrations, and 9 project illustrations (Supine Twist and the 8 Kemetic Yoga poses)
- `public/data/` — exported open data (CC BY 4.0), including `glossary.json`, `access.json`, `themes.json`, and `meditations.json`

## License

- Code: MIT (`LICENSE`)
- Pose data in `public/data/`: CC BY 4.0 (credit "Yoga Visualizer contributors")
- Photos added later: each carries its own license and credit in the pose record.
