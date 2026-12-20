import { CENTERS } from "./data/centers";
import { VAYUS, type VayuId } from "./data/vayus";

// Shared directional Five Winds body map, used on /vayus.html and in the
// Guided practice breath panel. Geometry, colors, arrow markers, and motion
// live here so both views stay the same. Traditional / symbolic, not anatomy.

const SVG_NS = "http://www.w3.org/2000/svg";
const SPINE_BASE: [number, number] = [230, 332];
const SPINE_CROWN: [number, number] = [230, 52];

export interface VayuDiagramOptions {
  idPrefix?: string;
  compact?: boolean;
}

export interface VayuDiagramState {
  active: Set<VayuId>;
  progress: number; // 0..1 through the current breath phase
  still: boolean; // reduced motion or static: no dash travel or shape growth
  focus?: VayuId | "all";
  emphasis?: Set<VayuId> | null; // lineage emphasis (practice overlay)
}

export interface VayuDiagramHandle {
  setState(state: VayuDiagramState): void;
}

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function spinePoint(t: number): [number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [
    SPINE_BASE[0] + (SPINE_CROWN[0] - SPINE_BASE[0]) * u,
    SPINE_BASE[1] + (SPINE_CROWN[1] - SPINE_BASE[1]) * u,
  ];
}

const BADGE_POS: Record<VayuId, [number, number]> = {
  udana: [344, 70],
  prana: [348, 172],
  samana: [348, 252],
  apana: [156, 404],
  vyana: [86, 300],
};

export function mountVayuDiagram(svg: SVGSVGElement, options: VayuDiagramOptions = {}): VayuDiagramHandle {
  const prefix = options.idPrefix ?? "vayu-arrow-";
  const compact = options.compact === true;
  const badgeR = compact ? 20 : 12;

  svg.replaceChildren();
  // The full map uses the original 460x540 frame; the compact practice view
  // crops empty side margins so the same figure stays readable at small sizes.
  svg.setAttribute("viewBox", compact ? "52 10 356 500" : "0 0 460 540");
  svg.dataset.compact = compact ? "true" : "false";

  const defs = svgEl("defs", {});
  for (const v of VAYUS) {
    const marker = svgEl("marker", {
      id: `${prefix}${v.id}`,
      viewBox: "0 0 10 10",
      refX: 8,
      refY: 5,
      markerWidth: 5,
      markerHeight: 5,
      orient: "auto",
    });
    marker.appendChild(svgEl("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: v.color }));
    defs.appendChild(marker);
  }
  svg.appendChild(defs);

  if (!compact) {
    // Soft ground shadow under the figure.
    svg.appendChild(svgEl("ellipse", { cx: 230, cy: 506, rx: 155, ry: 10, class: "vayu-ground-shadow" }));
  }

  // Simple front-body outline: head, neck, torso, arms, legs.
  const outline = (tag: string, attrs: Record<string, string | number>): void => {
    svg.appendChild(svgEl(tag, { class: "vayu-body-outline", ...attrs }));
  };
  outline("circle", { cx: 230, cy: 76, r: 30 });
  outline("line", { x1: 230, y1: 106, x2: 230, y2: 124 });
  outline("path", {
    d: "M 230 124 C 200 126 182 142 183 180 C 184 220 194 252 198 280 C 201 304 202 318 204 332 L 256 332 C 258 318 259 304 262 280 C 266 252 276 220 277 180 C 278 142 260 126 230 124 Z",
  });
  outline("path", { d: "M 188 140 C 168 164 150 214 134 264 C 128 284 124 294 122 302" });
  outline("path", { d: "M 272 140 C 292 164 310 214 326 264 C 332 284 336 294 338 302" });
  outline("path", { d: "M 212 332 C 206 382 198 434 194 486" });
  outline("path", { d: "M 248 332 C 254 382 262 434 266 486" });

  // Central channel (spine line); full map adds faint symbolic center dots.
  svg.appendChild(svgEl("line", { x1: 230, y1: 332, x2: 230, y2: 52, class: "vayu-spine" }));
  if (!compact) {
    for (const c of CENTERS) {
      const [x, y] = spinePoint(c.spineAnchor);
      const gNode = svgEl("g", {});
      const title = svgEl("title", {});
      title.textContent = `${c.english} (${c.sanskrit}) — traditional / symbolic center`;
      gNode.appendChild(title);
      gNode.appendChild(
        svgEl("circle", {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: 4.2,
          fill: `hsl(${c.hue} 62% 56%)`,
          class: "vayu-center",
        }),
      );
      svg.appendChild(gNode);
    }
  }

  const addFlow = (g: SVGGElement, id: VayuId, d: string, color: string): void => {
    g.appendChild(
      svgEl("path", {
        d,
        class: "vayu-flow",
        pathLength: 100,
        "marker-end": `url(#${prefix}${id})`,
        stroke: color,
      }),
    );
  };

  // Five directional wind layers. Each has its own color and direction.
  for (const v of VAYUS) {
    const g = svgEl("g", { class: "vayu-layer", "data-vayu": v.id }) as SVGGElement;
    const title = svgEl("title", {});
    title.textContent = `${v.name} — ${v.direction}. Traditional / symbolic, not anatomy.`;
    g.appendChild(title);
    const flow = (d: string): void => addFlow(g, v.id, d, v.color);

    if (v.id === "prana") {
      // Chest expansion: two arcs drawing inward from the sides and one lift up the sternum.
      g.appendChild(
        svgEl("ellipse", {
          cx: 230,
          cy: 182,
          rx: 32,
          ry: 22,
          fill: v.soft,
          stroke: v.color,
          "stroke-opacity": 0.35,
          "data-role": "glow",
        }),
      );
      flow("M 152 138 C 166 164 190 176 216 182");
      flow("M 308 138 C 294 164 270 176 244 182");
      flow("M 230 224 C 230 206 230 194 230 164");
    } else if (v.id === "apana") {
      // Downward grounding: streams fall through the pelvis to a ring at the base.
      flow("M 230 298 L 230 356");
      flow("M 208 282 C 206 314 214 336 220 358");
      flow("M 252 282 C 254 314 246 336 240 358");
      g.appendChild(
        svgEl("ellipse", {
          cx: 230,
          cy: 368,
          rx: 42,
          ry: 10,
          fill: "none",
          stroke: v.color,
          "stroke-width": 2.5,
          opacity: 0.5,
          "data-role": "ground",
        }),
      );
      g.appendChild(svgEl("circle", { cx: 230, cy: 358, r: 4.5, fill: v.color, "data-role": "base" }));
    } else if (v.id === "samana") {
      // Core integration: two rings contract toward the navel as arrows gather inward.
      g.appendChild(
        svgEl("circle", {
          cx: 230,
          cy: 250,
          r: 38,
          fill: "none",
          stroke: v.color,
          "stroke-width": 2.8,
          "data-role": "ring-outer",
        }),
      );
      g.appendChild(
        svgEl("circle", {
          cx: 230,
          cy: 250,
          r: 23,
          fill: "none",
          stroke: v.color,
          "stroke-width": 2.4,
          "stroke-dasharray": "4 5",
          "data-role": "ring-inner",
        }),
      );
      g.appendChild(svgEl("circle", { cx: 230, cy: 250, r: 5, fill: v.color, "data-role": "core" }));
      flow("M 204 220 L 214 229");
      flow("M 256 220 L 246 229");
      flow("M 204 280 L 214 271");
      flow("M 256 280 L 246 271");
    } else if (v.id === "udana") {
      // Upward expression: a column rises through the throat to an opening crown.
      g.appendChild(
        svgEl("path", {
          d: "M 204 66 C 202 28 258 28 256 66",
          fill: "none",
          stroke: v.color,
          "stroke-width": 2,
          opacity: 0.5,
        }),
      );
      g.appendChild(
        svgEl("path", {
          d: "M 218 58 C 218 38 242 38 242 58",
          fill: "none",
          stroke: v.color,
          "stroke-width": 1.8,
          opacity: 0.4,
        }),
      );
      g.appendChild(
        svgEl("circle", {
          cx: 230,
          cy: 32,
          r: 12,
          fill: v.soft,
          stroke: v.color,
          "stroke-opacity": 0.5,
          "data-role": "crown",
        }),
      );
      flow("M 230 116 C 230 98 230 82 230 56");
    } else if (v.id === "vyana") {
      // Pervading outward: four paths run from the center to hands and feet.
      flow("M 220 244 C 200 226 160 240 124 302");
      flow("M 240 244 C 260 226 300 240 336 302");
      flow("M 222 266 C 214 330 204 400 198 484");
      flow("M 238 266 C 246 330 256 400 262 484");
      for (const [cx, cy] of [
        [124, 302],
        [336, 302],
        [198, 484],
        [262, 484],
      ] as const) {
        g.appendChild(
          svgEl("circle", {
            cx,
            cy,
            r: 6,
            fill: v.soft,
            stroke: v.color,
            "stroke-width": 2.2,
            "data-role": "spread",
          }),
        );
      }
    }

    // Letter badge so each wind is easy to tell apart without relying on color alone.
    const [bx, by] = BADGE_POS[v.id];
    g.appendChild(svgEl("circle", { cx: bx, cy: by, r: badgeR, fill: v.color, class: "vayu-badge-dot" }));
    const letter = svgEl("text", { x: bx, y: by, class: "vayu-badge-text" });
    letter.textContent = v.letter;
    g.appendChild(letter);

    svg.appendChild(g);
  }

  // Cache child element references once so per-frame updates avoid DOM queries.
  const layerRefs = Array.from(svg.querySelectorAll<SVGGElement>(".vayu-layer")).map((g) => ({
    id: g.dataset.vayu as VayuId,
    g,
    flows: Array.from(g.querySelectorAll<SVGPathElement>(".vayu-flow")),
    glow: g.querySelector<SVGEllipseElement>('[data-role="glow"]'),
    ground: g.querySelector<SVGEllipseElement>('[data-role="ground"]'),
    outer: g.querySelector('[data-role="ring-outer"]'),
    inner: g.querySelector('[data-role="ring-inner"]'),
    core: g.querySelector('[data-role="core"]'),
    crown: g.querySelector<SVGElement>('[data-role="crown"]'),
    spread: Array.from(g.querySelectorAll<SVGCircleElement>('[data-role="spread"]')),
  }));

  function setAttr(el: Element, name: string, value: string): void {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function setState({ active, progress, still, focus = "all", emphasis = null }: VayuDiagramState): void {
    const eased = progress * progress * (3 - 2 * progress);
    for (const ref of layerRefs) {
      const on = focus !== "all" ? ref.id === focus : active.has(ref.id);
      ref.g.classList.toggle("is-on", on);
      ref.g.classList.toggle("is-dim", focus !== "all" && ref.id !== focus);
      ref.g.classList.toggle("is-emphasis", emphasis !== null && emphasis.has(ref.id));
      const off = on && !still ? ((1 - progress) * 100).toFixed(2) : "0";
      for (const p of ref.flows) {
        if (p.style.strokeDashoffset !== off) p.style.strokeDashoffset = off;
      }
      const t = on && !still ? eased : 0;
      if (ref.id === "prana" && ref.glow) {
        setAttr(ref.glow, "rx", (32 + 4 * t).toFixed(1));
        setAttr(ref.glow, "ry", (22 + 5 * t).toFixed(1));
      } else if (ref.id === "apana" && ref.ground) {
        setAttr(ref.ground, "rx", (42 + 9 * t).toFixed(1));
        setAttr(ref.ground, "ry", (10 + 2 * t).toFixed(1));
        ref.ground.style.opacity = (0.45 + 0.4 * t).toFixed(2);
      } else if (ref.id === "samana") {
        if (ref.outer) setAttr(ref.outer, "r", (38 - 11 * t).toFixed(1));
        if (ref.inner) setAttr(ref.inner, "r", (23 - 8 * t).toFixed(1));
        if (ref.core) setAttr(ref.core, "r", (5 + 1.5 * t).toFixed(1));
      } else if (ref.id === "udana" && ref.crown) {
        setAttr(ref.crown, "r", (12 + 5 * t).toFixed(1));
        ref.crown.style.opacity = (0.55 + 0.4 * t).toFixed(2);
      } else if (ref.id === "vyana") {
        for (const c of ref.spread) {
          setAttr(c, "r", (6 + 4 * t).toFixed(1));
          c.style.opacity = (0.45 + 0.4 * t).toFixed(2);
        }
      }
    }
  }

  return { setState };
}
