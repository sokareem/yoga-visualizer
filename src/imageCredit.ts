import type { Pose, PoseImage } from "./data/types";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LICENSE_LABEL: Record<NonNullable<PoseImage["license"]>, string> = {
  cc0: "CC0 (public domain dedication)",
  "public-domain": "Public Domain Mark",
  "cc-by": "CC BY",
  "cc-by-sa": "CC BY-SA",
  own: "Project illustration (own work)",
};

// The image kind drives the visible label. Real photos are "Photo"; historic
// manuscript images and project-made artwork are "Illustration". Pose data sets
// `kind: "illustration"` explicitly on illustrations; photos default to "photo".
export function imageKind(img: PoseImage): "photo" | "illustration" {
  return img.kind ?? (img.license === "own" ? "illustration" : "photo");
}

export function imageKindLabel(img: PoseImage): "Photo" | "Illustration" {
  return imageKind(img) === "illustration" ? "Illustration" : "Photo";
}

export function imageBadgeLabel(img: PoseImage): string {
  if (imageKind(img) === "illustration") {
    return img.license === "own" ? "Illustration: own work" : "Illustration: licensed";
  }
  return "Photo: licensed";
}

export function renderImageCredit(pose: Pose): string {
  const img = pose.image;
  const label = imageKindLabel(img);
  const creator = img.sourceUrl
    ? `<a href="${esc(img.sourceUrl)}" rel="noopener noreferrer">${esc(img.creator)}</a>`
    : esc(img.creator);
  const license = img.licenseUrl
    ? `<a href="${esc(img.licenseUrl)}" rel="noopener noreferrer">${esc(LICENSE_LABEL[img.license])}</a>`
    : esc(LICENSE_LABEL[img.license]);
  const changes = img.changes ? ` · ${esc(img.changes)}` : "";
  return `${label}: ${creator} · ${license}${changes}`;
}
