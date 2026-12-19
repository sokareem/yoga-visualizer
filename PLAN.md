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

## 4. Scope: core Hatha poses (now 75)

The app started with **25 beginner Hatha poses**, grew to **50 Hatha poses**, and now has **75 Hatha poses** with the same schema and rules. The second expansion adds 25 standing, inverted, arm-balance, seated, supine, and prone shapes (many intermediate or advanced), each with a real sourced photo, traditional channel and emotion notes, and a research note. Every pose keeps its modifications and safety notes.

### Expansion: body/energy channels and emotions (done)

- **Traditional layer:** 14 TCM channels (with acupoints) and the yogic nadis/chakras are explained on `/channels.html` with schematic diagrams. Each pose record carries `meridianOpenings` and `emotions` (see DATA_MODEL.md §9).
- **Breathwork and pranayama visual guide:** `/breath.html` gives a simple circle, phase words, and a large count for slow breathing, with Start/Pause/Resume/Reset, optional short gentle breath holds, and a reduced-motion text fallback. It includes traditional pranayama presets (Nadi Shodhana, Ujjayi, Dirga, Bhramari, gentle antar kumbhaka) and a clearly labelled modern Box breathing pace, with hold safety notes and a pranayama guide section. The guide explains how breath practices work and how they relate to clarity, focus, emotional balance, and traditional chakra/energy alignment; each technique card details how it works, what it may help with, what it builds, its symbolic energy framing, and a research note with limits. Pose cards and the pose table link to it with each pose's own timing. A synchronized gold dot shows symbolic energy rising on the inhale, resting at the crown during a gentle hold, and settling on the exhale.
- **Guided meditation (done):** `/meditation.html` is a short seated session with no poses. Users choose 1, 3, or 5 minutes (default 3 minutes), sit comfortably, and follow the circle, words, count, and crystal bowl cues on a gentle 4 in / 2 hold / 6 out rhythm. The timer shows phase, countdown, breaths completed, time left, and session progress; Start/Pause/Resume/Restart/Reset work, completion plays three rising bowls, and the sound switch uses the saved preference. The page repeats the safety notice, mission line, symbolic energy note, meridian tradition line beside research, and cited sources.
- **Guided practice (done):** `/practice.html` offers curated sequences for Hatha, Vinyasa, Kundalini, Tantra, Yin, and Restorative from the existing 75 poses, with swipeable pose-card slides and a side breath timer synced to each pose's `breathCue` or a sequence-level breath pattern. Every slide shows the energy-center overlay on the pose photo, a schematic meridian-line diagram with highlighted channels, channel chips, the acupoint list, the energy-center scores, and the meridian tradition line beside the research status. Pressing Start auto-advances the slides in step with the breath timer; users can set get-into-pose time and breaths per pose, pause/resume, use Previous/Next or swipe manually, and exit cleanly. The Kundalini sequence is an honest breath-led sequence using shared library shapes with a gentle traditional pranayama hold (4 in / 2 hold / 6 out); no pose is relabeled as Kundalini and the page says it is not a lineage class. Synthesized crystal singing-bowl cues mark inhale, hold, exhale, pose changes, side changes, and completion, with a sound switch and test chime on `/practice.html`, `/breath.html`, and `/journey.html`. The sound switch setting is saved in the browser and persists across pages and reloads. One-sided poses carry `sides: 2` and alternate left then right with a visible side indicator and a manual Switch side button. Sequences export to `public/data/sequences.json`; manifest schema version is `1.7.0`.
- **Tantra guide (done):** `/tantra.html` explains Tantra as a broad family of South Asian traditions (Hindu, Buddhist, Jain), distinguishes classical Tantra from modern neotantra, and covers safe, non-sexual practices from Tantric Hatha and subtle-body traditions: Nadi Shodhana, gentle kumbhaka, Mula Bandha, mantra japa, Chin Mudra, trataka, chakra dharana, and context-only notes on yantra and ritual. Each card has traditional framing (**Traditional / symbolic**), a separate research note with limits, and safety cautions. Two Tantra sequences on `/practice.html` pair shared library shapes with a gentle hold (4 in / 2 hold / 6 out); no pose is relabeled as Tantric. The page links to the breath timers with `?preset=` and repeats the meridian line beside research findings. Research cards for kundalini/subtle body, trataka, and mantra were added to `/channels.html#research-findings`.
- **Find a practice, body targets, and custom guides (done):** `/find.html`, `src/find.ts`, `src/search.ts`, `src/data/bodyTargets.ts`, and `src/data/aims.ts` add 20 muscle groups, 12 organ / body areas, 12 aims, weighted search with 6 sort modes, curated-guide matching, and a deterministic rule-based custom-guide planner. Poses show muscle roles (Modern anatomy) and organ notes (Mechanical, Research, or Traditional / symbolic) on cards, the table, and practice slides. Custom guides open in Guided practice through validated URL parameters. Nine new curated sequences cover warm-up, cool-down, desk reset, core and balance, hips and legs, back movement, prana / vital force, subtle / light body, and wind-down. Exports add `find.json`, `bodyTargets` on poses, optional `aims` on sequences, and manifest schema `1.7.0`.
- **Active energy-point detector (done):** `/poses.html`, `/` (table), and every practice slide use a shared symbolic detector (`src/energyDetection.ts`). Active points are score 0.40 and above, with bands Strong 0.75+, Moderate 0.55+, Gentle 0.40+, Subtle 0.25–0.39, and Quiet below that or unlisted. The detector combines energy flow, spine-line orientation, breath cue, and traditional channel links (a symbolic TCM–chakra cross-map) to refine curated Hatha scores and add a missing center only when signals are strong (max 5 centers, at least 1 active). The UI shows band badges, the detection basis, and collapsible per-center reasons; overlays draw active nodes filled, subtle points as open rings, and quiet centers as dashed rings. The detector is clearly labelled traditional / symbolic, not a body scan or measurement. Manifest schema version is `1.7.0`.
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
│   ├── poses/              # 75 pose records (standing, floor, seated, extension, expansion)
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
- 75 Hatha pose records in the spec schema (started with 25, then 50).
- Validator checks: unique ids, all required fields, scores in [0,1], valid styles, valid sourceType, non-empty sourceRef for every score and physiology effect, breath seconds > 0.
- Plain table page listing all 75 poses with centers, scores, source tags, breath timings, channel links, and emotions.
- **Done when:** validator passes and the table page shows all 75 poses.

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

- 75 Hatha poses in the spec schema; validator passes.
- Every pose has traditional channel openings (with acupoints), traditional emotion themes, and a research note; all are labeled Traditional / symbolic.
- `/channels.html` explains both traditional maps, gives diagrams, and states the evidence limits beside the traditional framing.
- `/breath.html` gives an easy visual breath guide with pause/reset, pose-linked timings, optional gentle pranayama holds, pranayama practices, a Bandhas guide (Mula, Uddiyana, Jalandhara, Maha Bandha; guide only, not timed), reduced-motion fallback, safety notes, and slow-breathing research.
- `/practice.html` lets a user pick a style and sequence (Hatha, Vinyasa, Kundalini, Tantra, Yin, Restorative), run it with pose slides that auto-advance in step with the breath timer, follow the timer on the side including any gentle sequence holds, and use pause/resume, previous/next, manual swipe, reset, and exit with reduced-motion support. The Kundalini sequence carries an honest note that no pose is tagged as a Kundalini posture and it is not a lineage class.
- Every page links to the Breathwork guide and shows the mission line.
- Every pose has a real image with a recorded credit: a sourced, openly licensed photo or a captioned project illustration.
- Every score and physiological claim has a `sourceType` and `sourceRef`.
- Selecting a pose shows active centers first, then the 7-node glow, breath pulse, plain-language panel, source tags, style filters, layer toggle, and guided breath mode.
- 2D outline draws every pose.
- Works locally. `npm run build` passes.
- Open-benefit and free of commercial claims.
