import type { CenterDef, ChannelId } from "./data/types";
import { CHANNELS, CHANNEL_BY_ID } from "./data/channels";

// Schematic body diagrams. These are teaching drawings for traditional maps.
// They are NOT anatomical maps and do not show measured structures.

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FRONT_BODY = `
  <circle cx="50" cy="18" r="10.5" />
  <path d="M36 40 C42 36 58 36 64 40 C66 52 63 66 62 80 C61 88 65 94 64 99 L36 99 C35 94 39 88 38 80 C37 66 34 52 36 40 Z" />
  <path d="M36 43 C30 50 26 64 22 80 C20 87 18 92 17 98" fill="none" stroke-width="7" />
  <path d="M64 43 C70 50 74 64 78 80 C80 87 82 92 83 98" fill="none" stroke-width="7" />
  <path d="M42 98 C41 120 40 142 39 169" fill="none" stroke-width="10" />
  <path d="M58 98 C59 120 60 142 61 169" fill="none" stroke-width="10" />
  <path d="M46 27 L46 37 M54 27 L54 37" fill="none" stroke-width="7" />
`;

function bodyGroup(offsetX: number, label: string): string {
  return `
    <g transform="translate(${offsetX} 0)">
      <g fill="#f3f1f7" stroke="#d6d2e2" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        ${FRONT_BODY}
      </g>
      <text x="50" y="186" text-anchor="middle" font-size="8" fill="#52525e">${esc(label)}</text>
    </g>`;
}

export interface MeridianSvgOptions {
  /** When true, channels not in `active` are drawn in a visible pale tone. */
  showAll?: boolean;
  /** Draw short codes next to active paths. */
  labels?: boolean;
}

/**
 * Returns an inline SVG string with a schematic front and back body.
 * Active channels are highlighted; other channels are faint guides.
 */
export function meridianSvg(active: ChannelId[], opts: MeridianSvgOptions = {}): string {
  const activeSet = new Set(active);
  const activeNames = CHANNELS.filter((c) => activeSet.has(c.id)).map((c) => c.name);
  const baseOpacity = opts.showAll ? 0.38 : 0.13;

  const layer = (view: "front" | "back"): string => {
    const chans = CHANNELS.filter((c) => c.view === view);
    const faint = chans
      .filter((c) => !activeSet.has(c.id))
      .map(
        (c) =>
          `<path d="${c.path}" fill="none" stroke="hsl(${c.hue} 55% 45%)" stroke-width="1.1" stroke-linecap="round" opacity="${baseOpacity}" />`,
      )
      .join("");
    const bright = chans
      .filter((c) => activeSet.has(c.id))
      .map(
        (c) =>
          `<path d="${c.path}" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.9" />` +
          `<path d="${c.path}" fill="none" stroke="hsl(${c.hue} 70% 40%)" stroke-width="2" stroke-linecap="round" />`,
      )
      .join("");
    return faint + bright;
  };

  const aria = activeNames.length
    ? `Schematic front and back body map. Highlighted traditional channels: ${activeNames.join(", ")}. These are traditional Chinese medicine pathways, not anatomical structures.`
    : "Schematic front and back body map of the traditional Chinese medicine channels. Not an anatomical map.";

  return `<svg class="meridian-svg" viewBox="0 0 220 194" role="img" aria-label="${esc(aria)}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="220" height="194" rx="8" fill="#fbfbfd" />
    ${bodyGroup(0, "Front")}
    ${bodyGroup(110, "Back")}
    ${layer("front")}
    ${layer("back")}
  </svg>`;
}

/** Subtle-body diagram: spine, ida/pingala curves, and seven chakras. */
export function chakrasSvg(centers: CenterDef[]): string {
  const baseY = 362;
  const crownY = 44;
  const at = (t: number): [number, number] => [120, baseY + (crownY - baseY) * t];

  const wave = (phase: number): string => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const y = baseY + (crownY - baseY) * u;
      const x = 120 + Math.sin(u * Math.PI * 4 + phase) * 16;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const nodes = centers
    .map((c) => {
      const [x, y] = at(c.spineAnchor);
      return `<g>
        <circle cx="${x}" cy="${y}" r="9" fill="hsl(${c.hue} 75% 55%)" stroke="#fff" stroke-width="2" />
        <text x="${x + 18}" y="${y + 4}" font-size="10" fill="#3d3d48">${esc(c.english)} <tspan fill="#6b6b78">(${esc(c.sanskrit)})</tspan></text>
      </g>`;
    })
    .join("");

  return `<svg class="chakra-svg" viewBox="0 0 280 430" role="img" aria-label="Traditional yogic subtle-body diagram: a central channel (sushumna) along the spine, a cool lunar curve (ida) and a warm solar curve (pingala) crossing it, and seven chakra centers. Symbolic, not anatomy." xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="280" height="430" rx="8" fill="#fbfbfd" />
    <g fill="#f3f1f7" stroke="#d6d2e2" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="120" cy="52" r="20" />
      <path d="M98 90 C108 82 132 82 142 90 C146 118 140 150 138 186 C135 208 144 226 142 238 L98 238 C96 226 105 208 102 186 C100 150 94 118 98 90 Z" />
      <path d="M98 96 C84 112 74 150 66 206 C62 224 58 236 56 250" fill="none" stroke-width="11" />
      <path d="M142 96 C156 112 166 150 174 206 C178 224 182 236 184 250" fill="none" stroke-width="11" />
      <path d="M108 238 C106 280 104 322 102 370" fill="none" stroke-width="14" />
      <path d="M132 238 C134 280 136 322 138 370" fill="none" stroke-width="14" />
    </g>
    <path d="${wave(Math.PI)}" fill="none" stroke="#4f86c6" stroke-width="2" opacity="0.8" />
    <path d="${wave(0)}" fill="none" stroke="#d98a3a" stroke-width="2" opacity="0.85" />
    <line x1="120" y1="${baseY}" x2="120" y2="${crownY}" stroke="#8a86a8" stroke-width="3" stroke-dasharray="7 7" />
    <text x="8" y="20" font-size="10" fill="#4f86c6">ida (lunar, cool)</text>
    <text x="174" y="20" font-size="10" fill="#b56b1f">pingala (solar, warm)</text>
    <text x="8" y="422" font-size="10" fill="#52525e">sushumna: central channel along the spine (dashed line)</text>
    ${nodes}
  </svg>`;
}

/** Small HTML chip list of channels used by a pose. */
export function channelChips(active: ChannelId[]): string {
  return active
    .map((id) => {
      const c = CHANNEL_BY_ID.get(id);
      if (!c) return "";
      return `<span class="channel-chip" style="--chip:hsl(${c.hue} 65% 38%)"><span class="channel-dot" style="background:hsl(${c.hue} 65% 45%)"></span>${esc(c.code)} · ${esc(c.name)}</span>`;
    })
    .join("");
}
