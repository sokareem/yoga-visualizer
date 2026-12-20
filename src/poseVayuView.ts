import type { Pose, SequenceBreathPattern, BreathPhaseSeconds } from "./data/types";
import { VAYU_BREATH_MAP, VAYU_BY_ID, type VayuId, type VayuPhaseKind } from "./data/vayus";
import { poseVayuGuide } from "./poseVayus";

// Shared presentation for the five winds in a pose: the guide box (used in
// Guided practice slides and pose cards) and the colored directional arrow
// overlay drawn on the pose photo. Traditional / symbolic, not anatomy.

const SVG_NS = "http://www.w3.org/2000/svg";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const PHASE_ORDER: VayuPhaseKind[] = ["inhale", "hold-in", "exhale", "hold-out"];

function vayuName(id: VayuId): string {
  return VAYU_BY_ID.get(id)?.name ?? id;
}

function names(ids: VayuId[]): string {
  return ids.map(vayuName).join(" + ");
}

function phaseRows(
  pose: Pose,
  guideWinds: VayuId[],
  pattern?: SequenceBreathPattern | null,
): { kind: VayuPhaseKind; label: string; winds: string; text: string; match: string }[] {
  const kinds: VayuPhaseKind[] = [];
  if (pattern) {
    for (const ph of pattern.phases) if (!kinds.includes(ph.kind)) kinds.push(ph.kind);
  } else {
    kinds.push("inhale", "exhale");
  }
  return kinds.map((kind) => {
    const m = VAYU_BREATH_MAP[kind];
    const matched = m.ids.filter((id) => guideWinds.includes(id));
    return {
      kind,
      label: m.label,
      winds: names(m.ids),
      text: m.text,
      match: matched.length ? `In this pose, notice ${names(matched)}.` : "",
    };
  });
}

function phaseCounts(phases: BreathPhaseSeconds[]): string {
  return phases
    .map((ph) => {
      const s = ph.seconds;
      if (ph.kind === "inhale") return `${s} in`;
      if (ph.kind === "exhale") return `${s} out`;
      if (ph.kind === "hold-in") return `${s} hold`;
      return `${s} hold out`;
    })
    .join(" / ");
}

export interface PoseVayuBoxOptions {
  pattern?: SequenceBreathPattern | null;
  termHtml?: string;
}

export function poseVayuBoxHtml(pose: Pose, options: PoseVayuBoxOptions = {}): string {
  const guide = poseVayuGuide(pose);
  const primary = VAYU_BY_ID.get(guide.primary)!;
  const pattern = options.pattern ?? null;
  const frameworkName = pattern ? pattern.name : guide.breathFramework.name;
  const counts = pattern ? phaseCounts(pattern.phases) : guide.breathFramework.counts;
  const description = pattern ? pattern.description : guide.breathFramework.description;
  const windNote = pattern
    ? "The breath phases follow the shared Five Winds pattern: inhale draws Prana in and spreads Vyana out; gentle holds gather Samana and lift Udana; exhale settles Apana down."
    : guide.breathFramework.windNote;
  const rows = phaseRows(pose, guide.winds, pattern);
  const hasHold = rows.some((r) => r.kind === "hold-in" || r.kind === "hold-out");

  const chips = guide.winds
    .map((id, i) => {
      const def = VAYU_BY_ID.get(id)!;
      return `<span class="vayu-pose-chip${i === 0 ? " is-primary" : " is-support"}" style="--vayu-color:${def.color};--vayu-soft:${def.soft}" title="${esc(`${def.name} — ${def.direction}. ${def.region}.`)}"><span class="vayu-pose-letter" aria-hidden="true">${def.letter}</span><strong>${esc(def.name)}</strong>${i === 0 ? " · primary" : ""}</span>`;
    })
    .join("");

  const rowHtml = rows
    .map(
      (r) =>
        `<li data-phase="${r.kind}"><strong>${esc(r.label)} · ${esc(r.winds)}:</strong> ${esc(r.text)}${r.match ? ` <em>${esc(r.match)}</em>` : ""}</li>`,
    )
    .join("");

  const holdNotes: string[] = [];
  if (!hasHold) {
    holdNotes.push(
      "If a sequence adds a gentle hold: Samana gathers at the core and Udana lifts through the throat toward the crown. Keep holds short and optional.",
    );
  }

  const supportingLine = guide.supportingCues.length
    ? `<p class="small vayu-pose-support"><strong>Supporting winds:</strong> ${guide.supportingCues
        .map((c) => esc(c.text))
        .join(" ")}</p>`
    : "";

  return `
    <div class="vayu-pose-box" data-pose-vayu="${esc(pose.id)}" data-primary="${esc(guide.primary)}">
      <h3>Five winds in this pose ${options.termHtml ?? ""} <span class="badge badge-traditional">Traditional / symbolic</span></h3>
      <div class="vayu-pose-chips" aria-label="Winds for ${esc(pose.names.english)}: ${esc(guide.headline)}">${chips}</div>
      <p class="small vayu-pose-headline"><strong>${esc(guide.headline)}</strong> ${esc(primary.cue)}</p>
      ${supportingLine}
      <p class="small vayu-pose-basis"><strong>Why these winds:</strong> ${esc(guide.basis)}</p>
      <p class="small vayu-pose-framework"><strong>Breath framework:</strong> ${esc(frameworkName)} · ${esc(counts)}. ${esc(description)}</p>
      <p class="small vayu-pose-windnote">${esc(windNote)}</p>
      <ul class="plain small vayu-pose-breath">${rowHtml}</ul>
      ${holdNotes.map((n) => `<p class="muted small vayu-pose-holdnote">${esc(n)}</p>`).join("")}
      <p class="muted small vayu-pose-honesty">${esc(guide.honesty)} <a href="/vayus.html">Open the Five Winds map</a>.</p>
    </div>`;
}

// ---------- Pose photo overlay: directional wind arrows ----------

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export interface PoseWindLayerRefs {
  id: VayuId;
  g: SVGGElement;
  flows: SVGPathElement[];
}

interface SpineLine {
  crown: [number, number];
  base: [number, number];
}

const DEFAULT_SPINE: SpineLine = { crown: [0.5, 0.14], base: [0.5, 0.78] };

// Draws one directional layer per pose wind (primary first, then supporting)
// on the pose photo overlay. Geometry follows the pose's own spine line and
// stays symbolic: Prana arcs inward and lifts at the chest, Apana falls to a
// ground ring, Samana gathers at the navel, Udana rises to the crown, and
// Vyana spreads out to the limbs. Returns refs so Guided practice can
// highlight and move the matching breath-phase winds.
export function drawPoseWinds(
  svg: SVGSVGElement,
  pose: Pose,
  W: number,
  H: number,
  idPrefix: string,
): PoseWindLayerRefs[] {
  const guide = poseVayuGuide(pose);
  const spine = pose.image.spine ?? DEFAULT_SPINE;
  const bx = spine.base[0] * W;
  const by = spine.base[1] * H;
  const cx = spine.crown[0] * W;
  const cy = spine.crown[1] * H;
  const dx = cx - bx;
  const dy = cy - by;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const f = (n: number): string => n.toFixed(1);
  const pt = (t: number, side = 0): [number, number] => [
    bx + ux * len * t + px * len * side,
    by + uy * len * t + py * len * side,
  ];
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const groundDist = Math.max(0.25, Math.min(1.0, (H * 0.88 - by) / len));
  const strokeW = Math.max(2.2, len * 0.014);
  const ringW = Math.max(1.8, len * 0.009);

  const defs = svgEl("defs", {});
  for (const id of guide.winds) {
    const v = VAYU_BY_ID.get(id)!;
    const marker = svgEl("marker", {
      id: `${idPrefix}-${id}`,
      viewBox: "0 0 10 10",
      refX: 8,
      refY: 5,
      markerWidth: 4.5,
      markerHeight: 4.5,
      orient: "auto",
    });
    marker.appendChild(svgEl("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: v.color }));
    defs.appendChild(marker);
  }
  svg.appendChild(defs);

  const refs: PoseWindLayerRefs[] = [];
  guide.winds.forEach((id, i) => {
    const v = VAYU_BY_ID.get(id)!;
    const g = svgEl("g", {
      class: `pose-wind-layer${i === 0 ? " is-primary" : " is-support"}`,
      "data-vayu": id,
    }) as SVGGElement;
    const title = svgEl("title", {});
    title.textContent = `${v.name} — ${v.direction}${i === 0 ? " (primary wind for this pose)" : " (supporting wind)"}. Traditional / symbolic, not anatomy.`;
    g.appendChild(title);

    const flows: SVGPathElement[] = [];
    const flow = (d: string): void => {
      const p = svgEl("path", {
        d,
        class: "pose-wind-flow",
        pathLength: 100,
        fill: "none",
        stroke: v.color,
        "stroke-width": strokeW,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "marker-end": `url(#${idPrefix}-${id})`,
      }) as SVGPathElement;
      g.appendChild(p);
      flows.push(p);
    };
    const ellipse = (t: number, side: number, rx: number, ry: number, extra: Record<string, string | number>): void => {
      const [x, y] = pt(t, side);
      g.appendChild(
        svgEl("ellipse", {
          cx: f(x),
          cy: f(y),
          rx: f(rx),
          ry: f(ry),
          transform: `rotate(${f(deg)} ${f(x)} ${f(y)})`,
          ...extra,
        }),
      );
    };
    const A = (t: number, s: number): string => {
      const [x, y] = pt(t, s);
      return `${f(x)} ${f(y)}`;
    };

    if (id === "prana") {
      // Chest glow and inward/upward arcs.
      ellipse(0.64, 0, len * 0.13, len * 0.075, {
        fill: v.soft,
        stroke: v.color,
        "stroke-width": ringW,
        "stroke-opacity": 0.55,
        opacity: 0.5,
        class: "pose-wind-glow",
      });
      flow(`M ${A(0.7, 0.36)} C ${A(0.69, 0.24)} ${A(0.67, 0.13)} ${A(0.65, 0.06)}`);
      flow(`M ${A(0.7, -0.36)} C ${A(0.69, -0.24)} ${A(0.67, -0.13)} ${A(0.65, -0.06)}`);
      flow(`M ${A(0.54, 0)} L ${A(0.82, 0)}`);
    } else if (id === "apana") {
      // Streams fall through the pelvis to a ground ring.
      flow(`M ${A(0.06, 0)} L ${A(-groundDist * 0.9, 0)}`);
      flow(`M ${A(0.04, 0.11)} C ${A(-groundDist * 0.25, 0.11)} ${A(-groundDist * 0.55, 0.08)} ${A(-groundDist * 0.88, 0.06)}`);
      flow(`M ${A(0.04, -0.11)} C ${A(-groundDist * 0.25, -0.11)} ${A(-groundDist * 0.55, -0.08)} ${A(-groundDist * 0.88, -0.06)}`);
      ellipse(-groundDist, 0, len * 0.18, len * 0.05, {
        fill: "none",
        stroke: v.color,
        "stroke-width": ringW,
        opacity: 0.75,
        class: "pose-wind-ring",
      });
    } else if (id === "samana") {
      // Rings gather toward the navel, with four inward arrows.
      ellipse(0.45, 0, len * 0.16, len * 0.115, {
        fill: "none",
        stroke: v.color,
        "stroke-width": ringW,
        opacity: 0.8,
        class: "pose-wind-ring",
      });
      ellipse(0.45, 0, len * 0.09, len * 0.065, {
        fill: "none",
        stroke: v.color,
        "stroke-width": ringW,
        "stroke-dasharray": `${f(len * 0.025)} ${f(len * 0.025)}`,
        opacity: 0.8,
        class: "pose-wind-ring",
      });
      const [coreX, coreY] = pt(0.45, 0);
      g.appendChild(svgEl("circle", { cx: f(coreX), cy: f(coreY), r: f(len * 0.016), fill: v.color }));
      flow(`M ${A(0.53, 0.24)} L ${A(0.47, 0.09)}`);
      flow(`M ${A(0.53, -0.24)} L ${A(0.47, -0.09)}`);
      flow(`M ${A(0.37, 0.24)} L ${A(0.43, 0.09)}`);
      flow(`M ${A(0.37, -0.24)} L ${A(0.43, -0.09)}`);
    } else if (id === "udana") {
      // Column rises through the throat toward an opening crown.
      ellipse(1.04, 0, len * 0.08, len * 0.06, {
        fill: v.soft,
        stroke: v.color,
        "stroke-width": ringW,
        "stroke-opacity": 0.55,
        opacity: 0.55,
        class: "pose-wind-glow",
      });
      flow(`M ${A(0.76, 0)} L ${A(1.12, 0)}`);
    } else if (id === "vyana") {
      // Four paths spread from the center to hands and feet.
      flow(`M ${A(0.54, 0.06)} C ${A(0.55, 0.24)} ${A(0.53, 0.34)} ${A(0.5, 0.43)}`);
      flow(`M ${A(0.54, -0.06)} C ${A(0.55, -0.24)} ${A(0.53, -0.34)} ${A(0.5, -0.43)}`);
      flow(`M ${A(0.12, 0.06)} C ${A(0.02, 0.08)} ${A(-0.05, 0.1)} ${A(-groundDist * 0.75, 0.15)}`);
      flow(`M ${A(0.12, -0.06)} C ${A(0.02, -0.08)} ${A(-0.05, -0.1)} ${A(-groundDist * 0.75, -0.15)}`);
      for (const [t, side] of [
        [0.5, 0.43],
        [0.5, -0.43],
        [-groundDist * 0.75, 0.15],
        [-groundDist * 0.75, -0.15],
      ] as const) {
        const [sx, sy] = pt(t, side);
        g.appendChild(
          svgEl("circle", {
            cx: f(sx),
            cy: f(sy),
            r: f(len * 0.032),
            fill: v.soft,
            stroke: v.color,
            "stroke-width": ringW,
            opacity: 0.8,
            class: "pose-wind-ring",
          }),
        );
      }
    }

    svg.appendChild(g);
    refs.push({ id, g, flows });
  });

  return refs;
}
