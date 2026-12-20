import "./styles.css";
import { POSES } from "./data/poses";
import { PRACTICE_SEQUENCES, STYLE_ORDER, STYLE_LABELS } from "./data/sequences";
import type { AimId, Difficulty, MuscleGroupId, OrganAreaId, Style, ThemeId } from "./data/types";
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
import { THEMES, THEME_BY_ID, THEME_HONESTY_LABELS, THEME_SEARCH_NOTE } from "./data/themes";
import {
  MEDITATION_BREATHS,
  MEDITATION_DURATIONS,
  MEDITATION_HONESTY_LABELS,
  MEDITATION_NOTE,
  MEDITATION_SAFETY_NOTE,
} from "./data/meditations";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import {
  EXAMPLE_QUERIES,
  PRACTICE_LENGTH_OPTIONS,
  POSE_LEVEL_RANK,
  SORT_OPTIONS,
  searchLibrary,
  type CustomPlan,
  type FindFilters,
  type MeditationMatch,
  type FindSort,
  type PoseMatch,
  type SearchResult,
  type SequenceMatch,
} from "./search";
import { renderBodyTargets } from "./bodyTargetsView";
import { glossaryBar, initGlossary } from "./glossaryUI";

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
  minutes: 0,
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
  const minutes = Number(p.get("minutes"));
  s.minutes = PRACTICE_LENGTH_OPTIONS.some((o) => o.minutes === minutes) ? minutes : 0;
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
  if (state.minutes > 0) p.set("minutes", String(state.minutes));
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

function minutesOptions(): string {
  return PRACTICE_LENGTH_OPTIONS.map(
    (o) => `<option value="${o.minutes}">${esc(o.label)}</option>`,
  ).join("");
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
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Find a Practice — Target Muscles, Organs, and Practice Aims</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Search the 109-pose library by muscle group, organ or body area, practice aim, style, or practice theme.
        Get matching pre-curated guides, guided meditations, or a custom guide built by a rule-based planner from this library.
        You can also ask in plain words, such as "warm up for a run", "build more vital force", "dreaming",
        "altered consciousness", or "sexual health". Add a length such as "20 minutes" to fit the practice to your time.
        The planner reads keywords, themes, and rules only; it is not AI.
      </p>
      <p class="muted small">
        <strong>${esc(MERIDIAN_SHORT_LINE)}</strong>
        Prana, vital force, and the light (etheric) body are traditional / symbolic ideas, not measured anatomy.
        Energy-center and channel matches are labelled traditional / symbolic. Current evidence does not show meridians
        or acupoints as discrete anatomical structures (Ahn et al. 2008; NCCIH 2019).
        <a href="/channels.html#research-findings">Read the research notes</a>.
      </p>
      ${glossaryBar(["kundalini", "prana", "vital-force", "nadi", "bandha", "dharana", "chakra", "subtle-body", "light-body", "kumbhaka", "meridian", "acupoint"], "Energy words on this page — open any word:")}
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
            placeholder="e.g. dreaming in 20 minutes, altered consciousness, tight hamstrings" />
          <button type="submit" class="find-submit">Find practice</button>
          <button type="button" id="find-clear" class="small-btn">Clear all</button>
        </div>
      </form>
      <p class="muted small">Keyword and filter matching only. No AI and no tracking. The query and filters stay in this page's URL so you can share or reload it.</p>
      <div class="example-row" id="example-row" aria-label="Example searches"></div>
      <div class="example-row" id="theme-row" aria-label="Browse practice themes"></div>
      <details class="filter-details" open>
        <summary>Filters — aim, muscle groups, organs, practice length, style, level, and sort</summary>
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
          <label>Practice length <select id="filter-minutes">${minutesOptions()}</select></label>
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
        <p class="small"><strong>Theme layer:</strong> plain and obscure words such as "dreaming", "altered consciousness", "grief", or "sexual health" expand into practice themes. A theme adds poses, guided meditations, and pre-curated guides, with its honest limit shown. A close spelling match (for example "meditaton" to "meditation") is shown as "Close match". A theme is a keyword rule, not a diagnosis or treatment.</p>
        <p class="small"><strong>Practice length:</strong> choose a length in the filter, or type it in words (for example "20 minutes"). The custom guide fits the number of poses (up to 20 plus a closing rest) and the breaths per pose (2–20) to that length. The planner looks for the longest pose list that lands within about 10% of the chosen length at or above the aim's base breaths, so longer lengths use more poses, and it adds breaths per pose as time allows. Lengths go up to 60 minutes. Fewer poses may be used when a style, level, or body target narrows the pose pool. Time estimates follow the practice timer with auto-advance on: each pose's own breath cue (or the gentle hold pattern), the default 5 s to get into each pose, and both sides for two-sided poses. Guided meditation cards show the breath count for the chosen length. Length estimates are plain guides, not targets.</p>
        <p class="small"><strong>Sort options:</strong> Best match uses a weighted score (name, muscle, organ, aim, benefit, style, breath, and symbolic fields). Easiest and Hardest use the pose level. Strongest symbolic energy score adds the active energy-point scores from the rule-based detector (traditional / symbolic, not measured). Most focused prefers poses with fewer muscle groups. Name A–Z is alphabetical.</p>
        <p class="small">Pre-curated guides match when their aim, theme, or poses fit your search. Guided meditations match by theme, aim, keywords, or chosen length. The custom guide is built by a rule-based planner from this library. It uses beginner and intermediate poses unless you set Level to "All levels". Use "New version" to see another mix from the same search. A style filter, or a style word such as "kemetic" or "hatha" in the query, limits the pose cards and the custom guide to poses with that style tag (Kundalini and Tantra guide matches are listed above because no single pose carries those tags).</p>
      </div>
      <div>
        <h2>Labels and honest limits</h2>
        <ul class="plain keys">
          <li><span class="badge badge-anatomy">Modern anatomy</span> Muscle roles (stretch, strengthen, stabilize) describe the pose shape.</li>
          <li><span class="badge badge-anatomy">Mechanical note</span> Pressure, stretch, or breath effect in an organ region. Not a treatment.</li>
          <li><span class="badge badge-well-studied">Research note</span> A cited research finding, with its limit stated.</li>
          <li><span class="badge badge-traditional">Traditional / symbolic</span> Chakra, channel, prana, vital force, or light-body framing. Not measured.</li>
          <li><span class="badge badge-diff">Context only</span> A theme touches a health, sex, grief, or altered-state topic. It gives general practices and a plain limit, with no treatment claim.</li>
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

  const themeRow = document.getElementById("theme-row");
  if (themeRow) {
    themeRow.innerHTML = `<span class="muted small">Browse themes:</span>${THEMES.map(
      (t) =>
        `<button type="button" class="example-btn" data-example="${esc(t.keywords[0])}" title="${esc(t.label)} (${esc(THEME_HONESTY_LABELS[t.honesty])})">${esc(t.short)}</button>`,
    ).join("")}`;
  }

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
  const minutesSel = document.getElementById("filter-minutes") as HTMLSelectElement;
  minutesSel.addEventListener("change", () => {
    state.minutes = Number(minutesSel.value) || 0;
    variant = 0;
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
  const minutesSel = document.getElementById("filter-minutes") as HTMLSelectElement | null;
  if (minutesSel) minutesSel.value = String(state.minutes);

  const activeLine = document.getElementById("active-filter-line");
  if (activeLine) {
    const parts: string[] = [];
    if (state.query.trim()) parts.push(`query "${state.query.trim()}"`);
    if (state.aims.length) parts.push(`aim: ${state.aims.map((a) => AIM_BY_ID.get(a)?.short ?? a).join(", ")}`);
    if (state.muscles.length) parts.push(`muscles: ${state.muscles.map((m) => MUSCLE_GROUP_BY_ID.get(m)?.label ?? m).join(", ")}`);
    if (state.organs.length) parts.push(`organs: ${state.organs.map((o) => ORGAN_AREA_BY_ID.get(o)?.short ?? o).join(", ")}`);
    if (state.style) parts.push(`style: ${STYLE_LABELS[state.style]}`);
    if (state.level) parts.push(`level: ${state.level}`);
    if (state.minutes > 0) parts.push(`practice length: about ${state.minutes} min`);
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
  const honestyClass =
    plan.honesty === "Traditional / symbolic" || plan.honesty === "Context only" ? "badge-traditional" : "badge-diff";
  const planBreaths = plan.breathsPerPose ?? plan.suggestedBreaths;
  return `
    <article class="result-card plan-card" aria-label="Custom guide">
      <div class="result-head">
        <h2>Your custom guide</h2>
        <span class="badge badge-diff">Rule-based plan</span>
        <span class="badge ${honestyClass}">${esc(plan.honesty)}</span>
      </div>
      <h3>${esc(plan.title)}</h3>
      <p class="small muted">
        ${plan.poses.length} poses · about ${plan.estimatedMinutes} min${plan.targetMinutes ? ` (chosen length: ${plan.targetMinutes} min)` : ""} · ${esc(STYLE_LABELS[plan.style])} · ${esc(plan.level)} ·
        suggested ${planBreaths} slow breaths per pose${plan.breathPatternId ? " · gentle hold pattern 4 in / 2 hold / 6 out (traditional practice, optional)" : ""}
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
      <p class="small muted">${seq.poses.length} poses · about ${sm.estimatedMinutes} min · suggested ${seq.suggestedBreaths} slow breaths per pose${seq.breathPattern ? ` · breath pattern: ${esc(seq.breathPattern.name)}` : ""}</p>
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

function honestyBadgeClass(honesty: keyof typeof THEME_HONESTY_LABELS): string {
  return honesty === "traditional-symbolic" || honesty === "context-only" ? "badge-traditional" : "badge-diff";
}

function themeCard(themeId: ThemeId): string {
  const t = THEME_BY_ID.get(themeId);
  if (!t) return "";
  const guideCount = t.sequenceIds?.length ?? 0;
  return `
    <article class="result-card theme-card" data-theme="${esc(t.id)}">
      <div class="result-head">
        <h3>Theme: ${esc(t.label)}</h3>
        <span class="badge ${honestyBadgeClass(t.honesty)}">${esc(THEME_HONESTY_LABELS[t.honesty])}</span>
      </div>
      <p>${esc(t.description)}</p>
      <p class="small muted">Theme size: ${t.posePool.length} poses · ${t.meditationIds.length} guided meditation${t.meditationIds.length === 1 ? "" : "s"}${guideCount ? ` · ${guideCount} pre-curated guide${guideCount === 1 ? "" : "s"}` : ""}.</p>
      <p class="small muted"><strong>Honest limit:</strong> ${esc(t.contextNote)}</p>
      <p class="small muted">${esc(t.researchNote)}</p>
    </article>`;
}

function meditationCard(m: MeditationMatch): string {
  const med = m.meditation;
  const breath = MEDITATION_BREATHS[med.breath];
  const lengthLinks = MEDITATION_DURATIONS.map(
    (d) =>
      `<a class="med-length-link${d === m.minutes ? " is-chosen" : ""}" href="/meditation.html?practice=${esc(med.id)}&minutes=${d}">${d} min</a>`,
  ).join(" ");
  const matchedThemeBadges = m.matchedThemes
    .map((tid) => {
      const t = THEME_BY_ID.get(tid);
      if (!t) return "";
      return `<span class="med-theme-tag" data-theme="${esc(t.id)}"><span class="badge ${honestyBadgeClass(t.honesty)}">${esc(THEME_HONESTY_LABELS[t.honesty])}</span> ${esc(t.short)}</span>`;
    })
    .filter(Boolean)
    .join(" ");
  const hasContextOnly = m.matchedThemes.some((tid) => THEME_BY_ID.get(tid)?.honesty === "context-only");
  return `
    <article class="result-card meditation-card" data-meditation="${esc(med.id)}">
      <div class="result-head">
        <h3>${esc(med.title)}</h3>
        <span class="badge ${honestyBadgeClass(med.honesty)}">${esc(MEDITATION_HONESTY_LABELS[med.honesty])}</span>
      </div>
      <p class="small muted">${esc(breath.name)} · ${esc(breath.shortLabel)} (${esc(breath.label)}) · about ${m.minutes} min · ${m.breaths} breath${m.breaths === 1 ? "" : "s"} · ${med.stages.length} stages</p>
      ${matchedThemeBadges ? `<p class="small theme-match-line"><strong>Matched themes:</strong> ${matchedThemeBadges}</p>` : ""}
      ${hasContextOnly ? `<p class="small muted">Matched through a <strong>Context only</strong> theme. This practice is a gentle attention aid and makes no claim to produce an altered state.</p>` : ""}
      <p class="small match-reason"><strong>Why it matched:</strong> ${esc(m.reasons.join(" · "))}</p>
      <p>${esc(med.summary)}</p>
      <p class="small muted"><strong>Honest limit:</strong> ${esc(med.contextNote)}</p>
      <p class="small muted">Lengths: ${lengthLinks}</p>
      <div class="result-actions">
        <a class="btn-link primary" href="/meditation.html?practice=${esc(med.id)}&minutes=${m.minutes}">Open guided meditation (${m.minutes} min, ${m.breaths} breaths) →</a>
      </div>
    </article>`;
}

// Explicit read-back of the themes the query was understood as. This keeps an
// obscure multi-word query (for example "sexual health, dreaming, altered
// consciousness") from reading as a mysterious hit or miss.
function themeReadbackHtml(result: SearchResult): string {
  const q = result.interpreted;
  const themes = q.themes.flatMap((id) => {
    const t = THEME_BY_ID.get(id);
    return t ? [t] : [];
  });
  if (themes.length) {
    const items = themes
      .map((t) => {
        return `<span class="theme-understood" data-theme="${esc(t.id)}"><span class="badge ${honestyBadgeClass(t.honesty)}">${esc(THEME_HONESTY_LABELS[t.honesty])}</span> ${esc(t.label)}</span>`;
      })
      .join("");
    return `<div class="theme-readback" id="theme-readback" data-theme-count="${themes.length}">
      <p class="small theme-readback-title"><strong>Themes understood from your words (${themes.length}):</strong></p>
      <div class="theme-understood-row">${items}</div>
      <p class="small theme-readback-note">Each theme adds matching poses, guided meditations, and pre-curated guides below.</p>
    </div>`;
  }
  if (q.raw.trim()) {
    const hasResults =
      result.poses.length > 0 || result.meditations.length > 0 || result.sequences.length > 0;
    const parts: string[] = [
      hasResults
        ? "<strong>Themes understood:</strong> none. This search matched by length, filters, or other words (see the chips below)."
        : "<strong>Themes understood:</strong> none. No theme or practice matched these words.",
    ];
    if (q.corrections.length) {
      parts.push(`Close match: ${esc(q.corrections.map((c) => `${c.from} → ${c.to}`).join(", "))}.`);
    }
    if (q.unmatchedTokens.length) {
      parts.push(`Words with no match: ${esc(q.unmatchedTokens.join(", "))}.`);
    }
    return `<div class="theme-readback no-theme-match" id="theme-readback" data-theme-count="0">
      <p class="small theme-readback-note">${parts.join(" ")}</p>
    </div>`;
  }
  return "";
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
  for (const c of result.interpreted.corrections) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-diff">Close match</span> ${esc(c.from)} → ${esc(c.to)}</span>`);
  }
  if (result.interpreted.unmatchedTokens.length) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-diff">No match</span> ${esc(result.interpreted.unmatchedTokens.join(", "))}</span>`);
  }
  if (state.minutes > 0) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-diff">Length</span> about ${state.minutes} min</span>`);
  } else if (result.interpreted.minutes !== null) {
    chips.push(`<span class="recognized-chip"><span class="badge badge-diff">Length</span> about ${result.interpreted.minutes} min</span>`);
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
    const healthOnly = result.interpreted.symptoms.every((x) => x === "health");
    chips.push(`<span class="recognized-chip"><span class="badge badge-traditional">Safety</span> ${healthOnly ? "Health-related word" : "Health word"}: ${esc(result.interpreted.symptoms.join(", "))} (no treatment plan)</span>`);
  }
  if (chips.length) return chips.join("");
  // Themes are listed once, in the explicit read-back block above.
  if (result.interpreted.themes.length) return "";
  return `<span class="muted">Nothing recognized yet. Showing all ${POSES.length} poses.</span>`;
}

// Shows a general, non-prescriptive practice that fits the chosen length: the
// top guided meditation with its breath count, plus any gentle practice linked
// to a non-medical theme (for example hips and pelvis), and the top pre-curated
// guide. Used with the health notice (no custom treatment plan) and for
// length-only searches that have no custom guide.
function gentlePracticeHtml(result: SearchResult, minutes: number, healthContext: boolean): string {
  const meds: MeditationMatch[] = [];
  const top = result.meditations[0];
  if (top) meds.push(top);
  if (healthContext) {
    const gentleId = result.interpreted.themes
      .map((tid) => THEME_BY_ID.get(tid)?.gentleMeditationId)
      .find((id) => Boolean(id));
    const gentleMatch = gentleId
      ? result.meditations.find((m) => m !== top && m.meditation.id === gentleId)
      : undefined;
    if (gentleMatch) meds.push(gentleMatch);
  }
  const seq = result.sequences[0];
  if (meds.length === 0 && !seq) return "";
  const title =
    minutes > 0
      ? `Length fit for about ${minutes} min (general practice, not a treatment plan)`
      : "Gentle practice for these words (general practice, not a treatment plan)";
  const lines: string[] = [];
  for (const med of meds) {
    lines.push(
      `<li><strong>Guided meditation:</strong> <a href="/meditation.html?practice=${esc(med.meditation.id)}&minutes=${med.minutes}">${esc(med.meditation.title)} — ${med.minutes} min · ${med.breaths} breath${med.breaths === 1 ? "" : "s"}</a></li>`,
    );
  }
  if (seq) {
    lines.push(
      `<li><strong>Pre-curated guide:</strong> <a href="/practice.html?sequence=${esc(seq.sequence.id)}">${esc(seq.sequence.title)} — about ${seq.estimatedMinutes} min · ${seq.sequence.suggestedBreaths} slow breaths per pose</a>${minutes > 0 ? ` (chosen length: ${minutes} min)` : ""}</li>`,
    );
  }
  const fitNote =
    minutes > 0 && meds.length
      ? `Guided ${meds.length === 1 ? "meditation is" : "meditations are"} fitted to the nearest offered length to ${minutes} min. `
      : "";
  return `<div class="length-fit" data-length-fit="${minutes}" data-health-context="${healthContext ? "true" : "false"}">
    <p class="small"><strong>${esc(title)}:</strong></p>
    <ul class="small length-fit-list">${lines.join("")}</ul>
    <p class="small muted">${fitNote}Breath counts use each practice's own slow breath cycle. ${healthContext ? "No custom treatment plan is built for a health word. " : ""}Move at your own pace.</p>
  </div>`;
}

function renderResults(result: SearchResult): void {
  const host = document.getElementById("find-results");
  if (!host) return;
  const chosenMinutes = state.minutes > 0 ? state.minutes : result.interpreted.minutes ?? 0;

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
        ${
          isSymptom
            ? `<p class="small">For gentle general movement, try a pre-curated guide below. This app does not diagnose or treat any condition.</p>${gentlePracticeHtml(result, chosenMinutes, true)}`
            : chosenMinutes > 0
              ? gentlePracticeHtml(result, chosenMinutes, false)
              : ""
        }
      </div>`;
  } else {
    planHtml = `
      <div class="result-card intro-note">
        <h3>How to use this page</h3>
        <p>Type a goal or body target, or use the filters. For example: "warm up for a run", "build more vital force", "light body (etheric)", "tight hamstrings", or "desk reset". You will get:</p>
        <ul>
          <li>a <strong>custom guide</strong> built by a rule-based planner from this library (you can set a practice length),</li>
          <li>the <strong>themes understood from your words</strong>, with their honesty labels,</li>
          <li>matching <strong>practice themes</strong> and <strong>guided meditations</strong> with breath counts for your chosen length,</li>
          <li>matching <strong>pre-curated guides</strong> you can start in Guided practice,</li>
          <li>a sorted list of <strong>poses</strong> with muscle roles and organ notes.</li>
        </ul>
        <p class="small muted">Energy, vital force, and light-body aims are traditional / symbolic ideas. They are labelled that way. You can also type obscure words such as "dreaming", "altered consciousness", or "sexual health". A query with several themes lists every theme it understood in the "Themes understood from your words" row. If a health word blocks a custom guide and you chose a length, a general length-fit practice with breath counts is shown instead. The Kemetic style holds eight Kemetic Yoga poses and a Temple Series guide. Kemetic Yoga is a modern 1970s tradition inspired by ancient Egyptian temple images; claims of an unbroken ancient lineage are traditional and debated, and its energy and channel notes are a symbolic cross-map.</p>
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

  const themesHtml = result.interpreted.themes.length
    ? `<section class="find-section" aria-label="Practice themes">
        <h2>Practice themes (${result.interpreted.themes.length})</h2>
        <p class="muted small">${esc(THEME_SEARCH_NOTE)}</p>
        <div class="guide-grid">${result.interpreted.themes.map(themeCard).join("")}</div>
      </section>`
    : "";

  const meditationsHtml = result.meditations.length
    ? `<section class="find-section" aria-label="Guided meditations">
        <h2>Guided meditations (${result.meditations.length})</h2>
        <p class="muted small">${esc(MEDITATION_NOTE)}</p>
        <div class="guide-grid">${result.meditations.map(meditationCard).join("")}</div>
        <p class="muted small">${esc(MEDITATION_SAFETY_NOTE)}</p>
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
              : result.interpreted.themes.length
                ? `<p>No single pose matches all of those filters. The theme guides, guided meditations, and pre-curated guides above still fit your words.</p>`
                : `<p>Try removing a filter or choosing a simpler query. You can also try:</p>
          <div class="example-row">${EXAMPLE_QUERIES.slice(0, 5)
            .map((q) => `<button type="button" class="example-btn" data-example="${esc(q)}">${esc(q)}</button>`)
            .join("")}</div>`
          }
        </div>
      </section>`;

  const recognized = recognizedHtml(result);
  host.innerHTML = `
    <section class="panel find-summary" aria-label="Search understanding">
      <div>
        <h2>What the search understood</h2>
        <p class="small muted">Keyword and rule matching only. No AI, no tracking. ${result.hasCriteria ? `${result.poses.length} pose${result.poses.length === 1 ? "" : "s"} matched.` : ""}</p>
        ${themeReadbackHtml(result)}
        ${recognized ? `<div class="recognized-row">${recognized}</div>` : ""}
        ${result.interpreted.summary.length ? `<p class="small muted">Parsed from your words: ${esc(result.interpreted.summary.join(" · "))}</p>` : ""}
        <p class="small muted">Filters combine as AND across types and OR inside a type. Aims, muscles, and organs from your words act as filters too. Use the chips above to change them.</p>
      </div>
    </section>
    ${planHtml}
    ${themesHtml}
    ${meditationsHtml}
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

initGlossary();
readUrl();
renderShell();
const queryInput = document.getElementById("find-query") as HTMLInputElement;
queryInput.value = state.query;
update();
