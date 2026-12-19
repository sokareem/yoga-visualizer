import "./styles.css";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { SLOW_BREATHING_AUTONOMIC, SLOW_BREATHING_PHYSIOLOGY } from "./data/sources";
import { isSoundEnabled, playCue, setSoundEnabled, unlockAudio } from "./audio";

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

// A short seated breath meditation. No poses. Gentle traditional hold.
const PHASES: MedPhase[] = [
  {
    kind: "inhale",
    seconds: 4,
    label: "Breathe in",
    hint: "Let the breath come in softly through the nose. Let the belly and ribs widen.",
    announce: "Breathe in for 4 seconds.",
  },
  {
    kind: "hold-in",
    seconds: 2,
    label: "Hold gently",
    hint: "Stay soft at the top. Keep the hold short and easy. Breathe out sooner if you need to.",
    announce: "Hold gently for 2 seconds. Breathe out sooner if you need to.",
  },
  {
    kind: "exhale",
    seconds: 6,
    label: "Breathe out",
    hint: "Let the breath leave slowly and softly. Let the shoulders soften.",
    announce: "Breathe out for 6 seconds.",
  },
];

const CYCLE_MS = PHASES.reduce((sum, p) => sum + p.seconds * 1000, 0);
const DURATION_OPTIONS = [1, 3, 5];
const DEFAULT_MINUTES = 3;

function readInitialMinutes(): number {
  const raw = new URLSearchParams(window.location.search).get("minutes");
  const n = Number(raw);
  return DURATION_OPTIONS.includes(n) ? n : DEFAULT_MINUTES;
}

// ---------- State ----------

let sessionMinutes = readInitialMinutes();
let started = false;
let playing = false;
let complete = false;
let elapsedMs = 0;
let lastNow = performance.now();
let lastLive = "";
let soundOn = isSoundEnabled();
let lastAudioKey = "";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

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
  return Math.max(1, Math.round(sessionMs() / CYCLE_MS));
}

function phaseAt(ms: number): PhaseInfo {
  const p = CYCLE_MS > 0 ? ms % CYCLE_MS : 0;
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) {
    const phase = PHASES[i];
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
  const last = PHASES[PHASES.length - 1];
  return {
    phase: last,
    elapsedMs: last.seconds * 1000,
    durationMs: last.seconds * 1000,
    progress: 1,
    index: PHASES.length - 1,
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

// ---------- UI state ----------

function updatePlayUi(): void {
  const btn = document.getElementById("med-toggle");
  if (!btn) return;
  btn.textContent = complete ? "Restart" : playing ? "Pause" : started ? "Resume" : "Start";
}

function updateDurationUi(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-minutes]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(Number(btn.dataset.minutes) === sessionMinutes));
  });
  const cycles = totalCycles();
  setText(
    "med-duration-note",
    `${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"} · ${cycles} breath${cycles === 1 ? "" : "s"} · 4 in / 2 hold / 6 out`,
  );
}

function updateReducedNote(): void {
  const note = document.getElementById("med-reduced");
  if (note) note.hidden = !reduced.matches;
}

function updateFrame(): void {
  const orb = document.getElementById("med-orb") as HTMLElement | null;
  if (!orb) return;

  const totalMs = sessionMs();
  const cycles = totalCycles();
  const fill = document.getElementById("med-progress-fill");

  if (complete) {
    setText("med-phase", "Complete");
    setText("med-count", "✓");
    setText("med-hint", "Session complete. Rest as long as you like. Press Restart to sit again.");
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    if (fill) fill.style.width = "100%";
    setText("med-remaining", "0:00 left");
    setText("med-breaths", `Breath ${cycles} of ${cycles}`);
    announce("Session complete. Rest as long as you like.");
    return;
  }

  if (!started) {
    setText("med-phase", "Ready");
    setText("med-count", "—");
    setText(
      "med-hint",
      `Sit comfortably. Press Start when you are ready. About ${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"}: ${cycles} breath${cycles === 1 ? "" : "s"} at 4 in / 2 hold / 6 out. Breathe at your own pace.`,
    );
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    if (fill) fill.style.width = "0%";
    setText("med-remaining", `${formatClock(totalMs)} left`);
    setText("med-breaths", `Breath 0 of ${cycles}`);
    announce(`Ready. Guided meditation, ${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"}. Press Start when you are ready.`);
    return;
  }

  const info = phaseAt(elapsedMs);
  const ph = info.phase;
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));
  const kindClass = ph.kind === "inhale" ? "is-inhale" : ph.kind === "exhale" ? "is-exhale" : "is-hold";

  setText("med-phase", playing ? ph.label : "Paused");
  setText("med-count", String(remaining));
  setText("med-hint", playing ? ph.hint : "Paused. Press Resume to continue when you are ready.");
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
  const breathNo = Math.min(cycles, Math.floor(elapsedMs / CYCLE_MS) + 1);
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
  updateDurationUi();
  resetSession();
}

// ---------- Render ----------

function render(): void {
  const app = document.getElementById("app")!;
  const durationButtons = DURATION_OPTIONS.map(
    (m) =>
      `<button type="button" data-minutes="${m}" aria-pressed="${m === sessionMinutes}">${m} min</button>`,
  ).join("");

  app.innerHTML = `
    <a class="skip" href="#meditation-guide">Skip to guided meditation</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html" aria-current="page">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Guided Meditation — Sit and Follow the Breath</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        A short seated meditation with no poses. Sit comfortably, let the breath be gentle, and follow the
        circle, the words, or the crystal bowl chimes. The session uses a soft 4 in / 2 hold / 6 out rhythm.
        Holds are optional and short. Breathe at your own pace.
      </p>
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Breathe at your own pace. Breath holds are
      optional: keep them short and gentle and never force or strain. Breathe normally and stop if you feel dizzy,
      lightheaded, anxious, chest pressure, or short of breath. Talk to a doctor first if you are pregnant, have high
      or low blood pressure, a heart, breathing, eye, or seizure condition, or a history of fainting or panic.
      Fast breathing is not included.</p>
    </section>

    <section id="meditation-guide" class="breath-layout" aria-label="Guided meditation breath timer">
      <div class="diagram-panel breath-panel">
        <h2>Sit and follow the breath</h2>
        <p class="muted small">No poses. Find a seat or lie down. Let the breath move softly. Follow the circle, the words, or the chimes.</p>
        <div class="pattern-row meditation-duration" role="group" aria-label="Session length">${durationButtons}</div>
        <p id="med-duration-note" class="muted small pattern-note">${sessionMinutes} minute${sessionMinutes === 1 ? "" : "s"} · ${totalCycles()} breath${totalCycles() === 1 ? "" : "s"} · 4 in / 2 hold / 6 out</p>

        <div class="pacer-stage" aria-hidden="true">
          <div class="pacer-orb is-idle" id="med-orb"></div>
          <div class="pacer-readout">
            <div class="breath-phase" id="med-phase">Ready</div>
            <div class="breath-count" id="med-count">—</div>
          </div>
        </div>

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
      </div>

      <div class="explain-panel breath-side">
        <h2>Sit and settle</h2>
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
          <a href="/breath.html">Breathwork visual guide</a> ·
          <a href="/practice.html">Guided practice</a> ·
          <a href="/journey.html">Energy journey</a> ·
          <a href="/poses.html">Pose cards</a> ·
          <a href="/">Pose table</a> ·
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

  reduced.addEventListener("change", () => {
    updateReducedNote();
    updateFrame();
  });

  updateDurationUi();
  updateReducedNote();
  resetSession();
  lastNow = performance.now();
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

render();
