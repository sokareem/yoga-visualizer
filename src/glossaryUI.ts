import { GLOSSARY_BY_ID, GLOSSARY_NOTE, type GlossaryId } from "./data/glossary";

// Shared energy-term explainer: inline word buttons plus one floating popover.
// Clicking a word with data-term opens a plain-language card with the
// traditional meaning, the research status, a caution, and a source page.

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function term(id: GlossaryId, label?: string): string {
  const def = GLOSSARY_BY_ID.get(id);
  if (!def) return esc(label ?? id);
  return `<button type="button" class="term" data-term="${esc(id)}" aria-haspopup="dialog" aria-expanded="false" title="What does ${esc(def.term)} mean?">${esc(label ?? def.term)}</button>`;
}

export function glossaryBar(ids: GlossaryId[], intro = "What do these energy words mean? Open any word:"): string {
  const unique = [...new Set(ids)];
  return `<div class="term-bar" role="group" aria-label="Energy word explainers"><span class="term-bar-label">${esc(intro)}</span>${unique
    .map((id) => term(id))
    .join("")}</div>`;
}

let pop: HTMLDivElement | null = null;
let activeBtn: HTMLButtonElement | null = null;
let installed = false;

function ensurePop(): HTMLDivElement {
  if (pop) return pop;
  pop = document.createElement("div");
  pop.id = "glossary-pop";
  pop.className = "term-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Energy word explainer");
  pop.setAttribute("tabindex", "-1");
  pop.hidden = true;
  document.body.appendChild(pop);
  return pop;
}

function positionPop(btn: HTMLButtonElement): void {
  if (!pop) return;
  const rect = btn.getBoundingClientRect();
  const gap = 8;
  const w = Math.min(pop.offsetWidth || 320, window.innerWidth - 16);
  let left = rect.left;
  if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
  if (left < 8) left = 8;
  const h = pop.offsetHeight || 200;
  let top = rect.bottom + gap;
  if (top + h > window.innerHeight - 8) {
    top = rect.top - h - gap;
    if (top < 8) top = Math.max(8, window.innerHeight - h - 8);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
  pop.style.maxWidth = `${Math.max(240, Math.min(360, window.innerWidth - 16))}px`;
}

function closePop(returnFocus = false): void {
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  const btn = activeBtn;
  if (btn) {
    btn.setAttribute("aria-expanded", "false");
    activeBtn = null;
  }
  if (returnFocus && btn) btn.focus();
}

function openPop(btn: HTMLButtonElement): void {
  const id = btn.dataset.term ?? "";
  const def = GLOSSARY_BY_ID.get(id);
  if (!def) return;
  if (activeBtn === btn && pop && !pop.hidden) {
    closePop(true);
    return;
  }
  if (activeBtn) activeBtn.setAttribute("aria-expanded", "false");
  activeBtn = btn;
  btn.setAttribute("aria-expanded", "true");
  const p = ensurePop();
  p.innerHTML = `
    <div class="term-pop-head">
      <strong id="glossary-pop-title">${esc(def.term)}</strong>
      <span class="badge badge-traditional">Traditional / symbolic</span>
      <button type="button" class="term-pop-close" data-glossary-close aria-label="Close explainer">Close</button>
    </div>
    <p class="term-pop-short">${esc(def.short)}</p>
    <p class="small"><strong>Meaning:</strong> ${esc(def.meaning)}</p>
    <p class="small"><strong>What research shows:</strong> ${esc(def.research)}</p>
    ${def.caution ? `<p class="small term-pop-caution"><strong>Caution:</strong> ${esc(def.caution)}</p>` : ""}
    <p class="small"><a href="${esc(def.linkHref)}">${esc(def.linkText)}</a></p>
    <p class="muted small">${esc(GLOSSARY_NOTE)}</p>`;
  p.setAttribute("aria-labelledby", "glossary-pop-title");
  p.hidden = false;
  p.style.left = "0px";
  p.style.top = "0px";
  positionPop(btn);
  // Move focus into the dialog so keyboard and screen-reader users reach its
  // Close button and link without tabbing through the rest of the page.
  p.focus({ preventScroll: true });
}

export function initGlossary(): void {
  if (installed) return;
  installed = true;
  document.addEventListener("click", (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target.closest("[data-glossary-close]")) {
      ev.preventDefault();
      closePop(true);
      return;
    }
    const btn = target.closest<HTMLButtonElement>("[data-term]");
    if (btn) {
      ev.preventDefault();
      openPop(btn);
      return;
    }
    if (pop && !pop.hidden && !pop.contains(target)) closePop();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && pop && !pop.hidden) {
      ev.preventDefault();
      closePop(true);
    }
  });
  window.addEventListener("resize", () => {
    if (activeBtn && pop && !pop.hidden) positionPop(activeBtn);
  });
  document.addEventListener(
    "scroll",
    () => {
      if (activeBtn && pop && !pop.hidden) positionPop(activeBtn);
    },
    true,
  );
}
