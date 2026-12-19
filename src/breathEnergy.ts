import { CENTERS } from "./data/centers";

// Shared symbolic breath marker. Used on the Breathwork page and in the
// guided-practice session so the gold dot and breath envelope behave the
// same way in both places. Traditional / symbolic, never a measurement.

const BREATH_ENERGY_BASE: [number, number] = [96, 282];
const BREATH_ENERGY_CROWN: [number, number] = [96, 66];

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function spinePoint(t: number): [number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [
    BREATH_ENERGY_BASE[0] + (BREATH_ENERGY_CROWN[0] - BREATH_ENERGY_BASE[0]) * u,
    BREATH_ENERGY_BASE[1] + (BREATH_ENERGY_CROWN[1] - BREATH_ENERGY_BASE[1]) * u,
  ];
}

// Builds a small front-body outline with the seven symbolic centers and one
// gold dot (class "breath-energy-dot") that the caller moves along the spine.
export function mountBreathEnergyDiagram(svg: SVGSVGElement): void {
  svg.setAttribute("viewBox", "0 0 192 330");
  svg.replaceChildren();

  const g = svgEl("g", {
    class: "body-outline",
    fill: "none",
    stroke: "#c7c7d4",
    "stroke-width": 7,
    "stroke-linecap": "round",
    opacity: 0.95,
  });
  g.appendChild(svgEl("circle", { cx: 96, cy: 40, r: 22 }));
  g.appendChild(svgEl("path", { d: "M96 62 L96 78" }));
  g.appendChild(
    svgEl("path", {
      d: "M96 78 C72 80 66 114 70 154 C74 196 74 220 76 250 L116 250 C118 220 118 196 122 154 C126 114 120 80 96 78",
    }),
  );
  g.appendChild(svgEl("path", { d: "M72 94 L48 162" }));
  g.appendChild(svgEl("path", { d: "M120 94 L144 162" }));
  g.appendChild(svgEl("path", { d: "M82 250 L74 310" }));
  g.appendChild(svgEl("path", { d: "M110 250 L118 310" }));
  svg.appendChild(g);

  // Central channel (spine line), dashed.
  svg.appendChild(
    svgEl("line", {
      x1: BREATH_ENERGY_BASE[0],
      y1: BREATH_ENERGY_BASE[1],
      x2: BREATH_ENERGY_CROWN[0],
      y2: BREATH_ENERGY_CROWN[1],
      stroke: "#8a86a8",
      "stroke-width": 2.5,
      "stroke-dasharray": "6 6",
    }),
  );

  // Seven chakras along the central channel.
  for (const c of CENTERS) {
    const [x, y] = spinePoint(c.spineAnchor);
    const gNode = svgEl("g", {});
    const title = svgEl("title", {});
    title.textContent = `${c.english} (${c.sanskrit}) — traditional / symbolic`;
    gNode.appendChild(title);
    gNode.appendChild(
      svgEl("circle", {
        cx: x,
        cy: y,
        r: 5,
        fill: `hsl(${c.hue} 75% 55%)`,
        stroke: "rgba(255,255,255,0.95)",
        "stroke-width": 1.5,
      }),
    );
    svg.appendChild(gNode);
  }

  // Gold dot: symbolic energy movement, paced by the breath.
  const [x0, y0] = spinePoint(0.5);
  svg.appendChild(
    svgEl("circle", {
      class: "breath-energy-dot",
      cx: x0,
      cy: y0,
      r: 7,
      fill: "#ffd56b",
      stroke: "#8a6d1a",
      "stroke-width": 1.5,
      "pointer-events": "none",
      "aria-hidden": "true",
    }),
  );
}

export function setBreathEnergyDot(root: ParentNode, t: number): void {
  const el = root.querySelector<SVGCircleElement>(".breath-energy-dot");
  if (!el) return;
  const [x, y] = spinePoint(t);
  el.setAttribute("cx", x.toFixed(1));
  el.setAttribute("cy", y.toFixed(1));
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

export interface BreathVisual {
  scale: number; // orb scale, 0.64 .. 1
  dotT: number; // 0 = base of spine, 1 = crown
  env: number; // 0 .. 1 breath envelope for glow / pulse
}

// Maps a breath phase and its progress (0..1) to the orb scale, the gold dot
// position, and a smooth envelope. Inhale rises, hold-in rests at the crown,
// exhale settles, hold-out rests at the base.
export function breathEnvelope(kind: "inhale" | "hold-in" | "exhale" | "hold-out", progress: number): BreathVisual {
  const eased = smooth(Math.max(0, Math.min(1, progress)));
  if (kind === "inhale") return { scale: 0.64 + 0.36 * eased, dotT: eased, env: eased };
  if (kind === "hold-in") return { scale: 1, dotT: 1, env: 1 };
  if (kind === "exhale") return { scale: 1 - 0.36 * eased, dotT: 1 - eased, env: 1 - eased };
  return { scale: 0.64, dotT: 0, env: 0 };
}
