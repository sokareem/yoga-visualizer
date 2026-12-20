# Yoga Energy-Center Visualization App — Build Plan

Status: Draft v2 — for the build agent
Companion file: [DATA_MODEL.md](./DATA_MODEL.md) (schema, types, GLSL contract)

This plan follows the user's build specification. If anything here conflicts with the user's document, the user's document wins.

## Mission commitments (apply to every phase)

Mission: meridians are a traditional model, not a measured anatomical structure. Bridge the gap between biological data and felt experience. Help people understand, clearly and intuitively, how energy is pictured moving in the body during spiritual practice, and make breathwork easy to follow with simple visual guides. Keep the human element, and show research findings beside the traditional framing.

**Meridians and tradition:** Meridians are a traditional model, not a measured anatomical structure. Present them as symbolic maps with respect for Chinese medicine, and show current research findings beside that framing.

Four commitments:

1. **Accessibility and open data.** Intuitive for different bodies and experience levels. Modifications on every pose. Text-first and not color-only. Keyboard and screen-reader friendly. Export the pose library as open JSON (CC BY 4.0) for other researchers. See `README.md`.
2. **Clear safety stance.** The app is educational, not medical advice. Show a safety notice on every main screen. List who should talk to a doctor first. Never present breath holds or fast breathing as safe for everyone.
3. **Honesty about uncertainty.** Label every claim: well-studied, emerging, or traditional/symbolic. Energy centers are always traditional/symbolic. Show direction, not fake precision. Remove claims that cannot be sourced.
4. **Cultural respect.** Credit the Indian yogic traditions the poses and chakra system come from. Keep Sanskrit names beside English. Credit classical Hatha teaching for the energy layer. Never invent quotes or studies.

The UI must carry these commitments, not only the README. See `src/data/evidence.ts` for evidence labels and `src/main.ts` for the safety notice, labels, and credits.

---

## 1. Product goals and core experience

A **non-commercial, open-benefit educational tool** for anyone who wants to understand how the body, breath, and yoga postures work together.

- **Non-commercial, public benefit.** No commercial wellness hype. No paywalls. Clear, accessible education for practitioners, teachers, and curious learners.
- **Internal visualization.** Show how poses and breathing patterns affect energy centers (chakras), the nervous system, and biological/psychological states.
- **Digital pose library.** A complete reference with Sanskrit and English names, style filters (Hatha, Vinyasa, Yin, Kundalini, Restorative), benefits, common mistakes, modifications, and breath cues.
- **Guided mind-body practice.** A guided mode where visual pulses follow a target breath cycle so the user can breathe in sync for focus and regulation.
- **Single source of truth.** Both the reference library and the simulation visuals read from the same structured pose data. Content and rendering never drift apart.

### What the user sees first when they pick a pose

1. **Active energy centers** — how many of the seven are active, and to what degree.
2. **The body outline** with seven chakra nodes. Glow = activation score. Color = fixed hue per center. Pulse = breath cue timing.
3. **A side panel** in plain language: what the pose does, benefits, common mistakes, modifications, breath cue, and source tags.
4. **Style filters** on the library: All, Hatha, Vinyasa, Yin, Kundalini, Restorative.

---

## 2. Research curation and honest, toggleable layers

Ground the content in curated mind-body research. Keep measurable physiology separate from traditional energetic models.

1. **Curated mind-body research.** Use peer-reviewed studies on yoga, breathwork, vagal tone, heart rate variability (HRV), and biomechanics. Use respected classical texts and credited teachers for tradition. Curate for clarity and accuracy, not marketing claims. No invented citations.
2. **Toggleable layers.**
   - **Physiology layer** — HRV, vagus nerve tone, breath rate (measurable).
   - **Energy layer** — seven chakra nodes, glow, color, pulse (traditional / symbolic).
   - **Both** — show the two together, with traditional items marked as symbolic.
3. **Source tags.** Every activation score, benefit, and physiological claim carries a source tag:
   - `sourceType: "research"` — published physiology research.
   - `sourceType: "traditional"` — classical yoga texts or credited teachers.
   - `sourceRef` — the specific reference.
   - The build agent must not invent studies or quotes. If a claim cannot be sourced, mark it for human review and do not label it as research.

---

## 3. Build order: data first

Build the structured pose library first as plain data (JSON or TypeScript). Content must be testable without the renderer.

- Schema is defined in [DATA_MODEL.md](./DATA_MODEL.md). Use the field names from the user's specification exactly:
  `id`, `names.english`, `names.sanskrit`, `styles`, `difficulty`, `benefits`, `commonMistakes`, `modifications`, `breathCue` (`pattern`, `inhaleSeconds`, `exhaleSeconds`, `instruction`), `skeleton` (`rigStandard`, `jointAngles`), `energyCenters` (`center`, `activationScore`, `sourceType`, `sourceRef`), `physiologyEffects` (`metric`, `direction`, `driver`, `sourceType`, `sourceRef`).
- Tag every pose with its style(s) from day one so Yin, Vinyasa, and Kundalini poses slot into the same schema later without refactoring.
- Ship a schema validator and a plain table page that lists every pose and score. Review that table before any GLSL work starts.

---

## 4. Scope: core Hatha poses (now 101)

The app started with **25 beginner Hatha poses**, grew to **50 Hatha poses**, then **75**, and now has **101 Hatha poses** with the same schema and rules. The second expansion added 25 standing, inverted, arm-balance, seated, supine, and prone shapes (many intermediate or advanced), each with a real sourced photo, traditional channel and emotion notes, and a research note. The third expansion adds the 26 poses missing from Wikipedia's List of asanas, each with a sourced image, meridian profile, body targets, practice-view cues, and search coverage. Every pose keeps its modifications and safety notes.

### Expansion: body/energy channels and emotions (done)

- **Traditional layer:** 14 TCM channels (with acupoints) and the yogic nadis/chakras are explained on `/channels.html` with schematic diagrams. Each pose record carries `meridianOpenings` and `emotions` (see DATA_MODEL.md §9).
- **Breathwork and pranayama visual guide:** `/breath.html` gives a simple circle, phase words, and a large count for slow breathing, with Start/Pause/Resume/Reset, optional short gentle breath holds, and a reduced-motion text fallback. It includes traditional pranayama presets (Nadi Shodhana, Ujjayi, Dirga, Bhramari, gentle antar kumbhaka) and a clearly labelled modern Box breathing pace, with hold safety notes and a pranayama guide section. The guide explains how breath practices work and how they relate to clarity, focus, emotional balance, and traditional chakra/energy alignment; each technique card details how it works, what it may help with, what it builds, its symbolic energy framing, and a research note with limits. Pose cards and the pose table link to it with each pose's own timing. A synchronized gold dot shows symbolic energy rising on the inhale, resting at the crown during a gentle hold, and settling on the exhale.
- **Guided meditation (done; expanded in 1.10.0):** `/meditation.html` offers 9 guided seated practices with no poses (`src/data/meditations.ts`), each with an honesty label, a slow breath pattern (4 in / 6 out; optional gentle 4 in / 2 hold / 6 out; 4 in / 8 out), a 4-stage script, lengths of 1, 3, 5, 10, 15, 20, or 30 minutes with exact breath counts, and honest-limit, research, and safety notes. The default is the original 3-minute Settle the Breath session (15 breaths, 4 in / 2 hold / 6 out), so earlier behavior is kept. `?practice=<id>&minutes=<n>` opens a chosen practice and length; the page shows the current stage, time left in the stage, and a stage list. Start/Pause/Resume/Restart/Reset, phase countdown, breaths completed, time left, progress, and crystal bowl cues all work as before. The page repeats the safety notice, mission line, symbolic energy note, meridian tradition line beside research, slow-breathing research, meditation adverse-event note (Farias et al. 2020), and cited sources.
- **Guided practice (done):** `/practice.html` offers curated sequences for Hatha, Vinyasa, Kundalini, Tantra, Yin, and Restorative from the existing 101 poses, with swipeable pose-card slides and a side breath timer synced to each pose's `breathCue` or a sequence-level breath pattern. Every slide shows the energy-center overlay on the pose photo, a schematic meridian-line diagram with highlighted channels, channel chips, the acupoint list, the energy-center scores, and the meridian tradition line beside the research status. Pressing Start auto-advances the slides in step with the breath timer; users can set get-into-pose time and breaths per pose, pause/resume, use Previous/Next or swipe manually, and exit cleanly. The Kundalini sequence is an honest breath-led sequence using shared library shapes with a gentle traditional pranayama hold (4 in / 2 hold / 6 out); no pose is relabeled as Kundalini and the page says it is not a lineage class. Synthesized crystal singing-bowl cues mark inhale, hold, exhale, pose changes, side changes, and completion, with a sound switch and test chime on `/practice.html`, `/breath.html`, and `/journey.html`. The sound switch setting is saved in the browser and persists across pages and reloads. One-sided poses carry `sides: 2` and alternate left then right with a visible side indicator and a manual Switch side button. Sequences export to `public/data/sequences.json`; manifest schema version is `1.7.0`.
- **Tantra guide (done):** `/tantra.html` explains Tantra as a broad family of South Asian traditions (Hindu, Buddhist, Jain), distinguishes classical Tantra from modern neotantra, and covers safe, non-sexual practices from Tantric Hatha and subtle-body traditions: Nadi Shodhana, gentle kumbhaka, Mula Bandha, mantra japa, Chin Mudra, trataka, chakra dharana, and context-only notes on yantra and ritual. Each card has traditional framing (**Traditional / symbolic**), a separate research note with limits, and safety cautions. Two Tantra sequences on `/practice.html` pair shared library shapes with a gentle hold (4 in / 2 hold / 6 out); no pose is relabeled as Tantric. The page links to the breath timers with `?preset=` and repeats the meridian line beside research findings. Research cards for kundalini/subtle body, trataka, and mantra were added to `/channels.html#research-findings`.
- **Find a practice, body targets, and custom guides (done):** `/find.html`, `src/find.ts`, `src/search.ts`, `src/data/bodyTargets.ts`, and `src/data/aims.ts` add 20 muscle groups, 12 organ / body areas, 12 aims, weighted search with 6 sort modes, curated-guide matching, and a deterministic rule-based custom-guide planner. Poses show muscle roles (Modern anatomy) and organ notes (Mechanical, Research, or Traditional / symbolic) on cards, the table, and practice slides. Custom guides open in Guided practice through validated URL parameters. Nine new curated sequences cover warm-up, cool-down, desk reset, core and balance, hips and legs, back movement, prana / vital force, subtle / light body, and wind-down. Exports add `find.json`, `bodyTargets` on poses, optional `aims` on sequences, and manifest schema `1.7.0`.
- **Active energy-point detector (done):** `/poses.html`, `/` (table), and every practice slide use a shared symbolic detector (`src/energyDetection.ts`). Active points are score 0.40 and above, with bands Strong 0.75+, Moderate 0.55+, Gentle 0.40+, Subtle 0.25–0.39, and Quiet below that or unlisted. The detector combines energy flow, spine-line orientation, breath cue, and traditional channel links (a symbolic TCM–chakra cross-map) to refine curated Hatha scores and add a missing center only when signals are strong (max 5 centers, at least 1 active). The UI shows band badges, the detection basis, and collapsible per-center reasons; overlays draw active nodes filled, subtle points as open rings, and quiet centers as dashed rings. The detector is clearly labelled traditional / symbolic, not a body scan or measurement. Manifest schema version is `1.7.0`.
- **Full asana list from Wikipedia (done):** all 91 pose rows on Wikipedia's "List of asanas" (retrieved 19 December 2026) map to the library. 26 missing poses were added in `src/data/poses/asanasList.ts` (Handstand, Vishnu's Couch, Eight-Limbed Salutation, Crane, Formidable, Reclining Frog, Durvasa's Pose, Cowherd's Pose, Belly Twist, Pigeon, Ear-Pressing, Heron, Frog, Marichi's Pose, Liberated Pose, Gate, Side Splits, Accomplished Pose, Lion, Reclining Hand-to-Big-Toe, Auspicious Pose, Firefly, Standing Splits, Inverted Staff, Reverse Warrior, Scorpion) with real openly licensed images from Wikimedia Commons, meridian/emotion profiles, body targets, chair/supported practice-view cues, and aim-pool entries. Three rows map to existing poses: Garbha Pindasana → Fetus Pose; Matsyendrasana → the half variant, Seated Twist; Rajakapotasana → the one-legged variant, One-Legged King Pigeon. Sun Salutation (Surya Namaskar) is a new step-by-step sequence (`surya-namaskar-basics`). Library is now 101 poses and 20 sequences; manifest schema version is `1.9.0`.
- **Search themes, guided meditations, and practice length (done):** Find now handles obscure and plain queries through 18 practice themes (`src/data/themes.ts`): dreaming, altered consciousness (Context only), sexual health (non-medical, non-sexual, no custom plan because "health" is a health word), grief, anger, courage, focus, creativity, intuition, devotion, intention, energy, elements, slow/supported practice, meditation basics, and Kundalini/Tantra context. A close spelling match ("Close match: meditaton → meditation") corrects typos against a library vocabulary, and unmatched words are shown plainly while theme results still display. A Practice length filter (5, 10, 15, 20, 30, 45, or 60 minutes) and words such as "20 minutes" fit the custom guide (up to 20 main poses plus a closing rest, 2–20 breaths per pose; timed like the practice timer with auto-advance on: each pose's own breath cue or the optional gentle 4 in / 2 hold / 6 out hold, the default 5 s entry per pose or side, and both sides for two-sided poses; longer lengths look for the longest pose list within about 10% of the target at or above the aim's base breaths) and guided meditations to the chosen length. The guided meditation library (`src/data/meditations.ts`) grows from one session to 9 seated practices, each with an honesty label, a slow breath pattern (4 in / 6 out, 4 in / 2 hold / 6 out, or 4 in / 8 out), a 4-stage script, lengths of 1/3/5/10/15/20/30 minutes with exact breath counts, and honest limit, research, and safety notes. `/meditation.html` reads `?practice=<id>&minutes=<n>`, shows the current stage and stage list, and keeps the default 3-minute Settle the Breath session. Exports add `themes.json` and `meditations.json`; manifest schema is `1.10.0` with 18 themes and 9 guided meditations. Docs: `DATA_MODEL.md` §16, `src/data/researchNotes.md` §16.
- **Shared session, breath pulse, glossary, practice views, and "Why this pose?" (done):** `/practice.html` now runs as one session with a draggable divider between the pose slides and the breath panel (width saved in the browser; keyboard resizable; double-click reset), a Standard / Large text-size toggle, and a phone-landscape layout that keeps the breath panel beside the slides. The side panel shows a breath marker (body outline, seven centers, gold dot) that shares one code path with `/breath.html` (`src/breathEnergy.ts`). While the timer runs, active nodes on the pose photo brighten with the breath and a gold breath marker rises and settles along the pose's spine line. Every slide shows **Why this pose?**: the planner's own reason for custom guides from Find (carried as validated `why` URL parameters) or a reason derived from pose data and sequence position for curated guides. A **Practice view** setting adds a **Chair and seated** or **Wall and props** option to every slide, with a clear skip note where no safe supported version exists; sequence cards show coverage for the chosen view and list the best-covered guides first. A shared **energy-word explainer** (`src/data/glossary.ts`, `src/glossaryUI.ts`) gives plain-language popovers for 12 words (kundalini, prana, vital force, nadi, chakra, bandha, dharana, subtle body, light body, meridian, acupoint, kumbhaka), each with the traditional meaning, research status, caution, and a source link. Exports add `glossary.json` and `access.json` (plus `accessViews` on poses); manifest schema version is `1.8.0`. Docs: `DATA_MODEL.md` §12.
- **Mission in the content:** every page shows the mission line, which includes the meridian line. The home page, pose cards, Energy Journey, Breathwork, Guided meditation, Tantra, Body & channels, and every guided practice slide state: "Meridians are a traditional model, not a measured anatomical structure," with research findings shown beside that framing and links to the sources.
- **Labels:** every channel, acupoint, chakra, and emotion link is **Traditional / symbolic**. A research note on each pose says no study shows a specific emotion release.
- **Critical research:** `RESEARCH.md` records the evidence review, limits, safety cautions, and references. Source and channel links are a modern traditional synthesis; classical texts contain no asana-to-meridian maps.

Named in the user's spec (must be included):

- Standing: Mountain (Tadasana), Warrior I (Virabhadrasana I), Warrior II (Virabhadrasana II), Tree (Vrksasana)
- Inversions / transitions: Downward-Facing Dog (Adho Mukha Svanasana)
- Floor / prone / supine: Child's Pose (Balasana), Cobra (Bhujangasana), Bridge (Setu Bandhasana), Cat–Cow (Marjaryasana–Bitilasana)
- Seated: Seated Forward Fold (Paschimottanasana)

The build agent fills the remaining ~15 poses to reach 25 beginner Hatha poses (for example: Easy Seated, Staff, Chair, Triangle, Warrior III, Cobra variations, Locust, Boat, Supine Twist, Legs-Up-the-Wall, Corpse/Savasana, Low Lunge, Crescent Lunge, Eagle, Seated Twist). Keep every pose in beginner Hatha scope for v1, and set its `styles` tags so filters work.

Rules:
- Every pose has all fields in the schema.
- Every pose has 7 centers considered. A center that is not listed in `energyCenters` is treated as score 0. List a center only when it is meaningfully active, and keep the list ordered from strongest to weakest.
- Every `activationScore` is between 0 and 1.
- Every `physiologyEffects` entry names a real, checkable metric and driver.

---

## 5. Pose capture and authoring pipeline

Every pose must show a body. The fastest route for v1 is a **sourced photo plus an overlay diagram**. Later, swap the photo for a joint-angle skeleton. The overlay stays the same.

### Route A — Sourced photo + overlay diagram (v1, recommended)

Each pose entry holds a body image and the seven-center overlay is drawn on top of it.

- **Image source:** Creative Commons, public domain, or the team's own photos.
- **Licensing is a hard gate.** Most yoga images online are copyrighted. Do not use any image unless it is CC0, public domain, CC-BY, CC-BY-SA, or photographed by the team. Record the license, creator, source URL, and any changes in the pose record. Keep CC-BY / CC-BY-SA credit visible in the UI.
- **Same framing for every photo:** upright, full body in frame, plain background, same view (side or front). This keeps the fixed overlay aligned across poses.
- **Overlay diagram:** seven nodes placed along the spine line of the photo. Each node shows glow / size / color from that pose's `energyCenters` score. A center with no entry is dim or hidden.
- **First proof:** no GLSL needed. An HTML image with an SVG overlay is enough to test the idea and the content.

### Route B — Hand-authored joint angles (next step)

- Define the joint angle list on rig `standard-human-v1` for each pose.
- The renderer draws a 2D skeleton. The same overlay (nodes along the spine, same activation scores) is drawn on top.
- The pose record keeps the same `energyCenters` and `breathCue`. Only the body layer changes from image to skeleton.

### Route C — Phone motion capture (later expansion)

- Record a teacher doing each pose. Extract joint positions with a pose estimation model (MediaPipe or OpenPose). Convert to standard joint angles.

### Route D — Existing 3D models and rigs (later, for 3D view)

- Use open human body models or Mixamo-style rigs. Pose them by joint angles.

Rules:
- One rig standard (`standard-human-v1`) for all joint angles, so 2D and 3D views read the same data.
- Document the sign convention for each joint in code comments.
- Keep `jointAngles` extensible (hips, knees, shoulders are required; add elbows, spine, neck, ankles as needed).
- A pose may have `image` and `skeleton` both. The renderer picks the body layer; the overlay reads only `energyCenters` and `breathCue`.

---

## 6. Rendering pipeline: 2D first, then 3D (Three.js + GLSL)

### Phase 1 — 2D view

- Show the pose body layer as a licensed photo, with the seven-center overlay drawn on top. A body outline can replace the photo later.
- Drive node glow, color, and pulse rate from the active pose's `energyCenters` scores and `breathCue` timing. Start with CSS/SVG; move to GLSL shaders in Phase 3.
- Add a side panel with plain-language pose details, benefits, mistakes, modifications, breath cue, and source tags.
- Style filters and layer toggle (Physiology / Energy / Both).

### Phase 2 — 3D view

- Swap or toggle the 2D outline for a 3D articulated skeleton or body mesh, driven by `skeleton.jointAngles`.
- Keep the same GLSL energy/breath shader layer. The data does not change.

### Guided breath mode

- Animate a smooth breath-cycle pulse on the nodes using `breathCue.inhaleSeconds` and `exhaleSeconds`.
- Show inhale / exhale cue so the user can breathe in sync with the visualization.

### Rendering rules

- The shader draws; it never decides a score. The engine computes values from pose data, and the shader draws the uniforms it receives.
- 2D view is required for v1. 3D view is the next step and must reuse the same data and shader layer.

---

## 7. Modelled vs. future live sensing

**Version 1 — modelled.**
- No external bio-sensing hardware.
- Use published research relationships and simple formulas to drive the physiology layer. Example: slow breathing with an extended exhale raises HRV and vagal tone.
- Each formula or relationship is cited in the pose data or in a small `research/` notes file.

**Version 2 — live sensing.**
- Keep data interfaces decoupled so real-time signals plug in later without a rebuild.
- Planned sources: phone camera breath-rate tracking; wearable HRV stream.
- Live signals modulate node glow and pulse from the user's actual body state.
- Define the adapter interfaces now (see DATA_MODEL.md §7). In v1, ship a modelled source and a mock source with a debug slider.

---

## 8. Tech stack (v1)

| Part | Choice | Why |
|------|--------|-----|
| Build | Vite + TypeScript | Fast, standard |
| Render | three.js + custom GLSL shaders | 2D now, 3D later, same data |
| Data | JSON/TS pose library + validator | Testable without visuals |
| UI | Plain TypeScript/DOM | Small and clear in v1 |
| Tests | Vitest for data validation | Smallest useful check |
| Capture (later) | MediaPipe Pose | Not needed for v1 |

No backend, no accounts, no database, no payments.

---

## 9. Suggested source layout

```
src/
├── data/
│   ├── centers.ts          # 7 centers: id, english, sanskrit, hue, spine anchor
│   ├── poses/              # 101 pose records (standing, floor, seated, extension, expansion, asanasList)
│   ├── channels.ts         # 14 TCM channels, 33 acupoints, research items
│   ├── meridianProfiles.ts # traditional channel/emotion profiles per pose
│   └── researchNotes.md    # formulas + citations used by the physiology layer
├── engine/
│   ├── activation.ts       # pose data + breath phase -> node values
│   ├── breath.ts           # breath phase from time (modelled)
│   └── signals.ts          # signal adapter interfaces + mock source
├── render/
│   ├── skeleton2d.ts       # joint angles -> 2D points (forward kinematics)
│   ├── skeleton3d.ts       # Phase 2: 3D view from same angles
│   ├── shader.vert/.frag   # outline, nodes, glow, pulse
│   └── scene.ts            # three.js setup + uniform updates
├── ui/
│   ├── library.ts          # pose list + style filters
│   ├── panel.ts            # plain-language panel + source tags
│   ├── layerToggle.ts      # physiology / energy / both
│   └── guidedMode.ts       # breath sync cue
└── main.ts
```

Data flow is one direction:

`pose record` → `engine` → `uniforms` → `GLSL` → screen
`pose record` → `ui panel` → side panel

---

## 10. Build phases and checks

Do not start a phase until the prior phase's check passes.

### Phase 0 — Scaffold
- Vite + TypeScript project.
- One page that draws a colored quad (GLSL pipeline smoke test).
- **Done when:** dev server starts and shows the quad.

### Phase 1 — Pose library as data (no visuals)
- 7 center definitions.
- 101 Hatha pose records in the spec schema (started with 25, then 50, then 75, then 101).
- Validator checks: unique ids, all required fields, scores in [0,1], valid styles, valid sourceType, non-empty sourceRef for every score and physiology effect, breath seconds > 0.
- Plain table page listing all 101 poses with centers, scores, source tags, breath timings, channel links, and emotions.
- **Done when:** validator passes and the table page shows all 101 poses.

### Phase 2 — Pose image + overlay diagram (simple proof)
- Add a licensed `image` to each pose record (or team photos). Do not add any image without a recorded license.
- Overlay diagram: 7 nodes along the spine line, sized and colored by `energyCenters` score.
- Side panel shows the pose name, style tags, and the active-center list.
- Start with HTML + SVG overlay. GLSL is not required for this check.
- **Done when:** every pose shows its photo with a correct overlay, and every image has a valid license record.

### Phase 3 — Chakra node layer in GLSL
- 7 nodes along the spine, drawn over the pose photo.
- Glow from activation scores. Color per center. Pulse from breath timing.
- **Energy movement:** carry the symbolic `energyFlow` layer (rising, grounding, circulating, expanding, centering, still) into the animated view. It must stay labeled traditional / symbolic, follow the pose's breath cue, and rest still under reduced motion. Keep a text description of the flow beside the visual.
- **Done when:** selecting a pose updates glow, pulse, and flow to match the library values.

### Phase 4 — Engine: activation, breath, layers
- Breath phase from time.
- Physiology and energy layers computed separately, then filtered by toggle.
- Side panel with active-center summary first, then plain-language sections and source tags.
- **Done when:** every pose, toggle, and filter behaves as the data says.

### Phase 5 — Guided breath mode + UI finish
- Breath sync pulse and inhale/exhale cue.
- Style filters and layer toggle complete.
- **Done when:** a user can pick a style and pose, see active centers first, read details, switch layers, and run guided mode.

### Phase 6 (later) — Swap photo for skeleton / 3D view
- Add `skeleton.jointAngles` to each pose. Draw a 2D skeleton, then a 3D view.
- The body layer switches from photo to skeleton. The overlay, activation scores, breath cue, and shader do not change.
- **Done when:** a pose can show photo or skeleton with the same overlay and the same glow values.

### Phase 7 (later) — Live signals
- Implement breath-rate (camera) and HRV (wearable) adapters.
- **Done when:** swapping the modelled source for a live one changes nothing in the engine or shader.

---

## 11. Risks and open notes

- **Citation accuracy.** Peer-reviewed claims need real, checkable sources. Human review is required before calling a claim "research". If unsure, use `traditional` or mark for review.
- **Honest labels.** The energy layer is traditional and symbolic. Say so in the UI. Scores are relative within the app, not absolute measurements.
- **Educational disclaimer.** The app is educational, not medical advice.
- **Image licensing.** Every image needs a recorded license and credit before it ships. Unclear license means do not use it. Prefer CC0 / public domain or team photos. Review CC-BY / CC-BY-SA share-alike duties before release.
- **Overlay alignment.** Photos must share one framing so the spine overlay lines up. Use team photos or carefully cropped, upright, full-body images.
- **2D view limits.** A single 2D view cannot show every plane of a pose. Choose side or front view in Phase 2 and note the limit.
- **3D scope.** Keep 3D as Phase 6. Do not rebuild the data format for it.

---

## 12. Definition of done (v1)

- 101 Hatha poses in the spec schema; validator passes.
- Every pose has traditional channel openings (with acupoints), traditional emotion themes, and a research note; all are labeled Traditional / symbolic.
- `/channels.html` explains both traditional maps, gives diagrams, and states the evidence limits beside the traditional framing.
- `/breath.html` gives an easy visual breath guide with pause/reset, pose-linked timings, optional gentle pranayama holds, pranayama practices, a Bandhas guide (Mula, Uddiyana, Jalandhara, Maha Bandha; guide only, not timed), reduced-motion fallback, safety notes, and slow-breathing research.
- `/practice.html` lets a user pick a style and sequence (Hatha, Vinyasa, Kundalini, Tantra, Yin, Restorative), run it with pose slides that auto-advance in step with the breath timer, follow the timer on the side including any gentle sequence holds, and use pause/resume, previous/next, manual swipe, reset, and exit with reduced-motion support. The Kundalini sequence carries an honest note that no pose is tagged as a Kundalini posture and it is not a lineage class.
- Every page links to the Breathwork guide and shows the mission line.
- Every pose has a real image with a recorded credit: a sourced, openly licensed photo or a captioned project illustration.
- Every score and physiological claim has a `sourceType` and `sourceRef`.
- Selecting a pose shows active centers first, then the 7-node glow, breath pulse, plain-language panel, source tags, style filters, layer toggle, and guided breath mode.
- 2D outline draws every pose.
- Practice session: resizable breath panel, text-size toggle, phone-landscape side panel, breath pulse and gold breath marker on the pose, "Why this pose?" on every slide, chair-and-seated and wall-and-props options on every pose, energy-word popovers on every main page, and `glossary.json` / `access.json` in the open export.
- Five Winds (`/vayus.html`): Pancha Vayus shown by direction (Prana inward/up through the chest, Apana down through the pelvis, Samana gathering at the navel, Udana up through throat to crown, Vyana outward to the limbs), each with its own color, arrows, and letter badge. Breath-paced layers (Gentle 4/2/6, Calm 4/6, Even 4/4), focus buttons, phase-synced readout, five detail cards, science-beside-tradition panel (HRV, vagus nerve, interoception, myofascial mechanics), "What research does not show" limits box, safety note, glossary term `vayu`, reduced-motion fallback, and a compact lineage-adapted directional overlay plus text cue in the guided-practice breath panel (`src/vayuDiagram.ts` shared geometry; `STYLE_VAYU_OVERLAY` per style; phase-synced with reduced-motion fallback; honest "Traditional / symbolic, not anatomy" label; no horizontal overflow at 360 px or 390 px). `vayus.json` exported (including `lineages`); manifest schema `1.13.0` with `lineageOverlays`; `validateVayus` checks the overlay metadata and runs in `npm run validate`. Tantra page adds a Vajradhara-inspired and non-dual "Context only" panel with Farias et al. 2020, linked to the new gentle guided meditation Open Presence (non-dual somatic awareness; slow 4 in / 6 out breath, breath-and-body script, no deity yoga, inner heat, transmutation, or attainment claim). Guided meditations: 10.
- Pose-level five winds: every pose has a rule-based `vayuGuide` (primary + supporting winds aligned with its breath cue and the shared Five Winds breath map), shown in a guide box and as colored directional arrows on the pose photo in guided practice and pose cards. The active breath phase lights the matching wind layer and moves its arrows; reduced motion keeps them still. The guide exports in `poses.json` and is checked by `validatePoses`. Schema stays `1.13.0`.
- Works locally. `npm run build` passes.
- Open-benefit and free of commercial claims.
- Spoken guide, offline app, and teacher lesson sheets: optional built-in speech cues (pose, wind, breath phase; saved volume, timing, and pace; separate from bowl cues), installable offline practice via manifest + generated service worker (precached pages, assets, data, icons, and 109 pose images; large vitals models excluded), Screen Wake Lock while the timer runs with honest status text, and `/lesson.html` printable lesson sheets with breath ratios, cues, modifications, safety notes, Traditional / symbolic labels, and copy share links from practice and sequence cards. Schema stays `1.13.0`; no pose or sequence data changed. Headless suite: 73 checks passed; build regenerated `/sw.js` with 174 files.
