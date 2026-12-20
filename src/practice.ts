import "./styles.css";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import {
  PRACTICE_SEQUENCES,
  STYLE_ORDER,
  STYLE_LABELS,
  STYLE_NOTES,
  STYLE_VAYU_OVERLAY,
  KUNDALINI_NOTE,
  TANTRA_NOTE,
  KEMETIC_NOTE,
  GENTLE_KUMBHAKA,
  GENTLE_KUMBHAKA_ID,
} from "./data/sequences";
import { renderBodyTargets } from "./bodyTargetsView";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { CHANNEL_BY_ID, ACUPOINT_BY_CODE } from "./data/channels";
import { meridianSvg, channelChips } from "./meridianDiagram";
import { isSoundEnabled, playCue, setSoundEnabled, unlockAudio } from "./audio";
import { initPwa, refreshPwaUi } from "./pwa";
import { getWakeLockStatus, setWakeLock, wakeLockNote, type WakeLockStatus } from "./wakeLock";
import {
  cancelSpeech,
  isSpeechSupported,
  loadVoicePrefs,
  saveVoicePrefs,
  speakText,
  voiceDelayMs,
  type VoicePrefs,
  type VoiceTiming,
} from "./voice";
import { BAND_LABELS, DETECTION_METHOD, DETECTION_SHORT_NOTE, detectEnergyPoints } from "./energyDetection";
import { mountBreathEnergyDiagram, setBreathEnergyDot, breathEnvelope } from "./breathEnergy";
import { VAYU_BY_ID, VAYU_BREATH_MAP, vayuCueText, type VayuId, type VayuPhaseKind } from "./data/vayus";
import { mountVayuDiagram, type VayuDiagramHandle } from "./vayuDiagram";
import { poseVayuGuide } from "./poseVayus";
import { poseVayuBoxHtml, drawPoseWinds, type PoseWindLayerRefs } from "./poseVayuView";
import { term, glossaryBar, initGlossary } from "./glossaryUI";
import { renderImageCredit } from "./imageCredit";
import type { GlossaryId } from "./data/glossary";
import {
  PRACTICE_VIEWS,
  PRACTICE_VIEW_NOTE,
  PRACTICE_VIEW_SHORT_NOTE,
  POSE_ACCESS,
  viewCoverage,
  viewLabel,
  type PracticeViewId,
} from "./data/accessViews";
import type {
  BreathPhaseKind,
  CenterId,
  Pose,
  PracticeSequence,
  Style,
} from "./data/types";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const poseById = new Map(POSES.map((p) => [p.id, p]));
const centerById = new Map(CENTERS.map((c) => [c.id, c]));
const patternById = new Map(BREATH_PATTERNS.map((p) => [p.id, p]));

// Built-in sequences plus an optional custom guide from the Find page
// (?plan=pose,ids&title=...&style=...&breaths=...&pattern=...).
const CUSTOM_SEQUENCE_ID = "custom-guide";
// Custom-guide links accept up to 24 poses (the planner uses at most 20 main
// poses plus one closing rest) and up to 20 suggested breaths per pose.
const MAX_CUSTOM_POSES = 24;
const MAX_CUSTOM_BREATHS = 20;
const runtimeSequences: PracticeSequence[] = [...PRACTICE_SEQUENCES];

// Planner reasons carried from the Find page (?why=pose-id=reason). They are
// plain text, shown beside each slide as "Why this pose?".
let customWhy = new Map<string, string>();

function customSequenceFromParams(params: URLSearchParams): PracticeSequence | null {
  const rawPlan = params.get("plan");
  if (!rawPlan) return null;
  const ids: string[] = [];
  for (const part of rawPlan.split(",")) {
    const id = part.trim();
    if (poseById.has(id) && !ids.includes(id)) ids.push(id);
  }
  const limited = ids.slice(0, MAX_CUSTOM_POSES);
  if (limited.length < 2) return null;
  const title = ((params.get("title") ?? "").trim() || "Custom guide").slice(0, 88);
  const reqStyle = params.get("style") as Style | null;
  const style: Style = reqStyle && STYLE_ORDER.includes(reqStyle) ? reqStyle : "hatha";
  const rawBreaths = Number(params.get("breaths"));
  const suggestedBreaths = Number.isFinite(rawBreaths)
    ? Math.min(MAX_CUSTOM_BREATHS, Math.max(1, Math.round(rawBreaths)))
    : 4;
  const breathPattern =
    params.get("pattern") === GENTLE_KUMBHAKA_ID ? GENTLE_KUMBHAKA : undefined;
  const why = new Map<string, string>();
  for (const entry of params.getAll("why")) {
    const eq = entry.indexOf("=");
    if (eq <= 0) continue;
    const id = entry.slice(0, eq).trim();
    const reason = entry.slice(eq + 1).replace(/\s+/g, " ").trim().slice(0, 220);
    if (limited.includes(id) && reason) why.set(id, reason);
  }
  customWhy = why;
  const anyNonBeginner = limited.some((id) => poseById.get(id)?.difficulty !== "beginner");
  return {
    id: CUSTOM_SEQUENCE_ID,
    style,
    title,
    level: anyNonBeginner ? "mixed" : "beginner",
    summary:
      "Custom guide from the Find page. Poses were chosen by the rule-based planner from this 109-pose library. It is a general plan, not a personal medical or yoga prescription. Move gently, use the modifications shown, and skip anything that does not feel safe today.",
    suggestedBreaths,
    breathPattern,
    poses: limited,
  };
}

const centerColor = (id: CenterId): string => `hsl(${centerById.get(id)?.hue ?? 0} 75% 55%)`;

const DEFAULT_SPINE = { crown: [0.5, 0.14] as [number, number], base: [0.5, 0.78] as [number, number] };

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

interface OverlayHalo {
  el: SVGCircleElement;
  baseR: number;
  baseOpacity: number;
}

interface OverlayRefs {
  halos: OverlayHalo[];
  cores: { el: SVGCircleElement; baseR: number }[];
  dot: SVGCircleElement | null;
  at: (t: number) => [number, number];
  winds: PoseWindLayerRefs[];
}

// Per-slide overlay refs so the breath timer can pulse the active nodes and
// move the gold breath marker without redrawing the overlay each frame.
const overlayRefs = new Map<number, OverlayRefs>();

function drawOverlay(svg: SVGSVGElement, pose: Pose, W: number, H: number, index: number): void {
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.replaceChildren();

  const halos: OverlayHalo[] = [];
  const cores: { el: SVGCircleElement; baseR: number }[] = [];
  const detection = detectEnergyPoints(pose);
  const detectedByCenter = new Map(detection.centers.map((c) => [c.center, c]));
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

  // Colored directional arrows for this pose's five-winds guide, under the
  // chakra nodes and breath dot.
  const windRefs = drawPoseWinds(svg, pose, W, H, `pw-${index}`);
  const guide = poseVayuGuide(pose);
  const windDesc = guide.winds
    .map((id, i) => `${VAYU_BY_ID.get(id)?.name ?? id} (${i === 0 ? "primary" : "supporting"})`)
    .join(", ");

  const activeDesc: string[] = [];
  const quietDesc: string[] = [];
  for (const c of CENTERS) {
    const det = detectedByCenter.get(c.id);
    const score = det?.score ?? 0;
    const [x, y] = at(c.spineAnchor);
    const color = `hsl(${c.hue} 75% 55%)`;
    const g = svgEl("g", {});
    const title = svgEl("title", {});
    const bandText = det ? BAND_LABELS[det.band].toLowerCase() : "quiet";
    title.textContent = `${c.english} (${c.sanskrit}): ${
      det?.active ? `${score.toFixed(2)} active (${bandText})` : det?.listed ? `${score.toFixed(2)} subtle, below active threshold` : "quiet"
    } — traditional / symbolic`;
    g.appendChild(title);

    if (det?.active) {
      activeDesc.push(`${c.english} ${score.toFixed(2)} ${bandText}`);
      const coreR = unit * (0.014 + 0.03 * score);
      const haloR = coreR * (1.7 + 0.9 * score);
      const haloOpacity = 0.16 + 0.2 * score;
      const halo = svgEl("circle", {
        cx: x, cy: y, r: haloR,
        fill: color, opacity: haloOpacity, class: "overlay-halo",
      }) as SVGCircleElement;
      g.appendChild(halo);
      halos.push({ el: halo, baseR: haloR, baseOpacity: haloOpacity });
      const core = svgEl("circle", {
        cx: x, cy: y, r: coreR, fill: color, opacity: 0.95,
        stroke: "rgba(255,255,255,0.9)", "stroke-width": Math.max(1.2, unit * 0.003),
        class: "overlay-core",
      }) as SVGCircleElement;
      g.appendChild(core);
      cores.push({ el: core, baseR: coreR });
    } else if (det?.listed) {
      quietDesc.push(`${c.english} subtle ${score.toFixed(2)}`);
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: Math.max(4, unit * 0.011),
          fill: "none", stroke: color, opacity: 0.85,
          "stroke-width": Math.max(1.4, unit * 0.003),
        }),
      );
    } else {
      quietDesc.push(`${c.english} quiet`);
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

  // Gold breath marker: follows the practice breath timer when it runs.
  const dotR = Math.max(4, unit * 0.017);
  const dot = svgEl("circle", {
    class: "overlay-breath-dot",
    cx: 0, cy: 0, r: dotR,
    fill: "#ffd56b",
    stroke: "#7a5c10",
    "stroke-width": Math.max(1.2, unit * 0.003),
    opacity: 0,
    "pointer-events": "none",
    "aria-hidden": "true",
  }) as SVGCircleElement;
  const [dx, dy] = at(0.5);
  dot.setAttribute("cx", dx.toFixed(1));
  dot.setAttribute("cy", dy.toFixed(1));
  svg.appendChild(dot);
  overlayRefs.set(index, { halos, cores, dot, at, winds: windRefs });

  svg.setAttribute(
    "aria-label",
    `Energy center overlay for ${pose.names.english}. Active: ${activeDesc.join(", ") || "none"}. ` +
      `Quiet or subtle: ${quietDesc.join(", ") || "none"}. Energy flow: ${pose.energyFlow.name}. ` +
      `${pose.energyFlow.description} Five winds for this pose: ${windDesc}. ` +
      `Wind arrows show traditional symbolic directions and brighten with the matching breath phase. ` +
      `Detection basis: ${detection.basis} ` +
      `Energy scores, detection, flow, and winds are traditional and symbolic, not measured. ` +
      `When the breath timer runs, a gold breath marker moves with the breath cycle.`,
  );
}

// Applies the breath envelope (0..1) to the active slide: active node halos
// brighten and grow slightly, and the gold breath dot moves along the spine.
function updateSlideBreath(
  index: number,
  env: number,
  dotT: number,
  dotOn: boolean,
  windPhase: VayuPhaseKind | null = null,
  windProgress: number | null = null,
): void {
  const refs = overlayRefs.get(index);
  if (!refs) return;
  for (const h of refs.halos) {
    h.el.setAttribute("r", (h.baseR * (1 + 0.16 * env)).toFixed(1));
    h.el.setAttribute("opacity", Math.min(0.85, h.baseOpacity + 0.24 * env).toFixed(3));
  }
  for (const c of refs.cores) {
    c.el.setAttribute("r", (c.baseR * (1 + 0.08 * env)).toFixed(1));
  }
  if (refs.dot) {
    const [x, y] = refs.at(dotT);
    refs.dot.setAttribute("cx", x.toFixed(1));
    refs.dot.setAttribute("cy", y.toFixed(1));
    refs.dot.setAttribute("opacity", dotOn ? "1" : "0");
  }
  for (const w of refs.winds) {
    const phaseOn = windPhase !== null && VAYU_BREATH_MAP[windPhase].ids.includes(w.id);
    w.g.classList.toggle("is-phase-on", phaseOn);
    const off = phaseOn && windProgress !== null ? ((1 - windProgress) * 100).toFixed(2) : "0";
    for (const path of w.flows) {
      if (path.style.strokeDashoffset !== off) path.style.strokeDashoffset = off;
    }
  }
}

// ---------- Breath phases (pose cue or sequence breath pattern) ----------

type PhaseKind = BreathPhaseKind;

interface PracticePhase {
  kind: PhaseKind;
  seconds: number;
  label: string;
  hint: string;
  announce: string;
}

const PHASE_NAMES: Record<PhaseKind, string> = {
  inhale: "in",
  "hold-in": "hold",
  exhale: "out",
  "hold-out": "hold out",
};

function phaseLabels(kind: PhaseKind, seconds: number): { label: string; hint: string; announce: string } {
  switch (kind) {
    case "inhale":
      return {
        label: "Breathe in",
        hint: "Let the breath come in softly through the nose.",
        announce: `Breathe in for ${seconds} seconds.`,
      };
    case "hold-in":
      return {
        label: "Hold gently",
        hint: "Stay soft at the top. Keep the hold short and easy. Breathe out sooner if you need to.",
        announce: `Hold gently for ${seconds} seconds. Breathe out sooner if you need to.`,
      };
    case "exhale":
      return {
        label: "Breathe out",
        hint: "Let the breath leave slowly and softly.",
        announce: `Breathe out for ${seconds} seconds.`,
      };
    case "hold-out":
      return {
        label: "Hold out gently",
        hint: "Stay soft and still. Breathe in sooner if you need to.",
        announce: `Hold gently for ${seconds} seconds. Breathe in sooner if you need to.`,
      };
  }
}

function summaryFromPhases(phases: { kind: PhaseKind; seconds: number }[]): string {
  return phases.map((p) => `${p.seconds} ${PHASE_NAMES[p.kind]}`).join(" / ");
}

function secondsOf(phases: { kind: PhaseKind; seconds: number }[], kind: PhaseKind): number | undefined {
  return phases.find((p) => p.kind === kind)?.seconds;
}

function breathLabelText(label: "traditional" | "modern"): string {
  return label === "traditional" ? "Traditional practice" : "Modern technique";
}

function breathLabelBadge(label: "traditional" | "modern"): string {
  return label === "traditional"
    ? `<span class="badge badge-traditional">Traditional practice</span>`
    : `<span class="badge badge-diff">Modern technique</span>`;
}

function phasesForPose(pose: Pose): PracticePhase[] {
  const override = activeSequence?.breathPattern;
  if (override) {
    return override.phases.map((p) => ({
      kind: p.kind,
      seconds: p.seconds,
      ...phaseLabels(p.kind, p.seconds),
    }));
  }
  return [
    {
      kind: "inhale",
      seconds: pose.breathCue.inhaleSeconds,
      ...phaseLabels("inhale", pose.breathCue.inhaleSeconds),
    },
    {
      kind: "exhale",
      seconds: pose.breathCue.exhaleSeconds,
      ...phaseLabels("exhale", pose.breathCue.exhaleSeconds),
    },
  ];
}

function cycleMs(phases: PracticePhase[]): number {
  return phases.reduce((sum, p) => sum + p.seconds * 1000, 0);
}

function formatSeconds(totalSeconds: number): string {
  const t = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(t / 60);
  const secs = t % 60;
  if (mins > 0) return `${mins} min${secs ? ` ${secs} s` : ""}`;
  return `${t} s`;
}

function formatClock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function holdText(phases: PracticePhase[], breaths: number, seq: PracticeSequence): string {
  const totalSec = Math.round((breaths * cycleMs(phases)) / 1000);
  const source = seq.breathPattern ? "this sequence's breath pattern" : "this pose's breath cue";
  return `${breaths} slow breath${breaths === 1 ? "" : "s"} (about ${formatSeconds(totalSec)} with ${source})`;
}

function renderSlideMeridian(pose: Pose): string {
  const active = pose.meridianOpenings.map((m) => m.channel);
  const rows = pose.meridianOpenings
    .map((mo) => {
      const ch = CHANNEL_BY_ID.get(mo.channel);
      const pts = mo.points
        .map((code) => {
          const p = ACUPOINT_BY_CODE.get(code);
          return p ? `<strong>${esc(code)}</strong> ${esc(p.name)}` : esc(code);
        })
        .join(", ");
      return `<li><strong>${esc(ch?.code ?? "")} · ${esc(ch?.name ?? mo.channel)}</strong>: ${pts}
        <div class="muted">${esc(mo.note)}</div></li>`;
    })
    .join("");
  return `
    <div class="meridian-box slide-meridian-box">
      <h3>Meridian lines &amp; acupoints <span class="badge badge-traditional">Traditional / symbolic</span> ${term("meridian")}</h3>
      <div class="channel-chips">${channelChips(active)}</div>
      <ul class="plain small opening-list">${rows}</ul>
      <p class="muted small">${esc(MERIDIAN_SHORT_LINE)} Meridian and acupoint links are traditional Chinese medicine maps, not measurements. Research status: no high-quality study shows meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019). This app gives no needling or acupressure instructions. <a href="/channels.html#research-findings">Read the channel map and cited research</a>.</p>
    </div>`;
}

const REST_IDS = new Set(["savasana", "balasana", "makarasana"]);

function whyForPose(pose: Pose, index: number, seq: PracticeSequence): { text: string; badge: string; badgeClass: string } {
  const custom = seq.id === CUSTOM_SEQUENCE_ID ? customWhy.get(pose.id) : "";
  if (custom) return { text: custom, badge: "Rule-based plan", badgeClass: "badge-diff" };
  const benefit = (pose.benefits[0] ?? "A useful shape for this sequence").replace(/\.$/, "");
  const lc = benefit.charAt(0).toLowerCase() + benefit.slice(1);
  if (seq.id === CUSTOM_SEQUENCE_ID) {
    // No planner reason was passed in the link: show the pose's own benefit
    // and label it as such, not as a planner reason.
    return { text: `Pose benefit: ${lc}.`, badge: "Pose data", badgeClass: "badge-diff" };
  }
  const last = index === seq.poses.length - 1;
  if (last && REST_IDS.has(pose.id)) {
    return { text: `Closing rest shape for ${seq.title}: ${lc}.`, badge: "Curated sequence", badgeClass: "badge-diff" };
  }
  if (REST_IDS.has(pose.id)) {
    return {
      text: `Rest shape in the middle of ${seq.title} to reset before the next pose: ${lc}.`,
      badge: "Curated sequence",
      badgeClass: "badge-diff",
    };
  }
  if (index === 0) {
    return { text: `Opening pose for ${seq.title}: ${lc}.`, badge: "Curated sequence", badgeClass: "badge-diff" };
  }
  if (pose.sides === 2) {
    return { text: `Part of ${seq.title}, practiced on both sides: ${lc}.`, badge: "Curated sequence", badgeClass: "badge-diff" };
  }
  return { text: `Part of ${seq.title}: ${lc}.`, badge: "Curated sequence", badgeClass: "badge-diff" };
}

function renderSlide(pose: Pose, index: number, total: number, seq: PracticeSequence): string {
  const pat = patternById.get(pose.breathCue.pattern);
  const why = whyForPose(pose, index, seq);
  const viewBlocks = (["chair", "supported"] as const)
    .map((view) => {
      const opt = POSE_ACCESS[pose.id]?.[view];
      if (!opt) return "";
      const meta = PRACTICE_VIEWS.find((v) => v.id === view);
      const skip = !!opt.skip;
      return `<div class="view-option${skip ? " is-skip" : ""}" data-view-option="${view}"${activeView === view ? "" : " hidden"}>
        <h3>${esc(meta?.label ?? view)} option ${skip ? `<span class="badge badge-traditional">Skip in this view</span>` : `<span class="badge badge-anatomy">Movement option</span>`}</h3>
        <p class="small">${esc(opt.cue)}</p>
      </div>`;
    })
    .join("");
  const effPhases = phasesForPose(pose);
  const activeChannels = pose.meridianOpenings.map((m) => m.channel);
  const seqLine = seq.breathPattern
    ? `<p class="small"><strong>Sequence breath pattern:</strong> ${esc(seq.breathPattern.name)} · ${summaryFromPhases(seq.breathPattern.phases)} ${breathLabelBadge(seq.breathPattern.label)}. ${esc(seq.breathPattern.description)} ${term("kumbhaka", "What is kumbhaka?")}</p>`
    : "";
  const detection = detectEnergyPoints(pose);
  const centers = detection.active
    .map((c) => {
      const def = centerById.get(c.center);
      return `<li class="center-row" title="${esc(c.reasons.join(" "))}">
        <span class="swatch" style="background:${centerColor(c.center)}" aria-hidden="true"></span>
        <span class="center-name">${esc(def?.english ?? c.center)} <em>(${esc(c.center)})</em></span>
        <span class="score">${c.score.toFixed(2)}</span>
        <span class="badge band-${c.band}">${esc(BAND_LABELS[c.band])}</span>
      </li>`;
    })
    .join("");
  const quietNote = detection.quiet.length
    ? `<p class="muted small">Quiet or subtle: ${detection.quiet
        .map((c) => `${esc(c.english)}${c.listed ? ` (${BAND_LABELS[c.band].toLowerCase()} ${c.score.toFixed(2)})` : " (quiet)"}`)
        .join(", ")}</p>`
    : "";
  const detectionReasons = detection.active
    .map(
      (c) =>
        `<li><strong>${esc(c.english)}</strong> (${c.score.toFixed(2)}, ${esc(BAND_LABELS[c.band])}): ${esc(c.reasons.join(" "))}</li>`,
    )
    .join("");

  return `
    <article class="pose-slide" data-index="${index}" aria-roledescription="slide" aria-label="${index + 1} of ${total}: ${esc(pose.names.english)}">
      <div class="slide-grid">
        <div class="slide-visuals">
          <figure class="slide-figure">
            <div class="pose-visual">
              <img class="pose-photo" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" draggable="false" />
              <svg class="overlay" role="img" aria-label="Energy center overlay for ${esc(pose.names.english)}"></svg>
            </div>
            <figcaption class="photo-credit">${renderImageCredit(pose)}</figcaption>
            <p class="muted small slide-diagram-caption"><strong>Energy centers on the pose</strong> <span class="badge badge-traditional">Traditional / symbolic</span> Filled nodes are active points (score 0.40 and above); open rings are subtle points below 0.40; dashed rings are quiet centers. While the breath timer runs, active nodes brighten with your breath, and a gold breath marker rises from the base toward the crown on the inhale and settles back on the exhale. Colored arrows show the main winds of this pose (the primary wind is brighter); they brighten and flow when the breath phase matches and stay still under reduced motion.</p>
          </figure>
          <figure class="slide-meridian-figure">
            <p class="slide-figure-title"><strong>Meridian lines</strong> <span class="badge badge-traditional">Traditional / symbolic</span></p>
            ${meridianSvg(activeChannels)}
            <figcaption class="muted small">Schematic front and back map. Highlighted lines are channels traditionally linked with this pose. ${esc(MERIDIAN_SHORT_LINE)}</figcaption>
          </figure>
        </div>
        <div class="slide-body">
          <div class="pose-head">
            <h2>${esc(pose.names.english)} <span class="sanskrit">${esc(pose.names.sanskrit)}</span></h2>
            <div class="tags">
              ${pose.styles.map((s) => `<span class="badge badge-style">${esc(s)}</span>`).join("")}
              <span class="badge badge-diff">${esc(pose.difficulty)}</span>
            </div>
          </div>
          ${pose.sides === 2 ? `<div class="side-track" aria-label="This pose is practiced on both sides">
            <span class="side-badge" data-side="left">Left side</span>
            <span class="side-badge" data-side="right">Right side</span>
            <span class="muted small">Alternate sides when the chime sounds.</span>
          </div>` : ""}
          <div class="why-box" data-why-box>
            <h3>Why this pose? <span class="badge ${why.badgeClass}">${esc(why.badge)}</span></h3>
            <p class="small">${esc(why.text)}</p>
          </div>
          ${viewBlocks}
          <div class="flow-box">
            <h3>Energy flow ${term("subtle-body")} <span class="badge badge-traditional">Traditional / symbolic</span></h3>
            <p class="small"><strong>${esc(pose.energyFlow.name)}</strong> — ${esc(pose.energyFlow.description)}</p>
          </div>
          ${poseVayuBoxHtml(pose, { pattern: seq.breathPattern, termHtml: term("vayu") })}
          <details class="small slide-details body-targets-details">
            <summary>Muscles and organs <span class="badge badge-anatomy">Modern anatomy</span></summary>
            ${renderBodyTargets(pose, { heading: false, compact: true })}
          </details>
          <p class="small"><strong>Breath cue:</strong> ${esc(pat?.name ?? pose.breathCue.pattern)} · ${pose.breathCue.inhaleSeconds}s in / ${pose.breathCue.exhaleSeconds}s out. ${esc(pose.breathCue.instruction)}</p>
          ${seqLine}
          <p class="small"><strong>Suggested stay:</strong> ${esc(holdText(effPhases, seq.suggestedBreaths, seq))}, if comfortable.${pose.sides === 2 ? " This pose is practiced on the left and right sides; the timer alternates sides for you." : ""} Press Start to let the pose advance with the breath, or swipe or press Next at any time.</p>
          <h3>Energy centers ${term("chakra")} <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <ul class="centers">${centers}</ul>
          ${quietNote}
          <p class="small detection-basis"><strong>How these points were detected:</strong> ${esc(detection.basis)} <span class="muted">${esc(DETECTION_SHORT_NOTE)}</span></p>
          <details class="small slide-details">
            <summary>Why each active point scored this way</summary>
            <ul class="plain">${detectionReasons}</ul>
            <p class="muted small">${esc(DETECTION_METHOD)}</p>
          </details>
          ${renderSlideMeridian(pose)}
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

const ENTRY_OPTIONS = [0, 3, 5, 10, 15];
const BREATH_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20];

let activeStyle: Style = "hatha";
let activeSequence: PracticeSequence | null = null;
let slidePoses: Pose[] = [];
let slideIndex = 0;
let currentSide: "left" | "right" = "left";
let soundOn = isSoundEnabled();
let lastPhaseKey = "";

// Spoken guide, screen wake lock, and offline app state.
let voicePrefs: VoicePrefs = loadVoicePrefs();
const voiceSupported = isSpeechSupported();
let voiceKey = "";
let lastVoicePoseKey = "";
let voiceTimer: number | null = null;
let wakeWanted = false;

// Auto-advance slideshow settings.
let autoAdvanceOn = true;
let entrySeconds = 5;
let breathsPerPose = 5;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Session preferences (panel width, text size, practice view) ----------

const LS_PANEL = "yoga-visualizer:session-panel-width";
const LS_TEXT = "yoga-visualizer:text-size";
const LS_VIEW = "yoga-visualizer:practice-view";
let panelWidth = 330;
let textLarge = false;
let activeView: PracticeViewId = "standard";

function savePref(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore storage failures */
  }
}

function readSessionPrefs(): void {
  try {
    const w = Number(localStorage.getItem(LS_PANEL));
    if (Number.isFinite(w) && w >= 260) panelWidth = Math.min(560, w);
    textLarge = localStorage.getItem(LS_TEXT) === "large";
    const v = localStorage.getItem(LS_VIEW);
    if (v === "chair" || v === "supported") activeView = v;
  } catch {
    /* ignore storage failures */
  }
}

function clampPanelWidth(w: number): number {
  const max = Math.min(560, Math.max(260, window.innerWidth - 480));
  return Math.min(max, Math.max(260, Math.round(w)));
}

// One call per frame (or state change) keeps the circle, the side breath
// marker, and the current slide overlay in step with the same breath value.
function applySessionBreath(
  scale: number,
  dotT: number,
  env: number,
  dotOn: boolean,
  windPhase: VayuPhaseKind | null = null,
  windProgress: number | null = null,
): void {
  const orb = document.getElementById("pp-orb");
  if (orb) orb.style.setProperty("--pacer-scale", scale.toFixed(3));
  const sideSvg = document.getElementById("session-energy");
  if (sideSvg) setBreathEnergyDot(sideSvg, reduced.matches ? 0.5 : dotT);
  updateSlideBreath(
    slideIndex,
    reduced.matches ? 0 : env,
    reduced.matches ? 0.5 : dotT,
    dotOn,
    windPhase,
    reduced.matches ? null : windProgress,
  );
}

// ---------- Breath timer (follows the current pose and sequence breath pattern) ----------

let currentPose: Pose | null = null;
let currentPhases: PracticePhase[] = [];
let pacerStarted = false;
let pacerPlaying = false;
let pacerElapsedMs = 0;
let pacerLastNow = performance.now();
let pacerLastLive = "";
let entryActive = false;
let entryElapsedMs = 0;
let practiceComplete = false;

interface PaceInfo {
  phase: PracticePhase;
  elapsedMs: number;
  durationMs: number;
  progress: number;
  index: number;
}

function paceInfo(phases: PracticePhase[]): PaceInfo {
  const total = cycleMs(phases);
  const p = total > 0 ? pacerElapsedMs % total : 0;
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

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function announcePacer(text: string): void {
  if (text === pacerLastLive) return;
  pacerLastLive = text;
  setText("pp-live", text);
}

function targetBreaths(): number {
  return Math.max(1, breathsPerPose || activeSequence?.suggestedBreaths || 1);
}

function sidesForPose(pose: Pose | null): 1 | 2 {
  return pose?.sides === 2 ? 2 : 1;
}

function sideName(side: "left" | "right"): string {
  return side === "left" ? "Left side" : "Right side";
}

function phasePan(pose: Pose | null): number {
  return sidesForPose(pose) === 2 ? (currentSide === "left" ? -0.35 : 0.35) : 0;
}

function currentPhaseKey(): string {
  if (!currentPose || currentPhases.length === 0) return "";
  const info = paceInfo(currentPhases);
  return `${slideIndex}|${currentSide}|${info.index}|${info.phase.kind}`;
}

function maybePlayPhaseCue(): void {
  if (!pacerStarted || !pacerPlaying || practiceComplete || !currentPose) return;
  if (entryActive) {
    lastPhaseKey = "";
    return;
  }
  const info = paceInfo(currentPhases);
  const key = `${slideIndex}|${currentSide}|${info.index}|${info.phase.kind}`;
  if (key === lastPhaseKey) return;
  lastPhaseKey = key;
  playCue(info.phase.kind, phasePan(currentPose));
}

function cueStart(): void {
  if (!soundOn) return;
  unlockAudio();
  if (entryActive) {
    playCue("pose");
    lastPhaseKey = "";
  } else {
    playCue("pose-inhale", phasePan(currentPose));
    lastPhaseKey = currentPhaseKey();
  }
}

function updatePacerToggleUi(): void {
  const btn = document.getElementById("pp-toggle");
  if (!btn) return;
  btn.textContent = practiceComplete ? "Restart" : pacerPlaying ? "Pause" : pacerStarted ? "Resume" : "Start";
}

let vayuDiagram: VayuDiagramHandle | null = null;
let vayuLastKey = "";
const vayuEmphasisSets = new Map<Style, Set<VayuId>>();

function lineageStyle(): Style {
  return activeSequence?.style ?? activeStyle;
}

function vayuEmphasis(style: Style): Set<VayuId> {
  let set = vayuEmphasisSets.get(style);
  if (!set) {
    set = new Set(STYLE_VAYU_OVERLAY[style]?.emphasis ?? []);
    vayuEmphasisSets.set(style, set);
  }
  return set;
}

function vayuNames(ids: VayuId[]): string {
  return ids.map((id) => VAYU_BY_ID.get(id)?.name ?? id).join(" + ");
}

// ---------- Spoken guide (optional, built-in browser voice) ----------

const PHASE_VOICE_WIND: Record<VayuPhaseKind, string> = {
  inhale: "Prana moves inward and up through the chest. Vyana spreads outward to the arms and legs.",
  "hold-in": "Samana gathers at the core. Udana lifts through the throat toward the crown.",
  exhale: "Apana settles downward through the pelvis to the ground.",
  "hold-out": "Apana rests at the base. Samana stays gathered at the core.",
};

function sideVoicePrefix(pose: Pose): string {
  return pose.sides === 2 ? `${currentSide === "right" ? "Right" : "Left"} side. ` : "";
}

function poseVoiceText(pose: Pose, includeRatio: boolean): string {
  const guide = poseVayuGuide(pose);
  const primary = VAYU_BY_ID.get(guide.primary);
  const supporting = guide.supporting.map((id) => VAYU_BY_ID.get(id)?.name ?? id);
  let text = `${sideVoicePrefix(pose)}${pose.names.english}. Primary wind: ${primary?.name ?? guide.primary}, ${(primary?.direction ?? "").toLowerCase()}.`;
  if (supporting.length) text += ` Supporting winds: ${supporting.join(" and ")}.`;
  if (includeRatio) text += ` Breath: ${summaryFromPhases(currentPhases).replace(/ \/ /g, ", ")}.`;
  return text;
}

function voiceIsOn(): boolean {
  return voicePrefs.enabled && voiceSupported;
}

function cancelPendingVoice(): void {
  if (voiceTimer !== null) {
    window.clearTimeout(voiceTimer);
    voiceTimer = null;
  }
}

function stopVoicePlayback(cancel = true): void {
  cancelPendingVoice();
  if (cancel) cancelSpeech();
  voiceKey = "";
  lastVoicePoseKey = "";
}

function voiceNoteText(): string {
  if (!voiceSupported) {
    return "This browser has no built-in speech voice. Spoken guide is off. The bowl cues still work.";
  }
  return voicePrefs.enabled
    ? "Spoken cues use this device's built-in voice. Volume, timing, and pace are saved on this device. Bowl cues stay on their own switch."
    : "Optional: hear the pose name, breath phase, and wind direction. Uses this device's built-in voice; nothing is sent online. Bowl cues stay on their own switch.";
}

function updateVoiceNote(): void {
  const note = document.getElementById("pp-voice-note");
  if (note) note.textContent = voiceNoteText();
}

function voiceTimingOptions(): string {
  const options: [VoiceTiming, string][] = [
    ["phase-start", "Each phase, at the start"],
    ["phase-half", "Each phase, 0.5 s later"],
    ["phase-1", "Each phase, 1 s later"],
    ["pose-only", "Pose changes only"],
  ];
  return options
    .map(([value, label]) => `<option value="${value}"${voicePrefs.timing === value ? " selected" : ""}>${label}</option>`)
    .join("");
}

function voiceRateOptions(): string {
  const options: [number, string][] = [
    [0.85, "Slow"],
    [1, "Normal"],
    [1.15, "Fast"],
  ];
  return options
    .map(([value, label]) => `<option value="${value}"${Math.abs(voicePrefs.rate - value) < 0.01 ? " selected" : ""}>${label}</option>`)
    .join("");
}

// Called once per animation frame while the timer runs. Phase cues respect the
// chosen timing; the pose name and breath ratio open each pose.
function maybePlayVoiceCue(): void {
  if (!voiceIsOn() || !currentPose || !pacerStarted || !pacerPlaying || practiceComplete) return;
  const pose = currentPose;
  const poseKey = `${slideIndex}|${currentSide}`;

  if (entryActive) {
    const key = `entry|${poseKey}`;
    if (voiceKey === key) return;
    voiceKey = key;
    cancelPendingVoice();
    lastVoicePoseKey = poseKey;
    speakText(poseVoiceText(pose, voicePrefs.timing === "pose-only"), voicePrefs, true);
    return;
  }

  if (voicePrefs.timing === "pose-only") {
    const key = `pose|${poseKey}`;
    if (voiceKey === key) return;
    voiceKey = key;
    cancelPendingVoice();
    lastVoicePoseKey = poseKey;
    speakText(poseVoiceText(pose, true), voicePrefs, true);
    return;
  }

  const info = paceInfo(currentPhases);
  const key = `${poseKey}|${info.index}|${info.phase.kind}`;
  if (voiceKey === key) return;
  voiceKey = key;
  cancelPendingVoice();
  const prefix = lastVoicePoseKey !== poseKey ? `${poseVoiceText(pose, false)} ` : "";
  const text = `${prefix}${info.phase.announce} ${PHASE_VOICE_WIND[info.phase.kind]}`;
  lastVoicePoseKey = poseKey;
  const scheduledKey = key;
  const delay = voiceDelayMs(voicePrefs.timing);
  if (delay <= 0) {
    speakText(text, voicePrefs, true);
    return;
  }
  cancelSpeech();
  voiceTimer = window.setTimeout(() => {
    voiceTimer = null;
    if (voiceKey !== scheduledKey || !voiceIsOn() || !pacerStarted || !pacerPlaying || practiceComplete) return;
    speakText(text, voicePrefs, true);
  }, delay);
}

// ---------- Screen wake lock status ----------

function syncWakeLockUi(status: WakeLockStatus = getWakeLockStatus()): void {
  const el = document.getElementById("pp-wake-status");
  if (!el) return;
  el.textContent = wakeLockNote(status);
  el.dataset.status = status;
}

function syncWakeLock(): void {
  const want = !!(currentPose && pacerStarted && pacerPlaying && !practiceComplete);
  if (want === wakeWanted) return;
  wakeWanted = want;
  setWakeLock(want, (s) => syncWakeLockUi(s));
  syncWakeLockUi(getWakeLockStatus());
}

async function copyShareLink(): Promise<void> {
  const status = document.getElementById("pp-share-status");
  const url = window.location.href;
  let ok = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(url);
      ok = true;
    }
  } catch {
    ok = false;
  }
  if (!ok) {
    try {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    } catch {
      ok = false;
    }
  }
  if (status) status.textContent = ok ? "Share link copied." : "Copy failed. Copy the address bar link instead.";
}

function lessonQueryFor(seq: PracticeSequence): string {
  if (seq.id === CUSTOM_SEQUENCE_ID) {
    const p = new URLSearchParams(window.location.search);
    p.delete("sequence");
    return p.toString();
  }
  return `sequence=${encodeURIComponent(seq.id)}`;
}

function lessonUrlFor(seq: PracticeSequence): string {
  const q = lessonQueryFor(seq);
  return q ? `/lesson.html?${q}` : "/lesson.html";
}

// Built from the shared breath map so hold-out (Kemetic Rule of Four) is
// always described in the aria-label as well as the visible readout.
function vayuPhaseSummary(): string {
  const order: VayuPhaseKind[] = ["inhale", "hold-in", "exhale", "hold-out"];
  return order
    .map((kind) => `${VAYU_BREATH_MAP[kind].label} lights ${vayuNames(VAYU_BREATH_MAP[kind].ids)}`)
    .join("; ");
}

function setVayuDiagram(active: Set<VayuId>, progress: number): void {
  if (!vayuDiagram) return;
  const style = lineageStyle();
  const still = reduced.matches;
  // Idle, paused, and repeated same-phase calls do not touch the diagram.
  const key = `${style}|${still ? 1 : 0}|${active.size ? `${[...active].sort().join(",")}|${progress.toFixed(3)}` : "idle"}`;
  if (key === vayuLastKey) return;
  vayuLastKey = key;
  vayuDiagram.setState({ active, progress, still, emphasis: vayuEmphasis(style) });
}

function setVayuCue(kind: VayuPhaseKind | "idle", complete = false): void {
  const box = document.getElementById("pp-vayu");
  const text = document.getElementById("pp-vayu-text");
  const wrap = document.getElementById("pp-vayu-wrap");
  const winds = document.getElementById("pp-vayu-winds");
  if (box) box.dataset.phase = kind;
  if (wrap) wrap.dataset.phase = kind;
  if (text) {
    const cue = vayuCueText(kind);
    if (text.textContent !== cue) text.textContent = cue;
  }
  if (winds) {
    const line =
      kind === "idle"
        ? complete
          ? "Session complete: rest and let the breath settle."
          : "Ready: winds light with each breath phase."
        : `${VAYU_BREATH_MAP[kind].label}: ${vayuNames(VAYU_BREATH_MAP[kind].ids)}`;
    if (winds.textContent !== line) winds.textContent = line;
  }
}

// Keeps the compact practice overlay tied to the active sequence style. The
// overlay text and emphasis come from STYLE_VAYU_OVERLAY, keyed by the same
// Style ids as the sequences, so the two cannot drift apart. The markup ships
// empty and is filled here only, so there is one source for every string.
function updateLineageOverlay(): void {
  const style = lineageStyle();
  const overlay = STYLE_VAYU_OVERLAY[style];
  if (!overlay) return;
  const wrap = document.getElementById("pp-vayu-wrap");
  const svg = document.getElementById("pp-vayu-diagram");
  if (wrap) wrap.dataset.lineage = style;
  if (svg) {
    svg.dataset.lineage = style;
    svg.setAttribute(
      "aria-label",
      `Directional five winds on a body map for ${STYLE_LABELS[style]}: ${overlay.title}. Active arrows light with the current breath phase. ${vayuPhaseSummary()}. Traditional / symbolic, not anatomy.`,
    );
  }
  setText("pp-vayu-lineage", STYLE_LABELS[style]);
  setText("pp-vayu-lineage-title", overlay.title);
  const names = overlay.emphasis.map((id) => VAYU_BY_ID.get(id)?.name ?? id).join(" · ");
  setText("pp-vayu-emphasis", `Emphasis: ${names}`);
  setText("pp-vayu-lineage-note", `${overlay.note} ${overlay.practiceCue}`);
  vayuLastKey = "";
  setVayuCue("idle");
  setVayuDiagram(new Set<VayuId>(), 0);
}

function updatePacerFrame(): void {
  syncWakeLock();
  const orb = document.getElementById("pp-orb") as HTMLElement | null;
  if (!orb || !currentPose || currentPhases.length === 0) return;

  if (practiceComplete) {
    setText("pp-phase", "Complete");
    setText("pp-count", "✓");
    setText(
      "pp-hint",
      `Sequence complete. Rest in ${currentPose.names.english} as long as you like, or exit practice.`,
    );
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    applySessionBreath(0.74, 0.5, 0, false);
    setVayuCue("idle", true);
    setVayuDiagram(new Set<VayuId>(), 0);
    announcePacer(`Sequence complete. Rest in ${currentPose.names.english} as long as you like.`);
    return;
  }

  if (!pacerStarted) {
    const summary = summaryFromPhases(currentPhases);
    setText("pp-phase", "Ready");
    setText("pp-count", "—");
    setText(
      "pp-hint",
      `Ready: ${summary}.${currentPose.sides === 2 ? " Left side first; the chime will tell you when to switch sides." : ""} Press Start when you are ready. Breathe at your own pace.`,
    );
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    applySessionBreath(0.74, 0.5, 0, false);
    setVayuCue("idle");
    setVayuDiagram(new Set<VayuId>(), 0);
    announcePacer(`Ready for ${currentPose.names.english}. ${summary}.`);
    return;
  }

  if (entryActive) {
    const remaining = Math.max(1, Math.ceil((entrySeconds * 1000 - entryElapsedMs) / 1000));
    const sideText = currentPose.sides === 2 ? ` on the ${currentSide} side` : "";
    setText("pp-phase", pacerPlaying ? "Get into pose" : "Paused");
    setText("pp-count", String(remaining));
    setText(
      "pp-hint",
      pacerPlaying
        ? `Get into ${currentPose.names.english}${sideText}. Breathe in starts in ${remaining} s. Breathe at your own pace.`
        : "Paused. Press Resume to continue when you are ready.",
    );
    orb.className = "pacer-orb is-idle";
    orb.style.setProperty("--pacer-scale", "0.74");
    applySessionBreath(0.74, 0.5, 0, false);
    setVayuCue("idle");
    setVayuDiagram(new Set<VayuId>(), 0);
    announcePacer(
      pacerPlaying
        ? `Get into ${currentPose.names.english}${sideText}. Breathe in starts in ${remaining} seconds.`
        : "Paused. Press Resume to continue.",
    );
    return;
  }

  const info = paceInfo(currentPhases);
  const ph = info.phase;
  const remaining = Math.max(1, Math.ceil((info.durationMs - info.elapsedMs) / 1000));
  const isHold = ph.kind === "hold-in" || ph.kind === "hold-out";
  const isIn = ph.kind === "inhale";

  setText("pp-phase", pacerPlaying ? ph.label : "Paused");
  setText("pp-count", String(remaining));
  setText(
    "pp-hint",
    pacerPlaying ? ph.hint : "Paused. Press Resume to continue when you are ready.",
  );
  orb.className = `pacer-orb ${isHold ? "is-hold" : isIn ? "is-inhale" : "is-exhale"}`;
  setVayuCue(ph.kind);
  setVayuDiagram(new Set<VayuId>(VAYU_BREATH_MAP[ph.kind].ids), info.progress);

  const visual = breathEnvelope(ph.kind, info.progress);
  if (!reduced.matches) {
    orb.style.setProperty("--pacer-scale", visual.scale.toFixed(3));
    applySessionBreath(
      visual.scale,
      visual.dotT,
      pacerPlaying ? visual.env : 0,
      true,
      ph.kind,
      pacerPlaying ? info.progress : null,
    );
  } else {
    applySessionBreath(0.74, 0.5, 0, pacerStarted, ph.kind, null);
  }

  const sidePrefix = currentPose.sides === 2 ? `${currentSide === "left" ? "Left" : "Right"} side. ` : "";
  announcePacer(
    pacerPlaying
      ? `${sidePrefix}${ph.announce} Winds: ${vayuNames(VAYU_BREATH_MAP[ph.kind].ids)}.`
      : "Paused. Press Resume to continue.",
  );
}

function breathLinkFor(pose: Pose): string {
  const override = activeSequence?.breathPattern;
  if (!override) {
    return `/breath.html?in=${pose.breathCue.inhaleSeconds}&out=${pose.breathCue.exhaleSeconds}`;
  }
  const inhale = secondsOf(override.phases, "inhale") ?? pose.breathCue.inhaleSeconds;
  const exhale = secondsOf(override.phases, "exhale") ?? pose.breathCue.exhaleSeconds;
  let url = `/breath.html?in=${inhale}&out=${exhale}`;
  const holdIn = secondsOf(override.phases, "hold-in");
  const holdOut = secondsOf(override.phases, "hold-out");
  if (holdIn) url += `&holdIn=${holdIn}`;
  if (holdOut) url += `&holdOut=${holdOut}`;
  return url;
}

function entryMs(): number {
  return autoAdvanceOn && entrySeconds > 0 ? entrySeconds * 1000 : 0;
}

function currentPoseRemainingMs(): number {
  if (!currentPose || currentPhases.length === 0 || practiceComplete) return 0;
  const totalCycle = cycleMs(currentPhases);
  const breaths = targetBreaths();
  const entry = entryMs();
  const sides = sidesForPose(currentPose);
  if (!pacerStarted) return (entry + totalCycle * breaths) * (autoAdvanceOn ? sides : 1);
  let ms = entryActive
    ? Math.max(0, entry - entryElapsedMs) + totalCycle * breaths
    : Math.max(0, totalCycle * breaths - pacerElapsedMs);
  if (autoAdvanceOn && sides === 2 && currentSide === "left") {
    ms += entry + totalCycle * breaths;
  }
  return ms;
}

function sequenceRemainingMs(): number {
  if (!currentPose) return 0;
  let ms = currentPoseRemainingMs();
  for (let i = slideIndex + 1; i < slidePoses.length; i++) {
    const pose = slidePoses[i];
    const phases = phasesForPose(pose);
    const sides = autoAdvanceOn ? sidesForPose(pose) : 1;
    ms += (entryMs() + cycleMs(phases) * targetBreaths()) * sides;
  }
  return ms;
}

function updateAutoUi(): void {
  const toggle = document.getElementById("auto-toggle") as HTMLInputElement | null;
  if (toggle) toggle.checked = autoAdvanceOn;
  const entrySel = document.getElementById("entry-seconds") as HTMLSelectElement | null;
  if (entrySel && entrySel.value !== String(entrySeconds)) entrySel.value = String(entrySeconds);
  const breathSel = document.getElementById("breaths-per-pose") as HTMLSelectElement | null;
  if (breathSel && breathSel.value !== String(breathsPerPose)) breathSel.value = String(breathsPerPose);

  const status = document.getElementById("auto-status");
  if (!status || !currentPose) return;
  const breaths = targetBreaths();
  const breathWord = breaths === 1 ? "breath" : "breaths";
  const poseName = currentPose.names.english;
  const sides = sidesForPose(currentPose);
  const sideText = sides === 2 ? ` (${currentSide} side)` : "";
  const sideNote = sides === 2 ? " Both sides are included; the timer switches sides for you." : "";
  let text = "";

  if (practiceComplete) {
    text = `Sequence complete: ${slidePoses.length} poses with ${breaths} ${breathWord} per pose. Rest as long as you like, or exit practice.`;
  } else if (!autoAdvanceOn) {
    text = `Auto-advance is off. The breath timer runs on the current pose${sides === 2 ? ` (${currentSide} side; use Switch side when ready)` : ""}; use Previous, Next, or swipe when you are ready.`;
  } else if (!pacerStarted) {
    const thisPose = (entryMs() + cycleMs(currentPhases) * breaths) * sides;
    text = `Press Start. Each pose gets ${entrySeconds} s to get into, then ${breaths} ${breathWord} (about ${formatClock(thisPose)} for this pose).${sideNote} Full sequence about ${formatClock(sequenceRemainingMs())}.`;
  } else if (entryActive) {
    const secs = Math.max(1, Math.ceil((entrySeconds * 1000 - entryElapsedMs) / 1000));
    text = `${pacerPlaying ? "Get into" : "Paused getting into"} ${poseName}${sideText}: ${secs} s, then ${breaths} ${breathWord}. About ${formatClock(sequenceRemainingMs())} left in the sequence.`;
  } else {
    const total = cycleMs(currentPhases) || 1;
    const phase = paceInfo(currentPhases).phase;
    const breathNo = Math.min(breaths, Math.floor(pacerElapsedMs / total) + 1);
    const leftPose = Math.max(0, total * breaths - pacerElapsedMs);
    const lead = pacerPlaying ? `${phase.label} · ` : "Paused · ";
    text = `${lead}${poseName}${sideText}: breath ${breathNo} of ${breaths}, ${formatClock(leftPose)} left in this ${sides === 2 ? "side" : "pose"}. Pose ${slideIndex + 1} of ${slidePoses.length}; about ${formatClock(sequenceRemainingMs())} left in the sequence.`;
  }
  if (status.textContent !== text) status.textContent = text;
}

function syncPacerToPose(pose: Pose): void {
  currentPose = pose;
  currentPhases = phasesForPose(pose);
  const override = activeSequence?.breathPattern;
  const pat = patternById.get(pose.breathCue.pattern);
  setText(
    "pp-note",
    override
      ? `${override.name} (${breathLabelText(override.label)}) · ${override.description}`
      : `${pat?.name ?? "Breath"} · ${pose.breathCue.instruction}`,
  );
  const link = document.getElementById("pp-open-breath") as HTMLAnchorElement | null;
  if (link) link.href = breathLinkFor(pose);
  updateSideUi();
  updatePacerToggleUi();
  updatePacerFrame();
  updateAutoUi();
}

function clearPacerState(): void {
  pacerStarted = false;
  pacerPlaying = false;
  pacerElapsedMs = 0;
  pacerLastLive = "";
  pacerLastNow = performance.now();
  entryActive = false;
  entryElapsedMs = 0;
  practiceComplete = false;
  lastPhaseKey = "";
  stopVoicePlayback(true);
  syncWakeLock();
}

function resetPracticePacer(): void {
  if (!currentPose) return;
  clearPacerState();
  const pose = slidePoses[slideIndex] ?? currentPose;
  syncPacerToPose(pose);
}

function setAutoAdvance(on: boolean): void {
  autoAdvanceOn = on;
  if (!autoAdvanceOn && entryActive) {
    entryActive = false;
    entryElapsedMs = 0;
    pacerElapsedMs = 0;
    pacerLastLive = "";
    lastPhaseKey = "";
  } else if (autoAdvanceOn && pacerStarted && pacerPlaying && !practiceComplete) {
    pacerElapsedMs = 0;
    entryElapsedMs = 0;
    entryActive = entrySeconds > 0;
    pacerLastLive = "";
    lastPhaseKey = "";
  }
  const toggle = document.getElementById("auto-toggle") as HTMLInputElement | null;
  if (toggle) toggle.checked = autoAdvanceOn;
  updatePacerToggleUi();
  updatePacerFrame();
  updateAutoUi();
}

function togglePracticePacer(): void {
  if (!currentPose) return;
  if (practiceComplete) {
    slideIndex = 0;
    currentSide = "left";
    lastPhaseKey = "";
    stopVoicePlayback(true);
    applySlideTransform(0);
    updateSlideUi();
    currentPose = slidePoses[0];
    pacerElapsedMs = 0;
    pacerLastLive = "";
    entryElapsedMs = 0;
    practiceComplete = false;
    pacerStarted = true;
    pacerPlaying = true;
    entryActive = autoAdvanceOn && entrySeconds > 0;
    pacerLastNow = performance.now();
    syncPacerToPose(currentPose);
    cueStart();
    return;
  }
  if (!pacerStarted) {
    pacerStarted = true;
    pacerPlaying = true;
    pacerElapsedMs = 0;
    pacerLastLive = "";
    lastPhaseKey = "";
    stopVoicePlayback(true);
    entryElapsedMs = 0;
    entryActive = autoAdvanceOn && entrySeconds > 0;
    pacerLastNow = performance.now();
    cueStart();
  } else {
    pacerPlaying = !pacerPlaying;
    if (pacerPlaying) {
      pacerLastNow = performance.now();
      voiceKey = "";
      lastVoicePoseKey = "";
      if (entryActive) {
        if (soundOn) {
          unlockAudio();
          playCue("pose");
        }
      } else {
        lastPhaseKey = "";
      }
    } else {
      lastPhaseKey = "";
      stopVoicePlayback(true);
    }
  }
  updatePacerToggleUi();
  updatePacerFrame();
  updateAutoUi();
}

function updatePracticeReducedNote(): void {
  const note = document.getElementById("pp-reduced");
  if (note) note.hidden = !reduced.matches;
}

// ---------- Slides (swipe, buttons, keyboard, auto-advance) ----------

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

  updateSideUi();
}

function updateSideUi(): void {
  const pose = slidePoses[slideIndex] ?? currentPose;
  const twoSides = !!pose && pose.sides === 2;
  document.querySelectorAll<HTMLElement>(".pose-slide .side-track").forEach((track) => {
    const slide = track.closest(".pose-slide");
    const idx = Number(slide?.getAttribute("data-index"));
    const isCurrent = idx === slideIndex;
    track.querySelectorAll<HTMLElement>(".side-badge").forEach((badge) => {
      const active = isCurrent && badge.dataset.side === currentSide;
      badge.classList.toggle("is-active", active);
      badge.setAttribute("aria-current", active ? "true" : "false");
    });
  });
  const row = document.getElementById("pp-side-row");
  if (row) row.hidden = !twoSides;
  if (twoSides) {
    setText("pp-side-label", `${sideName(currentSide)} · ${currentSide === "left" ? "1" : "2"} of 2`);
    const btn = document.getElementById("pp-switch-side");
    if (btn) btn.textContent = currentSide === "left" ? "Switch to right side" : "Switch to left side";
  }
  const total = slidePoses.length;
  if (pose) {
    setText("seq-count", `Pose ${slideIndex + 1} of ${total}${twoSides ? ` · ${sideName(currentSide)}` : ""}`);
    setText(
      "slide-live",
      `Pose ${slideIndex + 1} of ${total}: ${pose.names.english}.${twoSides ? ` ${sideName(currentSide)}.` : ""} ${summaryFromPhases(phasesForPose(pose))}.`,
    );
  }
}

function switchSide(): void {
  if (!currentPose || currentPose.sides !== 2) return;
  currentSide = currentSide === "left" ? "right" : "left";
  pacerElapsedMs = 0;
  pacerLastLive = "";
  lastPhaseKey = "";
  stopVoicePlayback(true);
  entryElapsedMs = 0;
  entryActive = autoAdvanceOn && pacerStarted && pacerPlaying && entrySeconds > 0;
  updateSideUi();
  updatePacerFrame();
  updateAutoUi();
  if (pacerStarted && pacerPlaying) {
    if (entryActive) {
      playCue(currentSide === "left" ? "side-left" : "side-right");
    } else {
      playCue(currentSide === "left" ? "side-left-inhale" : "side-right-inhale", phasePan(currentPose));
      lastPhaseKey = currentPhaseKey();
    }
  }
}

function goToSlide(index: number): void {
  if (slidePoses.length === 0) return;
  const next = Math.max(0, Math.min(slidePoses.length - 1, index));
  if (next === slideIndex) return;
  slideIndex = next;
  currentSide = "left";
  lastPhaseKey = "";
  stopVoicePlayback(true);
  applySlideTransform(0);
  updateSlideUi();
  currentPose = slidePoses[slideIndex];
  practiceComplete = false;
  pacerElapsedMs = 0;
  pacerLastLive = "";
  entryElapsedMs = 0;
  entryActive = autoAdvanceOn && pacerStarted && pacerPlaying && entrySeconds > 0;
  updatePacerToggleUi();
  syncPacerToPose(currentPose);
  if (pacerStarted && pacerPlaying) {
    const withInhale = !entryActive;
    playCue(withInhale ? "pose-inhale" : "pose", phasePan(currentPose));
    if (withInhale) lastPhaseKey = currentPhaseKey();
  }
}

function advanceAuto(): void {
  if (!autoAdvanceOn || !pacerPlaying || !currentPose) return;
  if (currentPose.sides === 2 && currentSide === "left") {
    switchSide();
    return;
  }
  if (slideIndex < slidePoses.length - 1) {
    goToSlide(slideIndex + 1);
    return;
  }
  practiceComplete = true;
  pacerPlaying = false;
  pacerStarted = true;
  pacerElapsedMs = 0;
  entryActive = false;
  entryElapsedMs = 0;
  pacerLastLive = "";
  lastPhaseKey = "";
  stopVoicePlayback(true);
  playCue("complete");
  updatePacerToggleUi();
  updatePacerFrame();
  updateAutoUi();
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

function clearCustomParams(url: URL): void {
  for (const key of ["plan", "title", "style", "breaths", "pattern", "why"]) url.searchParams.delete(key);
}

function updateUrl(seq: PracticeSequence | null): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete("sequence");
    if (seq && seq.id === CUSTOM_SEQUENCE_ID) {
      // Keep the plan parameters so a reload rebuilds the same custom guide.
    } else if (seq) {
      clearCustomParams(url);
      url.searchParams.set("sequence", seq.id);
    } else {
      clearCustomParams(url);
    }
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

  let seqs = runtimeSequences.filter((s) => s.style === activeStyle);
  if (activeView !== "standard") {
    // With a practice view on, show the guides with the most options first.
    seqs = [...seqs].sort((a, b) => {
      const ca = viewCoverage(a.poses, activeView);
      const cb = viewCoverage(b.poses, activeView);
      const ra = ca.total ? ca.available / ca.total : 0;
      const rb = cb.total ? cb.available / cb.total : 0;
      return rb - ra || cb.available - ca.available || a.title.localeCompare(b.title);
    });
  }
  if (seqs.length === 0) {
    host.innerHTML = `
      <div class="sequence-empty" role="note">
        <h3>${esc(STYLE_LABELS[activeStyle])} sequences are not available yet</h3>
        <p>Try another practice style, the Breathwork guide, or the pose cards.</p>
      </div>`;
    return;
  }

  host.innerHTML = seqs
    .map((seq) => {
      const isActive = activeSequence?.id === seq.id;
      const names = seq.poses.map((id) => poseById.get(id)?.names.english ?? id).join(" → ");
      const breathLine = seq.breathPattern
        ? `<p class="small">Sequence breath: ${esc(seq.breathPattern.name)} · ${summaryFromPhases(seq.breathPattern.phases)} ${breathLabelBadge(seq.breathPattern.label)}</p>`
        : "";
      const cov = viewCoverage(seq.poses, activeView);
      const viewLine =
        activeView !== "standard"
          ? `<p class="small view-coverage"><strong>${esc(viewLabel(activeView))} view:</strong> ${cov.available} of ${cov.total} poses have an option${cov.skipped ? ` · ${cov.skipped} marked skip` : ""}</p>`
          : "";
      return `
        <article class="sequence-card ${isActive ? "is-active" : ""}">
          <div class="sequence-head">
            <h3>${esc(seq.title)}</h3>
            ${seq.id === CUSTOM_SEQUENCE_ID ? `<span class="badge badge-diff">Custom guide</span>` : ""}
            <span class="badge badge-diff">${esc(seq.level)}</span>
          </div>
          <p class="muted small">${seq.poses.length} poses · suggested ${seq.suggestedBreaths} slow breaths per pose</p>
          ${viewLine}
          ${breathLine}
          <p>${esc(seq.summary)}</p>
          <p class="small muted sequence-preview">${esc(names)}</p>
          <div class="sequence-actions">
            <button type="button" data-sequence="${esc(seq.id)}" aria-pressed="${isActive}">${isActive ? "Restart this sequence" : "Start this sequence"}</button>
            <a class="small-btn" href="${esc(lessonUrlFor(seq))}" target="_blank" rel="noopener">Lesson sheet ↗</a>
          </div>
        </article>`;
    })
    .join("");

  host.querySelectorAll<HTMLButtonElement>("[data-sequence]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const seq = runtimeSequences.find((s) => s.id === btn.dataset.sequence);
      if (seq) selectSequence(seq, true);
    });
  });
}

function optionsHtml(values: number[], currentValue: number, format: (n: number) => string): string {
  return values
    .map((v) => `<option value="${v}"${v === currentValue ? " selected" : ""}>${esc(format(v))}</option>`)
    .join("");
}

function setPanelWidth(width: number, persist = false): void {
  panelWidth = clampPanelWidth(width);
  const layout = document.querySelector<HTMLElement>(".practice-layout");
  if (layout) layout.style.setProperty("--session-panel-w", `${panelWidth}px`);
  const handle = document.getElementById("session-resize");
  if (handle) handle.setAttribute("aria-valuenow", String(panelWidth));
  if (persist) savePref(LS_PANEL, String(panelWidth));
}

function initResizeHandle(): void {
  const handle = document.getElementById("session-resize");
  if (!handle) return;
  let startX = 0;
  let startW = panelWidth;
  let dragging = false;
  handle.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    dragging = true;
    startX = ev.clientX;
    startW = panelWidth;
    try {
      handle.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    handle.classList.add("is-dragging");
    ev.preventDefault();
  });
  handle.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    // Drag left to widen the breath panel, drag right to widen the slides.
    setPanelWidth(startW + (startX - ev.clientX));
  });
  const end = (ev: PointerEvent): void => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove("is-dragging");
    try {
      handle.releasePointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    savePref(LS_PANEL, String(panelWidth));
  };
  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
  handle.addEventListener("dblclick", () => setPanelWidth(330, true));
  handle.addEventListener("keydown", (ev) => {
    let next: number | null = null;
    if (ev.key === "ArrowLeft") next = panelWidth + 20;
    else if (ev.key === "ArrowRight") next = panelWidth - 20;
    else if (ev.key === "Home") next = 330;
    if (next !== null) {
      ev.preventDefault();
      setPanelWidth(next, true);
    }
  });
  setPanelWidth(panelWidth);
}

function applyTextSizeUi(): void {
  const app = document.getElementById("app");
  app?.classList.toggle("text-large", textLarge);
  document.querySelectorAll<HTMLButtonElement>("[data-textsize]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String((btn.dataset.textsize === "large") === textLarge));
  });
}

function setTextSize(large: boolean): void {
  textLarge = large;
  savePref(LS_TEXT, large ? "large" : "normal");
  applyTextSizeUi();
}

function applyViewUi(): void {
  const active = activeView;
  document.querySelectorAll<HTMLElement>("[data-view-option]").forEach((el) => {
    el.hidden = active === "standard" || el.dataset.viewOption !== active;
  });
  document.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.view === active));
  });
  const note = document.getElementById("view-note");
  if (note) note.textContent = active === "standard" ? PRACTICE_VIEW_SHORT_NOTE : PRACTICE_VIEW_NOTE;
}

function setPracticeView(view: PracticeViewId): void {
  activeView = view;
  savePref(LS_VIEW, view);
  applyViewUi();
  renderSequenceList();
}

function renderStage(): void {
  const host = document.getElementById("practice-stage");
  if (!host) return;
  vayuDiagram = null;
  vayuLastKey = "";

  if (!activeSequence || slidePoses.length === 0) {
    host.innerHTML = `<section class="panel practice-empty" aria-label="Practice sequence"><h2>Pick a sequence</h2><p>Choose a practice style and a sequence above to start. The pose slides and breath timer open here.</p></section>`;
    return;
  }

  const seq = activeSequence;
  const slides = slidePoses.map((p, i) => renderSlide(p, i, slidePoses.length, seq)).join("");
  const breathValues = [...new Set([...BREATH_OPTIONS, breathsPerPose, seq.suggestedBreaths])].sort((a, b) => a - b);
  const seqBreathNote = seq.breathPattern
    ? `<p class="small">Sequence breath: <strong>${esc(seq.breathPattern.name)}</strong> · ${summaryFromPhases(seq.breathPattern.phases)} ${breathLabelBadge(seq.breathPattern.label)}</p>`
    : "";

  host.innerHTML = `
    <section class="practice-layout" aria-label="Guided sequence player" style="--session-panel-w: ${panelWidth}px">
      <div class="practice-main">
        <div class="sequence-bar">
          <div>
            <h2 id="seq-title">${esc(seq.title)} ${seq.id === CUSTOM_SEQUENCE_ID ? `<span class="badge badge-diff">Custom guide · rule-based</span>` : ""}</h2>
            <p class="muted small">${esc(STYLE_LABELS[seq.style])} · ${esc(seq.level)} · ${esc(seq.summary)}</p>
            ${seqBreathNote}
          </div>
          <div class="seq-side">
            <div class="seq-progress">
              <span id="seq-count" class="seq-count">Pose 1 of ${slidePoses.length}</span>
              <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="seq-progress-fill"></div></div>
            </div>
            <div class="seq-links">
              <a id="pp-lesson-link" class="small-btn" href="${esc(lessonUrlFor(seq))}" target="_blank" rel="noopener">Printable lesson sheet ↗</a>
              <button type="button" id="pp-share-link" class="small-btn">Copy share link</button>
            </div>
            <span class="muted small" id="pp-share-status" role="status"></span>
            <button type="button" id="exit-practice">Exit practice</button>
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
        <div class="slideshow-settings" role="group" aria-label="Auto-advance slideshow settings">
          <label class="auto-toggle">
            <input type="checkbox" id="auto-toggle"${autoAdvanceOn ? " checked" : ""} />
            <span><strong>Auto-advance poses</strong> — move to the next pose after the breath count</span>
          </label>
          <div class="auto-fields">
            <label>Time to get into pose
              <select id="entry-seconds">${optionsHtml(ENTRY_OPTIONS, entrySeconds, (n) => (n === 0 ? "0 s (start breathing right away)" : `${n} s`))}</select>
            </label>
            <label>Breaths per pose
              <select id="breaths-per-pose">${optionsHtml(breathValues, breathsPerPose, (n) => `${n} ${n === 1 ? "breath" : "breaths"}`)}</select>
            </label>
          </div>
          <div class="session-setting-row">
            <span class="setting-label">Practice view</span>
            <div class="segmented" id="view-toggle" role="group" aria-label="Practice view">
              ${PRACTICE_VIEWS.map((v) => `<button type="button" class="seg-btn" data-view="${v.id}" aria-pressed="${activeView === v.id}" title="${esc(v.description)}">${esc(v.label)}</button>`).join("")}
            </div>
          </div>
          <p class="muted small" id="view-note"></p>
          <div class="session-setting-row">
            <span class="setting-label">Text size</span>
            <div class="segmented" id="textsize-toggle" role="group" aria-label="Text size in the session">
              <button type="button" class="seg-btn" data-textsize="normal" aria-pressed="${!textLarge}">Standard</button>
              <button type="button" class="seg-btn" data-textsize="large" aria-pressed="${textLarge}">Large</button>
            </div>
          </div>
          <p class="small auto-status" id="auto-status"></p>
          <p class="muted small"><strong>Sound cues:</strong> Breathe in = bright bowl · Hold = soft short bowl · Breathe out = low, long bowl · New pose = double bell · Switch sides = two-note chime (panned left or right). Use the Sound cues switch in the Breath timer panel to mute.</p>
          <p class="muted small">Auto-advance follows each pose's own breath cue${seq.breathPattern ? " unless this sequence sets a breath pattern (shown above)" : ""}. One-sided poses alternate left and right automatically; use Switch side to change sides by hand. Pause the timer to pause the slideshow. Swipe or use Previous/Next at any time; the timer resets to the new pose's inhale. Keep any hold short and optional: breathe on sooner if you feel strain.</p>
        </div>
        <p class="sr-only" id="slide-live" aria-live="polite"></p>
      </div>
      <div class="session-resize" id="session-resize" role="separator" aria-orientation="vertical" aria-label="Resize pose slides and breath panel" aria-valuemin="260" aria-valuemax="560" aria-valuenow="${panelWidth}" tabindex="0" title="Drag to resize. Double-click to reset. Arrow keys also resize."></div>
      <aside class="practice-breath-panel" aria-label="Breath timer and breath marker for this pose">
        <h2>Breath timer</h2>
        <p class="muted small">Follows this pose's breath cue, or the sequence breath pattern when one is set, including gentle holds. Pause, Resume, and Reset work at any time. Breathe at your own pace. Drag the divider to resize this panel.</p>
        <div class="session-visuals">
          <div class="pacer-stage compact" aria-hidden="true">
            <div class="pacer-orb is-idle" id="pp-orb"></div>
            <div class="pacer-readout">
              <div class="breath-phase" id="pp-phase">Ready</div>
              <div class="breath-count" id="pp-count">—</div>
            </div>
          </div>
          <svg id="session-energy" class="session-energy" role="img" aria-label="Symbolic breath marker: seven chakra centers along a body outline. A gold dot rises on the inhale, rests at the crown during a gentle hold, and settles on the exhale. Traditional / symbolic, not anatomy."></svg>
        </div>
        <div class="pp-vayu-wrap" id="pp-vayu-wrap" data-lineage="${esc(seq.style)}">
          <div class="pp-vayu-head">
            <strong>Directional winds</strong> <span class="badge badge-traditional">Traditional / symbolic</span>
          </div>
          <div class="pp-vayu-body">
            <svg id="pp-vayu-diagram" class="pp-vayu-diagram" role="img" aria-label="Traditional / symbolic, not anatomy."></svg>
            <div class="pp-vayu-copy">
              <p class="pp-vayu-lineage"><strong id="pp-vayu-lineage"></strong> · <span id="pp-vayu-lineage-title"></span></p>
              <p class="pp-vayu-winds" id="pp-vayu-winds"></p>
              <p class="muted small" id="pp-vayu-lineage-note"></p>
              <p class="pp-vayu-emphasis" id="pp-vayu-emphasis"></p>
            </div>
          </div>
          <p class="pp-vayu-honesty muted small">A traditional, experiential model of subtle energy, not measured anatomy. <a href="/vayus.html">Open the Five Winds map</a>.</p>
        </div>
        <p class="muted small session-flow-note"><strong>Breath marker</strong> <span class="badge badge-traditional">Traditional / symbolic</span> The gold dot rises on the inhale, rests at the crown during a gentle hold, and settles on the exhale. Active nodes on the pose brighten with the same breath.</p>
        <p class="muted small session-flow-note vayu-cue" id="pp-vayu" data-phase="idle"><strong>Five winds</strong> <span class="badge badge-traditional">Traditional / symbolic</span> <span id="pp-vayu-text">${esc(vayuCueText("idle"))}</span> <a href="/vayus.html">Open the Five Winds map</a></p>
        <div class="side-row" id="pp-side-row" hidden>
          <span class="side-pill" id="pp-side-label">Left side</span>
          <button type="button" id="pp-switch-side">Switch to right side</button>
        </div>
        <div class="breath-controls">
          <button type="button" id="pp-toggle">Start</button>
          <button type="button" id="pp-reset">Reset</button>
        </div>
        <div class="sound-row">
          <label class="sound-toggle"><input type="checkbox" id="pp-sound-toggle"${soundOn ? " checked" : ""} /> <span>Sound cues</span></label>
          <button type="button" id="pp-sound-test" class="small-btn">Test chime</button>
        </div>
        <div class="voice-panel" aria-label="Spoken guide settings">
          <div class="voice-row">
            <label class="sound-toggle"><input type="checkbox" id="pp-voice-toggle"${voicePrefs.enabled && voiceSupported ? " checked" : ""}${voiceSupported ? "" : " disabled"} /> <span>Spoken guide</span></label>
            <button type="button" id="pp-voice-test" class="small-btn"${voiceSupported ? "" : " disabled"}>Test voice</button>
          </div>
          <div class="voice-fields">
            <label>Volume <input type="range" id="pp-voice-volume" min="0" max="100" step="5" value="${Math.round(voicePrefs.volume * 100)}"${voiceSupported ? "" : " disabled"} /> <output id="pp-voice-volume-out">${Math.round(voicePrefs.volume * 100)}%</output></label>
            <label>Timing <select id="pp-voice-timing"${voiceSupported ? "" : " disabled"}>${voiceTimingOptions()}</select></label>
            <label>Pace <select id="pp-voice-rate"${voiceSupported ? "" : " disabled"}>${voiceRateOptions()}</select></label>
          </div>
          <p class="muted small" id="pp-voice-note">${esc(voiceNoteText())}</p>
        </div>
        <p class="muted small wake-note" id="pp-wake-status" data-status="${esc(getWakeLockStatus())}" role="status">${esc(wakeLockNote())}</p>
        <div class="app-panel" aria-label="Install and offline practice">
          <div class="app-row">
            <button type="button" id="pp-install" class="small-btn" hidden>Install app</button>
            <span class="muted small" id="pp-offline-status" role="status"></span>
          </div>
          <p class="muted small" id="pp-install-note"></p>
        </div>
        <p class="breath-hint small" id="pp-hint"></p>
        <p class="muted small" id="pp-note"></p>
        <p class="muted small" id="pp-reduced" hidden>Reduced motion is on. The circle and directional winds stay still; follow the words and the count.</p>
        <p class="sr-only" id="pp-live" aria-live="polite"></p>
        <p class="small"><a id="pp-open-breath" href="/breath.html">Open the full Breathwork guide</a></p>
      </aside>
    </section>`;

  overlayRefs.clear();
  host.querySelectorAll<HTMLElement>(".pose-slide").forEach((slide, i) => {
    const pose = slidePoses[i];
    const svg = slide.querySelector<SVGSVGElement>("svg.overlay");
    const img = slide.querySelector<HTMLImageElement>("img.pose-photo");
    if (!pose || !svg || !img) return;
    const setup = (): void => {
      if (img.naturalWidth > 0) drawOverlay(svg, pose, img.naturalWidth, img.naturalHeight, i);
    };
    if (img.complete) setup();
    else img.addEventListener("load", setup, { once: true });
  });

  const sessionEnergySvg = document.getElementById("session-energy") as SVGSVGElement | null;
  if (sessionEnergySvg) mountBreathEnergyDiagram(sessionEnergySvg);
  const vayuSvg = document.getElementById("pp-vayu-diagram") as SVGSVGElement | null;
  vayuDiagram = vayuSvg ? mountVayuDiagram(vayuSvg, { idPrefix: "pp-vayu-arrow-", compact: true }) : null;
  updateLineageOverlay();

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
  document.getElementById("pp-switch-side")?.addEventListener("click", () => switchSide());
  document.getElementById("exit-practice")!.addEventListener("click", exitPractice);

  const soundToggle = document.getElementById("pp-sound-toggle") as HTMLInputElement | null;
  if (soundToggle) {
    soundToggle.checked = soundOn;
    soundToggle.addEventListener("change", () => {
      soundOn = soundToggle.checked;
      setSoundEnabled(soundOn);
      if (soundOn) {
        unlockAudio();
        lastPhaseKey = "";
      }
    });
  }
  document.getElementById("pp-sound-test")?.addEventListener("click", () => {
    if (!soundOn) return;
    unlockAudio();
    playCue("test");
  });

  // Spoken guide controls: optional built-in voice, independent of bowl cues.
  const voiceToggle = document.getElementById("pp-voice-toggle") as HTMLInputElement | null;
  const voiceVolume = document.getElementById("pp-voice-volume") as HTMLInputElement | null;
  const voiceVolumeOut = document.getElementById("pp-voice-volume-out");
  const voiceTiming = document.getElementById("pp-voice-timing") as HTMLSelectElement | null;
  const voiceRate = document.getElementById("pp-voice-rate") as HTMLSelectElement | null;
  if (voiceToggle) {
    voiceToggle.checked = voicePrefs.enabled && voiceSupported;
    voiceToggle.addEventListener("change", () => {
      voicePrefs = { ...voicePrefs, enabled: voiceToggle.checked && voiceSupported };
      saveVoicePrefs(voicePrefs);
      stopVoicePlayback(true);
      updateVoiceNote();
      if (voicePrefs.enabled) {
        // Let the next frame speak the current cue right away.
        pacerLastNow = performance.now();
      }
    });
  }
  voiceVolume?.addEventListener("input", () => {
    const pct = Math.min(100, Math.max(0, Number(voiceVolume.value) || 0));
    voicePrefs = { ...voicePrefs, volume: pct / 100 };
    if (voiceVolumeOut) voiceVolumeOut.textContent = `${pct}%`;
    saveVoicePrefs(voicePrefs);
  });
  voiceTiming?.addEventListener("change", () => {
    const value = voiceTiming.value as VoiceTiming;
    voicePrefs = { ...voicePrefs, timing: value };
    saveVoicePrefs(voicePrefs);
    cancelPendingVoice();
    cancelSpeech();
    voiceKey = "";
  });
  voiceRate?.addEventListener("change", () => {
    voicePrefs = { ...voicePrefs, rate: Math.min(1.3, Math.max(0.7, Number(voiceRate.value) || 1)) };
    saveVoicePrefs(voicePrefs);
  });
  document.getElementById("pp-voice-test")?.addEventListener("click", () => {
    if (!voiceSupported) return;
    const ok = speakText(
      "Spoken guide is on. Breathe in. Prana moves inward and up. Breathe out. Apana settles downward.",
      voicePrefs,
      true,
    );
    const note = document.getElementById("pp-voice-note");
    if (note && !ok) note.textContent = "This browser could not play a spoken cue. The bowl cues still work.";
  });

  document.getElementById("pp-share-link")?.addEventListener("click", () => {
    void copyShareLink();
  });
  syncWakeLockUi();
  refreshPwaUi();

  const autoToggle = document.getElementById("auto-toggle") as HTMLInputElement;
  autoToggle.addEventListener("change", () => setAutoAdvance(autoToggle.checked));

  const entrySel = document.getElementById("entry-seconds") as HTMLSelectElement;
  entrySel.addEventListener("change", () => {
    entrySeconds = Number(entrySel.value);
    if (entryActive && entrySeconds === 0) {
      entryActive = false;
      entryElapsedMs = 0;
      pacerElapsedMs = 0;
      pacerLastLive = "";
    }
    updatePacerFrame();
    updateAutoUi();
  });

  const breathSel = document.getElementById("breaths-per-pose") as HTMLSelectElement;
  breathSel.addEventListener("change", () => {
    breathsPerPose = Number(breathSel.value);
    updateAutoUi();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => setPracticeView(btn.dataset.view as PracticeViewId));
  });
  document.querySelectorAll<HTMLButtonElement>("[data-textsize]").forEach((btn) => {
    btn.addEventListener("click", () => setTextSize(btn.dataset.textsize === "large"));
  });
  applyViewUi();
  applyTextSizeUi();
  initResizeHandle();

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
  currentSide = "left";
  lastPhaseKey = "";
  applySlideTransform(0);
  updateSlideUi();
  currentPose = slidePoses[0];
  currentPhases = phasesForPose(currentPose);
  updatePacerToggleUi();
  syncPacerToPose(currentPose);
}

function selectSequence(seq: PracticeSequence, scroll: boolean): void {
  activeSequence = seq;
  activeStyle = seq.style;
  slidePoses = seq.poses.map((id) => poseById.get(id)).filter((p): p is Pose => Boolean(p));
  slideIndex = 0;
  currentSide = "left";
  lastPhaseKey = "";
  breathsPerPose = seq.suggestedBreaths;
  clearPacerState();
  currentPose = null;
  currentPhases = [];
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
  const seqs = runtimeSequences.filter((s) => s.style === style);
  if (seqs.length > 0) {
    selectSequence(seqs[0], false);
  } else {
    activeSequence = null;
    slidePoses = [];
    slideIndex = 0;
    currentPose = null;
    currentPhases = [];
    clearPacerState();
    updateUrl(null);
    renderSequenceList();
    renderStage();
  }
}

function exitPractice(): void {
  clearPacerState();
  activeSequence = null;
  slidePoses = [];
  slideIndex = 0;
  currentSide = "left";
  lastPhaseKey = "";
  currentPose = null;
  currentPhases = [];
  updateUrl(null);
  renderStyleTabs();
  renderSequenceList();
  renderStage();
  document.querySelector(".practice-picker")?.scrollIntoView({
    behavior: reduced.matches ? "auto" : "smooth",
    block: "start",
  });
}

function render(): void {
  readSessionPrefs();
  const app = document.getElementById("app")!;
  app.innerHTML = `
    <a class="skip" href="#practice-stage">Skip to guided practice</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html" aria-current="page">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Guided Practice — Sequences with Pose Slides and a Side Breath Session</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Pick a practice style and a sequence, then press Start. This is one session: pose slides on one side, and a
        breath circle, gold breath marker, and timer on the other. Drag the divider to resize the breath panel,
        enlarge the text, or choose a Practice view (Standard, Chair and seated, or Wall and props). The breath timer
        follows each pose's breath cue, or the sequence breath pattern when one is set, and the active nodes on the
        pose photo brighten with your breath. Pose cards advance on their own after the breath count; you can set the
        get-into-pose time and breaths per pose, pause or resume at any time, or swipe and use Previous/Next by hand.
        Crystal bowl chimes mark each breath phase, pose change, and side change. One-sided poses alternate left and right
        so you cover both sides.
        The compact directional winds map in the breath panel changes with the practice style and lights each wind with the breath phase.\n        For a seated session with no poses, open <a href="/meditation.html">Guided meditation</a>.
        For Tantric Hatha context, open the <a href="/tantra.html">Tantra guide</a>.
        To search by muscle, organ, or aim and get a custom guide, open <a href="/find.html">Find a practice</a>. Breathe at your own pace.
      </p>
    </header>
    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Stop if you feel pain, dizziness, chest pressure, or numbness.
      Talk to a doctor first if you are pregnant or have a heart, breathing, or eye condition. Keep any breath hold short and optional;
      never force a breath hold or a fast breath. Use the modifications shown, and skip any pose that does not feel safe today.</p>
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
        <p class="small">Each sequence is a curated order of existing poses from the 109-pose library. Every slide uses that pose's own breath cue, difficulty, modifications, and labels. A custom guide from the <a href="/find.html">Find a practice</a> page opens here with a rule-based label and uses poses chosen from the same library. Hatha, Vinyasa, Yin, and Restorative sequences draw on poses with those style tags (with shared rest poses such as Child's Pose and Corpse Pose at the end of a flow). The Kemetic sequence uses the eight Kemetic Yoga poses in this library with a gentle Rule of Four breath pattern (each pause is 1 second and optional). Kundalini and Tantra sequences pair shared library shapes with a gentle traditional pranayama hold. When a sequence sets its own breath pattern, the timer follows that sequence pattern instead, including any gentle holds. The timer resets to the new pose's first inhale when the pose changes and has Start/Pause/Resume, Reset, and Exit practice controls.</p>
        <p class="small">Every slide's active energy points come from the same symbolic rule-based detector used on the pose cards and table (threshold 0.40). <strong>${esc(MERIDIAN_SHORT_LINE)}</strong> Energy points, energy flow, channel links, and emotions are traditional / symbolic maps, not measurements. Current evidence does not show meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019); <a href="/channels.html#research-findings">read the cited research notes</a>. Swipe or use the arrow keys to move through the slides; follow the breath only as much as feels comfortable.</p>
        <p class="small"><strong>One session, your controls:</strong> The pose slides stay on one side and the breath circle, breath marker, and timer stay on the other. Drag the divider between them (or focus it and use the left and right arrow keys) to resize the breath panel; double-click the divider to reset it. Use <em>Text size → Large</em> for bigger words. On a phone held sideways, the breath panel stays beside the slides. Press Start to run the poses and the breath together, and Pause to stop both. The standalone <a href="/breath.html">Breathwork guide</a> has more breath presets.</p>
        <p class="small"><strong>Why this pose?</strong> Each slide shows why the pose is in the plan. A custom guide from <a href="/find.html">Find a practice</a> shows the planner's own rule-based reason for that pose. A curated sequence shows a reason built from the pose's library data and its place in the flow (opening pose, rest shape, closing rest, or both-sides pose).</p>
        <p class="small"><strong>Practice views:</strong> Standard shows each pose with its usual modifications. Chair and seated shows a seated or chair-supported option on every slide. Wall and props shows a wall, block, blanket, strap, or bolster option. In either view, shapes with no safe version (for example arm balances and inversions on a chair) show a clear <em>Skip in this view</em> note with a safer alternative. ${esc(PRACTICE_VIEW_NOTE)}</p>
        ${glossaryBar(["kundalini", "prana", "vayu", "nadi", "bandha", "dharana", "chakra", "subtle-body", "vital-force", "light-body", "kumbhaka"])}
      </div>
      <div>
        <h2>Styles and availability</h2>
        <p class="small">Hatha, Vinyasa, Yin, Restorative, and Kemetic sequences draw on poses with those style tags (with shared rest poses at the end of a flow).</p>
        <p class="small muted">${esc(KUNDALINI_NOTE)}</p>
        <p class="small muted">${esc(TANTRA_NOTE)}</p>
        <p class="small muted">${esc(KEMETIC_NOTE)}</p>
      </div>
    </section>
    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, pranayama, nadis, chakras, and the idea of channels that carry energy come from Indian traditions.
        Meridian and acupoint theory comes from Chinese medicine. Kemetic Yoga is a modern tradition developed in the 1970s by
        Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images; historical continuity claims are
        traditional and debated. We credit these traditions openly and do not claim to represent any lineage or teacher's authority.
        These sequences are educational flows made from this library's own poses.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). Photos keep their own credits shown on each slide. This is a non-commercial, open-benefit project.</p>
    </footer>
  `;
  app.classList.toggle("text-large", textLarge);

  reduced.addEventListener("change", () => {
    updatePracticeReducedNote();
    updatePacerFrame();
  });

  const params = new URLSearchParams(window.location.search);
  const customRequested = customSequenceFromParams(params);
  if (customRequested) runtimeSequences.unshift(customRequested);
  const requested = runtimeSequences.find((s) => s.id === params.get("sequence"));
  const initial =
    customRequested ?? requested ?? runtimeSequences.find((s) => s.style === "hatha") ?? runtimeSequences[0];
  activeStyle = initial.style;
  renderStyleTabs();
  selectSequence(initial, false);
  initPwa();
  refreshPwaUi();

  pacerLastNow = performance.now();
  requestAnimationFrame(function loop(now: number) {
    const dt = Math.min(now - pacerLastNow, 100);
    pacerLastNow = now;
    if (currentPose && pacerStarted && pacerPlaying && !practiceComplete) {
      if (entryActive && !autoAdvanceOn) {
        entryActive = false;
        entryElapsedMs = 0;
        pacerElapsedMs = 0;
        pacerLastLive = "";
      }
      if (entryActive) {
        entryElapsedMs += dt;
        if (entryElapsedMs >= entrySeconds * 1000) {
          entryActive = false;
          entryElapsedMs = 0;
          pacerElapsedMs = 0;
          pacerLastLive = "";
        }
      } else {
        pacerElapsedMs += dt;
        if (autoAdvanceOn) {
          const total = cycleMs(currentPhases);
          if (total > 0 && pacerElapsedMs >= total * targetBreaths()) advanceAuto();
        }
      }
      maybePlayPhaseCue();
      maybePlayVoiceCue();
    }
    updatePacerFrame();
    updateAutoUi();
    requestAnimationFrame(loop);
  });
}

initGlossary();
render();
