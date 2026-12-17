import "./styles.css";
import { CENTERS } from "./data/centers";
import { SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY } from "./data/sources";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface BreathPreset {
  id: string;
  name: string;
  inhale: number;
  exhale: number;
  note: string;
}

const BASE_PRESETS: BreathPreset[] = [
  {
    id: "calm",
    name: "Calm 4 in / 6 out",
    inhale: 4,
    exhale: 6,
    note: "A soft inhale and a longer, easy exhale. About 6 breaths a minute. No breath holds.",
  },
  {
    id: "gentle",
    name: "Gentle 3 in / 5 out",
    inhale: 3,
    exhale: 5,
    note: "Shorter counts, if 4 in and 6 out feel too long. No breath holds.",
  },
  {
    id: "even",
    name: "Even 4 in / 4 out",
    inhale: 4,
    exhale: 4,
    note: "Equal, steady counts in and out. No breath holds.",
  },
  {
    id: "long",
    name: "Long exhale 4 in / 8 out",
    inhale: 4,
    exhale: 8,
    note: "A slower exhale. Use it only if it feels comfortable. No breath holds.",
  },
];

// A pose can link here with ?in=4&out=6. Accept safe, slow counts only.
function readPosePreset(): BreathPreset | null {
  const params = new URLSearchParams(window.location.search);
  const inhale = Number(params.get("in"));
  const exhale = Number(params.get("out"));
  const ok = (n: number): boolean => Number.isInteger(n) && n >= 2 && n <= 20;
  if (!ok(inhale) || !ok(exhale)) return null;
  return {
    id: "pose",
    name: `Pose rhythm ${inhale} in / ${exhale} out`,
    inhale,
    exhale,
    note: `The breath rhythm from the pose you picked: ${inhale}s in / ${exhale}s out. No breath holds.`,
  };
}

const POSE_PRESET = readPosePreset();
const PRESETS: BreathPreset[] = POSE_PRESET ? [POSE_PRESET, ...BASE_PRESETS] : BASE_PRESETS;

let current: BreathPreset = PRESETS[0];
let started = false;
let playing = false;
let elapsedMs = 0;
let lastNow = performance.now();
let lastLive = "";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Symbolic energy diagram (synchronised with the breath) ----------

const SVG_NS = "http://www.w3.org/2000/svg";
const BASE: [number, number] = [96, 282];
const CROWN: [number, number] = [96, 66];

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function spinePoint(t: number): [number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [BASE[0] + (CROWN[0] - BASE[0]) * u, BASE[1] + (CROWN[1] - BASE[1]) * u];
}

function buildEnergyDiagram(svg: SVGSVGElement): void {
  svg.setAttribute("viewBox", "0 0 192 330");
  svg.replaceChildren();

  const g = svgEl("g", {
    class: "body-outline",
    fill: "none",
    stroke: "#c7c7d4",
    "stroke-width": 7,
    "stroke-linecap": "round",
    opacity: 0.95,
  });
  g.appendChild(svgEl("circle", { cx: 96, cy: 40, r: 22 }));
  g.appendChild(svgEl("path", { d: "M96 62 L96 78" }));
  g.appendChild(svgEl("path", { d: "M96 78 C72 80 66 114 70 154 C74 196 74 220 76 250 L116 250 C118 220 118 196 122 154 C126 114 120 80 96 78" }));
  g.appendChild(svgEl("path", { d: "M72 94 L48 162" }));
  g.appendChild(svgEl("path", { d: "M120 94 L144 162" }));
  g.appendChild(svgEl("path", { d: "M82 250 L74 310" }));
  g.appendChild(svgEl("path", { d: "M110 250 L118 310" }));
  svg.appendChild(g);

  // Central channel (spine line), dashed.
  svg.appendChild(
    svgEl("line", {
      x1: BASE[0], y1: BASE[1], x2: CROWN[0], y2: CROWN[1],
      stroke: "#8a86a8", "stroke-width": 2.5, "stroke-dasharray": "6 6",
    }),
  );

  // Seven chakras along the central channel.
  for (const c of CENTERS) {
    const [x, y] = spinePoint(c.spineAnchor);
    const gNode = svgEl("g", {});
    const title = svgEl("title", {});
    title.textContent = `${c.english} (${c.sanskrit}) — traditional / symbolic`;
    gNode.appendChild(title);
    gNode.appendChild(
      svgEl("circle", {
        cx: x, cy: y, r: 5,
        fill: `hsl(${c.hue} 75% 55%)`,
        stroke: "rgba(255,255,255,0.95)",
        "stroke-width": 1.5,
      }),
    );
    svg.appendChild(gNode);
  }

  // Gold dot: symbolic energy movement, paced by the breath.
  const [x0, y0] = spinePoint(0.5);
  svg.appendChild(
    svgEl("circle", {
      id: "energy-dot",
      cx: x0, cy: y0, r: 7,
      fill: "#ffd56b",
      stroke: "#8a6d1a",
      "stroke-width": 1.5,
      "pointer-events": "none",
      "aria-hidden": "true",
    }),
  );
}

function setEnergyDot(t: number): void {
  const el = document.getElementById("energy-dot");
  if (!el) return;
  const [x, y] = spinePoint(t);
  el.setAttribute("cx", x.toFixed(1));
  el.setAttribute("cy", y.toFixed(1));
}

// ---------- Breath timing ----------

const smooth = (t: number): number => t * t * (3 - 2 * t);

interface PhaseInfo {
  kind: "inhale" | "exhale";
  elapsedMs: number;
  durationMs: number;
  progress: number;
}

function phaseInfo(): PhaseInfo {
  const inhaleMs = current.inhale * 1000;
  const exhaleMs = current.exhale * 1000;
  const p = elapsedMs % (inhaleMs + exhaleMs);
  if (p < inhaleMs) {
    return { kind: "inhale", elapsedMs: p, durationMs: inhaleMs, progress: p / inhaleMs };
  }
  return { kind: "exhale", elapsedMs: p - inhaleMs, durationMs: exhaleMs, progress: (p - inhaleMs) / exhaleMs };
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function announce(text: string): void {
  if (text === lastLive) return;
  lastLive = text;
  const el = document.getElementById("breath-live");
  if (el) el.textContent = text;
}

function updateFrame(): void {
  const orb = document.getElementById("pacer-orb") as HTMLElement | null;
  if (!orb) return;

  if (!started) {
    setText("breath-phase", "Ready");
    setText("breath-count", "—");
    setText("breath-hint", `${current.name}. Press Start when you are ready. Breathe at your own pace.`);
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    setEnergyDot(0.5);
    announce(`Ready. ${current.name}.`);
    return;
  }

  const info = phaseInfo();
  const isIn = info.kind === "inhale";
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));

  setText("breath-phase", playing ? (isIn ? "Breathe in" : "Breathe out") : "Paused");
  setText("breath-count", String(remaining));
  setText(
    "breath-hint",
    playing
      ? isIn
        ? "Let the breath come in softly through the nose."
        : "Let the breath leave slowly and softly."
      : "Paused. Press Resume to continue when you are ready.",
  );
  orb.className = `pacer-orb ${isIn ? "is-inhale" : "is-exhale"}`;

  if (!reduced.matches) {
    const eased = smooth(info.progress);
    const scale = isIn ? 0.64 + 0.36 * eased : 1 - 0.36 * eased;
    orb.style.setProperty("--pacer-scale", scale.toFixed(3));
    // Inhale: the gold dot rises along the central channel. Exhale: it settles back down.
    setEnergyDot(isIn ? eased : 1 - eased);
  }

  announce(
    playing
      ? isIn
        ? `Breathe in for ${current.inhale} seconds.`
        : `Breathe out for ${current.exhale} seconds.`
      : "Paused. Press Resume to continue.",
  );
}

function updatePlayUi(): void {
  const btn = document.getElementById("breath-toggle");
  if (btn) btn.textContent = playing ? "Pause" : started ? "Resume" : "Start";
}

function updateReducedNote(): void {
  const note = document.getElementById("reduced-note");
  if (note) note.hidden = !reduced.matches;
}

function resetGuide(): void {
  started = false;
  playing = false;
  elapsedMs = 0;
  lastNow = performance.now();
  lastLive = "";
  updatePlayUi();
  updateFrame();
}

function render(): void {
  const app = document.getElementById("app")!;
  const patternButtons = PRESETS.map(
    (p) =>
      `<button type="button" data-preset="${esc(p.id)}" aria-pressed="${p.id === current.id}">${esc(p.name)}</button>`,
  ).join("");

  app.innerHTML = `
    <a class="skip" href="#breath-guide">Skip to breath guide</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/breath.html" aria-current="page">Breathwork</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Breathwork — A simple visual breathing guide</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Follow the circle: it grows as you breathe in and softens as you breathe out.
        The words and the count guide you, so you can match only as much as feels comfortable.
        No breath holds and no fast breathing.
      </p>
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Breathe at your own pace. Never force a breath or hold your breath.
      Stop if you feel dizzy, lightheaded, chest pressure, or short of breath, and return to normal breathing.
      Talk to a doctor first if you are pregnant or have a heart, breathing, or panic condition.</p>
    </section>

    <section id="breath-guide" class="breath-layout" aria-label="Visual breathing guide">
      <div class="diagram-panel breath-panel">
        <h2>Follow the circle</h2>
        <div class="pattern-row" role="group" aria-label="Choose a breathing pace">${patternButtons}</div>
        <p id="pattern-note" class="muted small pattern-note">${esc(current.note)}</p>

        <div class="pacer-stage" aria-hidden="true">
          <div class="pacer-orb is-idle" id="pacer-orb"></div>
          <div class="pacer-readout">
            <div class="breath-phase" id="breath-phase">Ready</div>
            <div class="breath-count" id="breath-count">—</div>
          </div>
        </div>

        <div class="breath-controls">
          <button type="button" id="breath-toggle">Start</button>
          <button type="button" id="breath-reset">Reset</button>
        </div>
        <p id="breath-hint" class="breath-hint">Press Start when you are ready. Breathe at your own pace.</p>
        <p id="breath-live" class="sr-only" aria-live="polite"></p>
        <p id="reduced-note" class="muted small" hidden>
          Reduced motion is on. The circle stays still; follow the words and the count instead.
        </p>
      </div>

      <div class="explain-panel breath-side">
        <h2>Energy and the breath <span class="badge badge-traditional">Traditional / symbolic</span></h2>
        <div class="breath-energy-wrap">
          <svg id="breath-energy" role="img" aria-label="Symbolic body diagram: seven chakra centers along the spine, with a gold dot that rises on the inhale and settles down on the exhale. Traditional and symbolic, not anatomy."></svg>
          <p class="small">
            In yogic tradition, energy is pictured rising along the central channel on the inhale
            and settling down on the exhale. The gold dot follows the same breath cycle as the circle.
            This is a symbolic map, not a measured finding.
          </p>
        </div>
        <p class="muted small">With reduced motion on, the circle and dot rest still. The words and count still guide each phase.</p>

        <h3>If matching the circle is hard</h3>
        <ul class="plain small">
          <li>Breathe at your own pace. Matching the circle is optional.</li>
          <li>Follow only the words or the count if the moving circle distracts you.</li>
          <li>Choose a shorter pace (Gentle 3 in / 5 out), or pause at any time with Pause.</li>
          <li>Never force a breath or hold your breath. Return to normal breathing if you feel uncomfortable.</li>
        </ul>
        <p class="small">
          <a href="/poses.html">Pose cards</a> · <a href="/">Pose table</a> ·
          <a href="/practice.html">Guided practice</a> ·
          <a href="/journey.html">Energy journey</a> · <a href="/channels.html">Body &amp; channels</a>
        </p>
      </div>
    </section>

    <section class="panel" aria-label="What research says about slow breathing and meridians">
      <div>
        <h2>What research says about slow breathing <span class="badge badge-well-studied">Well-studied</span></h2>
        <p>
          Slow breathing at about 6 breaths a minute (for example, 4 seconds in and 6 seconds out) is linked
          with higher heart rate variability and a shift toward parasympathetic ("rest and digest") activity
          in lab studies. Effect size varies from person to person.
        </p>
        <p class="muted small">
          Sources: ${esc(SLOW_BREATHING_AUTONOMIC)}; ${esc(SLOW_BREATHING_PHYSIOLOGY)}.
        </p>
        <p class="small">
          Slow breathing is a practice aid, not a treatment or cure. The count is a guide, not a target.
          This app does not replace a teacher, doctor, or therapist.
        </p>
      </div>
      <div>
        <h2>Meridians, tradition, and research</h2>
        <p><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> They come from Chinese medicine. We show them as symbolic maps
        and place current research findings beside them.</p>
        <p class="small muted">Current evidence: no high-quality study shows meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019). <a href="/channels.html#research-findings">Read the cited research notes in the Body &amp; channels guide</a>.</p>
      </div>
    </section>

    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, nadis, chakras, and the idea of channels that carry energy come from Indian traditions.
        Meridian and acupoint theory comes from Chinese medicine. We credit both openly and do not claim to represent
        any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). This is a non-commercial, open-benefit project.</p>
    </footer>
  `;

  const svg = document.getElementById("breath-energy") as unknown as SVGSVGElement;
  buildEnergyDiagram(svg);

  document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!preset) return;
      current = preset;
      document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.preset === preset.id));
      });
      const note = document.getElementById("pattern-note");
      if (note) note.textContent = preset.note;
      resetGuide();
    });
  });

  document.getElementById("breath-toggle")!.addEventListener("click", () => {
    if (!started) {
      started = true;
      elapsedMs = 0;
    }
    playing = !playing;
    if (playing) lastNow = performance.now();
    updatePlayUi();
    updateFrame();
  });

  document.getElementById("breath-reset")!.addEventListener("click", resetGuide);

  reduced.addEventListener("change", () => {
    updateReducedNote();
    updateFrame();
  });

  updateReducedNote();
  resetGuide();
  lastNow = performance.now();
  requestAnimationFrame(function loop(now: number) {
    const dt = Math.min(now - lastNow, 100);
    lastNow = now;
    if (playing) elapsedMs += dt;
    updateFrame();
    requestAnimationFrame(loop);
  });
}

render();
