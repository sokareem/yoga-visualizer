import "./styles.css";
import { CHANNELS, ACUPOINTS, CHANNEL_RESEARCH, CHANNEL_BY_ID } from "./data/channels";
import { CENTERS } from "./data/centers";
import { meridianSvg, chakrasSvg } from "./meridianDiagram";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { glossaryBar, initGlossary } from "./glossaryUI";
import type { ChannelId } from "./data/types";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

let selected: ChannelId = "lung";

const chakraThemes: Record<string, { theme: string; imbalance: string }> = {
  muladhara: { theme: "Groundedness, safety, stability", imbalance: "Feeling unstable or unsafe" },
  svadhisthana: { theme: "Creativity, playfulness, pleasure", imbalance: "Low energy or feeling stuck" },
  manipura: { theme: "Personal power, will, self-esteem", imbalance: "Feeling disempowered" },
  anahata: { theme: "Acceptance, compassion, love", imbalance: "Loneliness or worthlessness" },
  vishuddha: { theme: "Confidence, truth, self-expression", imbalance: "Feeling muted or afraid to speak" },
  ajna: { theme: "Clarity, insight, intuition", imbalance: "Confusion or misperception" },
  sahasrara: { theme: "Peace, connection, rest", imbalance: "Feeling disconnected or trapped" },
};

const fiveEmotions = [
  ["Anger", "Liver", "Wood"],
  ["Joy / over-joy", "Heart", "Fire"],
  ["Worry / overthinking", "Spleen", "Earth"],
  ["Grief / sadness", "Lung", "Metal"],
  ["Fear", "Kidney", "Water"],
];

const badgeClass = (level: string): string =>
  level === "well-studied" ? "badge-well-studied" : level === "emerging" ? "badge-emerging" : level === "traditional" ? "badge-traditional" : "badge-unproven";

function renderDetail(): string {
  const c = CHANNEL_BY_ID.get(selected)!;
  const points = ACUPOINTS.filter((p) => p.channel === c.id);
  const paired = c.pairedWith ? CHANNEL_BY_ID.get(c.pairedWith) : null;
  return `
    <h3 class="channel-detail-title">
      <span class="channel-dot" style="background:hsl(${c.hue} 65% 45%)"></span>
      ${esc(c.code)} · ${esc(c.name)} channel
    </h3>
    <p class="muted small">${esc(c.pinyin)} · ${esc(c.element)} · ${esc(c.yinYang)}${paired ? ` · paired with ${esc(paired.name)} (${esc(paired.code)})` : " · extraordinary vessel"}</p>
    <p>${esc(c.summary)}</p>
    <h4>Key acupoints on this channel <span class="badge badge-traditional">Traditional / symbolic</span></h4>
    <ul class="point-list">
      ${points
        .map(
          (p) => `<li>
            <strong>${esc(p.code)} ${esc(p.name)}</strong> <span class="muted small">(${esc(p.pinyin)})</span>
            <div class="small"><strong>Where:</strong> ${esc(p.where)}</div>
            <div class="small"><strong>Traditional use:</strong> ${esc(p.traditionalUse)}</div>
            ${p.caution ? `<div class="small caution">${esc(p.caution)} This app gives no needling or acupressure instructions.</div>` : ""}
          </li>`,
        )
        .join("")}
    </ul>
    <p class="muted small">The line on the drawing is a schematic pathway, not an anatomical structure. WHO standardises point locations for teaching and safety. It does not show that meridians exist as body structures.</p>`;
}

function renderMeridianSection(): void {
  const allIds = CHANNELS.map((c) => c.id);
  const svgHost = document.getElementById("meridian-diagram")!;
  svgHost.innerHTML = meridianSvg([selected], { showAll: true });
  const detail = document.getElementById("channel-detail")!;
  detail.innerHTML = renderDetail();
  document.querySelectorAll<HTMLButtonElement>("[data-channel]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.channel === selected));
  });
  const note = document.getElementById("channel-svg-note");
  if (note) {
    const c = CHANNEL_BY_ID.get(selected)!;
    note.textContent = `Showing ${c.code} ${c.name} highlighted among all ${allIds.length} traditional channels. Front and back views are schematic drawings.`;
  }
}

function render(): void {
  const app = document.getElementById("app")!;
  const channelButtons = CHANNELS.map(
    (c) =>
      `<button type="button" class="channel-btn" data-channel="${c.id}" aria-pressed="false"><span class="channel-dot" style="background:hsl(${c.hue} 65% 45%)"></span>${esc(c.code)} · ${esc(c.name)}</button>`,
  ).join("");

  const researchCards = CHANNEL_RESEARCH.map(
    (r) => `
      <article class="research-card">
        <h3>${esc(r.topic)} <span class="badge ${badgeClass(r.level)}">${esc(r.label)}</span></h3>
        <p>${esc(r.finding)}</p>
        <p class="small muted">Source: ${esc(r.citation)} · <a href="${esc(r.url)}" rel="noopener noreferrer">Read the source</a></p>
      </article>`,
  ).join("");

  const chakraRows = CENTERS.map((c) => {
    const t = chakraThemes[c.id];
    return `<tr>
      <th scope="row"><span class="channel-dot" style="background:hsl(${c.hue} 75% 55%)"></span> ${esc(c.english)} <span class="muted">(${esc(c.sanskrit)})</span></th>
      <td>${esc(t?.theme ?? "")}</td>
      <td>${esc(t?.imbalance ?? "")}</td>
    </tr>`;
  }).join("");

  app.innerHTML = `
    <a class="skip" href="#tcm">Skip to channel map</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html" aria-current="page">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Body &amp; Energy Channels — Traditions and Research</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        This page explains two different traditional maps of the body: Chinese medicine channels (meridians and acupoints)
        and the yogic subtle body (nadis and chakras). They are <strong>not the same system</strong>.
        Neither is measured anatomy. Each claim carries a label for how well it is supported.
      </p>
      ${glossaryBar(["meridian", "acupoint", "nadi", "chakra"], "Energy words on this page — open any word:")}
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> This app gives no needling or acupressure instructions.
      Do not press acupoints if you are pregnant or have a medical condition without advice from a clinician.
      Stop any pose if you feel pain, dizziness, chest pressure, or numbness.</p>
    </section>

    <section class="panel two-col" aria-label="Mission and meridian framing">
      <div>
        <h2>Our mission</h2>
        <p>${esc(MISSION)}</p>
      </div>
      <div class="tradition-frame">
        <h2>Meridians: tradition and research</h2>
        <p><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> They come from Chinese medicine. We show them as symbolic maps and place current research findings beside them in each section.</p>
      </div>
    </section>

    <section class="panel" aria-label="How to read the labels">
      <h2>How to read the labels</h2>
      <ul class="plain keys">
        <li><span class="badge badge-well-studied">Well-studied</span> Repeated research support in published studies.</li>
        <li><span class="badge badge-emerging">Emerging</span> Some research, but limited, debated, or modest.</li>
        <li><span class="badge badge-traditional">Traditional / symbolic</span> Inherited tradition or a modern traditional synthesis. Not a measured finding.</li>
        <li><span class="badge badge-unproven">Not established / unsupported</span> Current evidence does not support the claim.</li>
      </ul>
    </section>

    <section id="tcm" aria-label="Traditional Chinese medicine channel map">
      <h2 class="section-title">1. Chinese medicine channels (meridians)</h2>
      <div class="panel two-col" aria-label="Meridian tradition framing and research findings">
        <div class="tradition-frame">
          <h3>Traditional model <span class="badge badge-traditional">from Chinese medicine</span></h3>
          <p><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> In traditional Chinese medicine (TCM), qi and blood are described as moving through a network called <em>jing-luo</em>. The 14 main channels are the 12 organ channels plus the Conception Vessel (Ren Mai) and Governing Vessel (Du Mai).</p>
          <p class="muted small">WHO lists 361 standard acupoints on these channels for teaching and safety. We show them here as a symbolic map and honor the tradition they come from.</p>
        </div>
        <div>
          <h3>What research shows about meridians <span class="badge badge-unproven">Not established</span></h3>
          <ul class="plain small">
            <li><strong>Anatomy:</strong> no high-quality study shows meridians or acupoints as discrete body structures. Fascia and electrical studies are mixed. <span class="badge badge-unproven">Not established</span></li>
            <li><strong>Acupuncture:</strong> modest benefits for some pain and nausea. Against sham acupuncture, the effect is small (about 0.2 SD for chronic pain). This does not prove meridians exist. <span class="badge badge-emerging">Emerging</span></li>
            <li><strong>Emotions:</strong> the five-emotion links are traditional doctrine, not evidence that anger damages the liver. <span class="badge badge-traditional">Traditional</span></li>
          </ul>
          <p class="muted small">
            Sources: Ahn et al. 2008, <em>Bioelectromagnetics</em>; Langevin &amp; Yandow 2002, <em>Anat Rec</em>;
            Vickers et al. 2018, <em>J Pain</em> (chronic pain meta-analysis); NCCIH, “Traditional Chinese Medicine: What You Need to Know” (2019).
            <a href="#research-findings">Read the full citations and source links</a>.
          </p>
        </div>
      </div>
      <div class="channels-layout">
        <div class="diagram-panel channel-map-panel">
          <h2>Channel map <span class="badge badge-traditional">Schematic</span></h2>
          <div id="meridian-diagram" class="diagram-host"></div>
          <p class="muted small" id="channel-svg-note" aria-live="polite"></p>
          <div class="channel-buttons" role="group" aria-label="Choose a channel to highlight">${channelButtons}</div>
        </div>
        <div class="explain-panel" id="channel-detail" aria-live="polite"></div>
      </div>
      <div class="panel">
        <h2>TCM five emotions <span class="badge badge-traditional">Traditional / symbolic</span></h2>
        <p class="muted small">Classical Chinese medicine links five emotions with five functional organ systems (Huangdi Neijing, Suwen ch. 5). TCM organs are functional systems, not anatomical organs. This is traditional doctrine, not a measured finding.</p>
        <table class="small-table">
          <thead><tr><th scope="col">Emotion</th><th scope="col">TCM organ system</th><th scope="col">Phase</th></tr></thead>
          <tbody>${fiveEmotions.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    </section>

    <section aria-label="Yogic nadis and chakras">
      <h2 class="section-title">2. Yogic nadis and chakras (a different map)</h2>
      <div class="channels-layout">
        <div class="diagram-panel chakra-panel">
          <h2>Subtle body map <span class="badge badge-traditional">Traditional / symbolic</span></h2>
          ${chakrasSvg(CENTERS)}
          <p class="muted small">In yogic tradition, prana is pictured moving through channels called <strong>nadis</strong>. Three are principal: <strong>ida</strong> (cool, lunar), <strong>pingala</strong> (warm, solar), and <strong>sushumna</strong> (central, along the spine). Seven <strong>chakras</strong> are pictured along the central channel. This is a symbolic map for meditation and breath practice, not anatomy.</p>
        </div>
        <div class="explain-panel">
          <h2>Meridians and nadis are not the same</h2>
          <ul class="plain small">
            <li><strong>TCM channels:</strong> Chinese medicine; qi and blood; 14 main channels; used in acupuncture and herbal practice.</li>
            <li><strong>Nadis:</strong> Hindu tantric and hatha-yoga traditions; prana; three main nadis among many; used in pranayama and meditation.</li>
            <li><strong>Chakras:</strong> meditative centres along the spine. Historical chakra systems varied; the modern seven-chakra model is a later synthesis.</li>
            <li><strong>Research status:</strong> no reliable anatomical evidence for nadis or chakras. Mapping sushumna to the spinal cord or chakras to nerve plexuses is an interpretive overlay. <span class="badge badge-unproven">Not established</span></li>
          </ul>
          <h3 class="subhead">Chakra emotional themes <span class="badge badge-traditional">Modern interpretive</span></h3>
          <p class="muted small">These themes come from contemporary yoga and wellness teaching, not classical Sanskrit texts and not clinical findings.</p>
          <table class="small-table">
            <thead><tr><th scope="col">Center</th><th scope="col">Popular theme</th><th scope="col">Popular "imbalance" idea</th></tr></thead>
            <tbody>${chakraRows}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="panel channel-panel" aria-label="How pose links work">
      <h2>3. What "meridian points open" means in this app <span class="badge badge-traditional">Traditional / symbolic</span></h2>
      <p>
        Each pose page lists <strong>traditionally associated channels</strong>, key <strong>acupoints</strong> on those channels,
        and <strong>possible emotions</strong> from two traditional frameworks: TCM five emotions and modern chakra themes.
        These are symbolic links, not measurements. "Open" here means "traditionally pictured as engaged or stimulated."
        The app does not claim that a pose opens a channel, moves qi, releases an emotion, or treats an organ.
      </p>
      <p class="small muted">
        There is no classical TCM or Hatha Yoga text that assigns asanas to meridians. Today's pose–channel links come from
        modern Yin and Meridian Yoga teaching. They vary by school, and one Meridian Yoga author notes that it is nearly
        impossible to target a single channel through yoga. Forward folds are often linked with the Bladder channel, backbends
        with the Stomach, Lung, Heart, or Conception Vessel, twists with the Gallbladder and Liver, and hip openers with the
        Liver, Gallbladder, Kidney, or Spleen. Sources disagree, so each pose shows one common teaching choice with its label.
      </p>
      <p class="small">See the channel map and traditional emotion links on every pose card: <a href="/poses.html">Pose cards</a> · <a href="/">Pose table</a></p>
    </section>

    <section id="research-findings" aria-label="Research findings">
      <h2 class="section-title">4. What research says — critical notes</h2>
      <p class="muted small">Each note below states a finding and its certainty. Where evidence is weak or missing, it says so. Full citations are in <code>RESEARCH.md</code> in the repository.</p>
      <div class="research-grid">${researchCards}</div>
    </section>

    <section class="panel" aria-label="Safety notes from research">
      <h2>5. Safety notes from research</h2>
      <ul class="plain small">
        <li><strong>Eye pressure and inversions:</strong> eye pressure rises in headstand and other inversions, roughly doubling in one headstand study. Avoid inversions with glaucoma, eye surgery, or eye disease. <span class="badge badge-well-studied">Well-documented risk</span></li>
        <li><strong>Neck:</strong> shoulderstand and plow load the neck. Learn them with a qualified teacher and do not force them. <span class="badge badge-emerging">Safety evidence</span></li>
        <li><strong>Bones:</strong> people with osteoporosis or weak bones should avoid end-range spinal forward folds, backbends, and twists. <span class="badge badge-emerging">Case reports</span></li>
        <li><strong>Pregnancy:</strong> traditional texts caution against needling LI-4, SP-6, and CV-4 in pregnancy. This app gives no pressing or needling instructions. <span class="badge badge-traditional">Traditional caution</span></li>
        <li><strong>Emotions:</strong> strong feelings can arise in yoga. That is real experience, but it is not proof of "stored emotion" or "release." Seek a qualified teacher or clinician for support. <span class="badge badge-unproven">Storage model unsupported</span></li>
      </ul>
    </section>

    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Yoga posture practice, nadis, and chakras come from Indian traditions. Meridian and acupoint theory comes from Chinese medicine.
        We credit both openly and do not claim to represent any lineage or teacher's authority. Traditional names are kept beside English names.
      </p>
      <p class="muted small">
        Code: MIT license. Pose and channel data: CC BY 4.0 (credit "Yoga Visualizer contributors").
        Open data: <a href="/data/channels.json">channels.json</a> · <a href="/data/poses.json">poses.json</a>.
        Research notes are summarised from published reviews; see <code>RESEARCH.md</code>. This is a non-commercial, open-benefit project.
      </p>
    </footer>
  `;

  document.querySelectorAll<HTMLButtonElement>("[data-channel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selected = btn.dataset.channel as ChannelId;
      renderMeridianSection();
    });
  });
  renderMeridianSection();
}

initGlossary();
render();
