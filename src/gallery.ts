import "./styles.css";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { glossaryBar, initGlossary, term } from "./glossaryUI";
import { poseVayuGuide } from "./poseVayus";
import { poseVayuBoxHtml, drawPoseWinds } from "./poseVayuView";
import { VAYU_BY_ID } from "./data/vayus";
import { renderBodyTargets } from "./bodyTargetsView";
import { BODY_TARGET_SHORT_NOTE } from "./data/bodyTargets";
import { evidenceForCenter, evidenceForSourceRef } from "./data/evidence";
import { CHANNEL_BY_ID, ACUPOINT_BY_CODE } from "./data/channels";
import { meridianSvg, channelChips } from "./meridianDiagram";
import {
  BAND_LABELS,
  DETECTION_METHOD,
  DETECTION_SHORT_NOTE,
  detectEnergyPoints,
} from "./energyDetection";
import type { CenterDef, Pose, SpineLine } from "./data/types";
import { imageBadgeLabel, imageKind, renderImageCredit } from "./imageCredit";
import { STYLE_LABELS } from "./data/sequences";

const centerById = new Map(CENTERS.map((c) => [c.id, c]));
const patternById = new Map(BREATH_PATTERNS.map((p) => [p.id, p]));

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const centerColor = (id: string): string => `hsl(${centerById.get(id as CenterDef["id"])?.hue ?? 0} 75% 55%)`;

const DEFAULT_SPINE: SpineLine = { crown: [0.5, 0.14], base: [0.5, 0.78] };

function renderCenters(pose: Pose): string {
  const detection = detectEnergyPoints(pose);
  const rows = detection.active
    .map((c) => {
      const ec = pose.energyCenters.find((x) => x.center === c.center)!;
      const def = centerById.get(c.center);
      const ev = evidenceForCenter(ec);
      return `
        <li class="center-row" title="${esc(`${c.reasons.join(" ")} ${ev.note}`)}">
          <span class="swatch" style="background:${centerColor(c.center)}" aria-hidden="true"></span>
          <span class="center-name">${esc(def?.english ?? c.center)} <em>(${esc(c.center)})</em></span>
          <span class="score">${c.score.toFixed(2)}</span>
          <span class="badge band-${c.band}">${esc(BAND_LABELS[c.band])}</span>
        </li>`;
    })
    .join("");
  const quiet = detection.quiet;
  const quietNote = quiet.length
    ? `<p class="muted small">Quiet or subtle: ${quiet
        .map((c) => `${esc(c.english)}${c.listed ? ` (${BAND_LABELS[c.band].toLowerCase()} ${c.score.toFixed(2)})` : " (quiet)"}`)
        .join(", ")}</p>`
    : "";
  const reasons = detection.active
    .map(
      (c) =>
        `<li><strong>${esc(c.english)}</strong> (${c.score.toFixed(2)}, ${esc(BAND_LABELS[c.band])}): ${esc(c.reasons.join(" "))}</li>`,
    )
    .join("");
  return `<ul class="centers">${rows}</ul>${quietNote}
    <p class="small detection-basis"><strong>How these points were detected:</strong> ${esc(detection.basis)} <span class="muted">${esc(DETECTION_SHORT_NOTE)}</span></p>
    <details class="small detection-details">
      <summary>Why each active point scored this way</summary>
      <ul class="plain">${reasons}</ul>
      <p class="muted small">${esc(DETECTION_METHOD)}</p>
    </details>`;
}

function renderMeridianBox(pose: Pose): string {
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
    <div class="meridian-box">
      <h3>Channels &amp; acupoints <span class="badge badge-traditional">Traditional / symbolic</span></h3>
      <figure class="meridian-figure">
        ${meridianSvg(active)}
        <figcaption class="muted small">Schematic front and back map. Highlighted = traditionally linked channels. ${esc(MERIDIAN_SHORT_LINE)}</figcaption>
      </figure>
      <div class="channel-chips">${channelChips(active)}</div>
      <ul class="plain opening-list">${rows}</ul>
      <p class="muted small">Points are traditional Chinese medicine locations. Research status: no high-quality study shows meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019). This app gives no needling or acupressure instructions. <a href="/channels.html#research-findings">Read the channel map and cited research</a>.</p>
    </div>`;
}

function renderEmotions(pose: Pose): string {
  const ev = evidenceForSourceRef(pose.emotions.research.sourceRef, pose.emotions.research.sourceType);
  const trad = pose.emotions.traditional
    .map(
      (te) => `<li><strong>${esc(te.emotion)}</strong> <span class="muted">· ${te.framework === "tcm-five-emotions" ? "TCM five emotions" : "modern chakra theme"}</span>
        <div class="muted">${esc(te.note)}</div></li>`,
    )
    .join("");
  return `
    <div class="meridian-box">
      <h3>Emotions that may come up <span class="badge badge-traditional">Traditional / symbolic</span></h3>
      <ul class="plain emotion-list">${trad}</ul>
      <div class="research-note">
        <strong>What research says</strong> <span class="badge badge-${ev.level}">${esc(ev.label)}</span>
        <p class="small">${esc(pose.emotions.research.note)}</p>
        <p class="muted small">Source: ${esc(pose.emotions.research.sourceRef)}</p>
      </div>
    </div>`;
}

function renderCard(pose: Pose): string {
  const pat = patternById.get(pose.breathCue.pattern);
  const visual = `<img class="pose-photo" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" />`;
  const figureClass = "pose-visual";
  const photoState = imageBadgeLabel(pose.image);
  return `
    <article class="pose-card" id="pose-${esc(pose.id)}" data-pose="${esc(pose.id)}">
      <figure class="pose-figure">
        <div class="${figureClass}">
          ${visual}
          <svg class="overlay" role="img" aria-label="Energy center overlay for ${esc(pose.names.english)}"></svg>
        </div>
        <figcaption class="photo-credit">${renderImageCredit(pose)}</figcaption>
      </figure>
      <div class="pose-body">
        <div class="pose-head">
          <h2>${esc(pose.names.english)} <span class="sanskrit">${esc(pose.names.sanskrit)}</span></h2>
          <div class="tags">
            ${pose.styles.map((s) => `<span class="badge badge-style">${esc(STYLE_LABELS[s])}</span>`).join("")}
            <span class="badge badge-diff">${esc(pose.difficulty)}</span>
            <span class="badge badge-diff">${photoState}</span>
          </div>
        </div>
        <h3>Active energy points (chakras) <span class="badge badge-traditional">Traditional / symbolic</span></h3>
        <p class="muted small">Active score: 0.40 and above. Bands: Strong 0.75+, Moderate 0.55+, Gentle 0.40+. Subtle points below 0.40 show as open rings.</p>
        ${renderCenters(pose)}
        <div class="flow-box">
          <h3>Energy flow <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <p class="small"><strong>${esc(pose.energyFlow.name)}</strong> — ${esc(pose.energyFlow.description)}</p>
        </div>
        ${poseVayuBoxHtml(pose, { termHtml: term("vayu") })}
        ${renderBodyTargets(pose)}
        ${renderMeridianBox(pose)}
        ${renderEmotions(pose)}
        <p class="muted small">
          Breath cue: ${esc(pat?.name ?? pose.breathCue.pattern)} · ${pose.breathCue.inhaleSeconds}s in / ${pose.breathCue.exhaleSeconds}s out.
          ${esc(pose.breathCue.instruction)}
          <a href="/breath.html?in=${pose.breathCue.inhaleSeconds}&out=${pose.breathCue.exhaleSeconds}">Open the breath visualizer at this pace</a>.
        </p>
        <p class="small"><a href="/#${esc(pose.id)}">Open full details in the pose table</a></p>
      </div>
    </article>`;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function drawOverlay(svg: SVGSVGElement, pose: Pose, W: number, H: number, spine: SpineLine): void {
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.replaceChildren();

  const detection = detectEnergyPoints(pose);
  const detectedByCenter = new Map(detection.centers.map((c) => [c.center, c]));
  const { crown, base } = spine;
  const at = (t: number): [number, number] => [
    (base[0] + (crown[0] - base[0]) * t) * W,
    (base[1] + (crown[1] - base[1]) * t) * H,
  ];
  const unit = Math.min(W, H);

  // Thin spine guide line.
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

  drawPoseWinds(svg, pose, W, H, `pw-${pose.id}`);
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
      // Soft halo: larger and stronger for higher activation scores.
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: coreR * (1.7 + 0.9 * score),
          fill: color, opacity: 0.16 + 0.2 * score,
        }),
      );
      // Core node with a light ring so it stays readable on any photo.
      g.appendChild(
        svgEl("circle", {
          cx: x, cy: y, r: coreR,
          fill: color, opacity: 0.95,
          stroke: "rgba(255,255,255,0.9)",
          "stroke-width": Math.max(1.2, unit * 0.003),
        }),
      );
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

  const guide = poseVayuGuide(pose);
  const windDesc = guide.winds
    .map((id, i) => `${VAYU_BY_ID.get(id)?.name ?? id} (${i === 0 ? "primary" : "supporting"})`)
    .join(", ");
  const label =
    `Energy center overlay for ${pose.names.english}. ` +
    `Active: ${activeDesc.join(", ") || "none"}. ` +
    `Quiet or subtle: ${quietDesc.join(", ") || "none"}. ` +
    `Energy flow: ${pose.energyFlow.name}. ${pose.energyFlow.description}. ` +
    `Five winds for this pose: ${windDesc}; colored arrows show their symbolic directions. ` +
    `Detection basis: ${detection.basis} ` +
    `Energy scores, detection, flow, and winds are traditional and symbolic, not measured.`;
  svg.setAttribute("aria-label", label);
}

// ---------- Symbolic energy-flow animation (paced by the pose's breath cue) ----------

interface FlowDot {
  el: SVGCircleElement;
  setPos: (t: number) => void;
  pos: (phase: number, inhaleFraction: number) => number; // 0 = base of spine, 1 = crown
}

interface FlowState {
  dots: FlowDot[];
  cycleMs: number;
  inhaleFraction: number;
  rest: () => void;
}

const flowStates: FlowState[] = [];

function setupFlow(svg: SVGSVGElement, pose: Pose, W: number, H: number, spine: SpineLine): void {
  const dir = pose.energyFlow.direction;
  if (dir === "still") return;

  const { crown, base } = spine;
  const at = (t: number): [number, number] => [
    (base[0] + (crown[0] - base[0]) * t) * W,
    (base[1] + (crown[1] - base[1]) * t) * H,
  ];
  const unit = Math.min(W, H);
  const dotR = Math.max(4, unit * 0.014);

  const dots: FlowDot[] = [];
  const add = (fn: FlowDot["pos"]) => {
    const el = svgEl("circle", {
      r: dotR,
      fill: "#ffd56b",
      stroke: "rgba(255,255,255,0.95)",
      "stroke-width": Math.max(1.2, unit * 0.003),
      "pointer-events": "none",
      "aria-hidden": "true",
    }) as SVGCircleElement;
    svg.appendChild(el);
    const setPos = (t: number) => {
      const [x, y] = at(t);
      el.setAttribute("cx", String(x));
      el.setAttribute("cy", String(y));
    };
    dots.push({ el, setPos, pos: fn });
  };

  if (dir === "rising") add((p) => p);
  else if (dir === "grounding") add((p) => 1 - p);
  else if (dir === "circulating") add((p, inh) => {
    const t = inh > 0 ? p / inh : 0;
    return t <= 1 ? t : Math.max(0, 1 - (t - 1));
  });
  else if (dir === "expanding") {
    add((p) => 0.5 - 0.5 * p);
    add((p) => 0.5 + 0.5 * p);
  } else if (dir === "centering") {
    add((p) => 0.5 * p);
    add((p) => 1 - 0.5 * p);
  }

  const cycle = pose.breathCue.inhaleSeconds + pose.breathCue.exhaleSeconds;
  const rest = () => {
    for (const d of dots) {
      d.setPos(0.5);
      d.el.setAttribute("opacity", "0.85");
    }
  };
  flowStates.push({
    dots,
    cycleMs: cycle * 1000,
    inhaleFraction: pose.breathCue.inhaleSeconds / cycle,
    rest,
  });

  // Reduced motion: show the dots at rest instead of moving them.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) rest();
}

function startFlowAnimation(): void {
  const start = performance.now();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduced.addEventListener("change", () => {
    if (reduced.matches) for (const s of flowStates) s.rest();
  });
  const frame = (now: number) => {
    if (!reduced.matches) {
      for (const s of flowStates) {
        const p = ((now - start) % s.cycleMs) / s.cycleMs;
        for (const d of s.dots) {
          const t = Math.min(1, Math.max(0, d.pos(p, s.inhaleFraction)));
          d.setPos(t);
          // Fade in and out along the path so the loop restart is smooth.
          d.el.setAttribute("opacity", String(0.2 + 0.75 * Math.sin(Math.PI * p)));
        }
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function initOverlays(): void {
  document.querySelectorAll<HTMLElement>(".pose-card").forEach((card) => {
    const pose = POSES.find((p) => p.id === card.dataset.pose);
    const svg = card.querySelector<SVGSVGElement>("svg.overlay");
    if (!pose || !svg) return;

    const img = card.querySelector<HTMLImageElement>("img.pose-photo");
    if (!img) return;
    const spine = pose.image.spine ?? DEFAULT_SPINE;
    const setup = () => {
      if (img.naturalWidth > 0) {
        drawOverlay(svg, pose, img.naturalWidth, img.naturalHeight, spine);
        setupFlow(svg, pose, img.naturalWidth, img.naturalHeight, spine);
      }
    };
    if (img.complete) setup();
    else img.addEventListener("load", setup, { once: true });
  });
  startFlowAnimation();
}

function render(): void {
  const withPhoto = POSES.filter((p) => imageKind(p.image) === "photo").length;
  const sourcedIllustrations = POSES.filter((p) => imageKind(p.image) === "illustration" && p.image.license !== "own").length;
  const ownIllustrations = POSES.filter((p) => p.image.license === "own").length;
  const illustrationNote = [
    sourcedIllustrations
      ? ` ${sourcedIllustrations} ${sourcedIllustrations === 1 ? "pose uses a" : "poses use"} public-domain 19th-century manuscript illustration (or other openly licensed illustration), labelled "Illustration" with credit and source.`
      : "",
    ownIllustrations
      ? ` ${ownIllustrations} ${ownIllustrations === 1 ? "pose uses" : "poses use"} an original flat illustration made for this project (own work), also labelled "Illustration".`
      : "",
  ].join("");
  const app = document.getElementById("app")!;
  app.innerHTML = `
    <a class="skip" href="#cards">Skip to pose cards</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html" aria-current="page">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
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
      <h1>Pose Cards — Photos, Energy Points, Channels, and Emotions</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        ${withPhoto} poses have a licensed real photo (CC0, public domain, or CC BY / CC BY-SA), with credit and source linked under each image.${illustrationNote}
        Active energy points are refined by a symbolic rule-based detector from each pose's energy flow, spine line, breath cue, and traditional channel links. Node size and glow show the score; node color is the center's fixed hue.
        Each card also shows muscle groups and organ notes (modern anatomy labels: ${esc(BODY_TARGET_SHORT_NOTE)}), the detection basis and reasons, a schematic channel map with traditionally linked meridians and acupoints, traditional emotion themes, and a research note. Use <a href="/find.html">Find a practice</a> to search by muscle, organ, or aim.
        <a href="/">Pose table (full details)</a>
        · <a href="/practice.html">Guided practice sequences</a>
        · <a href="/meditation.html">Guided meditation</a>
        · <a href="/journey.html">Energy journey</a>
        · <a href="/breath.html">Breathwork visual guide</a>
        · <a href="/vitals.html">Vitals check</a>
        · <a href="/channels.html">Body &amp; channels guide and research notes</a>
        · <a href="/quad.html">GLSL smoke test</a>
      </p>
      <p class="muted small">
        The energy layer is traditional and symbolic, not measured. Each node uses the same
        <code>energyCenters</code> score as the data. The photo can later be swapped for a skeleton without changing the overlay.
      </p>
      <p class="muted small">
        <strong>${esc(MERIDIAN_SHORT_LINE)}</strong> Current evidence: no high-quality study shows meridians or
        acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019).
        <a href="/channels.html#research-findings">Read the cited research notes</a>.
      </p>
      ${glossaryBar(["chakra", "prana", "vayu", "nadi", "subtle-body", "meridian", "acupoint"], "Energy words on this page — open any word:")}
    </header>
    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Stop if you feel pain, dizziness, chest pressure, or numbness.
      Talk to a doctor first if you are pregnant or have a heart, breathing, or eye condition. Never force a breath hold or a fast breath.</p>
    </section>
    <section class="panel" aria-label="Overlay legend">
      <div>
        <h2>Reading the overlay</h2>
        <ul class="plain keys">
          <li><span class="legend-dot big"></span> Filled, glowing node = active energy point (score 0.40 and above; larger means stronger).</li>
          <li><span class="legend-dot ring"></span> Open ring = subtle point listed below the active threshold (score 0.25–0.39).</li>
          <li><span class="legend-dot small"></span> Small dashed ring = quiet center (not listed, score 0).</li>
          <li><span class="legend-swatch" style="background:hsl(130 75% 55%)"></span> Color = the center's fixed hue (e.g. Heart = green). Number in the card list = exact score.</li>
          <li><span class="legend-dot flow"></span> Moving gold dot = symbolic energy flow, paced by the pose's breath cue. Rising goes up the spine; grounding goes down; circulating rises on inhale and returns on exhale; expanding moves out from the middle; centering gathers toward the middle. Poses that are still show no dot.</li>
          <li><span class="legend-swatch" style="background:#1f8a70"></span> Colored arrows = the five winds of this pose (teal Prana, amber Apana, ochre Samana, violet Udana, rose Vyana). The primary wind is brighter and the supporting winds are lighter. The arrows show traditional symbolic directions, not measured energy.</li>
          <li><span class="badge badge-traditional">Traditional / symbolic</span> All energy-center scores, detection reasons, and flows carry this label. The detector is a rule-based symbolic map, not a body scan or measurement.</li>
        </ul>
        <p class="muted small">With reduced motion turned on, the gold dots rest still and the flow text stays readable.</p>
      </div>
      <div>
        <h2>Image credits</h2>
        <p class="muted small">Every photo below is CC0, public domain, or CC BY / CC BY-SA. Sourced illustrations are public-domain manuscript images; project-made illustrations are own work. Every image is labelled "Photo" or "Illustration". The credit, license, source link, and changes are shown under each image and stored in the pose data (including the exported <code>poses.json</code>).</p>
      </div>
    </section>
    <h2 id="cards" class="section-title" tabindex="-1">Pose cards (${POSES.length})</h2>
    <section class="pose-grid">${POSES.map(renderCard).join("")}</section>
    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice and the chakra system come from Indian traditions. Sanskrit names are kept beside the English names.
        The energy layer is symbolic and credited to classical Hatha teaching. Kemetic Yoga is a modern tradition developed in the
        1970s by Dr. Asar Hapi and Yirser Ra Hotep from readings of ancient Egyptian temple images; claims of an unbroken ancient
        lineage are traditional and debated. We do not claim to represent any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0. Photos: CC0, public domain, or CC BY / CC BY-SA, as shown with each photo. Illustrations: public-domain manuscript images or project own work, as labelled.</p>
    </footer>
  `;
  initOverlays();
}

initGlossary();
render();
