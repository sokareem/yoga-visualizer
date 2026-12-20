import "./styles.css";
import { POSES } from "./data/poses";
import { CENTERS } from "./data/centers";
import { BREATH_PATTERNS } from "./data/breathPatterns";
import { validatePoses } from "./validation";
import { evidenceForCenter, evidenceForEffect, evidenceForSourceRef } from "./data/evidence";
import { CHANNEL_BY_ID, ACUPOINT_BY_CODE } from "./data/channels";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { glossaryBar, initGlossary } from "./glossaryUI";
import { renderBodyTargets } from "./bodyTargetsView";
import { BODY_TARGET_NOTE } from "./data/bodyTargets";
import { imageKindLabel } from "./imageCredit";
import { STYLE_LABELS } from "./data/sequences";
import { VAYU_BY_ID } from "./data/vayus";
import { poseVayuGuide } from "./poseVayus";
import {
  ACTIVE_THRESHOLD,
  BAND_LABELS,
  BAND_RANGES,
  DETECTION_METHOD,
  DETECTION_SHORT_NOTE,
  detectEnergyPoints,
} from "./energyDetection";
import type { CenterId, Pose } from "./data/types";

const centerById = new Map(CENTERS.map((c) => [c.id, c]));
const patternById = new Map(BREATH_PATTERNS.map((p) => [p.id, p]));

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const list = (items: string[]): string => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

const centerColor = (id: CenterId): string => `hsl(${centerById.get(id)?.hue ?? 0} 70% 55%)`;

function renderCenters(pose: Pose): string {
  const detection = detectEnergyPoints(pose);
  const rows = detection.active.map((c) => {
    const ec = pose.energyCenters.find((x) => x.center === c.center)!;
    const def = centerById.get(c.center);
    const pct = Math.round(c.score * 100);
    const ev = evidenceForCenter(ec);
    return `
      <li class="center-row" title="${esc(`${c.reasons.join(" ")} ${ev.note}`)}">
        <span class="swatch" style="background:${centerColor(c.center)}" aria-hidden="true"></span>
        <span class="center-name">${esc(def?.english ?? c.center)} <em>(${esc(c.center)})</em></span>
        <span class="bar" role="img" aria-label="activation score ${pct} out of 100"><span class="fill" style="width:${pct}%;background:${centerColor(c.center)}"></span></span>
        <span class="score">${c.score.toFixed(2)}</span>
        <span class="badge band-${c.band}">${esc(BAND_LABELS[c.band])}</span>
      </li>`;
  });
  const quiet = detection.quiet;
  const quietNote = quiet.length
    ? `<div class="muted small">Quiet or subtle: ${quiet
        .map((c) => `${esc(c.english)}${c.listed ? ` (${BAND_LABELS[c.band].toLowerCase()} ${c.score.toFixed(2)})` : " (quiet)"}`)
        .join(", ")}</div>`
    : "";
  const reasons = detection.active
    .map(
      (c) =>
        `<li><strong>${esc(c.english)}</strong> (${c.score.toFixed(2)}, ${esc(BAND_LABELS[c.band])}): ${esc(c.reasons.join(" "))}</li>`,
    )
    .join("");
  return `<ul class="centers">${rows.join("")}</ul>${quietNote}
    <details class="detection-details small">
      <summary>How these points were detected</summary>
      <p>${esc(detection.basis)} ${esc(DETECTION_SHORT_NOTE)}</p>
      <ul class="plain">${reasons}</ul>
      <p class="muted small">${esc(DETECTION_METHOD)}</p>
    </details>`;
}

function renderPhysiology(pose: Pose): string {
  if (pose.physiologyEffects.length === 0) return `<span class="muted">None listed</span>`;
  const rows = pose.physiologyEffects.map((pe) => {
    const ev = evidenceForEffect(pe);
    return `
      <li title="${esc(ev.note)}">
        <strong>${esc(pe.metric)}</strong> ${esc(pe.direction)}
        <span class="muted">· driver: ${esc(pe.driver)}</span>
        <span class="badge badge-${ev.level}">${esc(ev.label)}</span>
        <div class="muted small">${esc(ev.note)}</div>
      </li>`;
  });
  return `<ul class="plain">${rows.join("")}</ul>`;
}

function renderBreath(pose: Pose): string {
  const cue = pose.breathCue;
  const pat = patternById.get(cue.pattern);
  return `
    <div><strong>${esc(pat?.name ?? cue.pattern)}</strong> <em>(${esc(cue.pattern)})</em></div>
    <div class="muted">${cue.inhaleSeconds}s in / ${cue.exhaleSeconds}s out</div>
    <div>${esc(cue.instruction)}</div>
    <div class="small"><a href="/breath.html?in=${cue.inhaleSeconds}&out=${cue.exhaleSeconds}">Open the breath visualizer at this pace</a></div>`;
}

function renderSources(pose: Pose): string {
  const refs = new Set<string>();
  for (const ec of pose.energyCenters) refs.add(`[traditional · symbolic] ${ec.sourceRef}`);
  for (const pe of pose.physiologyEffects) refs.add(`[${pe.sourceType}] ${pe.sourceRef}`);
  for (const mo of pose.meridianOpenings) refs.add(`[traditional · symbolic] ${mo.sourceRef}`);
  for (const te of pose.emotions.traditional) refs.add(`[traditional · symbolic] ${te.sourceRef}`);
  refs.add(`[research] ${pose.emotions.research.sourceRef}`);
  return `<ul class="plain sources">${[...refs].map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`;
}

function renderChannelLinks(pose: Pose): string {
  const items = pose.meridianOpenings.map((mo) => {
    const ch = CHANNEL_BY_ID.get(mo.channel);
    const pts = mo.points
      .map((code) => {
        const p = ACUPOINT_BY_CODE.get(code);
        return p ? `<strong>${esc(code)}</strong> ${esc(p.name)}` : esc(code);
      })
      .join(", ");
    return `<li><strong>${esc(ch?.code ?? "")} · ${esc(ch?.name ?? mo.channel)}</strong>: ${pts}
      <span class="badge badge-traditional">Traditional / symbolic</span>
      <div class="muted small">${esc(mo.note)}</div></li>`;
  });
  return `<ul class="plain small">${items.join("")}</ul>`;
}

function renderEmotionCell(pose: Pose): string {
  const ev = evidenceForSourceRef(pose.emotions.research.sourceRef, pose.emotions.research.sourceType);
  const trad = pose.emotions.traditional
    .map(
      (te) => `<li><strong>${esc(te.emotion)}</strong> <span class="muted">(${te.framework === "tcm-five-emotions" ? "TCM five emotions" : "chakra theme"})</span>
        <span class="badge badge-traditional">Traditional / symbolic</span>
        <div class="muted small">${esc(te.note)}</div></li>`,
    )
    .join("");
  return `<ul class="plain small">${trad}</ul>
    <div class="small"><strong>Research:</strong> ${esc(pose.emotions.research.note)} <span class="badge badge-${ev.level}">${esc(ev.label)}</span></div>`;
}

function renderVayuLine(pose: Pose): string {
  const guide = poseVayuGuide(pose);
  const names = guide.winds
    .map((id, i) => `${esc(VAYU_BY_ID.get(id)?.name ?? id)}${i === 0 ? " (primary)" : ""}`)
    .join(", ");
  return `<div class="flow-note small"><strong>Five winds:</strong> ${names} <span class="badge badge-traditional">Traditional / symbolic</span></div>`;
}

function renderTable(poses: Pose[]): string {
  const rows = poses
    .map(
      (pose) => `
      <tr id="${esc(pose.id)}">
        <th scope="row" class="col-pose">
          <div class="pose-cell">
            <div class="pose-thumb-wrap">
              <img class="pose-thumb" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" title="${imageKindLabel(pose.image)}: ${esc(pose.image.creator)} · ${esc(pose.image.license)}" />
            </div>
            <div class="pose-meta">
              <div class="pose-name">${esc(pose.names.english)}</div>
              <div class="sanskrit">${esc(pose.names.sanskrit)}</div>
              <code>${esc(pose.id)}</code>
              <div class="tags">
                ${pose.styles.map((s) => `<span class="badge badge-style">${esc(STYLE_LABELS[s])}</span>`).join("")}
                <span class="badge badge-diff">${esc(pose.difficulty)}</span>
              </div>
              <div class="flow-note small"><strong>Energy flow:</strong> ${esc(pose.energyFlow.name)} <span class="badge badge-traditional">Traditional / symbolic</span></div>
              ${renderVayuLine(pose)}
            </div>
          </div>
        </th>
        <td>${renderBreath(pose)}</td>
        <td class="col-bodytargets">${renderBodyTargets(pose, { heading: false })}</td>
        <td class="col-centers">${renderCenters(pose)}</td>
        <td class="col-channels">${renderChannelLinks(pose)}</td>
        <td class="col-emotions">${renderEmotionCell(pose)}</td>
        <td>${renderPhysiology(pose)}</td>
        <td>${list(pose.benefits)}</td>
        <td>${list(pose.commonMistakes)}</td>
        <td>${list(pose.modifications)}</td>
        <td>${renderSources(pose)}</td>
      </tr>`,
    )
    .join("");
  return `
    <div class="table-wrap">
      <table>
        <caption class="sr-only">Pose library: breath cue, muscle groups and organ notes, energy points, traditional channels and acupoints, traditional emotions with research note, physiology effects, benefits, mistakes, modifications, and sources</caption>
        <thead>
          <tr>
            <th scope="col">Pose</th>
            <th scope="col">Breath cue</th>
            <th scope="col">Muscles &amp; organs (modern anatomy)</th>
            <th scope="col">Active energy points (symbolic score)</th>
            <th scope="col">Channels &amp; acupoints (traditional)</th>
            <th scope="col">Emotions (traditional) + research</th>
            <th scope="col">Physiology effects</th>
            <th scope="col">Benefits</th>
            <th scope="col">Common mistakes</th>
            <th scope="col">Modifications</th>
            <th scope="col">Sources</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderLegend(): string {
  const centers = CENTERS.map(
    (c) => `<li><span class="swatch" style="background:hsl(${c.hue} 70% 55%)" aria-hidden="true"></span>${esc(c.english)} <em>(${esc(c.sanskrit)})</em></li>`,
  ).join("");
  const patterns = BREATH_PATTERNS.map(
    (p) => `<li><strong>${esc(p.name)}</strong> <em>(${esc(p.id)})</em> — ${esc(p.description)}</li>`,
  ).join("");
  return `
    <section class="panel" aria-label="Legend">
      <div>
        <h2>Seven energy points (chakras)</h2>
        <p class="muted small">Traditional and symbolic. Not measured. Active points are refined by a symbolic rule-based detector from each pose's energy flow, spine-line orientation, breath cue, and traditional channel links. Channel links and emotions are also traditional maps. Muscle groups and organ notes are separate modern anatomy labels: ${esc(BODY_TARGET_NOTE)} <strong>${esc(MERIDIAN_SHORT_LINE)}</strong> Current evidence: no high-quality study shows meridians or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019). <a href="/channels.html#research-findings">Read the cited research notes</a>.</p>
        <ul class="plain legend-list">${centers}</ul>
        ${glossaryBar(["chakra", "prana", "nadi", "subtle-body", "meridian", "acupoint"], "Energy words on this page — open any word:")}
      </div>
      <div>
        <h2>Breath patterns</h2>
        <ul class="plain legend-list">${patterns}</ul>
      </div>
    </section>`;
}

function renderEvidenceKey(): string {
  return `
    <section class="panel" aria-label="How to read the labels">
      <h2>How to read the labels</h2>
      <ul class="plain keys">
        <li><span class="badge badge-well-studied">Well-studied</span> Repeated research support in published physiology studies.</li>
        <li><span class="badge badge-emerging">Emerging</span> Some research, but still limited, debated, or model-based.</li>
        <li><span class="badge badge-traditional">Traditional / symbolic</span> Inherited yogic tradition or energy framing. Not a measured finding.</li>
      </ul>
      <h2>Active-point bands <span class="badge badge-traditional">Traditional / symbolic</span></h2>
      <ul class="plain keys">
        <li><span class="badge band-strong">Strong</span> score ${esc(BAND_RANGES.strong)}.</li>
        <li><span class="badge band-moderate">Moderate</span> score ${esc(BAND_RANGES.moderate)}.</li>
        <li><span class="badge band-gentle">Gentle</span> score ${esc(BAND_RANGES.gentle)}.</li>
        <li><span class="badge band-subtle">Subtle</span> score ${esc(BAND_RANGES.subtle)}.</li>
        <li><span class="badge band-quiet">Quiet</span> score ${esc(BAND_RANGES.quiet)}.</li>
      </ul>
      <p class="muted small">Active means a score of ${ACTIVE_THRESHOLD.toFixed(2)} or higher. ${esc(DETECTION_SHORT_NOTE)}</p>
      <p class="muted small">Physiology effects show a direction, not a made-up number. Activation scores are relative to this app, not absolute measurements.</p>
    </section>`;
}

function renderSafety(): string {
  return `
    <section class="safety" role="note" aria-label="Safety notice">
      <h2>Educational tool only — not medical advice</h2>
      <p>
        Breathwork and some poses can be risky for some people. Talk to a doctor first if you are pregnant,
        have a heart or breathing condition, high or low blood pressure, glaucoma, a recent injury or surgery,
        epilepsy, or a history of fainting or panic.
      </p>
      <p>
        <strong>Stop if you feel pain, dizziness, chest pressure, or numbness.</strong>
        Never force a breath hold or a fast breath. The app does not replace a teacher, doctor, or therapist.
      </p>
    </section>`;
}

function renderCredits(): string {
  return `
    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice and the chakra system come from Indian traditions. We credit them openly.
        Sanskrit names are kept beside the English names. The energy layer is symbolic and credited to
        classical Hatha teaching. Kemetic Yoga is a modern tradition developed in the 1970s by Dr. Asar Hapi
        and Yirser Ra Hotep from readings of ancient Egyptian temple images; claims of an unbroken ancient
        lineage are traditional and debated. We do not claim to represent any lineage or teacher's authority.
      </p>
      <p class="muted small">
        Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors").
        <a href="/data/manifest.json">Open data export</a>.
        This is a non-commercial, open-benefit project.
      </p>
    </footer>`;
}

function render(): void {
  const errors = validatePoses(POSES, CENTERS, BREATH_PATTERNS);
  const status =
    errors.length === 0
      ? `<div class="status ok">Validation passed: ${POSES.length} poses, ${CENTERS.length} centers, ${BREATH_PATTERNS.length} breath patterns.</div>`
      : `<div class="status bad">Validation failed with ${errors.length} problem(s):<ul>${errors
          .map((e) => `<li>${esc(e)}</li>`)
          .join("")}</ul></div>`;

  const app = document.getElementById("app")!;
  app.innerHTML = `
    <a class="skip" href="#library">Skip to pose table</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/" aria-current="page">Pose table</a>
      <a href="/poses.html">Pose cards</a>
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
    <header>
      <h1>Yoga Visualizer — Pose Library</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        ${POSES.length} Hatha poses. Energy points, channel links, and emotions are traditional / symbolic maps, not measurements.
        Physiology effects and research notes are labelled by evidence strength. This page is the plain content table.
        <a href="/poses.html">Pose cards (photo, energy points, channel map, emotions)</a>
        · <a href="/practice.html">Guided practice sequences</a>
        · <a href="/find.html">Find a practice (search by muscle, organ, or aim)</a>
        · <a href="/meditation.html">Guided meditation</a>
        · <a href="/breath.html">Breathwork visual guide</a>
        · <a href="/vitals.html">Vitals check</a>
        · <a href="/channels.html">Body &amp; channels guide</a>
        · <a href="/quad.html">GLSL smoke test</a>
      </p>
      ${status}
    </header>
    ${renderSafety()}
    ${renderEvidenceKey()}
    ${renderLegend()}
    <h2 id="library" class="section-title" tabindex="-1">Pose table (${POSES.length} poses)</h2>
    ${renderTable(POSES)}
    ${renderCredits()}
  `;
}

initGlossary();
render();
