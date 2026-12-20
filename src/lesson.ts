import "./styles.css";
import { POSES } from "./data/poses";
import {
  PRACTICE_SEQUENCES,
  STYLE_LABELS,
  GENTLE_KUMBHAKA,
  GENTLE_KUMBHAKA_ID,
} from "./data/sequences";
import { poseVayuGuide, POSE_VAYU_HONESTY, POSE_VAYU_RULE_NOTE } from "./poseVayus";
import { VAYU_BY_ID, type VayuId } from "./data/vayus";
import type { BreathPhaseKind, Pose, PracticeSequence, Style } from "./data/types";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const poseById = new Map(POSES.map((p) => [p.id, p]));

const CUSTOM_SEQUENCE_ID = "custom-guide";
const MAX_CUSTOM_POSES = 24;
const MAX_CUSTOM_BREATHS = 20;

const PHASE_NAMES: Record<BreathPhaseKind, string> = {
  inhale: "in",
  "hold-in": "hold",
  exhale: "out",
  "hold-out": "hold out",
};

function phaseSummary(phases: { kind: BreathPhaseKind; seconds: number }[]): string {
  return phases.map((p) => `${p.seconds} ${PHASE_NAMES[p.kind]}`).join(" / ");
}

function breathLabelText(label: "traditional" | "modern"): string {
  return label === "traditional" ? "Traditional practice" : "Modern technique";
}

function customSequenceFromParams(params: URLSearchParams): { seq: PracticeSequence; why: Map<string, string> } | null {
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
  const style: Style = reqStyle && STYLE_LABELS[reqStyle] ? reqStyle : "hatha";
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
  const anyNonBeginner = limited.some((id) => poseById.get(id)?.difficulty !== "beginner");
  const seq: PracticeSequence = {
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
  return { seq, why };
}

const REST_IDS = new Set(["savasana", "balasana", "makarasana"]);

function whyForPose(pose: Pose, index: number, seq: PracticeSequence, customWhy: Map<string, string>): string {
  const custom = seq.id === CUSTOM_SEQUENCE_ID ? customWhy.get(pose.id) : "";
  if (custom) return `Rule-based plan: ${custom.replace(/\.?$/, ".")}`;
  const benefit = (pose.benefits[0] ?? "A useful shape for this sequence").replace(/\.$/, "");
  const lc = benefit.charAt(0).toLowerCase() + benefit.slice(1);
  const last = index === seq.poses.length - 1;
  if (seq.id === CUSTOM_SEQUENCE_ID) return `Pose benefit: ${lc}.`;
  if (last && REST_IDS.has(pose.id)) return `Closing rest shape: ${lc}.`;
  if (REST_IDS.has(pose.id)) return `Rest shape to reset before the next pose: ${lc}.`;
  if (index === 0) return `Opening pose: ${lc}.`;
  if (pose.sides === 2) return `Practised on both sides: ${lc}.`;
  return `Part of ${seq.title}: ${lc}.`;
}

function phasesForPose(pose: Pose, seq: PracticeSequence): { kind: BreathPhaseKind; seconds: number }[] {
  if (seq.breathPattern) return seq.breathPattern.phases.map((p) => ({ ...p }));
  return [
    { kind: "inhale", seconds: pose.breathCue.inhaleSeconds },
    { kind: "exhale", seconds: pose.breathCue.exhaleSeconds },
  ];
}

function cycleSeconds(phases: { kind: BreathPhaseKind; seconds: number }[]): number {
  return phases.reduce((sum, p) => sum + p.seconds, 0);
}

function estimatedMinutes(poses: Pose[], seq: PracticeSequence): number {
  let seconds = 5 * poses.length; // a short setup for each pose
  for (const pose of poses) {
    const sides = pose.sides === 2 ? 2 : 1;
    seconds += cycleSeconds(phasesForPose(pose, seq)) * seq.suggestedBreaths * sides;
  }
  return Math.max(1, Math.round(seconds / 60));
}

function breathRatioFor(pose: Pose, seq: PracticeSequence): string {
  if (seq.breathPattern) {
    const own = `${pose.breathCue.inhaleSeconds} in / ${pose.breathCue.exhaleSeconds} out`;
    return `${phaseSummary(seq.breathPattern.phases)} (sequence pattern) · pose's own cue ${own}`;
  }
  return `${pose.breathCue.inhaleSeconds} in / ${pose.breathCue.exhaleSeconds} out`;
}

function stayText(pose: Pose, seq: PracticeSequence): string {
  const breaths = seq.suggestedBreaths;
  const sides = pose.sides === 2 ? 2 : 1;
  const secs = cycleSeconds(phasesForPose(pose, seq)) * breaths * sides + 5 * sides;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  const time = mins > 0 ? `${mins} min${rem ? ` ${rem} s` : ""}` : `${secs} s`;
  return `${breaths} slow breath${breaths === 1 ? "" : "s"}${sides === 2 ? " each side" : ""} (about ${time})`;
}

function windName(id: string): string {
  return VAYU_BY_ID.get(id as VayuId)?.name ?? id;
}

function windDirection(id: string): string {
  return (VAYU_BY_ID.get(id as VayuId)?.direction ?? "").toLowerCase();
}

function renderPose(pose: Pose, index: number, seq: PracticeSequence, why: Map<string, string>): string {
  const guide = poseVayuGuide(pose);
  const primary = VAYU_BY_ID.get(guide.primary);
  const supporting = guide.supporting
    .map((id) => {
      const def = VAYU_BY_ID.get(id);
      return def ? `${def.name} (${def.direction.toLowerCase()})` : id;
    })
    .join("; ");
  const ratio = breathRatioFor(pose, seq);
  const seqLine = seq.breathPattern
    ? `<p class="lesson-line"><strong>Sequence breath pattern:</strong> ${esc(seq.breathPattern.name)} · ${esc(phaseSummary(seq.breathPattern.phases))} (${esc(breathLabelText(seq.breathPattern.label))}). ${esc(seq.breathPattern.description)}</p>`
    : "";
  const imgKind = pose.image.kind === "illustration" ? "Illustration" : "Photo";
  return `
    <article class="lesson-pose" data-pose="${esc(pose.id)}">
      <div class="lesson-pose-head">
        <span class="lesson-num" aria-hidden="true">${index + 1}</span>
        <div class="lesson-pose-title">
          <h3>${esc(pose.names.english)} <span class="sanskrit">${esc(pose.names.sanskrit)}</span></h3>
          <div class="tags">
            ${pose.styles.map((s) => `<span class="badge badge-style">${esc(s)}</span>`).join("")}
            <span class="badge badge-diff">${esc(pose.difficulty)}</span>
            ${pose.sides === 2 ? `<span class="badge badge-diff">Both sides</span>` : ""}
            <span class="badge badge-traditional">${imgKind}: ${esc(pose.image.creator)}</span>
          </div>
        </div>
        <img class="lesson-thumb" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" loading="lazy" />
      </div>
      <p class="lesson-line"><strong>Why this pose:</strong> ${esc(whyForPose(pose, index, seq, why))}</p>
      <p class="lesson-line"><strong>Breath ratio:</strong> ${esc(ratio)}. ${esc(pose.breathCue.instruction)}</p>
      ${seqLine}
      <p class="lesson-line"><strong>Five winds</strong> <span class="badge badge-traditional">Traditional / symbolic</span>
        <strong>${esc(primary?.name ?? guide.primary)}</strong> (primary) — ${esc(windDirection(guide.primary))}. ${esc(guide.primaryCue)}
        ${supporting ? ` Supporting: ${esc(supporting)}.` : ""}
      </p>
      <p class="lesson-line"><strong>Energy flow</strong> <span class="badge badge-traditional">Traditional / symbolic</span> ${esc(pose.energyFlow.name)} — ${esc(pose.energyFlow.description)}</p>
      <div class="lesson-two-col">
        <div>
          <h4>Cues and modifications</h4>
          <ul class="plain small">
            ${pose.modifications.map((m) => `<li>${esc(m)}</li>`).join("")}
          </ul>
        </div>
        <div>
          <h4>Safety notes and common mistakes</h4>
          <ul class="plain small">
            ${pose.commonMistakes.map((m) => `<li>${esc(m)}</li>`).join("")}
            <li>Suggested stay: ${esc(stayText(pose, seq))}, if comfortable. Skip this pose if it does not feel safe today.</li>
            ${pose.sides === 2 ? "<li>Practise on both sides. The timer switches sides for you.</li>" : ""}
          </ul>
        </div>
      </div>
      <p class="muted small lesson-credit">${imgKind}: ${esc(pose.image.alt)} · Credit: ${esc(pose.image.creator)}${pose.image.licenseUrl ? ` · ${esc(pose.image.licenseUrl)}` : ""}</p>
    </article>`;
}

function copyText(text: string): Promise<boolean> {
  const fallback = (): boolean => {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  };
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallback());
  }
  return Promise.resolve(fallback());
}

function render(): void {
  const app = document.getElementById("app")!;
  const params = new URLSearchParams(window.location.search);
  const custom = customSequenceFromParams(params);
  const requested = PRACTICE_SEQUENCES.find((s) => s.id === params.get("sequence"));
  const seq = custom?.seq ?? requested ?? PRACTICE_SEQUENCES.find((s) => s.style === "hatha") ?? PRACTICE_SEQUENCES[0];
  const why = custom?.why ?? new Map<string, string>();
  const poses = seq.poses.map((id) => poseById.get(id)).filter((p): p is Pose => Boolean(p));
  const isCustom = seq.id === CUSTOM_SEQUENCE_ID;
  const practiceQuery = isCustom ? params.toString() : `sequence=${encodeURIComponent(seq.id)}`;
  const practiceUrl = `/practice.html${practiceQuery ? `?${practiceQuery}` : ""}`;
  const styleLabel = STYLE_LABELS[seq.style] ?? seq.style;
  const seqPattern = seq.breathPattern;
  const breathLine = seqPattern
    ? `<p><strong>Sequence breath pattern:</strong> ${esc(seqPattern.name)} · ${esc(phaseSummary(seqPattern.phases))} <span class="badge ${seqPattern.label === "traditional" ? "badge-traditional" : "badge-diff"}">${esc(breathLabelText(seqPattern.label))}</span>. ${esc(seqPattern.description)}</p>`
    : `<p><strong>Breath pattern:</strong> Each pose follows its own breath cue. Ratios are shown for every pose below.</p>`;

  document.title = `${seq.title} — Lesson sheet — Yoga Visualizer`;

  app.innerHTML = `
    <div class="lesson-sheet">
      <p class="no-print skip"><a href="${esc(practiceUrl)}">← Back to guided practice</a></p>
      <div class="lesson-toolbar no-print" role="group" aria-label="Lesson sheet actions">
        <a class="small-btn" href="${esc(practiceUrl)}">Open guided practice</a>
        <button type="button" id="lesson-print">Print / Save as PDF</button>
        <button type="button" id="lesson-copy" class="small-btn">Copy share link</button>
        <span class="muted small" id="lesson-copy-status" role="status"></span>
      </div>

      <header class="lesson-head">
        <p class="small muted lesson-kicker">Yoga Visualizer · Teacher lesson sheet</p>
        <h1>${esc(seq.title)} ${isCustom ? `<span class="badge badge-diff">Custom guide · rule-based</span>` : ""}</h1>
        <div class="tags">
          <span class="badge badge-style">${esc(styleLabel)}</span>
          <span class="badge badge-diff">${esc(seq.level)}</span>
          <span class="badge badge-diff">${poses.length} poses</span>
          <span class="badge badge-diff">${seq.suggestedBreaths} suggested breath${seq.suggestedBreaths === 1 ? "" : "s"} per pose</span>
          <span class="badge badge-diff">About ${estimatedMinutes(poses, seq)} min</span>
        </div>
        <p class="lesson-summary">${esc(seq.summary)}</p>
        <p class="small"><strong>Share this sheet:</strong> copy the page address. The link rebuilds this same lesson sheet for any teacher or device. Use <em>Print / Save as PDF</em> for a clean paper or PDF copy.</p>
        <div class="lesson-breath">${breathLine}
          <p class="muted small">Shared five-winds breath map used in practice: inhale lights Prana + Vyana; gentle hold lights Samana + Udana; exhale lights Apana; hold-out lights Apana + Samana. This is one declared practice cue, not a fixed rule across traditions or a measured process.</p>
        </div>
      </header>

      <section class="lesson-box lesson-honesty" aria-label="Safety and honesty notes">
        <h2>Safety notes and traditional / symbolic labels</h2>
        <p><strong>Educational tool only — not medical advice.</strong> Stop if you feel pain, dizziness, chest pressure, or numbness. Talk to a doctor first if you are pregnant or have a heart, breathing, or eye condition. Keep any breath hold short and optional; never force a breath hold or a fast breath. Use the modifications shown, and skip any pose that does not feel safe today.</p>
        <p><span class="badge badge-traditional">Traditional / symbolic</span> Energy centers, five winds, energy flow, channels, and traditional emotions are a traditional, experiential model of subtle anatomy, not measured anatomy. ${esc(POSE_VAYU_HONESTY)} ${esc(POSE_VAYU_RULE_NOTE)}</p>
        <p class="muted small">Cues and modifications are general teaching prompts, not a personal plan or medical prescription. Image credits stay with each pose. Practice views (Standard, Chair and seated, Wall and props) are on the Guided practice page; the Skip in this view note there takes priority if a shape is not safe with that support.</p>
      </section>

      <section class="lesson-section" aria-label="Quick reference">
        <h2>Quick reference</h2>
        <div class="lesson-table-wrap">
          <table class="lesson-table">
            <colgroup>
              <col class="col-num" />
              <col class="col-pose" />
              <col class="col-breath" />
              <col class="col-primary" />
              <col class="col-support" />
              <col class="col-stay" />
            </colgroup>
            <caption class="sr-only">Sequence poses with breath ratios, winds, and suggested stay. Five winds are traditional / symbolic.</caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Pose</th>
                <th scope="col">Breath ratio</th>
                <th scope="col">Primary wind <span class="badge badge-traditional">Traditional / symbolic</span></th>
                <th scope="col">Supporting winds</th>
                <th scope="col">Suggested stay</th>
              </tr>
            </thead>
            <tbody>
              ${poses
                .map((pose, i) => {
                  const guide = poseVayuGuide(pose);
                  const sup = guide.supporting.map(windName).join(", ");
                  return `<tr>
                    <td>${i + 1}</td>
                    <td><strong>${esc(pose.names.english)}</strong><br /><span class="muted small">${esc(pose.names.sanskrit)}</span></td>
                    <td>${esc(breathRatioFor(pose, seq))}</td>
                    <td>${esc(windName(guide.primary))} — ${esc(windDirection(guide.primary))}</td>
                    <td>${sup ? esc(sup) : "—"}</td>
                    <td>${esc(stayText(pose, seq))}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="lesson-section" aria-label="Pose-by-pose lesson plan">
        <h2>Pose-by-pose lesson plan</h2>
        ${poses.map((pose, i) => renderPose(pose, i, seq, why)).join("")}
      </section>

      <footer class="lesson-foot small muted">
        <p><strong>Respect for the traditions.</strong> Yoga posture practice, pranayama, nadis, chakras, and the idea of channels that carry energy come from Indian traditions. Meridian and acupoint theory comes from Chinese medicine. Kemetic Yoga is a modern tradition developed in the 1970s by Dr. Asar Hapi and Yirser Ra Hotep; historical continuity claims are traditional and debated. These sequences are educational flows made from this library's own poses.</p>
        <p>Created from Yoga Visualizer open pose data (CC BY 4.0, "Yoga Visualizer contributors"). Code MIT. Every guide label and safety note should travel with this sheet when shared. <a href="${esc(practiceUrl)}">Open guided practice</a> · <a href="/vayus.html">Five Winds map</a> · <a href="/poses.html">Pose cards</a></p>
      </footer>
    </div>`;

  const printBtn = document.getElementById("lesson-print");
  printBtn?.addEventListener("click", () => window.print());
  const copyBtn = document.getElementById("lesson-copy");
  copyBtn?.addEventListener("click", () => {
    const status = document.getElementById("lesson-copy-status");
    void copyText(window.location.href).then((ok) => {
      if (status) status.textContent = ok ? "Share link copied." : "Copy failed. Copy the address bar link instead.";
    });
  });
}

render();
