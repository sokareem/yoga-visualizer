import type { Pose } from "./data/types";
import {
  MUSCLE_GROUP_BY_ID,
  ORGAN_AREA_BY_ID,
  MUSCLE_ROLE_LABELS,
  ORGAN_KIND_LABELS,
  BODY_TARGET_SHORT_NOTE,
} from "./data/bodyTargets";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Shared renderer for the body-target layer (muscle groups + organ / body
// area notes). Used on pose cards, the pose table, practice slides, and the
// Find page. Muscle roles are modern anatomy labels; organ notes carry their
// own kind badge (mechanical, research, or traditional / symbolic).
export function renderBodyTargets(
  pose: Pose,
  opts: { heading?: boolean; compact?: boolean } = {},
): string {
  const { heading = true, compact = false } = opts;
  const muscles = pose.bodyTargets.muscles;
  const organs = pose.bodyTargets.organs;

  const muscleHtml = muscles.length
    ? `<span class="target-pills">${muscles
        .map((m) => {
          const def = MUSCLE_GROUP_BY_ID.get(m.group);
          return `<span class="target-pill"><span class="target-pill-name">${esc(def?.label ?? m.group)}</span> <span class="role role-${m.role}">${esc(MUSCLE_ROLE_LABELS[m.role])}</span></span>`;
        })
        .join("")}</span>`
    : `<span class="muted">Whole-body rest; no specific muscle group targeted.</span>`;

  const organHtml = organs
    .map((o) => {
      const def = ORGAN_AREA_BY_ID.get(o.area);
      const badgeClass =
        o.kind === "traditional"
          ? "badge-traditional"
          : o.kind === "research"
            ? "badge-well-studied"
            : "badge-anatomy";
      return `<li><strong>${esc(def?.label ?? o.area)}</strong> <span class="badge ${badgeClass}">${esc(ORGAN_KIND_LABELS[o.kind])}</span> <span class="muted">${esc(o.note)}</span></li>`;
    })
    .join("");

  return `<div class="body-targets${compact ? " compact" : ""}">
    ${heading ? `<h3>Muscles and organs <span class="badge badge-anatomy">Modern anatomy</span></h3>` : ""}
    <p class="small target-muscles"><strong>Muscles:</strong> ${muscleHtml}</p>
    <ul class="plain organ-list small">${organHtml}</ul>
    ${compact ? "" : `<p class="muted small">${esc(BODY_TARGET_SHORT_NOTE)}</p>`}
  </div>`;
}
