import "./styles.css";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import {
  PRACTICE_SEQUENCES,
  STYLE_ORDER,
  STYLE_LABELS,
  STYLE_NOTES,
  KUNDALINI_UNAVAILABLE_NOTE,
} from "./data/sequences";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import type { CenterId, Pose, PoseImage, PracticeSequence, Style } from "./data/types";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const poseById = new Map(POSES.map((p) => [p.id, p]));
const centerById = new Map(CENTERS.map((c) => [c.id, c]));
const patternById = new Map(BREATH_PATTERNS.map((p) => [p.id, p]));

const centerColor = (id: CenterId): string => `hsl(${centerById.get(id)?.hue ?? 0} 75% 55%)`;

const LICENSE_LABEL: Record<NonNullable<PoseImage["license"]>, string> = {
  cc0: "CC0 (public domain dedication)",
  "public-domain": "Public Domain Mark",
  "cc-by": "CC BY",
  "cc-by-sa": "CC BY-SA",
  own: "Project illustration (own work)",
};

const DEFAULT_SPINE = { crown: [0.5, 0.14] as [number, number], base: [0.5, 0.78] as [number, number] };

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function drawOverlay(svg: SVGSVGElement, pose: Pose, W: number, H: number): void {
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.replaceChildren();

  const scoreByCenter = new Map(pose.energyCenters.map((ec) => [ec.center, ec.activationScore]));
  const { crown, base } = pose.image.spine ?? DEFAULT_SPINE;
  const at = (t: number): [number, number] => [
    (base[0] + (crown[0] - base[0]) * t) * W,
    (base[1] + (crown[1] - base[1]) * t) * H,
  ];
  const unit = Math.min(W, H);

  svg.appendChild(
    svgEl("line", {
      x1: base[0] * W,
      y1: base[1] * H,
      x2: crown[0] * W,
      y2: crown[1] * H,
      stroke: "rgba(255,255,255,0.55)",
      "stroke-width": Math.max(1, unit * 0.004),
      "stroke-dasharray": `${unit * 0.012} ${unit * 0.012}`,
    }),
  );

  const activeDesc: string[] = [];
  const inactiveDesc: string[] = [];
  for (const c of CENTERS) {
    const score = scoreByCenter.get(c.id) ?? 0;
    const [x, y] = at(c.spineAnchor);
    const color = `hsl(${c.hue} 75% 55%)`;
    const g = svgEl("g", {});
    const title = svgEl("title", {});
    title.textContent = `${c.english} (${c.sanskrit}): ${
      score > 0 ? score.toFixed(2) + " activation" : "not active"
    } — traditional / symbolic`;
    g.appendChild(title);

    if (score > 0) {
      activeDesc.push(`${c.english} ${score.toFixed(2)}`);
      const coreR = unit * (0.014 + 0.03 * score);
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: coreR * (1.7 + 0.9 * score),
          fill: color, opacity: 0.16 + 0.2 * score,
        }),
      );
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: coreR, fill: color, opacity: 0.95,
          stroke: "rgba(255,255,255,0.9)", "stroke-width": Math.max(1.2, unit * 0.003),
        }),
      );
    } else {
      inactiveDesc.push(c.english);
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: Math.max(3, unit * 0.008),
          fill: "none", stroke: color, opacity: 0.55,
          "stroke-width": Math.max(1.2, unit * 0.003),
          "stroke-dasharray": `${unit * 0.008} ${unit * 0.008}`,
        }),
      );
    }
    svg.appendChild(g);
  }

  svg.setAttribute(
    "aria-label",
    `Energy center overlay for ${pose.names.english}. Active: ${activeDesc.join(", ") || "none"}. ` +
      `Not active: ${inactiveDesc.join(", ") || "none"}. Energy flow: ${pose.energyFlow.name}. ` +
      `${pose.energyFlow.description} Energy scores and flow are traditional and symbolic, not measured.`,
  );
}

function renderCredit(pose: Pose): string {
  const img = pose.image;
  const label = img.license === "own" ? "Illustration" : "Photo";
  const creator = img.sourceUrl
    ? `<a href="${esc(img.sourceUrl)}" rel="noopener noreferrer">${esc(img.creator)}</a>`
    : esc(img.creator);
  const license = img.licenseUrl
    ? `<a href="${esc(img.licenseUrl)}" rel="noopener noreferrer">${esc(LICENSE_LABEL[img.license])}</a>`
    : esc(LICENSE_LABEL[img.license]);
  const changes = img.changes ? ` · ${esc(img.changes)}` : "";
  return `${label}: ${creator} · ${license}${changes}`;
}

function holdText(pose: Pose, breaths: number): string {
  const total = breaths * (pose.breathCue.inhaleSeconds + pose.breathCue.exhaleSeconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  const human = mins > 0 ? `${mins} min${secs ? ` ${secs} s` : ""}` : `${total} s`;
  return `${breaths} slow breaths (about ${human} with this pose's breath cue)`;
}

function renderSlide(pose: Pose, index: number, total: number, suggestedBreaths: number): string {
  const pat = patternById.get(pose.breathCue.pattern);
  const centers = pose.energyCenters
    .map((ec) => {
      const def = centerById.get(ec.center);
      return `<li class="center-row">
        <span class="swatch" style="background:${centerColor(ec.center)}" aria-hidden="true"></span>
        <span class="center-name">${esc(def?.english ?? ec.center)} <em>(${esc(ec.center)})</em></span>
        <span class="score">${ec.activationScore.toFixed(2)}</span>
      </li>`;
    })
    .join("");

  return `
    <article class="pose-slide" data-index="${index}" aria-roledescription="slide" aria-label="${index + 1} of ${total}: ${esc(pose.names.english)}">
      <div class="slide-grid">
        <figure class="slide-figure">
          <div class="pose-visual">
            <img class="pose-photo" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" draggable="false" />
            <svg class="overlay" role="img" aria-label="Energy center overlay for ${esc(pose.names.english)}"></svg>
          </div>
          <figcaption class="photo-credit">${renderCredit(pose)}</figcaption>
        </figure>
        <div class="slide-body">
          <div class="pose-head">
            <h2>${esc(pose.names.english)} <span class="sanskrit">${esc(pose.names.sanskrit)}</span></h2>
            <div class="tags">
              ${pose.styles.map((s) => `<span class="badge badge-style">${esc(s)}</span>`).join("")}
              <span class="badge badge-diff">${esc(pose.difficulty)}</span>
            </div>
          </div>
          <div class="flow-box">
            <h3>Energy flow <span class="badge badge-traditional">Traditional / symbolic</span></h3>
            <p class="small"><strong>${esc(pose.energyFlow.name)}</strong> — ${esc(pose.energyFlow.description)}</p>
          </div>
          <p class="small"><strong>Breath cue:</strong> ${esc(pat?.name ?? pose.breathCue.pattern)} · ${pose.breathCue.inhaleSeconds}s in / ${pose.breathCue.exhaleSeconds}s out. ${esc(pose.breathCue.instruction)}</p>
          <p class="small"><strong>Suggested hold:</strong> ${esc(holdText(pose, suggestedBreaths))}, if comfortable. Swipe or press Next when you are ready.</p>
          <h3>Active energy points <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <ul class="centers">${centers}</ul>
          <h3>Modifications</h3>
          <ul class="plain small modifications-list">${pose.modifications.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          <details class="small slide-details">
            <summary>Common mistakes</summary>
            <ul class="plain">${pose.commonMistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
          <p class="muted small">
            Energy points, flow, channels, and emotions are traditional / symbolic, not measured.
            <a href="/poses.html#pose-${esc(pose.id)}">Open the full pose card</a> for channels, emotions, and research notes.
          </p>
        </div>
      </div>
    </article>`;
}

// ---------- State ----------

let activeStyle: Style = "hatha";
let activeSequence: PracticeSequence | null = null;
let slidePoses: Pose[] = [];
let slideIndex = 0;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Breath timer (follows the current pose) ----------

let currentPose: Pose | null = null;
let pacerStarted = false;
let pacerPlaying = false;
let pacerElapsedMs = 0;
let pacerLastNow = performance.now();
let pacerLastLive = "";

const smooth = (t: number): number => t * t * (3 - 2 * t);

interface PaceInfo {
  kind: "inhale" | "exhale";
  elapsedMs: number;
  durationMs: number;
  progress: number;
}

function paceInfo(inhaleSec: number, exhaleSec: number): PaceInfo {
  const inhaleMs = inhaleSec * 1000;
  const exhaleMs = exhaleSec * 1000;
  const p = pacerElapsedMs % (inhaleMs + exhaleMs);
  if (p < inhaleMs) {
    return { kind: "inhale", elapsedMs: p, durationMs: inhaleMs, progress: p / inhaleMs };
  }
  return { kind: "exhale", elapsedMs: p - inhaleMs, durationMs: exhaleMs, progress: (p - inhaleMs) / exhaleMs };
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function announcePacer(text: string): void {
  if (text === pacerLastLive) return;
  pacerLastLive = text;
  setText("pp-live", text);
}

function updatePacerToggleUi(): void {
  const btn = document.getElementById("pp-toggle");
  if (btn) btn.textContent = pacerPlaying ? "Pause" : pacerStarted ? "Resume" : "Start";
}

function updatePacerFrame(): void {
  const orb = document.getElementById("pp-orb") as HTMLElement | null;
  if (!orb || !currentPose) return;
  const { inhaleSeconds, exhaleSeconds } = currentPose.breathCue;

  if (!pacerStarted) {
    setText("pp-phase", "Ready");
    setText("pp-count", "—");
    setText("pp-hint", `Ready: ${inhaleSeconds}s in / ${exhaleSeconds}s out. Press Start when you are ready. Breathe at your own pace.`);
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    announcePacer(`Ready for ${currentPose.names.english}. ${inhaleSeconds} seconds in, ${exhaleSeconds} seconds out.`);
    return;
  }

  const info = paceInfo(inhaleSeconds, exhaleSeconds);
  const isIn = info.kind === "inhale";
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));

  setText("pp-phase", pacerPlaying ? (isIn ? "Breathe in" : "Breathe out") : "Paused");
  setText("pp-count", String(remaining));
  setText(
    "pp-hint",
    pacerPlaying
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
  }

  announcePacer(
    pacerPlaying
      ? isIn
        ? `Breathe in for ${inhaleSeconds} seconds.`
        : `Breathe out for ${exhaleSeconds} seconds.`
      : "Paused. Press Resume to continue.",
  );
}

function syncPacerToPose(pose: Pose): void {
  currentPose = pose;
  const pat = patternById.get(pose.breathCue.pattern);
  setText("pp-note", `${pat?.name ?? "Breath"} · ${pose.breathCue.instruction}`);
  const link = document.getElementById("pp-open-breath") as HTMLAnchorElement | null;
  if (link) link.href = `/breath.html?in=${pose.breathCue.inhaleSeconds}&out=${pose.breathCue.exhaleSeconds}`;
  updatePacerToggleUi();
  updatePacerFrame();
}

function resetPracticePacer(): void {
  pacerStarted = false;
  pacerPlaying = false;
  pacerElapsedMs = 0;
  pacerLastLive = "";
  pacerLastNow = performance.now();
  updatePacerToggleUi();
  updatePacerFrame();
}

function togglePracticePacer(): void {
  if (!currentPose) return;
  if (!pacerStarted) {
    pacerStarted = true;
    pacerElapsedMs = 0;
  }
  pacerPlaying = !pacerPlaying;
  if (pacerPlaying) pacerLastNow = performance.now();
  updatePacerToggleUi();
  updatePacerFrame();
}

function updatePracticeReducedNote(): void {
  const note = document.getElementById("pp-reduced");
  if (note) note.hidden = !reduced.matches;
}

// ---------- Slides (swipe, buttons, keyboard) ----------

function applySlideTransform(offsetPx = 0): void {
  const track = document.getElementById("slide-track");
  if (!track) return;
  track.style.transform = `translate3d(calc(${-slideIndex * 100}% + ${offsetPx}px), 0, 0)`;
}

function updateSlideUi(): void {
  const slides = [...document.querySelectorAll<HTMLElement>(".pose-slide")];
  slides.forEach((s, i) => {
    const active = i === slideIndex;
    s.classList.toggle("is-active", active);
    s.setAttribute("aria-hidden", String(!active));
    s.toggleAttribute("inert", !active);
  });

  const total = slidePoses.length;
  setText("seq-count", `Pose ${slideIndex + 1} of ${total}`);
  const fill = document.getElementById("seq-progress-fill");
  if (fill) fill.style.width = `${total ? ((slideIndex + 1) / total) * 100 : 0}%`;

  const prev = document.getElementById("prev-pose") as HTMLButtonElement | null;
  const next = document.getElementById("next-pose") as HTMLButtonElement | null;
  if (prev) prev.disabled = slideIndex === 0;
  if (next) next.disabled = slideIndex === total - 1;

  document.querySelectorAll<HTMLButtonElement>(".slide-dot").forEach((dot, i) => {
    const active = i === slideIndex;
    dot.classList.toggle("is-active", active);
    if (active) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });

  const pose = slidePoses[slideIndex];
  if (pose) {
    setText(
      "slide-live",
      `Pose ${slideIndex + 1} of ${total}: ${pose.names.english}. ${pose.breathCue.inhaleSeconds} seconds in, ${pose.breathCue.exhaleSeconds} seconds out.`,
    );
  }
}

function goToSlide(index: number): void {
  if (slidePoses.length === 0) return;
  const next = Math.max(0, Math.min(slidePoses.length - 1, index));
  if (next === slideIndex) return;
  slideIndex = next;
  applySlideTransform(0);
  updateSlideUi();
  currentPose = slidePoses[slideIndex];
  pacerElapsedMs = 0;
  pacerLastLive = "";
  syncPacerToPose(currentPose);
}

function initSwipe(viewport: HTMLElement): void {
  const track = document.getElementById("slide-track") as HTMLElement | null;
  if (!track) return;

  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let lastDx = 0;
  let locked = false;

  viewport.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if ((ev.target as HTMLElement).closest("a, button, summary")) return;
    pointerId = ev.pointerId;
    startX = ev.clientX;
    startY = ev.clientY;
    lastDx = 0;
    locked = false;
    if (ev.pointerType === "mouse") {
      try {
        viewport.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
    }
  });

  viewport.addEventListener("pointermove", (ev) => {
    if (pointerId !== ev.pointerId) return;
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        locked = true;
        track.classList.add("is-dragging");
      } else if (Math.abs(dy) > 12) {
        pointerId = null; // let vertical page scrolling win
        return;
      } else {
        return;
      }
    }
    const width = viewport.clientWidth || 1;
    let clamped = Math.max(-width, Math.min(width, dx));
    if (slideIndex === 0 && dx > 0) clamped = Math.min(dx * 0.25, 70);
    if (slideIndex === slidePoses.length - 1 && dx < 0) clamped = Math.max(dx * 0.25, -70);
    lastDx = clamped;
    track.style.transform = `translate3d(calc(${-slideIndex * 100}% + ${clamped}px), 0, 0)`;
    ev.preventDefault();
  });

  const end = (ev: PointerEvent): void => {
    if (pointerId !== ev.pointerId) return;
    pointerId = null;
    if (!locked) return;
    locked = false;
    track.classList.remove("is-dragging");
    const width = viewport.clientWidth || 1;
    const threshold = Math.min(90, width * 0.18);
    if (lastDx <= -threshold && slideIndex < slidePoses.length - 1) {
      goToSlide(slideIndex + 1);
    } else if (lastDx >= threshold && slideIndex > 0) {
      goToSlide(slideIndex - 1);
    } else {
      applySlideTransform(0);
    }
  };

  viewport.addEventListener("pointerup", end);
  viewport.addEventListener("pointercancel", end);
}

// ---------- Rendering ----------

function updateUrl(seq: PracticeSequence | null): void {
  try {
    const url = new URL(window.location.href);
    if (seq) url.searchParams.set("sequence", seq.id);
    else url.searchParams.delete("sequence");
    window.history.replaceState(null, "", url.toString());
  } catch {
    /* ignore URL update failures */
  }
}

function renderStyleTabs(): void {
  const host = document.getElementById("style-tabs");
  if (!host) return;
  host.innerHTML = STYLE_ORDER.map(
    (style) =>
      `<button type="button" class="style-tab" data-style="${style}" aria-pressed="${style === activeStyle}">${esc(STYLE_LABELS[style])}</button>`,
  ).join("");
  host.querySelectorAll<HTMLButtonElement>("[data-style]").forEach((btn) => {
    btn.addEventListener("click", () => selectStyle(btn.dataset.style as Style));
  });
}

function renderSequenceList(): void {
  const host = document.getElementById("sequence-list");
  const note = document.getElementById("style-note");
  if (note) note.textContent = STYLE_NOTES[activeStyle];
  if (!host) return;

  const seqs = PRACTICE_SEQUENCES.filter((s) => s.style === activeStyle);
  if (seqs.length === 0) {
    host.innerHTML = `
      <div class="sequence-empty" role="note">
        <h3>${esc(STYLE_LABELS[activeStyle])} sequences are not available yet</h3>
        <p>${esc(KUNDALINI_UNAVAILABLE_NOTE)}</p>
        <p class="small">
          <a href="/breath.html">Open the Breathwork guide</a> ·
          <a href="/poses.html">Browse pose cards</a> ·
          <a href="/channels.html">Body &amp; channels</a>
        </p>
      </div>`;
    return;
  }

  host.innerHTML = seqs
    .map((seq) => {
      const isActive = activeSequence?.id === seq.id;
      const names = seq.poses.map((id) => poseById.get(id)?.names.english ?? id).join(" → ");
      return `
        <article class="sequence-card ${isActive ? "is-active" : ""}">
          <div class="sequence-head">
            <h3>${esc(seq.title)}</h3>
            <span class="badge badge-diff">${esc(seq.level)}</span>
          </div>
          <p class="muted small">${seq.poses.length} poses · suggested ${seq.suggestedBreaths} slow breaths per pose</p>
          <p>${esc(seq.summary)}</p>
          <p class="small muted sequence-preview">${esc(names)}</p>
          <button type="button" data-sequence="${esc(seq.id)}" aria-pressed="${isActive}">${isActive ? "Restart this sequence" : "Start this sequence"}</button>
        </article>`;
    })
    .join("");

  host.querySelectorAll<HTMLButtonElement>("[data-sequence]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const seq = PRACTICE_SEQUENCES.find((s) => s.id === btn.dataset.sequence);
      if (seq) selectSequence(seq, true);
    });
  });
}

function renderStage(): void {
  const host = document.getElementById("practice-stage");
  if (!host) return;

  if (!activeSequence || slidePoses.length === 0) {
    host.innerHTML =
      activeStyle === "kundalini"
        ? ""
        : `<section class="panel practice-empty" aria-label="Practice sequence"><h2>Pick a sequence</h2><p>The available sequences are listed above.</p></section>`;
    return;
  }

  const seq = activeSequence;
  const slides = slidePoses.map((p, i) => renderSlide(p, i, slidePoses.length, seq.suggestedBreaths)).join("");

  host.innerHTML = `
    <section class="practice-layout" aria-label="Guided sequence player">
      <div class="practice-main">
        <div class="sequence-bar">
          <div>
            <h2 id="seq-title">${esc(seq.title)}</h2>
            <p class="muted small">${esc(STYLE_LABELS[seq.style])} · ${esc(seq.level)} · ${esc(seq.summary)}</p>
          </div>
          <div class="seq-progress">
            <span id="seq-count" class="seq-count">Pose 1 of ${slidePoses.length}</span>
            <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="seq-progress-fill"></div></div>
          </div>
        </div>
        <div class="slide-viewport" id="slide-viewport" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Pose slides. Swipe, drag, or use the left and right arrow keys.">
          <div class="slide-track" id="slide-track">${slides}</div>
        </div>
        <div class="slide-controls">
          <button type="button" id="prev-pose">← Previous pose</button>
          <div class="slide-middle">
            <div class="slide-dots" id="slide-dots" role="group" aria-label="Jump to pose"></div>
            <span class="muted small">Swipe, drag, or use ← → keys</span>
          </div>
          <button type="button" id="next-pose">Next pose →</button>
        </div>
        <p class="sr-only" id="slide-live" aria-live="polite"></p>
      </div>
      <aside class="practice-breath-panel" aria-label="Breath timer for this pose">
        <h2>Breath timer</h2>
        <p class="muted small">Follows this pose's breath cue (inhale and exhale only). Optional pranayama holds are in the full Breathwork guide. Breathe at your own pace.</p>
        <div class="pacer-stage compact" aria-hidden="true">
          <div class="pacer-orb is-idle" id="pp-orb"></div>
          <div class="pacer-readout">
            <div class="breath-phase" id="pp-phase">Ready</div>
            <div class="breath-count" id="pp-count">—</div>
          </div>
        </div>
        <div class="breath-controls">
          <button type="button" id="pp-toggle">Start</button>
          <button type="button" id="pp-reset">Reset</button>
        </div>
        <p class="breath-hint small" id="pp-hint"></p>
        <p class="muted small" id="pp-note"></p>
        <p class="muted small" id="pp-reduced" hidden>Reduced motion is on. The circle stays still; follow the words and the count.</p>
        <p class="sr-only" id="pp-live" aria-live="polite"></p>
        <p class="small"><a id="pp-open-breath" href="/breath.html">Open the full Breathwork guide</a></p>
      </aside>
    </section>`;

  host.querySelectorAll<HTMLElement>(".pose-slide").forEach((slide, i) => {
    const pose = slidePoses[i];
    const svg = slide.querySelector<SVGSVGElement>("svg.overlay");
    const img = slide.querySelector<HTMLImageElement>("img.pose-photo");
    if (!pose || !svg || !img) return;
    const setup = (): void => {
      if (img.naturalWidth > 0) drawOverlay(svg, pose, img.naturalWidth, img.naturalHeight);
    };
    if (img.complete) setup();
    else img.addEventListener("load", setup, { once: true });
  });

  const dotsHost = document.getElementById("slide-dots")!;
  dotsHost.innerHTML = slidePoses
    .map(
      (p, i) =>
        `<button type="button" class="slide-dot" data-slide="${i}" aria-label="Go to pose ${i + 1}: ${esc(p.names.english)}" title="${esc(p.names.english)}"></button>`,
    )
    .join("");
  dotsHost.querySelectorAll<HTMLButtonElement>("[data-slide]").forEach((btn) => {
    btn.addEventListener("click", () => goToSlide(Number(btn.dataset.slide)));
  });

  document.getElementById("prev-pose")!.addEventListener("click", () => goToSlide(slideIndex - 1));
  document.getElementById("next-pose")!.addEventListener("click", () => goToSlide(slideIndex + 1));
  document.getElementById("pp-toggle")!.addEventListener("click", togglePracticePacer);
  document.getElementById("pp-reset")!.addEventListener("click", resetPracticePacer);

  const viewport = document.getElementById("slide-viewport")!;
  viewport.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      goToSlide(slideIndex - 1);
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault();
      goToSlide(slideIndex + 1);
    }
  });
  initSwipe(viewport);

  updatePracticeReducedNote();
  slideIndex = 0;
  applySlideTransform(0);
  updateSlideUi();
  currentPose = slidePoses[0];
  syncPacerToPose(currentPose);
}

function selectSequence(seq: PracticeSequence, scroll: boolean): void {
  activeSequence = seq;
  activeStyle = seq.style;
  slidePoses = seq.poses.map((id) => poseById.get(id)).filter((p): p is Pose => Boolean(p));
  slideIndex = 0;
  resetPracticePacer();
  updateUrl(seq);
  renderStyleTabs();
  renderSequenceList();
  renderStage();
  if (scroll) {
    document.getElementById("practice-stage")?.scrollIntoView({
      behavior: reduced.matches ? "auto" : "smooth",
      block: "start",
    });
  }
}

function selectStyle(style: Style): void {
  activeStyle = style;
  renderStyleTabs();
  const seqs = PRACTICE_SEQUENCES.filter((s) => s.style === style);
  if (seqs.length > 0) {
    selectSequence(seqs[0], false);
  } else {
    activeSequence = null;
    slidePoses = [];
    slideIndex = 0;
    currentPose = null;
    resetPracticePacer();
    updateUrl(null);
    renderSequenceList();
    renderStage();
  }
}

function render(): void {
  const app = document.getElementById("app")!;
  app.innerHTML = `
    <a class="skip" href="#practice-stage">Skip to guided practice</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html" aria-current="page">Guided practice</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Guided Practice — Sequences with a Side Breath Timer</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Pick a practice style and a sequence. Each pose appears as a slide you can swipe (or move with the
        Previous/Next buttons and the arrow keys). The breath timer stays on the side and follows every
        pose's own inhale and exhale counts, so you can keep the breath in view while you practice.
      </p>
    </header>
    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Stop if you feel pain, dizziness, chest pressure, or numbness.
      Talk to a doctor first if you are pregnant or have a heart, breathing, or eye condition. Never force a breath hold or a fast breath.
      Use the modifications shown, and skip any pose that does not feel safe today.</p>
    </section>
    <section class="panel practice-picker" aria-label="Choose a practice style and sequence">
      <h2>1. Choose a practice</h2>
      <div class="style-tabs" id="style-tabs" role="group" aria-label="Practice style"></div>
      <p class="muted small" id="style-note"></p>
      <h2>2. Choose a sequence</h2>
      <div class="sequence-list" id="sequence-list"></div>
    </section>
    <div id="practice-stage"></div>
    <section class="panel" aria-label="About the sequences and tradition">
      <div>
        <h2>How these sequences work</h2>
        <p class="small">Each sequence is a curated order of existing poses from the 50-pose library. Every slide uses that pose's own breath cue, difficulty, modifications, and labels. The side breath timer resets to an inhale on each new pose and has Start, Pause, Resume, and Reset controls. It adds no breath holds; optional gentle pranayama holds are in the Breathwork guide.</p>
        <p class="small"><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> Energy points, energy flow, channel links, and emotions are traditional / symbolic maps, not measurements. Current evidence does not show meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019); <a href="/channels.html#research-findings">read the cited research notes</a>. Swipe or use the arrow keys to move through the slides; follow the breath only as much as feels comfortable.</p>
      </div>
      <div>
        <h2>Styles and availability</h2>
        <p class="small">Hatha, Vinyasa, Yin, and Restorative sequences draw on poses with those style tags (with shared rest poses such as Child's Pose and Corpse Pose at the end of a flow).</p>
        <p class="small muted">${esc(KUNDALINI_UNAVAILABLE_NOTE)}</p>
      </div>
    </section>
    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, nadis, chakras, and the idea of channels that carry energy come from Indian traditions.
        Meridian and acupoint theory comes from Chinese medicine. We credit both openly and do not claim to represent
        any lineage or teacher's authority. These sequences are educational flows made from this library's own poses.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). Photos keep their own credits shown on each slide. This is a non-commercial, open-benefit project.</p>
    </footer>
  `;

  reduced.addEventListener("change", () => {
    updatePracticeReducedNote();
    updatePacerFrame();
  });

  const params = new URLSearchParams(window.location.search);
  const requested = PRACTICE_SEQUENCES.find((s) => s.id === params.get("sequence"));
  const initial = requested ?? PRACTICE_SEQUENCES.find((s) => s.style === "hatha") ?? PRACTICE_SEQUENCES[0];
  activeStyle = initial.style;
  renderStyleTabs();
  selectSequence(initial, false);

  pacerLastNow = performance.now();
  requestAnimationFrame(function loop(now: number) {
    const dt = Math.min(now - pacerLastNow, 100);
    pacerLastNow = now;
    if (pacerPlaying) pacerElapsedMs += dt;
    updatePacerFrame();
    requestAnimationFrame(loop);
  });
}

render();
