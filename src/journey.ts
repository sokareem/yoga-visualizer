import "./styles.css";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { isSoundEnabled, playCue, setSoundEnabled, unlockAudio } from "./audio";
import type { EnergyFlowDirection, Pose } from "./data/types";
import { glossaryBar, initGlossary } from "./glossaryUI";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FLOW_ORDER: EnergyFlowDirection[] = [
  "grounding",
  "rising",
  "expanding",
  "centering",
  "circulating",
  "still",
];

interface FlowInfo {
  name: string;
  plain: string;
  motion: string;
}

const FLOW_INFO: Record<EnergyFlowDirection, FlowInfo> = {
  grounding: {
    name: "Grounding (down)",
    plain:
      "Energy is pictured moving downward, from the crown toward the base of the spine. Many people feel this as a sense of weight, roots, or calm. In this app, grounding poses root the feet or hips down while the spine stays tall.",
    motion: "Inhale: the gold dot waits at the crown and glows brighter. Exhale: it moves down the spine from the crown to the base, then fades.",
  },
  rising: {
    name: "Rising (up)",
    plain:
      "Energy is pictured moving upward, from the base of the spine toward the crown. Many people feel this as a sense of length, wakefulness, or lift. Rising poses reach up through the arms or lift the chest.",
    motion: "Inhale: the gold dot travels up the spine from the base to the crown. Exhale: it rests at the crown and fades.",
  },
  expanding: {
    name: "Expanding (outward)",
    plain:
      "Energy is pictured spreading outward from the middle of the body toward the arms, legs, and crown. Expanding poses open the arms wide or reach out in two directions from the hips.",
    motion: "Inhale: two gold dots move outward from the middle of the spine toward the base and the crown. Exhale: they fade at the ends.",
  },
  centering: {
    name: "Centering (inward)",
    plain:
      "Energy is pictured gathering inward from the edges toward the center line of the body. Centering poses coil, balance, or steady the body so attention comes back to the middle.",
    motion: "Inhale: two gold dots move in from the base and the crown toward the middle of the spine. Exhale: they rest there and fade.",
  },
  circulating: {
    name: "Circulating (with the breath)",
    plain:
      "Energy is pictured moving up and down the spine like a wave, led by the breath. Circulating poses move or turn the spine, such as Cat-Cow and the twists.",
    motion: "Inhale: the gold dot travels up the spine. Exhale: it travels back down. One full breath is one full pass.",
  },
  still: {
    name: "Stillness (at rest)",
    plain:
      "Energy is pictured resting at ease. No direction, no travel. Stillness poses let the body settle and the breath soften, like Corpse Pose.",
    motion: "No travel. A soft gold glow rests in the middle of the spine and gently breathes in and out.",
  },
};

interface StageDef {
  title: string;
  directions: EnergyFlowDirection[];
  focus: EnergyFlowDirection;
  intro: string;
}

const STAGES: StageDef[] = [
  {
    title: "Grounding to begin",
    directions: ["grounding"],
    focus: "grounding",
    intro: "A practice often starts by settling down. These poses root the body and picture energy moving toward the base.",
  },
  {
    title: "Rising through the active poses",
    directions: ["rising"],
    focus: "rising",
    intro: "As the body warms up, poses lift and reach. Energy is pictured rising from the base toward the crown.",
  },
  {
    title: "Expanding or centering in held poses",
    directions: ["expanding", "centering"],
    focus: "expanding",
    intro: "Held poses either open outward from the middle or gather inward toward the center line.",
  },
  {
    title: "Circulating with the breath",
    directions: ["circulating"],
    focus: "circulating",
    intro: "Twists and spine waves let energy be pictured moving up on the inhale and back down on the exhale.",
  },
  {
    title: "Settling into stillness",
    directions: ["still"],
    focus: "still",
    intro: "The practice ends with rest. Energy is pictured settling and resting at ease.",
  },
];

const posesForDirections = (dirs: EnergyFlowDirection[]): Pose[] =>
  POSES.filter((p) => dirs.includes(p.energyFlow.direction));

// ---------- SVG diagram ----------

const SVG_NS = "http://www.w3.org/2000/svg";
const BASE: [number, number] = [160, 300];
const CROWN: [number, number] = [160, 52];

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function spinePoint(t: number): [number, number] {
  return [BASE[0] + (CROWN[0] - BASE[0]) * t, BASE[1] + (CROWN[1] - BASE[1]) * t];
}

function buildDiagramBase(svg: SVGSVGElement): void {
  svg.setAttribute("viewBox", "0 0 320 480");
  svg.replaceChildren();

  const g = svgEl("g", { class: "body-outline", fill: "none", stroke: "#c7c7d4", "stroke-width": 9, "stroke-linecap": "round", opacity: 0.95 });
  // Head, torso, arms, legs as a simple body outline.
  g.appendChild(svgEl("circle", { cx: 160, cy: 72, r: 26 }));
  g.appendChild(svgEl("path", { d: "M160 98 L160 122" }));
  g.appendChild(svgEl("path", { d: "M160 122 C130 124 122 160 126 210 C130 255 132 278 132 294 L188 294 C188 278 190 255 194 210 C198 160 190 124 160 122" }));
  g.appendChild(svgEl("path", { d: "M128 132 L92 230" }));
  g.appendChild(svgEl("path", { d: "M192 132 L228 230" }));
  g.appendChild(svgEl("path", { d: "M140 294 L128 432" }));
  g.appendChild(svgEl("path", { d: "M180 294 L192 432" }));
  svg.appendChild(g);

  // Central channel (spine line).
  svg.appendChild(
    svgEl("line", {
      x1: BASE[0], y1: BASE[1], x2: CROWN[0], y2: CROWN[1],
      stroke: "#8a86a8", "stroke-width": 3, "stroke-dasharray": "8 8",
    }),
  );
  svg.appendChild(
    svgEl("text", { x: 176, y: 330, "font-size": 11, fill: "#52525e" }),
  ).textContent = "spine as central channel";

  // Seven center nodes along the spine.
  for (const c of CENTERS) {
    const [x, y] = spinePoint(c.spineAnchor);
    const gNode = svgEl("g", {});
    const title = svgEl("title", {});
    title.textContent = `${c.english} (${c.sanskrit}) — traditional / symbolic`;
    gNode.appendChild(title);
    gNode.appendChild(svgEl("circle", { cx: x, cy: y, r: 8, fill: `hsl(${c.hue} 75% 55%)`, stroke: "rgba(255,255,255,0.95)", "stroke-width": 2 }));
    gNode.appendChild(svgEl("text", { x: 176, y: y + 4, "font-size": 11, fill: "#52525e" }));
    (gNode.lastChild as SVGTextElement).textContent = c.english;
    // label for centers below the text anchored above? keep side labels on right only for clarity
    svg.appendChild(gNode);
  }

  // Flow dots layer (on top).
  const flowLayer = svgEl("g", { id: "flow-layer" });
  svg.appendChild(flowLayer);
}

// ---------- State ----------

let currentDir: EnergyFlowDirection = "grounding";
let activeStage = 0;
let inhaleSec = 4;
let exhaleSec = 6;
let playing = true;
let elapsedMs = 0;
let lastNow = performance.now();
let flowDots: SVGCircleElement[] = [];
let soundOn = isSoundEnabled();
let lastAudioKey = "";
let audioReady = false;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function journeyPhaseKey(): string {
  const cycle = (inhaleSec + exhaleSec) * 1000;
  const p = cycle > 0 ? elapsedMs % cycle : 0;
  return `${p < inhaleSec * 1000 ? "inhale" : "exhale"}|${inhaleSec}|${exhaleSec}`;
}

function unlockJourneyAudio(): void {
  unlockAudio();
  audioReady = true;
  lastAudioKey = "";
}

function dotsForDirection(dir: EnergyFlowDirection): number {
  return dir === "expanding" || dir === "centering" ? 2 : 1;
}

function staticPositions(dir: EnergyFlowDirection): number[] {
  switch (dir) {
    case "rising": return [0.8];
    case "grounding": return [0.2];
    case "expanding": return [0.15, 0.85];
    case "centering": return [0.35, 0.65];
    case "circulating": return [0.5];
    case "still": return [0.5];
  }
}

function setDot(dot: SVGCircleElement, t: number, opacity: number): void {
  const [x, y] = spinePoint(t);
  dot.setAttribute("cx", String(x));
  dot.setAttribute("cy", String(y));
  dot.setAttribute("opacity", String(Math.max(0, Math.min(1, opacity))));
}

function rebuildDots(dir: EnergyFlowDirection): void {
  const layer = document.getElementById("flow-layer")!;
  layer.replaceChildren();
  flowDots = [];
  const n = dotsForDirection(dir);
  for (let i = 0; i < n; i++) {
    const dot = svgEl("circle", {
      r: 9,
      fill: "#ffd56b",
      stroke: "rgba(255,255,255,0.95)",
      "stroke-width": 2.5,
      "pointer-events": "none",
    }) as SVGCircleElement;
    layer.appendChild(dot);
    flowDots.push(dot);
  }
}

function applyStaticFrame(dir: EnergyFlowDirection): void {
  const pos = staticPositions(dir);
  flowDots.forEach((d, i) => setDot(d, pos[Math.min(i, pos.length - 1)], 0.9));
}

function frame(elapsed: number): void {
  const inhaleMs = inhaleSec * 1000;
  const cycleMs = (inhaleSec + exhaleSec) * 1000;
  const p = elapsed % cycleMs;
  const isInhale = p < inhaleMs;
  const u = isInhale ? p / inhaleMs : 1;
  const v = isInhale ? 0 : (p - inhaleMs) / (exhaleSec * 1000);

  // Only touch the text when the breath phase actually changes.
  const phaseText = isInhale ? "Inhale" : "Exhale";
  const phaseEl = document.getElementById("phase");
  if (phaseEl && phaseEl.textContent !== phaseText) phaseEl.textContent = phaseText;

  if (playing && audioReady && soundOn && !reduced.matches) {
    const key = `${isInhale ? "inhale" : "exhale"}|${inhaleSec}|${exhaleSec}`;
    if (key !== lastAudioKey) {
      lastAudioKey = key;
      playCue(isInhale ? "inhale" : "exhale");
    }
  }

  const dir = currentDir;
  const d = flowDots;
  if (d.length === 0) return;
  switch (dir) {
    case "rising":
      setDot(d[0], isInhale ? u : 1, isInhale ? 1 : 1 - 0.8 * v);
      break;
    case "grounding":
      // Inhale: the dot gathers at the crown and brightens. Exhale: it settles down to the base.
      setDot(d[0], isInhale ? 1 : 1 - v, isInhale ? 0.25 + 0.4 * u : 1 - 0.75 * v);
      break;
    case "circulating":
      setDot(d[0], isInhale ? u : 1 - v, 0.95);
      break;
    case "expanding":
      setDot(d[0], 0.5 - 0.5 * u, isInhale ? 1 : 1 - 0.85 * v);
      setDot(d[1], 0.5 + 0.5 * u, isInhale ? 1 : 1 - 0.85 * v);
      break;
    case "centering":
      setDot(d[0], 0.5 * u, isInhale ? 1 : 1 - 0.85 * v);
      setDot(d[1], 1 - 0.5 * u, isInhale ? 1 : 1 - 0.85 * v);
      break;
    case "still": {
      const glow = isInhale ? 0.45 + 0.4 * u : 0.85 - 0.4 * v;
      setDot(d[0], 0.5, glow);
      break;
    }
  }
}

function updatePlayUi(): void {
  const btn = document.getElementById("toggle-play") as HTMLButtonElement | null;
  if (!btn) return;
  btn.disabled = reduced.matches;
  btn.textContent = reduced.matches
    ? "Static view (reduced motion)"
    : playing
      ? "Pause breath animation"
      : "Play breath animation";
  btn.setAttribute("aria-pressed", String(!playing));
}

function updateReducedUi(): void {
  const note = document.getElementById("reduced-note");
  if (note) note.hidden = !reduced.matches;
  const phaseEl = document.getElementById("phase");
  if (phaseEl && reduced.matches) phaseEl.textContent = "Static view";
  updatePlayUi();
  if (reduced.matches) {
    lastAudioKey = "";
    applyStaticFrame(currentDir);
  }
}

function updateDirectionUi(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-direction]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.direction === currentDir));
  });
  const info = FLOW_INFO[currentDir];
  const detail = document.getElementById("direction-detail");
  if (detail) {
    const count = posesForDirections([currentDir]).length;
    detail.innerHTML = `
      <h3>${esc(info.name)} <span class="badge badge-traditional">Traditional / symbolic</span></h3>
      <p>${esc(info.plain)}</p>
      <p class="motion-note small"><strong>On the breath:</strong> ${esc(info.motion)}</p>
      <p class="muted small">${count} pose${count === 1 ? "" : "s"} in the library use this flow. <a href="/poses.html">See the pose cards</a></p>
    `;
  }
}

function updatePaceUi(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-pace]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.pace === `${inhaleSec}-${exhaleSec}`));
  });
  const note = document.getElementById("pace-note");
  if (note) note.textContent = `${inhaleSec}s in / ${exhaleSec}s out`;
  const svg = document.getElementById("diagram");
  if (svg) {
    svg.setAttribute(
      "aria-label",
      `Symbolic body and spine diagram showing ${FLOW_INFO[currentDir].name.toLowerCase()} energy flow. ${FLOW_INFO[currentDir].motion} This is a traditional and symbolic model, not a measured finding.`,
    );
  }
}

function selectDirection(dir: EnergyFlowDirection): void {
  currentDir = dir;
  elapsedMs = 0;
  lastAudioKey = "";
  rebuildDots(dir);
  updateDirectionUi();
  updatePaceUi();
  if (reduced.matches) applyStaticFrame(dir);
  else frame(0);
}

function setActiveStage(index: number): void {
  activeStage = (index + STAGES.length) % STAGES.length;
  const stage = STAGES[activeStage];
  document.querySelectorAll<HTMLElement>(".stage-card").forEach((el, i) => {
    el.classList.toggle("is-active", i === activeStage);
  });
  const pos = document.getElementById("stage-pos");
  if (pos) pos.textContent = `Stage ${activeStage + 1} of ${STAGES.length}`;
  selectDirection(stage.focus);
}

// ---------- Render ----------

function renderStages(): string {
  return STAGES.map((stage, i) => {
    const poses = posesForDirections(stage.directions);
    const dirLabels = stage.directions.map((d) => esc(FLOW_INFO[d].name)).join(" and ");
    const links = poses
      .map((p) => `<li><a href="/poses.html#pose-${esc(p.id)}">${esc(p.names.english)}</a> <span class="muted">(${esc(p.energyFlow.name)})</span></li>`)
      .join("");
    return `
      <article class="stage-card" data-stage="${i}" aria-label="Stage ${i + 1}: ${esc(stage.title)}">
        <div class="stage-head">
          <h3>${i + 1}. ${esc(stage.title)} <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <span class="muted small">${poses.length} pose${poses.length === 1 ? "" : "s"} · ${dirLabels}</span>
        </div>
        <p>${esc(stage.intro)}</p>
        <p class="small"><strong>Poses in this stage (${poses.length}):</strong></p>
        <ul class="stage-poses small">${links}</ul>
      </article>`;
  }).join("");
}

function render(): void {
  const app = document.getElementById("app")!;
  const directionButtons = FLOW_ORDER.map((d) => {
    const count = posesForDirections([d]).length;
    return `<button type="button" class="flow-btn" data-direction="${d}" aria-pressed="false">${esc(FLOW_INFO[d].name)} <span class="btn-count">${count}</span></button>`;
  }).join("");

  app.innerHTML = `
    <a class="skip" href="#journey">Skip to energy journey</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html" aria-current="page">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Energy Journey — How energy is pictured moving</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        A beginner-friendly, traditional and symbolic map of energy movement in the body across a yoga practice.
        Every explanation here is <span class="badge badge-traditional">Traditional / symbolic</span> — this is a yogic map, not a measured finding.
      </p>
      ${glossaryBar(["subtle-body", "prana", "nadi", "chakra", "meridian"], "Energy words on this page — open any word:")}
    </header>
    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Stop if you feel pain, dizziness, chest pressure, or numbness.
      Talk to a doctor first if you are pregnant or have a heart, breathing, or eye condition. Never force a breath hold or a fast breath.</p>
    </section>

    <section class="panel channel-panel" aria-label="The spine as the central channel">
      <h2>The spine as the central channel <span class="badge badge-traditional">Traditional / symbolic</span></h2>
      <p>
        In yogic tradition, the spine is pictured as a central channel that carries energy between seven centers,
        from the base (Root) to the crown (Crown). Traditional maps describe energy moving along this channel in
        different ways: grounding down, rising up, expanding out, centering in, circulating with the breath, and resting still.
        These are inherited symbols from Indian yogic traditions. They are not measurements of the body.
      </p>
    </section>

    <section class="panel channel-panel" aria-label="Meridian tradition and research">
      <h2>Meridians: tradition and research <span class="badge badge-traditional">Traditional / symbolic</span></h2>
      <p>
        <strong>${esc(MERIDIAN_SHORT_LINE)}</strong> They come from Chinese medicine. We show them as symbolic maps
        and place current research findings beside them.
      </p>
      <p class="muted small">
        Current evidence: no high-quality study shows meridians or acupoints as discrete anatomical structures
        (Ahn et al. 2008; NCCIH 2019).
        <a href="/channels.html#research-findings">Read the cited research notes in the Body &amp; channels guide</a>.
      </p>
    </section>

    <section class="journey-layout" id="journey" aria-label="Energy movement diagram">
      <div class="diagram-panel">
        <h2>Watch the movement</h2>
        <svg id="diagram" role="img" aria-label="Symbolic body and spine diagram"></svg>
        <div class="breath-bar" aria-live="off">
          <span class="phase-pill" id="phase">Inhale</span>
          <span class="muted small" id="pace-note">4s in / 6s out</span>
        </div>
        <div class="diagram-controls">
          <button type="button" id="toggle-play" aria-pressed="false">Pause breath animation</button>
          <div class="pace-group" role="group" aria-label="Breath pacing">
            <button type="button" data-pace="4-6" aria-pressed="true">Slow: 4 in / 6 out</button>
            <button type="button" data-pace="4-4" aria-pressed="false">Even: 4 in / 4 out</button>
          </div>
        </div>
        <div class="sound-row">
          <label class="sound-toggle"><input type="checkbox" id="journey-sound-toggle"${soundOn ? " checked" : ""} /> <span>Sound cues</span></label>
          <button type="button" id="journey-sound-test" class="small-btn">Test chime</button>
        </div>
        <p class="muted small sound-legend">Crystal bowl chimes: Breathe in = bright bowl · Breathe out = low, long bowl. Turn Sound cues off to mute.</p>
        <p class="muted small" id="reduced-note" hidden>
          Static view: reduced motion is on. The gold dots rest in place and the text below explains each movement.
        </p>
        <p class="small"><a href="/breath.html">Open the Breathwork visual guide</a> — a simple circle, count, and synchronized energy dot to practise the breath. Or sit with <a href="/meditation.html">Guided meditation</a> and follow the bowl chimes.</p>
      </div>
      <div class="explain-panel">
        <h2>Pick a direction</h2>
        <div id="direction-buttons" class="flow-buttons" role="group" aria-label="Flow directions">${directionButtons}</div>
        <div id="direction-detail" class="direction-detail" aria-live="polite"></div>
      </div>
    </section>

    <section class="stages-section" aria-label="Practice journey">
      <h2>Step through a full practice</h2>
      <p class="muted small">A practice often moves from grounding to stillness. Use the buttons to step through the stages. Each stage turns the diagram to its main flow and links to the real poses that use it.</p>
      <div class="stage-nav">
        <button type="button" id="prev-stage">Previous stage</button>
        <span id="stage-pos" class="stage-pos">Stage 1 of ${STAGES.length}</span>
        <button type="button" id="next-stage">Next stage</button>
      </div>
      <div id="stages" class="stage-list">${renderStages()}</div>
    </section>

    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, the chakra system, and the idea of channels that carry energy come from Indian traditions.
        We credit them openly. Sanskrit names are kept beside the English names. All energy movement here is symbolic and
        credited to classical Hatha teaching. We do not claim to represent any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors").</p>
    </footer>
  `;

  const svg = document.getElementById("diagram") as unknown as SVGSVGElement;
  buildDiagramBase(svg);

  document.querySelectorAll<HTMLButtonElement>("[data-direction]").forEach((b) => {
    b.addEventListener("click", () => {
      if (playing && soundOn && !reduced.matches) unlockJourneyAudio();
      selectDirection(b.dataset.direction as EnergyFlowDirection);
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-pace]").forEach((b) => {
    b.addEventListener("click", () => {
      const [i, e] = (b.dataset.pace as string).split("-").map(Number);
      inhaleSec = i;
      exhaleSec = e;
      elapsedMs = 0;
      lastAudioKey = "";
      if (playing && soundOn && !reduced.matches) unlockJourneyAudio();
      updatePaceUi();
      if (reduced.matches) applyStaticFrame(currentDir);
    });
  });
  const playBtn = document.getElementById("toggle-play") as HTMLButtonElement;
  playBtn.addEventListener("click", () => {
    playing = !playing;
    if (playing) {
      lastNow = performance.now();
      if (soundOn && !reduced.matches) unlockJourneyAudio();
    } else {
      lastAudioKey = "";
    }
    updatePlayUi();
  });
  document.getElementById("prev-stage")!.addEventListener("click", () => {
    if (playing && soundOn && !reduced.matches) unlockJourneyAudio();
    setActiveStage(activeStage - 1);
  });
  document.getElementById("next-stage")!.addEventListener("click", () => {
    if (playing && soundOn && !reduced.matches) unlockJourneyAudio();
    setActiveStage(activeStage + 1);
  });
  document.querySelectorAll<HTMLElement>(".stage-card").forEach((el, i) => {
    el.addEventListener("click", (ev) => {
      // Let pose links work normally.
      if ((ev.target as HTMLElement).closest("a")) return;
      if (playing && soundOn && !reduced.matches) unlockJourneyAudio();
      setActiveStage(i);
    });
  });

  const soundToggle = document.getElementById("journey-sound-toggle") as HTMLInputElement | null;
  if (soundToggle) {
    soundToggle.checked = soundOn;
    soundToggle.addEventListener("change", () => {
      soundOn = soundToggle.checked;
      setSoundEnabled(soundOn);
      if (soundOn) {
        unlockJourneyAudio();
      } else {
        lastAudioKey = "";
      }
    });
  }
  document.getElementById("journey-sound-test")?.addEventListener("click", () => {
    if (!soundOn) return;
    unlockJourneyAudio();
    playCue("test");
    lastAudioKey = journeyPhaseKey();
  });

  reduced.addEventListener("change", () => {
    lastNow = performance.now();
    updateReducedUi();
    if (!reduced.matches) frame(elapsedMs);
  });

  updateReducedUi();
  setActiveStage(0);
  lastNow = performance.now();
  requestAnimationFrame(function loop(now: number) {
    const dt = now - lastNow;
    lastNow = now;
    if (!reduced.matches) {
      if (playing) elapsedMs += dt;
      frame(elapsedMs);
    }
    requestAnimationFrame(loop);
  });
}

initGlossary();
render();
