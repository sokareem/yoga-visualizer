import "./styles.css";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import {
  VAYUS,
  VAYU_BY_ID,
  VAYU_BREATH_MAP,
  VAYU_NOTE,
  VAYU_MAPPING_NOTE,
  VAYU_SAFETY_NOTE,
  VAYU_LIMITS_NOTE,
  VAYU_SCIENCE_NOTES,
  VAYU_SOURCES,
  type VayuId,
  type VayuPhaseKind,
} from "./data/vayus";
import { glossaryBar, initGlossary } from "./glossaryUI";
import { mountVayuDiagram, type VayuDiagramHandle } from "./vayuDiagram";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface VayuPhase {
  kind: VayuPhaseKind;
  seconds: number;
  label: string;
  hint: string;
  announce: string;
}

interface VayuPattern {
  id: string;
  name: string;
  counts: string;
  note: string;
  phases: VayuPhase[];
}

const INHALE_HINT = "Let the ribs widen and the chest lift softly. Keep the shoulders and jaw easy.";
const HOLD_HINT = "Stay soft; keep the throat and jaw easy. Breathe out sooner if you need to.";
const EXHALE_HINT = "Let the lower belly soften and the weight settle toward the floor.";

const PATTERNS: VayuPattern[] = [
  {
    id: "gentle",
    name: "Gentle with hold",
    counts: "4 in / 2 hold / 6 out",
    note: "Breathe in for 4, pause softly for 2, breathe out for 6. The hold is optional and short; choose a no-hold pace if you prefer.",
    phases: [
      {
        kind: "inhale",
        seconds: 4,
        label: "Breathe in",
        hint: INHALE_HINT,
        announce: "Breathe in for 4 seconds. Prana and Vyana.",
      },
      {
        kind: "hold-in",
        seconds: 2,
        label: "Hold gently",
        hint: HOLD_HINT,
        announce: "Hold gently for 2 seconds. Samana and Udana. Breathe out sooner if you need to.",
      },
      {
        kind: "exhale",
        seconds: 6,
        label: "Breathe out",
        hint: EXHALE_HINT,
        announce: "Breathe out for 6 seconds. Apana grounds down.",
      },
    ],
  },
  {
    id: "calm",
    name: "Calm",
    counts: "4 in / 6 out",
    note: "Calm: breathe in for 4 and out for 6. No hold. Samana and Udana rest in this pattern; use the focus buttons or a card to explore them.",
    phases: [
      {
        kind: "inhale",
        seconds: 4,
        label: "Breathe in",
        hint: INHALE_HINT,
        announce: "Breathe in for 4 seconds. Prana and Vyana.",
      },
      {
        kind: "exhale",
        seconds: 6,
        label: "Breathe out",
        hint: EXHALE_HINT,
        announce: "Breathe out for 6 seconds. Apana grounds down.",
      },
    ],
  },
  {
    id: "even",
    name: "Even",
    counts: "4 in / 4 out",
    note: "Even: steady 4 in and 4 out. No hold. Samana and Udana rest in this pattern; use the focus buttons or a card to explore them.",
    phases: [
      {
        kind: "inhale",
        seconds: 4,
        label: "Breathe in",
        hint: INHALE_HINT,
        announce: "Breathe in for 4 seconds. Prana and Vyana.",
      },
      {
        kind: "exhale",
        seconds: 4,
        label: "Breathe out",
        hint: EXHALE_HINT,
        announce: "Breathe out for 4 seconds. Apana grounds down.",
      },
    ],
  },
];

const params = new URLSearchParams(location.search);
const requestedPattern = params.get("pattern");
const requestedFocus = params.get("focus");
let pattern = PATTERNS.find((p) => p.id === requestedPattern) ?? PATTERNS[0];
let focus: VayuId | "all" = VAYUS.some((v) => v.id === requestedFocus) ? (requestedFocus as VayuId) : "all";
let started = false;
let playing = false;
let elapsedMs = 0;
let lastLive = "";
let diagram: VayuDiagramHandle | null = null;
let cardEls: HTMLElement[] = [];
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Directional body map (shared geometry with Guided practice) ----------

function updateDiagram(active: Set<VayuId>, progress: number, still: boolean): void {
  diagram?.setState({ active, progress, still, focus });
}

// ---------- Pacer state and readout ----------

function phaseInfo(): { phase: VayuPhase; elapsedMs: number; durationMs: number; progress: number } {
  const total = pattern.phases.reduce((sum, p) => sum + p.seconds * 1000, 0);
  let t = elapsedMs % total;
  for (let i = 0; i < pattern.phases.length; i++) {
    const ph = pattern.phases[i]!;
    const dur = ph.seconds * 1000;
    if (t < dur) return { phase: ph, elapsedMs: t, durationMs: dur, progress: dur > 0 ? t / dur : 0 };
    t -= dur;
  }
  const last = pattern.phases[pattern.phases.length - 1]!;
  const dur = last.seconds * 1000;
  return { phase: last, elapsedMs: dur - 1, durationMs: dur, progress: 1 };
}

function announce(text: string): void {
  if (text === lastLive) return;
  lastLive = text;
  const live = document.getElementById("vayu-live");
  if (live) live.textContent = text;
}

function updateCardActive(active: Set<VayuId>): void {
  const on = focus !== "all" ? new Set<VayuId>([focus]) : active;
  cardEls.forEach((card) => {
    card.classList.toggle("is-active", on.has(card.dataset.vayu as VayuId));
  });
}

function setText(el: HTMLElement | null, text: string): void {
  if (el && el.textContent !== text) el.textContent = text;
}

function updateFrame(): void {
  const phaseEl = document.getElementById("vayu-phase");
  if (!phaseEl) return;
  const countEl = document.getElementById("vayu-count");
  const hintEl = document.getElementById("vayu-hint");
  const activeEl = document.getElementById("vayu-active");
  const stage = document.getElementById("vayu-stage");
  const toggle = document.getElementById("vayu-toggle") as HTMLButtonElement | null;
  setText(toggle, playing ? "Pause" : started ? "Resume" : "Start");
  const focused = focus === "all" ? null : VAYU_BY_ID.get(focus) ?? null;

  if (!started) {
    setText(phaseEl, "Ready");
    setText(countEl, "—");
    setText(
      hintEl,
      `${pattern.name} (${pattern.counts}). Press Start when you are ready, or focus one wind to study its direction. Breathe at your own pace.`,
    );
    setText(
      activeEl,
      focused
        ? `${focused.name} — ${focused.direction}. ${focused.cue}`
        : "All five winds are shown with their arrows. Press Start to follow a gentle breath, or focus one wind.",
    );
    if (stage) stage.dataset.phase = "idle";
    updateDiagram(new Set<VayuId>(), 0, reduced.matches);
    updateCardActive(new Set<VayuId>());
    announce(focused ? `Ready. Focus on ${focused.name}.` : `Ready. ${pattern.name}. ${pattern.counts}.`);
    return;
  }

  const info = phaseInfo();
  const ph = info.phase;
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));
  setText(phaseEl, playing ? ph.label : `Paused (${ph.label})`);
  setText(countEl, String(remaining));
  setText(hintEl, playing ? ph.hint : "Paused. Press Resume to continue when you are ready.");
  if (stage) stage.dataset.phase = ph.kind;
  const active = new Set<VayuId>(VAYU_BREATH_MAP[ph.kind].ids);
  updateDiagram(active, info.progress, reduced.matches);
  updateCardActive(active);
  if (focused) {
    setText(activeEl, `${focused.name} — ${focused.direction}. ${focused.cue}`);
  } else {
    const map = VAYU_BREATH_MAP[ph.kind];
    let text = `${map.label}: ${map.text}`;
    if (!pattern.phases.some((x) => x.kind === "hold-in" || x.kind === "hold-out")) {
      text += " No hold in this pattern: Samana and Udana rest. Use the focus buttons to explore them.";
    }
    setText(activeEl, text);
  }
  announce(playing ? ph.announce : `Paused. ${ph.label}. Press Resume to continue.`);
}

function resetGuide(): void {
  started = false;
  playing = false;
  elapsedMs = 0;
  lastLive = "";
  updateFrame();
}

function setFocus(next: VayuId | "all", jump = false): void {
  focus = next;
  document.querySelectorAll<HTMLButtonElement>("[data-vayu-focus]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.vayuFocus === focus));
  });
  const note = document.getElementById("vayu-focus-note");
  if (note) {
    note.textContent =
      focus === "all"
        ? "Showing all five winds. Use the focus buttons or a card to look at one wind."
        : `Focus: ${VAYU_BY_ID.get(focus)?.name ?? focus}. The other winds are dimmed. Choose All five to show the full map.`;
  }
  updateFrame();
  if (jump) {
    document.getElementById("vayu-stage")?.scrollIntoView({
      behavior: reduced.matches ? "auto" : "smooth",
      block: "start",
    });
    (document.getElementById("vayu-toggle") as HTMLButtonElement | null)?.focus({ preventScroll: true });
  }
}

function selectPattern(next: VayuPattern): void {
  pattern = next;
  document.querySelectorAll<HTMLButtonElement>("[data-vayu-pattern]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.vayuPattern === pattern.id));
  });
  const note = document.getElementById("vayu-pattern-note");
  if (note) note.textContent = pattern.note;
  resetGuide();
}

function syncReducedUi(): void {
  const note = document.getElementById("vayu-reduced-note");
  if (note) note.hidden = !reduced.matches;
}

// ---------- Page ----------

function render(): void {
  const app = document.getElementById("app");
  if (!app) return;

  const patternButtons = PATTERNS.map(
    (p) =>
      `<button type="button" class="vayu-chip" data-vayu-pattern="${p.id}" aria-pressed="${p.id === pattern.id}">${esc(p.name)} <span class="muted">(${esc(p.counts)})</span></button>`,
  ).join("");

  const focusButtons = [
    `<button type="button" class="vayu-focus" data-vayu-focus="all" aria-pressed="${focus === "all"}">All five</button>`,
    ...VAYUS.map(
      (v) =>
        `<button type="button" class="vayu-focus" data-vayu-focus="${v.id}" aria-pressed="${focus === v.id}" style="--vayu-color: ${v.color}; --vayu-soft: ${v.soft}"><span class="vayu-focus-dot" aria-hidden="true" style="background:${v.color}"></span>${esc(v.name)}</button>`,
    ),
  ].join("");

  const legend = VAYUS.map(
    (v) =>
      `<span class="vayu-legend-item"><span class="vayu-focus-dot" aria-hidden="true" style="background:${v.color}"></span><strong>${esc(v.name)}</strong>: ${esc(v.direction)}</span>`,
  ).join("");

  const focusNote =
    focus === "all"
      ? "Showing all five winds. Use the focus buttons or a card to look at one wind."
      : `Focus: ${VAYU_BY_ID.get(focus)?.name ?? focus}. The other winds are dimmed. Choose All five to show the full map.`;

  const cards = VAYUS.map(
    (v) => `
      <article class="vayu-card" data-vayu="${v.id}" style="--vayu-color: ${v.color}; --vayu-soft: ${v.soft}">
        <div class="vayu-card-head">
          <h3><span class="vayu-letter" aria-hidden="true">${esc(v.letter)}</span> ${esc(v.name)} <span class="muted">(${esc(v.english)})</span></h3>
          <span class="badge badge-traditional">Traditional / symbolic</span>
        </div>
        <div class="vayu-meta">
          <span class="vayu-pill"><strong>Direction:</strong> ${esc(v.direction)}</span>
          <span class="vayu-pill"><strong>Region:</strong> ${esc(v.region)}</span>
        </div>
        <p class="small"><strong>Practice cue:</strong> ${esc(v.cue)}</p>
        <h4>What tradition pictures</h4>
        <p class="small">${esc(v.traditional)}</p>
        <h4>What it may feel like</h4>
        <p class="small">${esc(v.feel)}</p>
        <div class="pranayama-energy">
          <h4>Modern parallel: ${esc(v.modernTitle)} <span class="badge ${v.modernClass}">${esc(v.modernBadge)}</span></h4>
          <p class="small">${esc(v.modern)}</p>
        </div>
        <p class="muted small"><strong>Research note:</strong> ${esc(v.research)}</p>
        <button type="button" data-vayu-card-focus="${v.id}">Show ${esc(v.name)} on the map</button>
      </article>`,
  ).join("");

  const scienceCards = VAYU_SCIENCE_NOTES.map(
    (c) => `
      <div class="vayu-science-card">
        <h3>${esc(c.title)} <span class="badge ${c.cls}">${esc(c.badge)}</span></h3>
        <p class="small">${esc(c.body)}</p>
        <p class="muted small"><strong>Sources:</strong> ${esc(c.source)}</p>
      </div>`,
  ).join("");

  app.innerHTML = `
    <a class="skip" href="#vayu-stage">Skip to the Five Winds map</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html" aria-current="page">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>

    <header class="gallery-header">
      <h1>The Five Winds — Pancha Vayus <span class="badge badge-traditional">Traditional / symbolic</span></h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">${esc(VAYU_NOTE)}</p>
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Breathe at your own pace. Breath holds are
      optional: keep them short and gentle and never force or strain. Use a no-hold pace if you feel dizzy,
      lightheaded, anxious, chest pressure, or short of breath. Talk to a doctor first if you are pregnant or have
      high or low blood pressure, a heart, breathing, eye, or seizure condition, or a history of fainting or panic.
      Fast breathing is not included.</p>
    </section>

    <section id="vayu-stage" class="vayu-layout" data-phase="idle" aria-label="Five winds directional map and breath pacer">
      <div class="panel vayu-panel">
        <h2>Directions on the body map</h2>
        <p class="muted small">Each wind has its own color and its own direction of travel. Arrows show where the wind is pictured moving: in and up, down, gathered inward, up to the crown, or outward to the limbs. Colors and arrows are a teaching aid, not anatomy.</p>
        <div class="vayu-diagram-wrap">
          <svg id="vayu-diagram" class="vayu-diagram" role="img" aria-label="Front body map with five directional winds. Prana: arrows draw inward and lift up through the chest, teal. Apana: arrows move down through the pelvis to a grounding ring, amber. Samana: rings and four arrows gather inward at the navel, ochre. Udana: an arrow rises through the throat to the crown, violet. Vyana: arrows spread outward from the center to the hands and feet, rose. Traditional / symbolic, not anatomy."></svg>
        </div>
        <div class="vayu-legend" aria-hidden="true">${legend}</div>
        <h3>Focus one wind</h3>
        <div class="vayu-focus-row" role="group" aria-label="Focus one wind">${focusButtons}</div>
        <p id="vayu-focus-note" class="muted small">${esc(focusNote)}</p>
      </div>

      <div class="panel vayu-panel">
        <h2>Follow the breath</h2>
        <div class="vayu-chip-row" role="group" aria-label="Breath pattern">${patternButtons}</div>
        <p id="vayu-pattern-note" class="muted small">${esc(pattern.note)}</p>
        <div class="vayu-pacer-stage" aria-hidden="true">
          <div class="breath-phase" id="vayu-phase">Ready</div>
          <div class="breath-count" id="vayu-count">—</div>
        </div>
        <div class="breath-controls">
          <button type="button" id="vayu-toggle">Start</button>
          <button type="button" id="vayu-reset">Reset</button>
        </div>
        <p id="vayu-active" class="vayu-active">All five winds are shown with their arrows. Press Start to follow a gentle breath, or focus one wind.</p>
        <p id="vayu-hint" class="breath-hint"></p>
        <p id="vayu-live" class="sr-only" aria-live="polite"></p>
        <p id="vayu-reduced-note" class="muted small" hidden>Reduced motion is on. Arrow paths and shapes stay still; the phase words, count, and highlighted winds still guide you.</p>
        <p class="muted small">${esc(VAYU_MAPPING_NOTE)}</p>
      </div>
    </section>

    <section class="panel pranayama-panel" aria-label="The five winds in detail">
      <div class="pranayama-head">
        <h2>The five winds in detail <span class="badge badge-traditional">Traditional / symbolic</span></h2>
        <p>
          Pancha means five and vayu means wind. Each card gives the traditional picture, a way the direction may
          feel, the breath cue used on this page, and a modern parallel with its research badge.
        </p>
        ${glossaryBar(["vayu", "prana", "nadi", "chakra", "subtle-body", "kumbhaka"], "Energy words on this page — open any word:")}
      </div>
      <div class="vayu-cards">${cards}</div>
      <p class="muted small">${esc(MERIDIAN_SHORT_LINE)} Meridians, nadis, chakras, and vayus are traditional maps, not measured anatomy. <a href="/channels.html#research-findings">Read the channel and chakra research notes</a>.</p>
    </section>

    <section class="panel" aria-label="Science beside the tradition">
      <div>
        <h2>Science beside the tradition <span class="badge badge-diff">Parallel, not proof</span></h2>
        <p class="small">
          Modern research cannot measure a wind or a channel. It can describe real processes that the traditional
          map points toward: breath mechanics, heart rate variability, the vagus nerve, interoception, and
          connective tissue. These notes sit beside the map to keep both views clear.
        </p>
        <div class="vayu-science-grid">${scienceCards}</div>
        <div class="vayu-limits">
          <p class="small"><strong>What research does not show</strong> <span class="badge badge-unproven">Not established as anatomy</span></p>
          <p class="small">${esc(VAYU_LIMITS_NOTE)}</p>
        </div>
        <p class="muted small"><strong>Sources:</strong> ${VAYU_SOURCES.map(esc).join("; ")}.</p>
        <p class="muted small">Fast or forceful breathing, long holds, and breath retention with strain are not part of this page. <a href="/breath.html">Read the full Breathwork guide</a> for slow-breathing research notes and safety.</p>
      </div>
    </section>

    <section class="panel" aria-label="Use the five winds in the app">
      <div>
        <h2>Use the five winds in the app</h2>
        <p class="small">The directional cue also appears in the guided-practice breath panel, so you can follow the wind of each breath phase while you hold a pose.</p>
        <ul class="plain small">
          <li><a href="/practice.html">Guided practice</a> — pose cards and the breath pacer side by side, with a live five-winds cue.</li>
          <li><a href="/breath.html">Breathwork guide</a> — slow paced breathing, pranayama cards, and the breath marker.</li>
          <li><a href="/journey.html">Energy journey</a> — how energy is pictured moving across a whole practice.</li>
          <li><a href="/tantra.html">Tantra guide</a> — mudras, bandhas, nadis, and the context-only Vajradhara notes.</li>
          <li><a href="/channels.html">Body &amp; channels</a> — nadis, meridians, and acupoints beside research notes.</li>
          <li><a href="/meditation.html">Guided meditation</a> — seated breath and attention practices.</li>
        </ul>
        <p class="small"><a href="/vayus.html?pattern=gentle&amp;focus=prana">Open the map focused on Prana</a> · <a href="/vayus.html?pattern=calm">Open a no-hold Calm pace</a></p>
      </div>
    </section>

    <footer>
      <p class="muted small">The Five Winds page presents the pancha vayus as a traditional / symbolic map, with peer-reviewed research placed beside it and its limits stated clearly. Open data: <a href="/data/vayus.json">vayus.json</a>. Educational tool only — not medical advice.</p>
    </footer>
  `;

  const svg = document.getElementById("vayu-diagram") as SVGSVGElement | null;
  if (svg) diagram = mountVayuDiagram(svg);
  cardEls = Array.from(document.querySelectorAll<HTMLElement>(".vayu-card"));

  document.querySelectorAll<HTMLButtonElement>("[data-vayu-pattern]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PATTERNS.find((x) => x.id === btn.dataset.vayuPattern);
      if (p) selectPattern(p);
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-vayu-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.vayuFocus ?? "all";
      setFocus(id === "all" ? "all" : (id as VayuId));
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-vayu-card-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.vayuCardFocus as VayuId | undefined;
      if (id) setFocus(id, true);
    });
  });
  document.getElementById("vayu-toggle")?.addEventListener("click", () => {
    if (!started) {
      started = true;
      elapsedMs = 0;
      playing = true;
      lastLive = "";
    } else {
      playing = !playing;
    }
    updateFrame();
  });
  document.getElementById("vayu-reset")?.addEventListener("click", resetGuide);
  reduced.addEventListener("change", () => {
    syncReducedUi();
    updateFrame();
  });

  // Initialize focus UI and the readout.
  document.querySelectorAll<HTMLButtonElement>("[data-vayu-focus]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.vayuFocus === focus));
  });
  syncReducedUi();
  updateFrame();

  let last = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min(80, Math.max(0, now - last));
    last = now;
    if (playing && started) {
      elapsedMs += dt;
      updateFrame();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

initGlossary();
render();
