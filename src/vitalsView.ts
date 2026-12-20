// Pure HTML builders for the Vitals check page. No DOM access and no state.
// The controller in vitals.ts wires events, storage, and the camera.

import { MISSION } from "./mission";
import { glossaryBar } from "./glossaryUI";
import { MEDITATION_BY_ID } from "./data/meditations";
import { PRACTICE_SEQUENCES } from "./data/sequences";
import {
  CENTER_MAPPINGS,
  CENTERS_MAPPING_NOTE,
  RECOMMENDATION_HISTORY_NOTE,
  RECOMMENDATION_RULES,
  VITAL_RANGES,
  VITAL_WEIGHTS,
  VITALS_BANDS,
  VITALS_CAMERA_LIMITS,
  VITALS_GUARD_NOTE,
  VITALS_MAP_LABEL,
  VITALS_MEASURED_LABEL,
  VITALS_PAGE_NOTE,
  VITALS_PRIVACY_NOTE,
  VITALS_SAFETY_NOTE,
  VITALS_SCALE_EXPLANATION,
  VITALS_SOURCES,
  VITALS_SYMBOLIC_HEART_NOTE,
  VITALS_WEIGHTS_NOTE,
  type VitalsReading,
} from "./data/vitals";
import {
  SETTLED_THRESHOLD,
  bandForScore,
  bandLabelForScore,
  formatNumber,
  formatSigned,
  type CenterDelta,
  type CenterReading,
  type ComparisonResult,
  type HistorySummary,
  type RecommendationResult,
  type SavedPractice,
  type VitalsMappingResult,
  type VitalsSessionRecord,
} from "./vitalsLogic";

export type SlotName = "before" | "after";

const ACTIVATED_THRESHOLD = Math.abs(SETTLED_THRESHOLD);

const METRIC_LABELS: Record<string, string> = {
  heartRate: "heart rate",
  hrv: "HRV",
  breathingRate: "breathing rate",
  overall: "overall reading",
};

export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fieldHtml(prefix: SlotName, key: "heartRate" | "hrv" | "breathingRate", shortId: string): string {
  const def = VITAL_RANGES[key];
  const optional = def.optional ? ' <span class="muted">(optional)</span>' : "";
  const extra = key === "hrv" ? " Not estimated by the webcam." : "";
  return `
    <div class="vitals-field">
      <label for="${prefix}-${shortId}"><strong>${esc(def.label)}</strong>${optional} <span class="vitals-unit">${esc(def.unit)}</span></label>
      <input type="number" id="${prefix}-${shortId}" name="${key}" inputmode="decimal" step="${def.step}" min="${def.min}" max="${def.max}" placeholder="${esc(def.placeholder)}" aria-describedby="${prefix}-${shortId}-help" />
      <p class="small muted" id="${prefix}-${shortId}-help">${esc(def.help + extra)}</p>
    </div>`;
}

function cameraPanelHtml(prefix: SlotName): string {
  return `
    <div class="vitals-cam panel-sub" id="${prefix}-cam" data-cam-panel="${prefix}" data-phase="idle">
      <h3>Measure with your webcam (local)</h3>
      <p class="small muted">${esc(VITALS_PRIVACY_NOTE)}</p>
      <div class="vitals-cam-stage" id="${prefix}-cam-stage" hidden>
        <video id="${prefix}-video" muted playsinline autoplay aria-label="Webcam preview for the local pulse check"></video>
        <canvas id="${prefix}-overlay" aria-hidden="true"></canvas>
      </div>
      <div class="vitals-cam-status" id="${prefix}-cam-status" role="status" aria-live="polite">Camera is off. Press start to load the local face tracker. No video leaves this browser.</div>
      <div class="vitals-progress" id="${prefix}-cam-progress" role="progressbar" aria-label="Webcam check progress" aria-valuemin="0" aria-valuemax="30" aria-valuenow="0" hidden>
        <div class="vitals-progress-fill" id="${prefix}-cam-bar"></div>
      </div>
      <p class="vitals-live small" id="${prefix}-cam-live" aria-live="polite"></p>
      <p class="vitals-error" id="${prefix}-cam-error" role="alert" hidden></p>
      <div class="vitals-cam-buttons">
        <button type="button" id="${prefix}-cam-start" class="vitals-btn vitals-btn-primary">Start 30-second webcam check</button>
        <button type="button" id="${prefix}-cam-stop" class="vitals-btn" hidden>Stop camera</button>
      </div>
      <p class="small muted">${esc(VITALS_CAMERA_LIMITS)}</p>
    </div>`;
}

function formPanelHtml(prefix: SlotName, submitLabel: string): string {
  return `
    <div class="vitals-form panel-sub" id="${prefix}-form">
      <h3>Or enter numbers by hand</h3>
      <p class="small muted">Use seated resting numbers from a device. Heart rate is required; HRV and breathing rate are optional. After a webcam check you can add HRV here if you have it.</p>
      <div class="vitals-field-grid">
        ${fieldHtml(prefix, "heartRate", "hr")}
        ${fieldHtml(prefix, "hrv", "hrv")}
        ${fieldHtml(prefix, "breathingRate", "br")}
      </div>
      <label class="vitals-check" for="${prefix}-symptoms">
        <input type="checkbox" id="${prefix}-symptoms" />
        <span><strong>I feel dizzy, faint, short of breath, or have chest pain right now.</strong>
        <span class="muted small">Safety check only, not a diagnosis. If yes, the page stops and shows safety guidance.</span></span>
      </label>
      <p class="small muted" id="${prefix}-form-note"></p>
      <p class="vitals-error" id="${prefix}-error" role="alert" hidden></p>
      <button type="button" class="vitals-btn vitals-btn-primary" id="${prefix}-submit">${esc(submitLabel)}</button>
    </div>`;
}

function navHtml(): string {
  return `
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html" aria-current="page">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>`;
}

function methodHtml(): string {
  const scaleRows = (Object.keys(VITAL_RANGES) as ("heartRate" | "hrv" | "breathingRate")[])
    .map((key) => {
      const def = VITAL_RANGES[key];
      const weight = Math.round(VITAL_WEIGHTS[key] * 100);
      return `<tr><td>${esc(def.label)}</td><td>${def.calmAnchor} ${esc(def.unit)}</td><td>${def.activatedAnchor} ${esc(def.unit)}</td><td>${weight}%</td><td>${def.optional ? "Optional" : "Required"}</td></tr>`;
    })
    .join("");
  const centerRows = CENTER_MAPPINGS.map((def) => {
    const drivers = def.drivers.map((d) => `${METRIC_LABELS[d.metric]} ${Math.round(d.weight * 100)}%`).join(", ");
    return `<tr><td><strong>${esc(def.english)}</strong> <span class="muted">(${esc(def.sanskrit)})</span></td><td>${esc(def.traditional)}</td><td>${esc(def.mappedReading)}</td><td>${esc(drivers)}</td><td>${esc(def.rationale)}</td></tr>`;
  }).join("");
  const ruleRows = RECOMMENDATION_RULES.map((rule) => {
    const seqs = rule.sequenceIds
      .map((id) => PRACTICE_SEQUENCES.find((s) => s.id === id)?.title ?? id)
      .join(", ");
    const med = MEDITATION_BY_ID.get(rule.meditationId);
    return `<tr><td><strong>${esc(rule.bandLabel)}</strong> — ${esc(rule.goal)}</td><td>${esc(rule.conditionText)}</td><td>${esc(seqs)}</td><td>${esc(rule.breath.title)}</td><td>${esc(med?.title ?? rule.meditationId)} (${rule.meditationMinutes} min)</td></tr>`;
  }).join("");
  const sources = VITALS_SOURCES.map((s) => `<li>${esc(s)}</li>`).join("");
  const bands = VITALS_BANDS.map(
    (b) => `${b.label}: ${b.id === "calm" ? "0–34.99" : b.id === "balanced" ? "35–59.99" : "60–100"}`,
  ).join(" · ");
  return `
    <div id="method-body">
      <p class="small">${esc(CENTERS_MAPPING_NOTE)}</p>
      ${glossaryBar(["chakra", "prana", "nadi", "subtle-body"], "Energy words used on this page (traditional terms):")}
      <h3>1. Scale, anchors, and weights</h3>
      <ul class="plain small method-list">${VITALS_SCALE_EXPLANATION.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
      <div class="vitals-table-wrap">
        <table class="vitals-table">
          <caption class="small muted">Metric anchors and overall weights (broad display anchors chosen for this app, not clinical cut-offs)</caption>
          <thead><tr><th scope="col">Vital</th><th scope="col">Calm end (score 0)</th><th scope="col">Activated end (score 100)</th><th scope="col">Overall weight</th><th scope="col">Input</th></tr></thead>
          <tbody>${scaleRows}</tbody>
        </table>
      </div>
      <p class="small muted">Bands: ${esc(bands)}. ${esc(VITALS_WEIGHTS_NOTE)}</p>

      <h3>2. Center mapping table — traditional / symbolic</h3>
      <p class="small muted"><span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span> Each center score is computed from measured vitals with the weights below, then labelled with a traditional theme. No center is measured.</p>
      <div class="vitals-table-wrap">
        <table class="vitals-table">
          <thead><tr><th scope="col">Center</th><th scope="col">Traditional association (symbolic)</th><th scope="col">Mapped reading</th><th scope="col">Driver weights</th><th scope="col">Why this link</th></tr></thead>
          <tbody>${centerRows}</tbody>
        </table>
      </div>
      <p class="small">${esc(VITALS_SYMBOLIC_HEART_NOTE)}</p>

      <h3>3. Recommendation rules</h3>
      <div class="vitals-table-wrap">
        <table class="vitals-table">
          <thead><tr><th scope="col">Rule</th><th scope="col">Condition</th><th scope="col">Suggested sequences (in default order)</th><th scope="col">Breath timer</th><th scope="col">Guided meditation</th></tr></thead>
          <tbody>${ruleRows}</tbody>
        </table>
      </div>
      <p class="small muted">${esc(RECOMMENDATION_HISTORY_NOTE)}</p>

      <h3>4. Safety guard and limits</h3>
      <p class="small">${esc(VITALS_GUARD_NOTE)}</p>
      <p class="small">${esc(VITALS_SAFETY_NOTE)}</p>
      <p class="small muted">${esc(VITALS_CAMERA_LIMITS)}</p>
      <p class="small muted">${esc(VITALS_PRIVACY_NOTE)}</p>

      <h3>5. Sources</h3>
      <ul class="small method-sources">${sources}</ul>
    </div>`;
}

export function shellHtml(): string {
  return `
    <a class="skip" href="#vitals-main">Skip to content</a>
    ${navHtml()}
    <div class="vitals-page" id="vitals-main">
      <header class="vitals-hero">
        <h1>Vitals Check — Before and After Practice</h1>
        <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
        <p class="vitals-lede">Measure heart rate and breathing rate with your webcam (local only), or enter numbers by hand. The page compares a before reading with an after reading, suggests a practice with a clear rule-based reason, and saves your sessions in this browser so it can show which practices tend to settle you. HRV is optional and comes from a wearable or device; the webcam does not estimate it.</p>
        <div class="vitals-honesty-grid">
          <div class="vitals-honesty-card">
            <span class="badge badge-anatomy">${esc(VITALS_MEASURED_LABEL)}</span>
            <p class="small">Heart rate, HRV, and breathing rate are numbers. Webcam values are local rPPG estimates, not medical measurements. Source labels show whether a reading came from the webcam or was entered by you.</p>
          </div>
          <div class="vitals-honesty-card vitals-honesty-symbolic">
            <span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span>
            <p class="small"><strong>The calm-to-activated gauge and the seven center states are a symbolic layer.</strong> They turn the measured numbers into a traditional reading; they do not measure energy, chakras, nerves, or organs.</p>
          </div>
        </div>
        <div class="safety" role="note" aria-label="Safety and honest limits">
          <h2>Safety and honest limits</h2>
          <p>${esc(VITALS_PAGE_NOTE)}</p>
          <p>${esc(VITALS_SAFETY_NOTE)}</p>
        </div>
      </header>

      <section class="panel vitals-step-card" id="before-card" aria-labelledby="before-heading">
        <h2 id="before-heading"><span class="vitals-step-num">1</span> Before practice</h2>
        <p class="muted vitals-step-intro">Sit quietly for a minute, then take a reading. The webcam check takes about 30 seconds and runs entirely in this browser tab. You can always enter numbers by hand instead.</p>
        <div class="vitals-grid">
          ${cameraPanelHtml("before")}
          ${formPanelHtml("before", "Use before reading")}
        </div>
        <div id="before-result"></div>
      </section>

      <section class="panel vitals-step-card" id="recommend-card" aria-labelledby="rec-heading" hidden>
        <h2 id="rec-heading"><span class="vitals-step-num">2</span> Suggested practice</h2>
        <div id="recommend-body"></div>
      </section>

      <section class="panel vitals-step-card" id="after-card" aria-labelledby="after-heading">
        <h2 id="after-heading"><span class="vitals-step-num">3</span> After practice</h2>
        <p class="vitals-locked muted" id="after-locked">Use a valid before reading first. Then take the suggested practice (or any gentle practice), come back, and take the after reading here.</p>
        <div id="after-grid" hidden>
          <p class="muted vitals-step-intro">Take the after reading in the same way as before: seated, rested, and in similar light if you use the webcam. The page compares the numbers and the symbolic center mapping.</p>
          <div class="vitals-grid">
            ${cameraPanelHtml("after")}
            ${formPanelHtml("after", "Use after reading and compare")}
          </div>
        </div>
        <div id="after-result"></div>
        <div id="comparison-result"></div>
      </section>

      <section class="panel vitals-step-card" id="history-card" aria-labelledby="history-heading">
        <h2 id="history-heading"><span class="vitals-step-num">4</span> Your saved sessions — this browser only</h2>
        <p class="small muted">Finished before/after sessions save to local storage in this browser. The page groups them by practice to show which sequences tend to settle you. ${esc(RECOMMENDATION_HISTORY_NOTE)}</p>
        <div id="history-body"></div>
        <div class="result-actions">
          <button type="button" class="vitals-btn" id="history-clear" hidden>Clear saved sessions</button>
        </div>
        <p class="small muted" id="history-status" role="status" aria-live="polite"></p>
      </section>

      <section class="panel vitals-step-card" id="method-card" aria-labelledby="method-heading">
        <h2 id="method-heading"><span class="vitals-step-num">5</span> How the mapping and suggestions work</h2>
        <p class="small muted">Everything on this page is rule-based and visible below. No black-box model, no uploaded video, and no diagnosis.</p>
        ${methodHtml()}
      </section>
    </div>`;
}

function readingSummaryHtml(reading: VitalsReading): string {
  const parts = [
    `Heart rate <strong>${formatNumber(reading.heartRate)} bpm</strong>`,
    reading.hrv === null ? "HRV not entered" : `HRV <strong>${formatNumber(reading.hrv)} ms</strong>`,
    reading.breathingRate === null
      ? "Breathing rate not entered"
      : `Breathing rate <strong>${formatNumber(reading.breathingRate)} breaths/min</strong>`,
  ];
  return parts.join(" · ");
}

function measuredSourceBadge(reading: VitalsReading): string {
  const origin =
    reading.source === "webcam"
      ? `webcam estimate${reading.quality === "good" ? " · good signal" : reading.quality === "fair" ? " · fair signal" : ""}${reading.hrv !== null ? " · HRV entered by you" : ""}`
      : "entered by you";
  return `<span class="badge badge-anatomy">${esc(VITALS_MEASURED_LABEL)} · ${esc(origin)}</span>`;
}

export function guardHtml(mapping: VitalsMappingResult): string {
  if (mapping.status !== "guarded") return "";
  return guardMessageHtml(mapping.guard.title, mapping.guard.messages, mapping.guardNote);
}

export function guardMessageHtml(title: string, messages: string[], note = VITALS_GUARD_NOTE): string {
  return `
    <div class="safety vitals-guard" role="alert" data-guard="true">
      <h3>${esc(title)}</h3>
      ${messages.map((m) => `<p>${esc(m)}</p>`).join("")}
      <p class="small">${esc(note)}</p>
    </div>`;
}

function gaugeHtml(score: number, bandShort: string): string {
  const band = bandForScore(score);
  return `
    <div class="vitals-gauge" role="img" aria-label="Calm to activated reading: ${formatNumber(score)} of 100, ${esc(bandShort)}">
      <div class="vitals-gauge-labels small muted"><span>Calm · 0</span><span>Activated · 100</span></div>
      <div class="vitals-gauge-track">
        <div class="vitals-gauge-fill is-${band}" style="width:${score}%"></div>
        <div class="vitals-gauge-marker is-${band}" style="left:${score}%"></div>
      </div>
    </div>`;
}

function centerRowsHtml(centers: CenterReading[]): string {
  return `<ul class="plain vitals-center-list">${centers
    .map(
      (c) => `
      <li class="vitals-center-row" data-center="${c.center}">
        <div class="vitals-center-head">
          <div><strong>${esc(c.english)}</strong> <span class="muted">(${esc(c.sanskrit)})</span> · <span class="small">${esc(c.mappedReading)}</span></div>
          <div class="vitals-center-score"><strong>${formatNumber(c.score)}</strong> / 100 · ${esc(c.bandLabel)}</div>
        </div>
        <div class="vitals-bar" role="img" aria-label="${esc(c.english)} symbolic mapped score ${formatNumber(c.score)} of 100, ${esc(c.bandLabel)}">
          <div class="vitals-bar-fill is-${c.band}" style="width:${c.score}%"></div>
        </div>
        <p class="small muted"><strong>Uses:</strong> ${esc(c.driversText)} · <strong>Traditional theme (symbolic):</strong> ${esc(c.traditional)}</p>
      </li>`,
    )
    .join("")}</ul>`;
}

export function mappingHtml(mapping: VitalsMappingResult, heading: string, scoreId: string): string {
  if (mapping.status !== "mapped" || mapping.score === null) return guardHtml(mapping);
  const reading = mapping.reading;
  const band = mapping.band ?? bandForScore(mapping.score);
  return `
    <div class="vitals-result" data-mapped="true">
      <div class="vitals-result-head">
        <h3>${esc(heading)}</h3>
        <div class="vitals-badges">${measuredSourceBadge(reading)} <span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span></div>
      </div>
      <p class="vitals-reading-line">${readingSummaryHtml(reading)}</p>
      <p class="small muted">${esc(mapping.sourceNote)}</p>
      ${mapping.missingNote ? `<p class="small vitals-missing-note">${esc(mapping.missingNote)}</p>` : ""}
      <div class="vitals-score-block">
        <div class="vitals-score-number"><strong id="${scoreId}" data-score="${formatNumber(mapping.score)}">${formatNumber(mapping.score)}</strong> <span class="muted">of 100</span></div>
        <div class="vitals-score-band"><span class="vitals-band is-${band}">${esc(mapping.bandLabel ?? bandForScore(mapping.score))}</span></div>
      </div>
      ${gaugeHtml(mapping.score, mapping.bandShortLabel ?? bandLabelForScore(mapping.score, true))}
      <p class="small muted">${esc(mapping.bandDescription ?? "")}</p>
      <p class="small vitals-symbolic-note"><span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span> ${esc(CENTERS_MAPPING_NOTE)}</p>
      <h4>Seven energy centers <span class="muted small">(symbolic reading, not measured)</span></h4>
      ${centerRowsHtml(mapping.centers)}
    </div>`;
}

export function practiceOptions(rec: RecommendationResult): { value: string; label: string; practice: SavedPractice }[] {
  // Select labels stay short so every option fits a 390 px screen without
  // cutting off the chosen practice. Sequence options show the title only;
  // full names, kinds, and links stay in the cards above the select.
  const options: { value: string; label: string; practice: SavedPractice }[] = rec.sequences.map((seq) => ({
    value: `sequence:${seq.sequenceId}`,
    label: seq.title,
    practice: { practiceKind: "sequence", practiceId: seq.sequenceId, practiceLabel: seq.title },
  }));
  options.push({
    value: `breath:${rec.breath.id}`,
    label: `Breath timer: ${rec.breath.inhale} in / ${rec.breath.exhale} out`,
    practice: { practiceKind: "breath", practiceId: rec.breath.id, practiceLabel: rec.breath.shortTitle },
  });
  options.push({
    value: `meditation:${rec.meditation.id}`,
    label: `Meditation: ${rec.meditation.title}`,
    practice: {
      practiceKind: "meditation",
      practiceId: rec.meditation.id,
      practiceLabel: `${rec.meditation.title} (${rec.meditation.minutes} min)`,
    },
  });
  options.push({
    value: "other:other",
    label: "Other practice or no practice",
    practice: { practiceKind: "other", practiceId: "other", practiceLabel: "Other practice or no practice" },
  });
  return options;
}

export function chosenPracticeValue(p: SavedPractice | null): string {
  return p ? `${p.practiceKind}:${p.practiceId}` : "";
}

export function ensureChosenPractice(rec: RecommendationResult, preferred?: SavedPractice | null): SavedPractice {
  const options = practiceOptions(rec);
  if (preferred) {
    const match = options.find(
      (o) => o.practice.practiceKind === preferred.practiceKind && o.practice.practiceId === preferred.practiceId,
    );
    if (match) return match.practice;
  }
  return options[0].practice;
}

export function recommendationBodyHtml(rec: RecommendationResult, chosen: SavedPractice, locked: boolean): string {
  const selected = chosenPracticeValue(chosen);
  const seqHtml = rec.sequences
    .map(
      (seq) => `
      <div class="vitals-suggestion ${seq.isPrimary ? "is-primary" : ""}" data-sequence-id="${esc(seq.sequenceId)}">
        <div class="vitals-suggestion-head">
          <h4>${seq.isPrimary ? "Primary practice" : "Alternative practice"}: ${esc(seq.title)}</h4>
          <span class="badge badge-style">${esc(seq.style)} · ${esc(seq.level)}</span>
        </div>
        <p class="small">${esc(seq.summary)}</p>
        <p class="result-actions"><a class="vitals-link-btn" href="${esc(seq.href)}" target="_blank" rel="noopener">Open ${esc(seq.title)} (guided practice)</a></p>
        <p class="small muted"><strong>Why this guide:</strong> ${esc(seq.ruleReason)} ${esc(seq.historyReason)}</p>
      </div>`,
    )
    .join("");
  const optionsHtml = practiceOptions(rec)
    .map((o) => `<option value="${esc(o.value)}"${o.value === selected ? " selected" : ""}>${esc(o.label)}</option>`)
    .join("");
  const helpText = locked
    ? "Practice credited and locked for this session. Start a new session to change the practice."
    : "The after reading credits this choice in your saved sessions. Open the links above in a new tab, then return here. Your before reading is kept in this browser until you finish or start over.";

  return `
    <div class="vitals-rule-box">
      <p><span class="badge badge-anatomy">Rule-based</span> <strong>${esc(rec.ruleLabel)} rule</strong> — goal: ${esc(rec.goal)}</p>
      <p class="small"><strong>Rule condition:</strong> ${esc(rec.conditionText)}</p>
      <p class="small"><strong>Why it picked this rule for your reading:</strong></p>
      <ul class="small rec-reasons">${rec.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <p class="small muted">${esc(rec.summary)}</p>
      <p class="small muted">${esc(rec.practiceNote)} This is a general wellness suggestion, not medical advice, a treatment, or a prescription.</p>
    </div>
    <h3>Suggested sequence${rec.sequences.length > 1 ? "s" : ""} <span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span></h3>
    <div class="vitals-sequence-choices">${seqHtml}</div>
    <div class="vitals-choices-grid">
      <article class="vitals-choice-card" data-choice="breath">
        <div class="vitals-suggestion-head"><h4>Breath timer: ${esc(rec.breath.title)}</h4><span class="badge badge-well-studied">${esc(rec.breath.label)}</span></div>
        <p class="small">${esc(rec.breath.description)}</p>
        <p class="result-actions"><a class="vitals-link-btn" href="${esc(rec.breath.href)}" target="_blank" rel="noopener">Open the breath timer (${rec.breath.inhale} in / ${rec.breath.exhale} out)</a></p>
        <p class="small muted"><strong>Why:</strong> ${esc(rec.breath.reason)}</p>
      </article>
      <article class="vitals-choice-card" data-choice="meditation">
        <div class="vitals-suggestion-head"><h4>Guided meditation: ${esc(rec.meditation.title)} (${rec.meditation.minutes} min)</h4></div>
        <p class="small">${esc(rec.meditation.summary)}</p>
        <p class="result-actions"><a class="vitals-link-btn" href="${esc(rec.meditation.href)}" target="_blank" rel="noopener">Open the guided meditation (${rec.meditation.minutes} min)</a></p>
        <p class="small muted"><strong>Why:</strong> ${esc(rec.meditation.reason)}</p>
      </article>
    </div>
    <div class="vitals-practice-done">
      <label for="practice-done"><strong>Which practice did you do before the after reading?</strong></label>
      <select id="practice-done" aria-describedby="practice-done-help"${locked ? " disabled" : ""}>${optionsHtml}</select>
      <p class="small muted">${esc(helpText)}</p>
      <p class="small muted" id="rec-history-note">${esc(rec.historyNotes.join(" "))} ${rec.historyUsed ? "" : "Saved sessions for these guides will appear here as you finish before/after checks."}</p>
    </div>
    <div class="result-actions">
      <button type="button" class="vitals-btn" data-action="start-over">Start over with a new before reading</button>
    </div>`;
}

function centerShiftHtml(c: CenterDelta): string {
  const beforeBand = bandForScore(c.before);
  const afterBand = bandForScore(c.after);
  const beforeLabel = VITALS_BANDS.find((b) => b.id === c.beforeBand)?.short ?? "";
  const afterLabel = VITALS_BANDS.find((b) => b.id === c.afterBand)?.short ?? "";
  return `
    <li class="vitals-center-shift" data-center="${c.center}" data-trend="${c.trend}">
      <div class="vitals-center-head">
        <div><strong>${esc(c.english)}</strong> <span class="muted">(${esc(c.sanskrit)})</span></div>
        <div class="vitals-shift-tag is-${c.trend}">${esc(c.trendLabel)} · <strong>${formatSigned(c.delta)}</strong></div>
      </div>
      <div class="vitals-compare-row small"><span>Before: <strong>${formatNumber(c.before)}</strong> / 100 · ${esc(beforeLabel)}</span><div class="vitals-bar"><div class="vitals-bar-fill is-${beforeBand}" style="width:${c.before}%"></div></div></div>
      <div class="vitals-compare-row small"><span>After: <strong>${formatNumber(c.after)}</strong> / 100 · ${esc(afterLabel)}</span><div class="vitals-bar"><div class="vitals-bar-fill is-${afterBand}" style="width:${c.after}%"></div></div></div>
      <p class="small muted">${esc(c.note)}</p>
    </li>`;
}

export function comparisonHtml(
  comparison: ComparisonResult,
  rec: RecommendationResult,
  practice: SavedPractice | null,
  before: VitalsReading,
  after: VitalsReading,
  saveText: string,
): string {
  return `
    <div class="vitals-result vitals-comparison" data-compared="true">
      <div class="vitals-result-head">
        <h3>Before / after comparison</h3>
        <div class="vitals-badges"><span class="badge badge-anatomy">${esc(VITALS_MEASURED_LABEL)}</span> <span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span></div>
      </div>
      <p class="vitals-comparison-summary" id="comparison-summary"><strong>${esc(comparison.summaryText)}</strong></p>
      <p class="small muted">Practice for this session: <strong>${esc(practice?.practiceLabel ?? "Not chosen")}</strong> · Rule: ${esc(rec.ruleLabel)} (${esc(rec.goal)})</p>
      <p class="small muted">Before reading: ${readingSummaryHtml(before)}. After reading: ${readingSummaryHtml(after)}.</p>
      <p class="small">${measuredSourceBadge(before)} before · ${measuredSourceBadge(after)} after</p>
      <h4>Measured changes <span class="badge badge-anatomy">${esc(VITALS_MEASURED_LABEL)}</span></h4>
      <ul class="plain vitals-delta-list">${comparison.vitals.map((v) => `<li>${esc(v.text)}</li>`).join("")}</ul>
      <h4>Energy-center shifts <span class="badge badge-traditional">${esc(VITALS_MAP_LABEL)}</span></h4>
      <p class="small muted">${esc(CENTERS_MAPPING_NOTE)}</p>
      <ul class="plain vitals-center-list">${comparison.centers.map(centerShiftHtml).join("")}</ul>
      <div class="vitals-heart-note ${comparison.heartOpening ? "is-opening" : ""}" id="heart-note">
        <p class="small"><strong>Heart center (Anahata):</strong> ${esc(comparison.heartNote)}</p>
      </div>
      <p class="small muted">${esc(VITALS_SYMBOLIC_HEART_NOTE)}</p>
      <p class="small muted">${esc(comparison.honestyNote)}</p>
      <p class="vitals-save-note small" id="save-note">${esc(saveText)}</p>
      <div class="result-actions">
        <button type="button" class="vitals-btn vitals-btn-primary" id="new-session">Start a new session</button>
      </div>
    </div>`;
}

function avgCell(value: number | null, unit: string): string {
  if (value === null) return "—";
  return `${formatSigned(value)} ${unit}`;
}

export function historyHtml(sessions: VitalsSessionRecord[], history: HistorySummary[]): string {
  if (sessions.length === 0) {
    return `<p class="muted" id="history-empty">No saved sessions yet. Finish a before/after check and it will appear here. Nothing is uploaded.</p>`;
  }
  const patternRows = history
    .map((h: HistorySummary) => {
      const kindLabel =
        h.practiceKind === "sequence"
          ? "Guided practice"
          : h.practiceKind === "breath"
            ? "Breath timer"
            : h.practiceKind === "meditation"
              ? "Meditation"
              : "Other";
      const cls =
        h.avgActivationDelta <= SETTLED_THRESHOLD
          ? "is-toward-calm"
          : h.avgActivationDelta >= ACTIVATED_THRESHOLD
            ? "is-toward-activated"
            : "is-steady";
      return `<tr role="row" data-practice-id="${esc(h.practiceId)}">
        <td role="cell" data-label="Practice"><span class="hist-val"><strong>${esc(h.practiceLabel)}</strong> <span class="muted small">(${esc(kindLabel)})</span></span></td>
        <td role="cell" data-label="Sessions"><span class="hist-val">${h.sessions}</span></td>
        <td role="cell" data-label="Avg activation change"><span class="hist-val"><strong>${formatSigned(h.avgActivationDelta)}</strong> points</span></td>
        <td role="cell" data-label="Avg HR change"><span class="hist-val">${esc(avgCell(h.avgHeartRateDelta, "bpm"))}</span></td>
        <td role="cell" data-label="Avg HRV change"><span class="hist-val">${esc(avgCell(h.avgHrvDelta, "ms"))}</span></td>
        <td role="cell" data-label="Avg breathing change"><span class="hist-val">${esc(avgCell(h.avgBreathingRateDelta, "/min"))}</span></td>
        <td role="cell" data-label="Observational pattern"><span class="hist-val"><span class="vitals-pattern ${cls}">${esc(h.resultLabel)}</span> <span class="muted small">(${h.settledCount}/${h.sessions} toward calm)</span></span></td>
      </tr>`;
    })
    .join("");
  const recentRows = sessions
    .slice(0, 8)
    .map((s) => {
      const when = new Date(s.completedAt);
      const whenText = Number.isNaN(when.getTime()) ? s.completedAt : when.toLocaleString();
      const hrvDelta = s.hrvDelta === null ? "—" : `${formatSigned(s.hrvDelta)} ms`;
      const brDelta = s.breathingRateDelta === null ? "—" : `${formatSigned(s.breathingRateDelta)} /min`;
      return `<tr role="row">
        <td role="cell" data-label="When"><span class="hist-val">${esc(whenText)}</span></td>
        <td role="cell" data-label="Practice"><span class="hist-val">${esc(s.practice.practiceLabel)}</span></td>
        <td role="cell" data-label="Reading before → after"><span class="hist-val">${formatNumber(s.beforeScore)} → ${formatNumber(s.afterScore)}</span></td>
        <td role="cell" data-label="Activation change"><span class="hist-val"><strong>${formatSigned(s.activationDelta)}</strong></span></td>
        <td role="cell" data-label="Heart rate change"><span class="hist-val">${formatSigned(s.heartRateDelta)} bpm</span></td>
        <td role="cell" data-label="HRV change"><span class="hist-val">${esc(hrvDelta)}</span></td>
        <td role="cell" data-label="Breathing change"><span class="hist-val">${esc(brDelta)}</span></td>
        <td role="cell" data-label="Symbolic Heart shift"><span class="hist-val">${s.heartOpening ? '<span class="vitals-pattern is-toward-calm">Symbolic Heart “opening” shift</span>' : "—"}</span></td>
      </tr>`;
    })
    .join("");
  return `
    <h3>Patterns by practice <span class="muted small">(average change; negative activation change = toward calm)</span></h3>
    <div class="vitals-table-wrap">
      <table class="vitals-table" id="history-patterns-table" role="table">
        <thead><tr role="row"><th role="columnheader" scope="col">Practice</th><th role="columnheader" scope="col">Sessions</th><th role="columnheader" scope="col">Avg activation change</th><th role="columnheader" scope="col">Avg HR change</th><th role="columnheader" scope="col">Avg HRV change</th><th role="columnheader" scope="col">Avg breathing change</th><th role="columnheader" scope="col">Observational pattern</th></tr></thead>
        <tbody>${patternRows}</tbody>
      </table>
    </div>
    <p class="small muted">Observational only: a small number of sessions, time of day, stress, sleep, and other factors can explain changes. This is not proof that a practice caused a change.</p>
    <h3>Recent sessions <span class="muted small">(latest ${Math.min(8, sessions.length)} of ${sessions.length})</span></h3>
    <div class="vitals-table-wrap">
      <table class="vitals-table" id="history-recent-table" role="table">
        <thead><tr role="row"><th role="columnheader" scope="col">When</th><th role="columnheader" scope="col">Practice</th><th role="columnheader" scope="col">Reading before → after</th><th role="columnheader" scope="col">Activation change</th><th role="columnheader" scope="col">Heart rate change</th><th role="columnheader" scope="col">HRV change</th><th role="columnheader" scope="col">Breathing change</th><th role="columnheader" scope="col">Symbolic Heart shift</th></tr></thead>
        <tbody>${recentRows}</tbody>
      </table>
    </div>`;
}
