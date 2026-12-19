import "./styles.css";
import { POSES } from "./data/poses";
import { PRACTICE_SEQUENCES, STYLE_ORDER, STYLE_LABELS } from "./data/sequences";
import type { AimId, Difficulty, MuscleGroupId, OrganAreaId, Style } from "./data/types";
import {
  AIMS,
  AIM_BY_ID,
  AIM_HONESTY_LABELS,
  FIND_HONESTY_NOTE,
  PLANNER_NOTE,
} from "./data/aims";
import {
  MUSCLE_GROUPS,
  ORGAN_AREAS,
  MUSCLE_GROUP_BY_ID,
  ORGAN_AREA_BY_ID,
  MUSCLE_ROLE_LABELS,
  ORGAN_KIND_LABELS,
  BODY_TARGET_NOTE,
} from "./data/bodyTargets";
import { CENTERS } from "./data/centers";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import {
  EXAMPLE_QUERIES,
  POSE_LEVEL_RANK,
  SORT_OPTIONS,
  searchLibrary,
  type CustomPlan,
  type FindFilters,
  type FindSort,
  type PoseMatch,
  type SearchResult,
  type SequenceMatch,
} from "./search";
import { renderBodyTargets } from "./bodyTargetsView";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const poseById = new Map(POSES.map((p) => [p.id, p]));

const LEVEL_LABELS: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const SORT_LABELS = new Map(SORT_OPTIONS.map((s) => [s.id, s.label]));

// ---------- State + URL ----------

const defaultFilters = (): FindFilters => ({
  query: "",
  muscles: [],
  organs: [],
  aims: [],
  style: "",
  level: "",
  sort: "best",
});

let state: FindFilters = defaultFilters();
let variant = 0;

function readUrl(): void {
  const p = new URLSearchParams(window.location.search);
  const s = defaultFilters();
  s.query = p.get("q") ?? "";
  const muscleParam = (p.get("muscle") ?? "").split(",").filter(Boolean);
  s.muscles = [...new Set(muscleParam.filter((id): id is MuscleGroupId => MUSCLE_GROUP_BY_ID.has(id)))];
  const organParam = (p.get("organ") ?? "").split(",").filter(Boolean);
  s.organs = [...new Set(organParam.filter((id): id is OrganAreaId => ORGAN_AREA_BY_ID.has(id)))];
  const aimParam = (p.get("aim") ?? "").split(",").filter(Boolean);
  s.aims = [...new Set(aimParam.filter((id): id is AimId => AIM_BY_ID.has(id as AimId)))];
  const style = p.get("style") ?? "";
  s.style = STYLE_ORDER.includes(style as Style) ? (style as Style) : "";
  const level = p.get("level") ?? "";
  s.level = level === "beginner" || level === "intermediate" || level === "advanced" ? level : "";
  const sort = p.get("sort") ?? "";
  s.sort = SORT_OPTIONS.some((o) => o.id === sort) ? (sort as FindSort) : "best";
  const v = Number(p.get("variant") ?? "0");
  variant = Number.isFinite(v) ? Math.min(2, Math.max(0, Math.round(v))) : 0;
  state = s;
}

function writeUrl(): void {
  const p = new URLSearchParams();
  if (state.query.trim()) p.set("q", state.query.trim());
  if (state.muscles.length) p.set("muscle", state.muscles.join(","));
  if (state.organs.length) p.set("organ", state.organs.join(","));
  if (state.aims.length) p.set("aim", state.aims.join(","));
  if (state.style) p.set("style", state.style);
  if (state.level) p.set("level", state.level);
  if (state.sort !== "best") p.set("sort", state.sort);
  if (variant > 0) p.set("variant", String(variant));
  const query = p.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
  try {
    window.history.replaceState(null, "", url);
  } catch {
    /* ignore URL update failures */
  }
}

// ---------- Shell ----------

function styleOptions(): string {
  return [
    `<option value="">Any style</option>`,
    ...STYLE_ORDER.map((s) => `<option value="${s}">${esc(STYLE_LABELS[s])}</option>`),
  ].join("");
}

function levelOptions(): string {
  return [
    `<option value="">Any level</option>`,
    `<option value="beginner">Beginner only</option>`,
    `<option value="intermediate">Up to intermediate</option>`,
    `<option value="advanced">All levels (including advanced)</option>`,
  ].join("");
}

function sortOptions(): string {
  return SORT_OPTIONS.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join("");
}

function renderShell(): void {
  const app = document.getElementById("app")!;
  app.innerHTML = `
    <a class="skip" href="#find-results">Skip to results</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html" aria-current="page">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Find a Practice — Target Muscles, Organs, and Practice Aims</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Search the 75-pose library by muscle group, organ or body area, and practice aim.
        Get matching pre-curated guides, or a custom guide built by a rule-based planner from this library.
        You can also ask for a goal in plain words, such as "warm up for a run", "build more vital force",
        or "build my light body (etheric)". The planner reads keywords and rules only; it is not AI.
      </p>
      <p class="muted small">
        <strong>${esc(MERIDIAN_SHORT_LINE)}</strong>
        Prana, vital force, and the light (etheric) body are traditional / symbolic ideas, not measured anatomy.
        Energy-center and channel matches are labelled traditional / symbolic. Current evidence does not show meridians
        or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019).
        <a href="/channels.html#research-findings">Read the research notes</a>.
      </p>
    </header>
    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Search results and custom guides are general movement ideas, not a diagnosis or treatment.
      Stop if you feel pain, dizziness, chest pressure, or numbness. Talk to a doctor first if you are pregnant or have a heart, breathing, eye, or back condition.
      Never force a breath hold or a fast breath.</p>
    </section>
    <section class="panel find-panel" aria-label="Search and filters">
      <h2>Search and filter</h2>
      <form id="find-form" class="find-form" role="search" aria-label="Search the pose library">
        <label for="find-query" class="find-label">What do you want to practice or target?</label>
        <div class="find-search-row">
          <input id="find-query" name="q" type="search" autocomplete="off"
            placeholder="e.g. warm up for a run, build more vital force, tight hamstrings" />
          <button type="submit" class="find-submit">Find practice</button>
          <button type="button" id="find-clear" class="small-btn">Clear all</button>
        </div>
      </form>
      <p class="muted small">Keyword and filter matching only. No AI and no tracking. The query and filters stay in this page's URL so you can share or reload it.</p>
      <div class="example-row" id="example-row" aria-label="Example searches"></div>
      <details class="filter-details" open>
        <summary>Filters — aim, muscle groups, organs, style, level, and sort</summary>
        <div class="filter-block">
          <h3>Practice aim or category</h3>
          <div class="chip-row" id="aim-chips"></div>
        </div>
        <details class="filter-details sub" open>
          <summary>Muscle groups <span class="muted small" id="muscle-count"></span></summary>
          <div class="chip-row" id="muscle-chips"></div>
        </details>
        <details class="filter-details sub" open>
          <summary>Organs and body areas <span class="muted small" id="organ-count"></span></summary>
          <div class="chip-row" id="organ-chips"></div>
        </details>
        <div class="filter-selects">
          <label>Style <select id="filter-style">${styleOptions()}</select></label>
          <label>Level <select id="filter-level">${levelOptions()}</select></label>
          <label>Sort by <select id="filter-sort">${sortOptions()}</select></label>
        </div>
        <p class="small muted" id="active-filter-line"></p>
      </details>
    </section>
    <div id="find-results" class="find-results" tabindex="-1"></div>
    <section class="panel" aria-label="How search and labels work">
      <div>
        <h2>How the search and sorting work</h2>
        <p class="small">The search reads pose names, muscle groups, organ and body-area notes, benefits, styles, levels, breath cues, and traditional energy or channel labels. Within one filter type, any selected chip can match (OR). Across filter types, every type must match (AND). Example: aim "Warm up" plus muscle "Hamstrings" needs a warm-up pose that also lists the hamstrings.</p>
        <p class="small"><strong>Sort options:</strong> Best match uses a weighted score (name, muscle, organ, aim, benefit, style, breath, and symbolic fields). Easiest and Hardest use the pose level. Strongest symbolic energy score adds the active energy-point scores from the rule-based detector (traditional / symbolic, not measured). Most focused prefers poses with fewer muscle groups. Name A–Z is alphabetical.</p>
        <p class="small">Pre-curated guides match when their aim or poses fit your search. The custom guide is built by a rule-based planner from this library. It uses beginner and intermediate poses unless you set Level to "All levels". Use "New version" to see another mix from the same search.</p>
      </div>
      <div>
        <h2>Labels and honest limits</h2>
        <ul class="plain keys">
          <li><span class="badge badge-anatomy">Modern anatomy</span> Muscle roles (stretch, strengthen, stabilize) describe the pose shape.</li>
          <li><span class="badge badge-anatomy">Mechanical note</span> Pressure, stretch, or breath effect in an organ region. Not a treatment.</li>
          <li><span class="badge badge-well-studied">Research note</span> A cited research finding, with its limit stated.</li>
          <li><span class="badge badge-traditional">Traditional / symbolic</span> Chakra, channel, prana, vital force, or light-body framing. Not measured.</li>
        </ul>
        <p class="small muted">${esc(BODY_TARGET_NOTE)}</p>
        <p class="small muted">${esc(FIND_HONESTY_NOTE)}</p>
        <p class="small muted">${esc(PLANNER_NOTE)}</p>
      </div>
    </section>
    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, pranayama, nadis, chakras, and subtle-body ideas come from Indian traditions.
        Channel and acupoint theory comes from Chinese medicine. Muscle and organ labels use modern anatomy
        language as a helper, not as a replacement for those traditions. We credit both openly and do not claim
        to represent any lineage or teacher's authority.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). Photos keep their own credits on each pose card. This is a non-commercial, open-benefit project.</p>
    </footer>
  `;

  // Example search buttons.
  const exampleRow = document.getElementById("example-row")!;
  exampleRow.innerHTML = `<span class="muted small">Try:</span>${EXAMPLE_QUERIES.map(
    (q) => `<button type="button" class="example-btn" data-example="${esc(q)}">${esc(q)}</button>`,
  ).join("")}`;

  // Form + clear.
  const form = document.getElementById("find-form") as HTMLFormElement;
  const input = document.getElementById("find-query") as HTMLInputElement;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    state.query = input.value;
    variant = 0;
    update();
    document.getElementById("find-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  let debounce = 0;
  input.addEventListener("input", () => {
    window.clearTimeout(debounce);
    debounce = window.setTimeout(() => {
      state.query = input.value;
      variant = 0;
      update();
    }, 180);
  });
  document.getElementById("find-clear")!.addEventListener("click", () => {
    state = defaultFilters();
    variant = 0;
    input.value = "";
    update();
  });

  // Example buttons (row + empty state) via delegation on the app root.
  app.addEventListener("click", (ev) => {
    const target = ev.target as HTMLElement;
    const example = target.closest<HTMLButtonElement>("[data-example]");
    if (example) {
      const q = example.dataset.example ?? "";
      state.query = q;
      variant = 0;
      input.value = q;
      update();
      document.getElementById("find-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const action = target.closest<HTMLButtonElement>("[data-action]");
    if (action?.dataset.action === "new-version") {
      variant = (variant + 1) % 3;
      update();
      return;
    }
    const chip = target.closest<HTMLButtonElement>("[data-chip]");
    if (chip) {
      toggleChip(chip.dataset.chip!, chip.dataset.id!);
    }
  });

  // Selects.
  const styleSel = document.getElementById("filter-style") as HTMLSelectElement;
  styleSel.addEventListener("change", () => {
    state.style = styleSel.value as Style | "";
    variant = 0;
    update();
  });
  const levelSel = document.getElementById("filter-level") as HTMLSelectElement;
  levelSel.addEventListener("change", () => {
    state.level = levelSel.value as Difficulty | "";
    variant = 0;
    update();
  });
  const sortSel = document.getElementById("filter-sort") as HTMLSelectElement;
  sortSel.addEventListener("change", () => {
    state.sort = sortSel.value as FindSort;
    update();
  });
}

function toggleChip(group: string, id: string): void {
  variant = 0;
  if (group === "muscles") {
    const list = state.muscles;
    state.muscles = list.includes(id as MuscleGroupId)
      ? list.filter((x) => x !== id)
      : [...list, id as MuscleGroupId];
  } else if (group === "organs") {
    const list = state.organs;
    state.organs = list.includes(id as OrganAreaId)
      ? list.filter((x) => x !== id)
      : [...list, id as OrganAreaId];
  } else if (group === "aims") {
    const list = state.aims;
    state.aims = list.includes(id as AimId)
      ? list.filter((x) => x !== id)
      : [...list, id as AimId];
  }
  update();
}

// ---------- Chips ----------

function chipButton(group: string, id: string, label: string, pressed: boolean, title: string): string {
  return `<button type="button" class="chip" data-chip="${group}" data-id="${esc(id)}" aria-pressed="${pressed}" title="${esc(title)}">${esc(label)}</button>`;
}

function renderChips(): void {
  const aimHost = document.getElementById("aim-chips")!;
  aimHost.innerHTML = AIMS.map((a) =>
    chipButton(
      "aims",
      a.id,
      a.short,
      state.aims.includes(a.id),
      `${a.label} — ${a.description} (${AIM_HONESTY_LABELS[a.honesty]})`,
    ),
  ).join("");

  const muscleHost = document.getElementById("muscle-chips")!;
  muscleHost.innerHTML = MUSCLE_GROUPS.map((m) =>
    chipButton("muscles", m.id, m.label, state.muscles.includes(m.id), `${m.label} (${m.region})`),
  ).join("");

  const organHost = document.getElementById("organ-chips")!;
  organHost.innerHTML = ORGAN_AREAS.map((o) =>
    chipButton("organs", o.id, o.label, state.organs.includes(o.id), `${o.label}`),
  ).join("");

  const setCount = (id: string, n: number) => {
    const el = document.getElementById(id);
    if (el) el.textContent = n ? `(${n} selected)` : "";
  };
  setCount("muscle-count", state.muscles.length);
  setCount("organ-count", state.organs.length);

  const styleSel = document.getElementById("filter-style") as HTMLSelectElement | null;
  if (styleSel) styleSel.value = state.style;
  const levelSel = document.getElementById("filter-level") as HTMLSelectElement | null;
  if (levelSel) levelSel.value = state.level;
  const sortSel = document.getElementById("filter-sort") as HTMLSelectElement | null;
  if (sortSel) sortSel.value = state.sort;

  const activeLine = document.getElementById("active-filter-line");
  if (activeLine) {
    const parts: string[] = [];
    if (state.query.trim()) parts.push(`query "${state.query.trim()}"`);
    if (state.aims.length) parts.push(`aim: ${state.aims.map((a) => AIM_BY_ID.get(a)?.short ?? a).join(", ")}`);
    if (state.muscles.length) parts.push(`muscles: ${state.muscles.map((m) => MUSCLE_GROUP_BY_ID.get(m)?.label ?? m).join(", ")}`);
    if (state.organs.length) parts.push(`organs: ${state.organs.map((o) => ORGAN_AREA_BY_ID.get(o)?.short ?? o).join(", ")}`);
    if (state.style) parts.push(`style: ${STYLE_LABELS[state.style]}`);
    if (state.level) parts.push(`level: ${state.level}`);
    activeLine.textContent = parts.length ? `Active: ${parts.join(" · ")}` : "";
  }
}

// ---------- Results rendering ----------

function matchTags(m: PoseMatch): string {
  const all = [...new Set([...m.reasons, ...m.matchedLabels])].slice(0, 6);
  return all.length
    ? `<div class="tags match-tags">${all.map((t) => `<span class="match-tag">${esc(t)}</span>`).join("")}</div>`
    : "";
}

function planCard(plan: CustomPlan): string {
  const honestyClass = plan.honesty === "Traditional / symbolic" ? "badge-traditional" : "badge-diff";
  return `
    <article class="result-card plan-card" aria-label="Custom guide">
      <div class="result-head">
        <h2>Your custom guide</h2>
        <span class="badge badge-diff">Rule-based plan</span>
        <span class="badge ${honestyClass}">${esc(plan.honesty)}</span>
      </div>
      <h3>${esc(plan.title)}</h3>
      <p class="small muted">
        ${plan.poses.length} poses · ${esc(STYLE_LABELS[plan.style])} · ${esc(plan.level)} ·
        suggested ${plan.suggestedBreaths} slow breaths per pose${plan.breathPatternId ? " · gentle hold pattern 4 in / 2 hold / 6 out (traditional practice, optional)" : ""}
      </p>
      <p>${esc(plan.summary)}</p>
      <ol class="plan-pose-list">
        ${plan.poses
          .map((p) => {
            const pose = poseById.get(p.id);
            if (!pose) return "";
            return `<li>
              <a href="/poses.html#pose-${esc(pose.id)}"><strong>${esc(pose.names.english)}</strong></a>
              <span class="muted small">${esc(pose.names.sanskrit)} · ${esc(pose.difficulty)}</span>
              <div class="muted small">${esc(p.reason)}</div>
            </li>`;
          })
          .join("")}
      </ol>
      <div class="result-actions">
        <a class="btn-link primary" href="${esc(plan.practiceUrl)}">Open in Guided practice →</a>
        <button type="button" data-action="new-version">New version (${((plan.variant + 1) % plan.maxVariants) + 1} of ${plan.maxVariants})</button>
      </div>
      <ul class="plan-notes small muted">
        ${plan.notes.map((n) => `<li>${esc(n)}</li>`).join("")}
      </ul>
    </article>`;
}

function sequenceCard(sm: SequenceMatch): string {
  const seq = sm.sequence;
  const names = seq.poses.map((id) => poseById.get(id)?.names.english ?? id);
  return `
    <article class="result-card guide-card">
      <div class="result-head">
        <h3>${esc(seq.title)}</h3>
        <span class="badge badge-style">${esc(STYLE_LABELS[seq.style])}</span>
        <span class="badge badge-diff">${esc(seq.level)}</span>
      </div>
      <p class="small match-reason"><strong>Why it matched:</strong> ${esc(sm.reason)}</p>
      <p class="small muted">${seq.poses.length} poses · suggested ${seq.suggestedBreaths} slow breaths per pose${seq.breathPattern ? ` · breath pattern: ${esc(seq.breathPattern.name)}` : ""}</p>
      <p>${esc(seq.summary)}</p>
      <p class="small muted sequence-preview">${esc(names.join(" → "))}</p>
      <div class="result-actions">
        <a class="btn-link primary" href="/practice.html?sequence=${esc(seq.id)}">Start this sequence →</a>
      </div>
    </article>`;
}

function poseCard(m: PoseMatch): string {
  const pose = m.pose;
  return `
    <article class="find-pose-card">
      <img class="find-thumb" src="${esc(pose.image.src)}" alt="${esc(pose.image.alt)}" loading="lazy" />
      <div class="find-pose-body">
        <div class="result-head">
          <h3><a href="/poses.html#pose-${esc(pose.id)}">${esc(pose.names.english)}</a> <span class="sanskrit">${esc(pose.names.sanskrit)}</span></h3>
          <span class="badge badge-diff">${esc(LEVEL_LABELS[pose.difficulty])}</span>
          ${pose.styles.map((s) => `<span class="badge badge-style">${esc(STYLE_LABELS[s])}</span>`).join("")}
        </div>
        ${matchTags(m)}
        ${renderBodyTargets(pose, { heading: false, compact: true })}
        <p class="small result-links">
          <a href="/poses.html#pose-${esc(pose.id)}">Pose card</a>
          · <a href="/#${esc(pose.id)}">Full table row</a>
          · Symbolic energy score ${m.energyScore.toFixed(2)}
        </p>
      </div>
    </article>`;
}

function recognizedHtml(result: SearchResult): string {
  const chips: string[] = [];
  for (const aim of result.activeAims) {
    const def = AIM_BY_ID.get(aim)!;
    chips.push(
      `<span class="recognized-chip"><span class="badge ${def.honesty === "traditional-symbolic" ? "badge-traditional" : "badge-diff"}">${esc(AIM_HONESTY_LABELS[def.honesty])}</span> ${esc(def.label)}</span>`,
    );
  }
  for (const m of result.activeMuscles) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-anatomy">Muscle</span> ${esc(MUSCLE_GROUP_BY_ID.get(m)?.label ?? m)}</span>`);
  }
  for (const o of result.activeOrgans) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-anatomy">Organ / area</span> ${esc(ORGAN_AREA_BY_ID.get(o)?.label ?? o)}</span>`);
  }
  if (state.style) chips.push(`<span class="recognized-chip"><span class="badge badge-style">Style</span> ${esc(STYLE_LABELS[state.style])}</span>`);
  if (state.level) chips.push(`<span class="recognized-chip"><span class="badge badge-diff">Level</span> ${esc(state.level)}</span>`);
  if (result.interpreted.freeTokens.length) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-diff">Keyword</span> ${esc(result.interpreted.freeTokens.join(", "))}</span>`);
  }
  if (result.interpreted.symbolicCenter) {
    const centerLabels = result.interpreted.centers
      .map((c) => CENTERS.find((x) => x.id === c)?.english ?? c)
      .join(", ");
    chips.push(
      `<span class="recognized-chip"><span class="badge badge-traditional">Traditional / symbolic</span> ${centerLabels ? `Energy center: ${esc(centerLabels)}` : "Energy center or chakra search"}</span>`,
    );
  }
  if (result.interpreted.symptoms.length) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-traditional">Safety</span> Health word: ${esc(result.interpreted.symptoms.join(", "))} (no treatment plan)</span>`);
  }
  return chips.length ? chips.join("") : `<span class="muted">Nothing recognized yet. Showing all ${POSES.length} poses.</span>`;
}

function renderResults(result: SearchResult): void {
  const host = document.getElementById("find-results");
  if (!host) return;

  let planHtml = "";
  if (result.plan) {
    planHtml = planCard(result.plan);
  } else if (result.hasCriteria) {
    const isSymptom = result.interpreted.symptoms.length > 0;
    const message =
      result.planReason ?? "No custom guide could be built for this search. The matching poses are listed below.";
    planHtml = `
      <div class="result-card empty-note${isSymptom ? " symptom-note" : ""}">
        <h3>${isSymptom ? "Health or symptom word: no treatment plan" : "No custom guide for this search"}</h3>
        <p>${esc(message)}</p>
        ${isSymptom ? `<p class="small">For gentle general movement, try a pre-curated guide below. This app does not diagnose or treat any condition.</p>` : ""}
      </div>`;
  } else {
    planHtml = `
      <div class="result-card intro-note">
        <h3>How to use this page</h3>
        <p>Type a goal or body target, or use the filters. For example: "warm up for a run", "build more vital force", "light body (etheric)", "tight hamstrings", or "desk reset". You will get:</p>
        <ul>
          <li>a <strong>custom guide</strong> built by a rule-based planner from this library,</li>
          <li>matching <strong>pre-curated guides</strong> you can start in Guided practice,</li>
          <li>a sorted list of <strong>poses</strong> with muscle roles and organ notes.</li>
        </ul>
        <p class="small muted">Energy, vital force, and light-body aims are traditional / symbolic ideas. They are labelled that way.</p>
      </div>`;
  }

  const guidesHtml = result.sequences.length
    ? `<section class="find-section" aria-label="Pre-curated guides">
        <h2>Pre-curated guides (${result.sequences.length})</h2>
        <div class="guide-grid">${result.sequences.map(sequenceCard).join("")}</div>
      </section>`
    : result.hasCriteria
      ? `<section class="find-section" aria-label="Pre-curated guides">
          <h2>Pre-curated guides</h2>
          <p class="muted small">No pre-curated guide fits this exact search. The custom guide above uses individual poses from the library.</p>
        </section>`
      : "";

  const untaggedStyleLabel =
    state.style === "kundalini" ? STYLE_LABELS.kundalini : state.style === "tantra" ? STYLE_LABELS.tantra : null;
  const untaggedStyle = untaggedStyleLabel !== null;
  const posesHtml = result.poses.length
    ? `<section class="find-section" aria-label="Pose results">
        <div class="results-head">
          <h2>Poses (${result.poses.length})</h2>
          <span class="muted small">Sorted by: ${esc(SORT_LABELS.get(state.sort) ?? "Best match")}</span>
        </div>
        <div class="find-pose-list">${result.poses.map(poseCard).join("")}</div>
      </section>`
    : `<section class="find-section" aria-label="Pose results">
        <div class="empty-note result-card">
          <h3>${untaggedStyleLabel ? `No poses carry the ${esc(untaggedStyleLabel)} style tag` : "No poses match all of those filters"}</h3>
          ${
            untaggedStyle
              ? `<p>Kundalini and Tantra use the shared shapes from this library. No single pose is tagged with that style, so start from the matching pre-curated guides above.</p>`
              : `<p>Try removing a filter or choosing a simpler query. You can also try:</p>
          <div class="example-row">${EXAMPLE_QUERIES.slice(0, 5)
            .map((q) => `<button type="button" class="example-btn" data-example="${esc(q)}">${esc(q)}</button>`)
            .join("")}</div>`
          }
        </div>
      </section>`;

  host.innerHTML = `
    <section class="panel find-summary" aria-label="Search understanding">
      <div>
        <h2>What the search understood</h2>
        <p class="small muted">Keyword and rule matching only. No AI, no tracking. ${result.hasCriteria ? `${result.poses.length} pose${result.poses.length === 1 ? "" : "s"} matched.` : ""}</p>
        <div class="recognized-row">${recognizedHtml(result)}</div>
        ${result.interpreted.summary.length ? `<p class="small muted">Parsed from your words: ${esc(result.interpreted.summary.join(" · "))}</p>` : ""}
        <p class="small muted">Filters combine as AND across types and OR inside a type. Aims, muscles, and organs from your words act as filters too. Use the chips above to change them.</p>
      </div>
    </section>
    ${planHtml}
    ${guidesHtml}
    ${posesHtml}
  `;
}

function update(): void {
  const result = searchLibrary(POSES, PRACTICE_SEQUENCES, state, variant);
  writeUrl();
  renderChips();
  renderResults(result);
}

// ---------- Boot ----------

readUrl();
renderShell();
const queryInput = document.getElementById("find-query") as HTMLInputElement;
queryInput.value = state.query;
update();
