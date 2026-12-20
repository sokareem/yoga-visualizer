import "./styles.css";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY } from "./data/sources";
import { isSoundEnabled, playCue, setSoundEnabled, unlockAudio } from "./audio";
import { glossaryBar, initGlossary } from "./glossaryUI";
import type { MeditationId } from "./data/types";
import {
  MEDITATION_BREATHS,
  MEDITATION_BY_ID,
  MEDITATION_DURATIONS,
  MEDITATION_HONESTY_LABELS,
  MEDITATION_NOTE,
  MEDITATION_SAFETY_NOTE,
  MEDITATIONS,
  type MeditationPractice,
  type MeditationStage,
} from "./data/meditations";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type MedPhaseKind = "inhale" | "hold-in" | "exhale";

interface MedPhase {
  kind: MedPhaseKind;
  seconds: number;
  label: string;
  hint: string;
  announce: string;
}

const KIND_HINTS: Record<MedPhaseKind, { label: string; hint: string; verb: string }> = {
  inhale: {
    label: "Breathe in",
    hint: "Let the breath come in softly through the nose. Let the belly and ribs widen.",
    verb: "Breathe in",
  },
  "hold-in": {
    label: "Hold gently",
    hint: "Stay soft at the top. Keep the hold short and easy. Breathe out sooner if you need to.",
    verb: "Hold gently",
  },
  exhale: {
    label: "Breathe out",
    hint: "Let the breath leave slowly and softly. Let the shoulders soften.",
    verb: "Breathe out",
  },
};

const DURATION_OPTIONS = MEDITATION_DURATIONS;
const DEFAULT_MINUTES = 3;
const DEFAULT_PRACTICE: MeditationId = "settle-breath";

function readUrl(): { practice: MeditationId; minutes: number } {
  const p = new URLSearchParams(window.location.search);
  const rawPractice = p.get("practice") ?? "";
  const practice = MEDITATION_BY_ID.has(rawPractice as MeditationId)
    ? (rawPractice as MeditationId)
    : DEFAULT_PRACTICE;
  const n = Number(p.get("minutes"));
  const minutes = DURATION_OPTIONS.includes(n) ? n : DEFAULT_MINUTES;
  return { practice, minutes };
}

const initial = readUrl();

// ---------- State ----------

let practiceId: MeditationId = initial.practice;
let sessionMinutes = initial.minutes;
let started = false;
let playing = false;
let complete = false;
let elapsedMs = 0;
let lastNow = performance.now();
let lastLive = "";
let lastStageKey = "";
let soundOn = isSoundEnabled();
let lastAudioKey = "";
let loopStarted = false;
let reducedBound = false;
let pendingFocus: string | null = null;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Practice helpers ----------

function currentMeditation(): MeditationPractice {
  return MEDITATION_BY_ID.get(practiceId) ?? MEDITATIONS[0];
}

function currentPhases(): MedPhase[] {
  const med = currentMeditation();
  return MEDITATION_BREATHS[med.breath].phases.map((ph) => {
    const kind: MedPhaseKind = ph.kind === "inhale" ? "inhale" : ph.kind === "exhale" ? "exhale" : "hold-in";
    const info = KIND_HINTS[kind];
    return {
      kind,
      seconds: ph.seconds,
      label: info.label,
      hint: info.hint,
      announce: `${info.verb} for ${ph.seconds} seconds.${kind === "hold-in" ? " Breathe out sooner if you need to." : ""}`,
    };
  });
}

function cycleMs(): number {
  return currentPhases().reduce((sum, p) => sum + p.seconds * 1000, 0);
}

function patternShort(): string {
  return MEDITATION_BREATHS[currentMeditation().breath].shortLabel;
}

function writeUrl(): void {
  const p = new URLSearchParams();
  p.set("practice", practiceId);
  p.set("minutes", String(sessionMinutes));
  try {
    window.history.replaceState(null, "", `${window.location.pathname}?${p.toString()}`);
  } catch {
    /* ignore URL update failures */
  }
}

// ---------- Timing ----------

const smooth = (t: number): number => t * t * (3 - 2 * t);

interface PhaseInfo {
  phase: MedPhase;
  elapsedMs: number;
  durationMs: number;
  progress: number;
  index: number;
}

function sessionMs(): number {
  return sessionMinutes * 60_000;
}

function totalCycles(): number {
  return Math.max(1, Math.round(sessionMs() / Math.max(1, cycleMs())));
}

function phaseAt(ms: number): PhaseInfo {
  const phases = currentPhases();
  const cycle = phases.reduce((sum, p) => sum + p.seconds * 1000, 0);
  const p = cycle > 0 ? ms % cycle : 0;
  let acc = 0;
  for (let i = 0; i < phases.length; i++) {
    const phase = phases[i];
    const dur = phase.seconds * 1000;
    if (p < acc + dur) {
      return {
        phase,
        elapsedMs: p - acc,
        durationMs: dur,
        progress: dur > 0 ? (p - acc) / dur : 1,
        index: i,
      };
    }
    acc += dur;
  }
  const last = phases[phases.length - 1];
  return {
    phase: last,
    elapsedMs: last.seconds * 1000,
    durationMs: last.seconds * 1000,
    progress: 1,
    index: phases.length - 1,
  };
}

interface StageInfo {
  index: number;
  count: number;
  stage: MeditationStage;
  startMs: number;
  endMs: number;
  remainingMs: number;
  durationMs: number;
}

function stageBounds(): { startMs: number; endMs: number }[] {
  const med = currentMeditation();
  const total = sessionMs();
  const out: { startMs: number; endMs: number }[] = [];
  let acc = 0;
  med.stages.forEach((st, i) => {
    const start = acc;
    const end = i === med.stages.length - 1 ? 1 : acc + st.share;
    out.push({ startMs: start * total, endMs: end * total });
    acc = end;
  });
  return out;
}

function stageAt(ms: number): StageInfo {
  const med = currentMeditation();
  const bounds = stageBounds();
  let idx = med.stages.length - 1;
  for (let i = 0; i < bounds.length; i++) {
    if (ms < bounds[i].endMs) {
      idx = i;
      break;
    }
  }
  const b = bounds[idx];
  return {
    index: idx,
    count: med.stages.length,
    stage: med.stages[idx],
    startMs: b.startMs,
    endMs: b.endMs,
    remainingMs: Math.max(0, b.endMs - Math.max(ms, b.startMs)),
    durationMs: Math.max(1, b.endMs - b.startMs),
  };
}

function audioKey(info: PhaseInfo): string {
  return `${info.index}|${info.phase.kind}|${info.phase.label}`;
}

function maybePlayPhaseCue(): void {
  if (!playing || complete) return;
  const info = phaseAt(elapsedMs);
  const key = audioKey(info);
  if (key === lastAudioKey) return;
  lastAudioKey = key;
  playCue(info.phase.kind);
}

function cueCurrentPhase(): void {
  if (!soundOn) return;
  unlockAudio();
  const info = phaseAt(elapsedMs);
  playCue(info.phase.kind);
  lastAudioKey = audioKey(info);
}

function formatClock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function announce(text: string): void {
  if (text === lastLive) return;
  lastLive = text;
  const el = document.getElementById("med-live");
  if (el) el.textContent = text;
}

function announceStage(text: string): void {
  const el = document.getElementById("med-stage-live");
  if (el && el.textContent !== text) el.textContent = text;
}

// ---------- UI state ----------

function updatePlayUi(): void {
  const btn = document.getElementById("med-toggle");
  if (!btn) return;
  btn.textContent = complete ? "Restart" : playing ? "Pause" : started ? "Resume" : "Start";
}

function durationNoteText(): string {
  const med = currentMeditation();
  const breath = MEDITATION_BREATHS[med.breath];
  const cycles = totalCycles();
  return `${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"} · ${cycles} breath${cycles === 1 ? "" : "s"} · ${breath.shortLabel} (${breath.label})`;
}

function updateDurationUi(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-minutes]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(Number(btn.dataset.minutes) === sessionMinutes));
  });
  setText("med-duration-note", durationNoteText());
}

function updateReducedNote(): void {
  const note = document.getElementById("med-reduced");
  if (note) note.hidden = !reduced.matches;
}

function highlightStage(index: number): void {
  document.querySelectorAll<HTMLElement>("#med-stage-list li[data-stage-index]").forEach((li) => {
    li.classList.toggle("is-active", Number(li.dataset.stageIndex) === index);
  });
}

function stageLabel(st: StageInfo): string {
  return `Stage ${st.index + 1} of ${st.count}: ${st.stage.name}`;
}

function updateFrame(): void {
  const orb = document.getElementById("med-orb") as HTMLElement | null;
  if (!orb) return;

  const med = currentMeditation();
  const totalMs = sessionMs();
  const cycles = totalCycles();
  const cycle = Math.max(1, cycleMs());
  const fill = document.getElementById("med-progress-fill");

  if (complete) {
    const lastIdx = med.stages.length - 1;
    setText("med-phase", "Complete");
    setText("med-count", "✓");
    setText("med-hint", "Session complete. Rest as long as you like. Press Restart to sit again.");
    setText("med-stage-name", "Session complete");
    setText("med-stage-text", "Rest as long as you like. Press Restart to sit again.");
    setText("med-stage-remaining", `${esc(med.stages[lastIdx]?.name ?? "Return")} finished`);
    highlightStage(lastIdx);
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    if (fill) fill.style.width = "100%";
    setText("med-remaining", "0:00 left");
    setText("med-breaths", `Breath ${cycles} of ${cycles}`);
    announce("Session complete. Rest as long as you like.");
    if (lastStageKey !== "complete") {
      lastStageKey = "complete";
      announceStage("Session complete. Rest as long as you like.");
    }
    return;
  }

  if (!started) {
    const stg = stageAt(0);
    setText("med-phase", "Ready");
    setText("med-count", "—");
    setText(
      "med-hint",
      `Sit comfortably. Press Start when you are ready. About ${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"}: ${cycles} breath${cycles === 1 ? "" : "s"} at ${MEDITATION_BREATHS[med.breath].shortLabel}. Breathe at your own pace.`,
    );
    setText("med-stage-name", stageLabel(stg));
    setText("med-stage-text", stg.stage.text);
    setText("med-stage-remaining", `${formatClock(stg.durationMs)} in this stage`);
    highlightStage(0);
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    if (fill) fill.style.width = "0%";
    setText("med-remaining", `${formatClock(totalMs)} left`);
    setText("med-breaths", `Breath 0 of ${cycles}`);
    announce(
      `Ready. ${med.title}. ${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"}. Press Start when you are ready.`,
    );
    return;
  }

  const info = phaseAt(elapsedMs);
  const ph = info.phase;
  const stg = stageAt(elapsedMs);
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));
  const kindClass = ph.kind === "inhale" ? "is-inhale" : ph.kind === "exhale" ? "is-exhale" : "is-hold";

  setText("med-phase", playing ? ph.label : "Paused");
  setText("med-count", String(remaining));
  setText("med-hint", playing ? ph.hint : "Paused. Press Resume to continue when you are ready.");
  setText("med-stage-name", stageLabel(stg));
  setText("med-stage-text", stg.stage.text);
  setText("med-stage-remaining", `${formatClock(stg.remainingMs)} in this stage`);
  highlightStage(stg.index);

  const stageKey = `${med.id}:${stg.index}`;
  if (playing && stageKey !== lastStageKey) {
    lastStageKey = stageKey;
    announceStage(`${stageLabel(stg)}. ${stg.stage.text}`);
  }

  orb.className = `pacer-orb ${kindClass}`;

  if (!reduced.matches) {
    const eased = smooth(info.progress);
    let scale = 1;
    if (ph.kind === "inhale") scale = 0.64 + 0.36 * eased;
    else if (ph.kind === "hold-in") scale = 1;
    else scale = 1 - 0.36 * eased;
    orb.style.setProperty("--pacer-scale", scale.toFixed(3));
  }

  if (fill) fill.style.width = `${Math.min(100, (elapsedMs / totalMs) * 100)}%`;
  setText("med-remaining", `${formatClock(Math.max(0, totalMs - elapsedMs))} left`);
  const breathNo = Math.min(cycles, Math.floor(elapsedMs / cycle) + 1);
  setText("med-breaths", `Breath ${breathNo} of ${cycles}`);
  announce(playing ? ph.announce : "Paused. Press Resume to continue when you are ready.");
}

// ---------- Controls ----------

function resetSession(): void {
  started = false;
  playing = false;
  complete = false;
  elapsedMs = 0;
  lastNow = performance.now();
  lastLive = "";
  lastAudioKey = "";
  lastStageKey = "";
  announceStage("");
  updatePlayUi();
  updateFrame();
}

function toggleSession(): void {
  if (complete) {
    resetSession();
  }
  if (!started) {
    started = true;
    playing = true;
    elapsedMs = 0;
    lastNow = performance.now();
    lastAudioKey = "";
    lastStageKey = "";
    cueCurrentPhase();
  } else {
    playing = !playing;
    if (playing) {
      lastNow = performance.now();
      lastAudioKey = "";
      cueCurrentPhase();
    } else {
      lastAudioKey = "";
    }
  }
  updatePlayUi();
  updateFrame();
}

function selectMinutes(minutes: number): void {
  if (!DURATION_OPTIONS.includes(minutes)) return;
  sessionMinutes = minutes;
  pendingFocus = `[data-minutes="${minutes}"]`;
  writeUrl();
  render();
}

function selectPractice(id: string): void {
  if (!MEDITATION_BY_ID.has(id as MeditationId) || id === practiceId) return;
  practiceId = id as MeditationId;
  pendingFocus = "#med-practice";
  writeUrl();
  render();
}

// ---------- Render ----------

function practiceOptions(): string {
  return MEDITATIONS.map(
    (m) => `<option value="${esc(m.id)}"${m.id === practiceId ? " selected" : ""}>${esc(m.title)} — ${esc(m.short)}</option>`,
  ).join("");
}

function render(): void {
  const app = document.getElementById("app")!;
  const med = currentMeditation();
  const breath = MEDITATION_BREATHS[med.breath];
  const honestyClass = med.honesty === "traditional-symbolic" ? "badge-traditional" : "badge-diff";
  const durationButtons = DURATION_OPTIONS.map(
    (m) => `<button type="button" data-minutes="${m}" aria-pressed="${m === sessionMinutes}">${m} min</button>`,
  ).join("");
  const bounds = stageBounds();
  const stageItems = med.stages
    .map((st, i) => {
      const dur = bounds[i].endMs - bounds[i].startMs;
      return `<li data-stage-index="${i}">
        <strong>${esc(st.name)}</strong> <span class="muted small">${formatClock(dur)}</span>
        <div class="muted small">${esc(st.text)}</div>
      </li>`;
    })
    .join("");

  app.innerHTML = `
    <a class="skip" href="#meditation-guide">Skip to guided meditation</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html" aria-current="page">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Guided Meditation — Sit and Follow the Breath</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        ${MEDITATIONS.length} guided seated meditations with no poses. Choose a practice and a length from
        ${DURATION_OPTIONS[0]} to ${DURATION_OPTIONS[DURATION_OPTIONS.length - 1]} minutes. Each practice has its own
        slow breath pattern and short stage script. Sit comfortably, let the breath be gentle, and follow the
        circle, the words, or the crystal bowl chimes. Holds are optional and short. Breathe at your own pace.
      </p>
      ${glossaryBar(["prana", "kumbhaka", "chakra"], "Energy words on this page — open any word:")}
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> ${esc(MEDITATION_SAFETY_NOTE)} Fast breathing is not included.</p>
    </section>

    <section id="meditation-guide" class="breath-layout" aria-label="Guided meditation breath timer">
      <div class="diagram-panel breath-panel">
        <h2>${esc(med.title)}</h2>
        <p class="muted small">${esc(med.summary)}</p>
        <div class="med-practice-row">
          <label for="med-practice" class="find-label">Guided meditation</label>
          <select id="med-practice">${practiceOptions()}</select>
        </div>
        <p class="muted small" id="med-practice-meta">
          <span class="badge ${honestyClass}">${esc(MEDITATION_HONESTY_LABELS[med.honesty])}</span>
          · ${esc(breath.name)} · ${esc(breath.shortLabel)} (${esc(breath.label)})
        </p>
        <div class="pattern-row meditation-duration" role="group" aria-label="Session length">${durationButtons}</div>
        <p id="med-duration-note" class="muted small pattern-note">${esc(durationNoteText())}</p>

        <div class="pacer-stage" aria-hidden="true">
          <div class="pacer-orb is-idle" id="med-orb"></div>
          <div class="pacer-readout">
            <div class="breath-phase" id="med-phase">Ready</div>
            <div class="breath-count" id="med-count">—</div>
          </div>
        </div>

        <div class="med-stage-card">
          <p class="small muted" id="med-stage-name"></p>
          <p class="small" id="med-stage-text"></p>
          <p class="small muted" id="med-stage-remaining"></p>
        </div>
        <p id="med-stage-live" class="sr-only" aria-live="polite"></p>

        <div class="meditation-progress">
          <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="med-progress-fill"></div></div>
          <div class="meditation-stats">
            <span id="med-remaining">${formatClock(sessionMs())} left</span>
            <span id="med-breaths">Breath 0 of ${totalCycles()}</span>
          </div>
        </div>

        <div class="breath-controls">
          <button type="button" id="med-toggle">Start</button>
          <button type="button" id="med-reset">Reset</button>
        </div>
        <div class="sound-row">
          <label class="sound-toggle"><input type="checkbox" id="med-sound-toggle"${soundOn ? " checked" : ""} /> <span>Sound cues</span></label>
          <button type="button" id="med-sound-test" class="small-btn">Test chime</button>
        </div>
        <p class="muted small sound-legend">Crystal bowl chimes: Breathe in = bright bowl · Hold = soft short bowl · Breathe out = low, long bowl · Session complete = three rising bowls. Turn Sound cues off to mute.</p>
        <p id="med-hint" class="breath-hint">Press Start when you are ready. Breathe at your own pace.</p>
        <p id="med-live" class="sr-only" aria-live="polite"></p>
        <p id="med-reduced" class="muted small" hidden>
          Reduced motion is on. The circle stays still; follow the words, the count, and the chimes instead.
        </p>

        <h3>Stages for ${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"}</h3>
        <ol class="med-stage-list" id="med-stage-list" aria-label="Session stages">
          ${stageItems}
        </ol>
      </div>

      <div class="explain-panel breath-side">
        <h2>About this practice <span class="badge ${honestyClass}">${esc(MEDITATION_HONESTY_LABELS[med.honesty])}</span></h2>
        <p class="small">${esc(med.summary)}</p>
        <p class="small"><strong>Honest limit:</strong> ${esc(med.contextNote)}</p>
        <p class="small muted"><strong>Research note:</strong> ${esc(med.researchNote)}</p>
        <p class="small muted"><strong>Safety:</strong> ${esc(med.safetyNote)}</p>
        <p class="small muted"><strong>Breath pattern:</strong> ${esc(breath.name)} (${esc(breath.shortLabel)}, ${esc(breath.label)}). ${esc(breath.description)}</p>

        <h3>Sit and settle</h3>
        <ul class="plain small">
          <li>Sit on a chair or cushion, or lie down. Let the back be easy and long.</li>
          <li>Let the shoulders, jaw, and belly soften.</li>
          <li>Close the eyes or lower the gaze. Listen for the chimes if that is easier.</li>
          <li>Follow the breath only as much as feels comfortable. The circle is a guide, not a target.</li>
          <li>At the end, sit quietly for a moment. Press Restart to sit again.</li>
        </ul>

        <h3>Energy and the breath <span class="badge badge-traditional">Traditional / symbolic</span></h3>
        <p class="small">
          In yogic tradition, prana is pictured moving with the breath along the central channel. Energy is
          pictured rising on the inhale, resting during a gentle hold, and settling on the exhale. This is a
          traditional symbolic map, not a measured finding. The circle follows the same breath cycle.
        </p>
        <p class="muted small">
          Slow breathing at about 6 breaths a minute is linked with higher heart rate variability in lab studies.
          Evidence for specific pranayama techniques and holds is more limited. This session is a practice aid,
          not a treatment. Sources: ${esc(SLOW_BREATHING_AUTONOMIC)}; ${esc(SLOW_BREATHING_PHYSIOLOGY)}.
        </p>

        <h3>If the breath feels hard</h3>
        <ul class="plain small">
          <li>Breathe at your own pace. Matching the circle is optional.</li>
          <li>Listen for the chimes: bright bowl for breathe in, soft short bowl for a hold, low long bowl for breathe out.</li>
          <li>Skip the hold and breathe out sooner if it feels like strain. Never force a breath.</li>
          <li>Press Pause at any time and return to normal breathing if you feel uncomfortable.</li>
        </ul>

        <p class="small">
          <a href="/find.html">Find a practice</a> ·
          <a href="/breath.html">Breathwork visual guide</a> ·
          <a href="/practice.html">Guided practice</a> ·
          <a href="/journey.html">Energy journey</a> ·
          <a href="/poses.html">Pose cards</a> ·
          <a href="/">Pose table</a> ·
          <a href="/vitals.html">Vitals check</a> ·
          <a href="/channels.html">Body &amp; channels</a>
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
        <p class="small muted">${esc(MEDITATION_NOTE)}</p>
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
        Yoga posture practice, pranayama, nadis, chakras, and the idea of channels that carry energy come from Indian traditions.
        Meridian and acupoint theory comes from Chinese medicine. We credit both openly and do not claim to represent
        any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). This is a non-commercial, open-benefit project.</p>
    </footer>
  `;

  document.querySelectorAll<HTMLButtonElement>("[data-minutes]").forEach((btn) => {
    btn.addEventListener("click", () => selectMinutes(Number(btn.dataset.minutes)));
  });
  const practiceSelect = document.getElementById("med-practice") as HTMLSelectElement | null;
  if (practiceSelect) {
    practiceSelect.addEventListener("change", () => selectPractice(practiceSelect.value));
  }

  document.getElementById("med-toggle")!.addEventListener("click", toggleSession);
  document.getElementById("med-reset")!.addEventListener("click", resetSession);

  const soundToggle = document.getElementById("med-sound-toggle") as HTMLInputElement | null;
  if (soundToggle) {
    soundToggle.checked = soundOn;
    soundToggle.addEventListener("change", () => {
      soundOn = soundToggle.checked;
      setSoundEnabled(soundOn);
      if (soundOn) {
        unlockAudio();
        if (!complete) lastAudioKey = "";
      } else {
        lastAudioKey = "";
      }
    });
  }
  document.getElementById("med-sound-test")?.addEventListener("click", () => {
    if (!soundOn) return;
    unlockAudio();
    playCue("test");
  });

  if (!reducedBound) {
    reducedBound = true;
    reduced.addEventListener("change", () => {
      updateReducedNote();
      updateFrame();
    });
  }

  updateDurationUi();
  updateReducedNote();
  resetSession();
  if (pendingFocus) {
    const target = document.querySelector<HTMLElement>(pendingFocus);
    pendingFocus = null;
    if (target) target.focus();
  }
  lastNow = performance.now();
  if (!loopStarted) {
    loopStarted = true;
    requestAnimationFrame(function loop(now: number) {
      const dt = Math.min(now - lastNow, 100);
      lastNow = now;
      if (playing && !complete) {
        elapsedMs += dt;
        if (elapsedMs >= sessionMs()) {
          elapsedMs = sessionMs();
          complete = true;
          playing = false;
          lastAudioKey = "complete";
          playCue("complete");
          updatePlayUi();
        }
      }
      maybePlayPhaseCue();
      updateFrame();
      requestAnimationFrame(loop);
    });
  }
}

initGlossary();
render();
