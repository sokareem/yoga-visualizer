import "./styles.css";
import { initGlossary } from "./glossaryUI";
import type { VitalsQuality, VitalsReading, VitalsSource } from "./data/vitals";
import {
  buildSessionRecord,
  compareMappings,
  mapVitals,
  recommendPractice,
  summarizeHistory,
  validateReadingFields,
  type ComparisonResult,
  type RecommendationResult,
  type SavedPractice,
  type VitalsMappingResult,
  type VitalsSessionRecord,
} from "./vitalsLogic";
import {
  appendSession,
  clearPending,
  clearSessions,
  loadPending,
  loadSessions,
  newId,
  savePending,
} from "./vitalsStore";
import {
  CAMERA_MAX_MS,
  CAMERA_TARGET_MS,
  startVitalsCamera,
  type VitalsCameraController,
  type VitalsCameraReading,
  type VitalsCameraStatus,
} from "./vitalsCamera";
import {
  chosenPracticeValue,
  comparisonHtml,
  ensureChosenPractice,
  esc,
  guardHtml,
  guardMessageHtml,
  historyHtml,
  mappingHtml,
  practiceOptions,
  recommendationBodyHtml,
  shellHtml,
  type SlotName,
} from "./vitalsView";

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
};

interface SlotEls {
  prefix: SlotName;
  panel: HTMLElement;
  video: HTMLVideoElement;
  overlay: HTMLCanvasElement;
  stage: HTMLElement;
  status: HTMLElement;
  progress: HTMLElement;
  bar: HTMLElement;
  live: HTMLElement;
  camError: HTMLElement;
  camStart: HTMLButtonElement;
  camStop: HTMLButtonElement;
  formNote: HTMLElement;
  error: HTMLElement;
  submit: HTMLButtonElement;
  hr: HTMLInputElement;
  hrv: HTMLInputElement;
  br: HTMLInputElement;
  symptoms: HTMLInputElement;
}

let camSeq = 0;

interface CamSlotState {
  controller: VitalsCameraController | null;
  token: number | null;
  fill: { hr: number; br: number | null; quality: "good" | "fair" } | null;
}

const cam: Record<SlotName, CamSlotState> = {
  before: { controller: null, token: null, fill: null },
  after: { controller: null, token: null, fill: null },
};
let slots: Record<SlotName, SlotEls>;

interface PageState {
  before: VitalsReading | null;
  beforeMapping: VitalsMappingResult | null;
  recommendation: RecommendationResult | null;
  chosenPractice: SavedPractice | null;
  startedAt: string;
  after: VitalsReading | null;
  afterMapping: VitalsMappingResult | null;
  comparison: ComparisonResult | null;
  saved: boolean;
  savedOk: boolean;
  savedSignature: string | null;
  sessions: VitalsSessionRecord[];
}

const state: PageState = {
  before: null,
  beforeMapping: null,
  recommendation: null,
  chosenPractice: null,
  startedAt: "",
  after: null,
  afterMapping: null,
  comparison: null,
  saved: false,
  savedOk: false,
  savedSignature: null,
  sessions: [],
};

function renderShell(): void {
  $("app").innerHTML = shellHtml();

  slots = {
    before: slotEls("before"),
    after: slotEls("after"),
  };
}

function slotEls(prefix: SlotName): SlotEls {
  return {
    prefix,
    panel: $(`${prefix}-cam`),
    video: $(`${prefix}-video`) as HTMLVideoElement,
    overlay: $(`${prefix}-overlay`) as HTMLCanvasElement,
    stage: $(`${prefix}-cam-stage`),
    status: $(`${prefix}-cam-status`),
    progress: $(`${prefix}-cam-progress`),
    bar: $(`${prefix}-cam-bar`),
    live: $(`${prefix}-cam-live`),
    camError: $(`${prefix}-cam-error`),
    camStart: $(`${prefix}-cam-start`) as HTMLButtonElement,
    camStop: $(`${prefix}-cam-stop`) as HTMLButtonElement,
    formNote: $(`${prefix}-form-note`),
    error: $(`${prefix}-error`),
    submit: $(`${prefix}-submit`) as HTMLButtonElement,
    hr: $(`${prefix}-hr`) as HTMLInputElement,
    hrv: $(`${prefix}-hrv`) as HTMLInputElement,
    br: $(`${prefix}-br`) as HTMLInputElement,
    symptoms: $(`${prefix}-symptoms`) as HTMLInputElement,
  };
}

// ---------- Camera UI ----------

function idleStatus(message = "Camera is off. Press start to load the local face tracker. No video leaves this browser."): VitalsCameraStatus {
  return {
    phase: "idle",
    message,
    elapsedMs: 0,
    targetMs: CAMERA_TARGET_MS,
    maxMs: CAMERA_MAX_MS,
    faceDetected: false,
    liveHeartRate: null,
    liveBreathingRate: null,
    qualityLabel: "",
  };
}

function setCamUi(prefix: SlotName, s: VitalsCameraStatus): void {
  const els = slots[prefix];
  const busy = s.phase === "loading" || s.phase === "requesting" || s.phase === "measuring";
  els.panel.dataset.phase = s.phase;
  // On error the red alert box below already shows the full message. Keep the
  // status line neutral so the same error is not shown twice.
  els.status.textContent =
    s.phase === "error"
      ? "Camera check stopped before a reading was made. Use the manual form, or try again."
      : s.message;
  const showStage = s.phase === "loading" || s.phase === "requesting" || s.phase === "measuring";
  els.stage.hidden = !showStage;
  els.progress.hidden = s.phase === "idle" || s.phase === "error";
  const pct = Math.min(100, (s.elapsedMs / s.targetMs) * 100);
  els.bar.style.width = `${pct}%`;
  els.progress.setAttribute("aria-valuenow", String(Math.min(30, Math.round(s.elapsedMs / 1000))));
  const parts: string[] = [];
  if (s.qualityLabel) parts.push(s.qualityLabel);
  if (s.liveHeartRate !== null) parts.push(`Heart rate ${s.liveHeartRate} bpm (live estimate)`);
  if (s.liveBreathingRate !== null) parts.push(`Breathing ${s.liveBreathingRate} breaths/min (live estimate)`);
  els.live.textContent = s.phase === "measuring" || s.phase === "done" ? parts.join(" · ") : "";
  els.camStart.disabled = busy;
  els.camStart.hidden = busy;
  els.camStart.textContent =
    s.phase === "done" || s.phase === "error" ? "Retry 30-second webcam check" : "Start 30-second webcam check";
  els.camStop.hidden = s.phase !== "loading" && s.phase !== "requesting" && s.phase !== "measuring";
  els.submit.disabled = busy;
}

function showError(prefix: SlotName, messages: string[]): void {
  const el = slots[prefix].error;
  if (messages.length === 0) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.innerHTML = `<strong>Check the numbers:</strong><ul class="plain">${messages.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>`;
  el.hidden = false;
}

function showCamError(prefix: SlotName, message: string): void {
  const el = slots[prefix].camError;
  if (!message) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent = message;
  el.hidden = false;
}

function stopScanner(prefix: SlotName, note?: string): void {
  const slot = cam[prefix];
  if (!slot.controller) return;
  const ctrl = slot.controller;
  slot.controller = null;
  slot.token = null;
  ctrl.stop();
  setCamUi(prefix, idleStatus("Camera check stopped. Nothing was saved."));
  if (note) {
    slots[prefix].formNote.textContent = note;
    slots[prefix].formNote.dataset.filled = "";
  }
}

function stopAllScanners(): void {
  stopScanner("before");
  stopScanner("after");
}

function formFillNote(prefix: SlotName, reading: VitalsCameraReading): string {
  const brText =
    reading.breathingRate !== null
      ? `${reading.breathingRate} breaths/min`
      : "not filled (the breathing signal was not stable; leave it blank or enter it by hand)";
  return `Webcam estimate filled in: heart rate ${reading.heartRate} bpm; breathing rate ${brText}. Signal quality: ${reading.quality} (${Math.round(reading.elapsedMs / 1000)} s). HRV was not estimated; add it from a device if you have it. Check the numbers, then press "${prefix === "before" ? "Use before reading" : "Use after reading and compare"}".`;
}

function startScanner(prefix: SlotName): void {
  if (prefix === "after" && state.beforeMapping?.status !== "mapped") return;
  stopScanner(prefix === "before" ? "after" : "before");
  const els = slots[prefix];
  const slot = cam[prefix];
  slot.fill = null;
  showError(prefix, []);
  showCamError(prefix, "");
  els.formNote.textContent = "Camera check running. Keep still in even front light.";
  els.formNote.dataset.filled = "";
  const token = ++camSeq;
  slot.token = token;
  try {
    const ctrl = startVitalsCamera({
      video: els.video,
      overlay: els.overlay,
      onStatus: (s) => {
        if (slot.token !== token) return;
        setCamUi(prefix, s);
      },
      onComplete: (reading) => {
        if (slot.token !== token) return;
        slot.token = null;
        slot.controller = null;
        slot.fill = { hr: reading.heartRate, br: reading.breathingRate, quality: reading.quality };
        els.hr.value = String(reading.heartRate);
        els.br.value = reading.breathingRate === null ? "" : String(reading.breathingRate);
        els.formNote.textContent = formFillNote(prefix, reading);
        els.formNote.dataset.filled = "true";
        els.submit.disabled = false;
      },
      onError: (message) => {
        if (slot.token !== token) return;
        slot.token = null;
        slot.controller = null;
        showCamError(prefix, message);
        els.formNote.textContent =
          "The webcam check did not give a usable reading. Try again, or enter numbers by hand in this form.";
        els.formNote.dataset.filled = "";
        els.submit.disabled = false;
      },
    });
    if (slot.token === token) {
      slot.controller = ctrl;
    } else {
      ctrl.stop();
    }
  } catch {
    slot.token = null;
    slot.controller = null;
    showCamError(prefix, "The camera check could not start. Reload the page and try again, or enter numbers by hand.");
    setCamUi(prefix, idleStatus("Camera check could not start."));
  }
}

// ---------- Form handling ----------

function parseField(input: HTMLInputElement): number | null {
  const raw = input.value.trim();
  if (raw === "") return null;
  return Number(raw);
}

function collectReading(prefix: SlotName): { reading: VitalsReading | null; errors: string[] } {
  const els = slots[prefix];
  const heartRate = parseField(els.hr);
  const hrv = parseField(els.hrv);
  const breathingRate = parseField(els.br);
  const errors = validateReadingFields({ heartRate, hrv, breathingRate });
  if (errors.length > 0) return { reading: null, errors };
  const slot = cam[prefix];
  const fromCamera =
    slot.fill !== null &&
    heartRate === slot.fill.hr &&
    breathingRate === slot.fill.br &&
    els.symptoms.checked === false;
  const source: VitalsSource = fromCamera ? "webcam" : "manual";
  const quality: VitalsQuality = fromCamera && slot.fill ? slot.fill.quality : "manual";
  return {
    reading: {
      heartRate: heartRate as number,
      hrv,
      breathingRate,
      symptoms: els.symptoms.checked,
      source,
      quality,
      capturedAt: new Date().toISOString(),
    },
    errors: [],
  };
}

function renderBeforeResult(): void {
  const box = $("before-result");
  const mapping = state.beforeMapping;
  if (!mapping) {
    box.innerHTML = "";
    return;
  }
  if (mapping.status === "guarded") {
    box.innerHTML = guardHtml(mapping);
    return;
  }
  box.innerHTML = mappingHtml(mapping, "Before reading", "before-score");
}

function savePendingIfNeeded(): void {
  // Once a session is compared, the credited practice is locked and no new
  // pending state may be written for it.
  if (state.savedSignature !== null || state.comparison !== null) return;
  if (!state.before || !state.beforeMapping || state.beforeMapping.status !== "mapped" || !state.recommendation || !state.chosenPractice) {
    return;
  }
  savePending({
    startedAt: state.startedAt,
    before: state.before,
    ruleId: state.recommendation.ruleId,
    goal: state.recommendation.goal,
    chosenPractice: state.chosenPractice,
  });
}

function renderRecommendation(): void {
  const card = $("recommend-card");
  const body = $("recommend-body");
  const rec = state.recommendation;
  if (!rec || state.beforeMapping?.status !== "mapped") {
    card.hidden = true;
    body.innerHTML = "";
    return;
  }
  card.hidden = false;
  if (!state.chosenPractice) state.chosenPractice = ensureChosenPractice(rec);
  const locked = state.savedSignature !== null;
  body.innerHTML = recommendationBodyHtml(rec, state.chosenPractice, locked);
  const select = $("practice-done") as HTMLSelectElement;
  select.addEventListener("change", () => {
    // A compared session is terminal: the credited practice cannot change.
    if (state.savedSignature !== null || state.comparison !== null) {
      if (state.chosenPractice) select.value = chosenPracticeValue(state.chosenPractice);
      return;
    }
    const option = select.selectedOptions[0];
    if (!option) return;
    const match = practiceOptions(rec).find((o) => o.value === option.value);
    if (!match) return;
    state.chosenPractice = match.practice;
    savePendingIfNeeded();
  });
}

function lockPracticeChoice(): void {
  const select = document.getElementById("practice-done") as HTMLSelectElement | null;
  if (!select) return;
  select.disabled = true;
  if (state.chosenPractice) select.value = chosenPracticeValue(state.chosenPractice);
  const help = select.nextElementSibling;
  if (help) {
    help.textContent = "Practice credited and locked for this session. Start a new session to change the practice.";
  }
}

function unlockAfter(): void {
  const mapped = state.beforeMapping?.status === "mapped";
  $("after-locked").hidden = mapped;
  $("after-grid").hidden = !mapped;
}

function resetAfterUi(): void {
  state.after = null;
  state.afterMapping = null;
  state.comparison = null;
  state.saved = false;
  state.savedOk = false;
  state.savedSignature = null;
  cam.after.fill = null;
  const els = slots.after;
  els.hr.value = "";
  els.hrv.value = "";
  els.br.value = "";
  els.symptoms.checked = false;
  els.formNote.textContent = "";
  els.formNote.dataset.filled = "";
  $("after-result").innerHTML = "";
  $("comparison-result").innerHTML = "";
  showError("after", []);
  showCamError("after", "");
  setCamUi("after", idleStatus());
}

function resetSession(clearForm = true): void {
  stopAllScanners();
  state.before = null;
  state.beforeMapping = null;
  state.recommendation = null;
  state.chosenPractice = null;
  state.startedAt = "";
  state.after = null;
  state.afterMapping = null;
  state.comparison = null;
  state.saved = false;
  state.savedOk = false;
  state.savedSignature = null;
  clearPending();
  cam.before.fill = null;
  const b = slots.before;
  if (clearForm) {
    b.hr.value = "";
    b.hrv.value = "";
    b.br.value = "";
    b.symptoms.checked = false;
    b.formNote.textContent = "";
    b.formNote.dataset.filled = "";
  }
  showError("before", []);
  showCamError("before", "");
  setCamUi("before", idleStatus());
  $("before-result").innerHTML = "";
  renderRecommendation();
  resetAfterUi();
  unlockAfter();
}

function applyBeforeReading(reading: VitalsReading): void {
  const mapping = mapVitals(reading);
  stopAllScanners();
  state.before = reading;
  state.beforeMapping = mapping;
  state.startedAt = new Date().toISOString();
  // A new before reading starts a new session; clear any previous after result.
  resetAfterUi();
  const rec = mapping.status === "mapped" ? recommendPractice(mapping, summarizeHistory(state.sessions)) : null;
  state.recommendation = rec;
  if (rec) {
    state.chosenPractice = ensureChosenPractice(rec);
    savePendingIfNeeded();
  } else {
    state.chosenPractice = null;
    clearPending();
  }
  renderBeforeResult();
  renderRecommendation();
  unlockAfter();
}

function onSubmitBefore(): void {
  const { reading, errors } = collectReading("before");
  if (!reading) {
    showError("before", errors);
    // Do not leave an older before result, recommendation, or unlocked after
    // panel on screen beside the validation error.
    stopAllScanners();
    state.before = null;
    state.beforeMapping = null;
    state.recommendation = null;
    state.chosenPractice = null;
    state.startedAt = "";
    clearPending();
    $("before-result").innerHTML = "";
    renderRecommendation();
    resetAfterUi();
    unlockAfter();
    return;
  }
  showError("before", []);
  applyBeforeReading(reading);
}

function renderComparison(): void {
  const box = $("comparison-result");
  const comparison = state.comparison;
  const rec = state.recommendation;
  if (!comparison || !rec || !state.before || !state.after) {
    box.innerHTML = "";
    return;
  }
  const saveText = state.saved
    ? state.savedOk
      ? "Saved to this browser only (local storage). Nothing was uploaded."
      : "Your browser blocked local storage, so this session is shown here but was not saved."
    : "";
  box.innerHTML = comparisonHtml(comparison, rec, state.chosenPractice, state.before, state.after, saveText);
}

function applyAfterReading(reading: VitalsReading): void {
  stopAllScanners();
  const before = state.before;
  const beforeMapping = state.beforeMapping;
  const rec = state.recommendation;
  const allowed = before && beforeMapping && beforeMapping.status === "mapped" && rec;
  state.after = reading;
  state.afterMapping = mapVitals(reading);
  state.comparison = null;
  const resultBox = $("after-result");
  const compBox = $("comparison-result");
  if (state.afterMapping.status === "guarded") {
    compBox.innerHTML = "";
    resultBox.innerHTML = guardHtml(state.afterMapping);
    return;
  }
  resultBox.innerHTML = "";
  if (!allowed || !before || !beforeMapping || !rec) {
    compBox.innerHTML = guardMessageHtml("No comparison shown — a valid before reading is needed", [
      "Take a valid before reading first, then take the after reading again.",
    ]);
    return;
  }
  const comparison = compareMappings(beforeMapping, state.afterMapping);
  state.comparison = comparison;
  const practice = state.chosenPractice ?? ensureChosenPractice(rec);
  state.chosenPractice = practice;
  const identity = {
    ruleId: rec.ruleId,
    practice,
    after: {
      heartRate: reading.heartRate,
      hrv: reading.hrv,
      breathingRate: reading.breathingRate,
      symptoms: reading.symptoms,
      source: reading.source,
      quality: reading.quality,
    },
    before: { heartRate: before.heartRate, hrv: before.hrv, breathingRate: before.breathingRate },
    startedAt: state.startedAt,
  };
  const signature = JSON.stringify(identity);
  if (state.savedSignature !== signature) {
    const record = buildSessionRecord({
      id: newId(),
      startedAt: state.startedAt || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      before,
      after: reading,
      beforeMapping,
      afterMapping: state.afterMapping,
      ruleId: rec.ruleId,
      ruleGoal: rec.goal,
      practice,
    });
    const saved = appendSession(record);
    state.sessions = saved.sessions;
    state.saved = true;
    state.savedOk = saved.ok;
    state.savedSignature = signature;
    clearPending();
    renderHistory();
  } else {
    state.saved = true;
  }
  lockPracticeChoice();
  renderComparison();
}

function onSubmitAfter(): void {
  if (state.beforeMapping?.status !== "mapped") return;
  const { reading, errors } = collectReading("after");
  if (!reading) {
    showError("after", errors);
    // Drop a stale guard or comparison from an earlier attempt so the error is
    // not shown beside old results.
    state.after = null;
    state.afterMapping = null;
    state.comparison = null;
    $("after-result").innerHTML = "";
    $("comparison-result").innerHTML = "";
    return;
  }
  showError("after", []);
  applyAfterReading(reading);
}

// ---------- History ----------

function renderHistory(): void {
  const sessions = state.sessions;
  ($("history-clear") as HTMLButtonElement).hidden = sessions.length === 0;
  $("history-body").innerHTML = historyHtml(sessions, summarizeHistory(sessions));
}

function refreshRecommendationForHistory(): void {
  // History changed: rebuild the on-screen recommendation from the current
  // saved sessions so its history note and order cannot go stale. The rule
  // and goal never depend on history. Keep the credited practice, and keep
  // the lock when a compared session already locked it.
  if (!state.before || state.beforeMapping?.status !== "mapped" || !state.recommendation) return;
  const rec = recommendPractice(state.beforeMapping, summarizeHistory(state.sessions));
  if (!rec) return;
  state.recommendation = rec;
  state.chosenPractice = ensureChosenPractice(rec, state.chosenPractice);
  savePendingIfNeeded();
  renderRecommendation();
}

function restorePending(): void {
  const pending = loadPending();
  if (!pending) return;
  const mapping = mapVitals(pending.before);
  if (mapping.status !== "mapped") {
    clearPending();
    return;
  }
  const rec = recommendPractice(mapping, summarizeHistory(state.sessions));
  if (!rec) {
    clearPending();
    return;
  }
  state.before = pending.before;
  state.beforeMapping = mapping;
  state.startedAt = pending.startedAt;
  state.recommendation = rec;
  state.chosenPractice = ensureChosenPractice(rec, pending.chosenPractice);
  const b = slots.before;
  b.hr.value = String(pending.before.heartRate);
  b.hrv.value = pending.before.hrv === null ? "" : String(pending.before.hrv);
  b.br.value = pending.before.breathingRate === null ? "" : String(pending.before.breathingRate);
  b.symptoms.checked = false;
  b.formNote.textContent =
    "Restored your before reading from this browser. Take the practice, then add the after reading below. Press \"Use before reading\" again to replace it.";
  b.formNote.dataset.filled = "";
  savePendingIfNeeded();
  renderBeforeResult();
  renderRecommendation();
  unlockAfter();
}

// ---------- Boot ----------

function init(): void {
  renderShell();
  initGlossary();
  state.sessions = loadSessions();
  renderHistory();

  for (const prefix of ["before", "after"] as SlotName[]) {
    setCamUi(prefix, idleStatus());
    slots[prefix].camStart.addEventListener("click", () => startScanner(prefix));
    slots[prefix].camStop.addEventListener("click", () => {
      stopScanner(prefix, "Camera check stopped. Nothing was saved. You can retry or enter numbers by hand.");
      showError(prefix, []);
    });
  }
  $("before-submit").addEventListener("click", onSubmitBefore);
  $("after-submit").addEventListener("click", onSubmitAfter);

  $("history-clear").addEventListener("click", () => {
    const ok = clearSessions();
    state.sessions = [];
    renderHistory();
    refreshRecommendationForHistory();
    $("history-status").textContent = ok
      ? "Saved sessions cleared from this browser."
      : "Saved sessions were cleared from this page, but the browser blocked local storage.";
  });

  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const startOver = target.closest('[data-action="start-over"]');
    if (startOver) {
      resetSession(true);
      $("before-card").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const newSession = target.closest("#new-session");
    if (newSession) {
      resetSession(true);
      $("before-card").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  window.addEventListener("pagehide", stopAllScanners);
  window.addEventListener("beforeunload", stopAllScanners);

  unlockAfter();
  restorePending();
}

init();
