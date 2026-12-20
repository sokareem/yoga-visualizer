import "./styles.css";
import { MISSION, MERIDIAN_SHORT_LINE } from "./mission";
import { SLOW_BREATHING_AUTONOMIC } from "./data/sources";
import { glossaryBar, initGlossary } from "./glossaryUI";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface TantraCard {
  title: string;
  english: string;
  label: string;
  labelClass: string;
  form: string;
  body: string;
  how: string[];
  tradition: string[];
  research: string;
  linkHref?: string;
  linkText?: string;
}

const CARDS: TantraCard[] = [
  {
    title: "Nadi Shodhana",
    english: "Alternate Nostril Breathing",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "4 in / 2 hold / 6 out, each side",
    body:
      "A classical pranayama used in Tantric Hatha and many Hatha styles. It balances the two sides of the breath and is often used before seated practice or meditation.",
    how: [
      "Sit comfortably with a tall spine. Use a finger or thumb to close one nostril gently.",
      "Breathe in through the open nostril for 4 seconds, pause softly for 2, then breathe out through the other nostril for 6.",
      "Change sides and repeat. Keep the breath quiet and easy. If the nose is blocked, breathe normally and skip this practice.",
    ],
    tradition: [
      "In yogic tradition, the two nostrils are linked with ida (cool, lunar) and pingala (warm, solar) nadis. Alternating sides is pictured as balancing these currents and settling prana along the central sushumna channel.",
      "Many lineages treat this as a basic purifying practice (sodhana) before dharana and meditation.",
    ],
    research:
      "Slow breathing near 6 breaths a minute is linked with higher heart rate variability and parasympathetic activity in lab studies. Small studies of alternate nostril breathing report modest effects on attention and blood pressure, but specific evidence is limited and mixed. The hold is short and optional.",
    linkHref: "/breath.html?preset=nadi-shodhana",
    linkText: "Open the Nadi Shodhana timer",
  },
  {
    title: "Antar Kumbhaka",
    english: "Gentle Hold After the Inhale",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "4 in / 2 hold / 6 out",
    body:
      "Kumbhaka means breath retention. Classical Tantric and Hatha texts give kumbhaka a central place in pranayama. Here it is only a short, gentle pause after the inhale. It is never forced.",
    how: [
      "Breathe in softly through the nose for 4 seconds. Pause at the top for 2 seconds. Breathe out for 6 seconds.",
      "Keep the hold short and optional. Never squeeze or force the breath in.",
      "Breathe out sooner if you feel strain, dizziness, or anxiety. Skip holds and use a no-hold pace if you are pregnant or have a heart, breathing, eye, or seizure condition, or a history of fainting or panic.",
    ],
    tradition: [
      "Classical Hatha teaching describes kumbhaka as steadying prana and the mind. Tradition says the pause gathers the breath at the top before it settles.",
      "Longer or forceful holds belong to advanced practice with a qualified teacher. This app does not include them.",
    ],
    research:
      "Evidence for breath holds is limited. Holds can cause dizziness, lightheadedness, or fainting and are not safe for everyone. Slow exhalation and slow breathing near 6 breaths a minute have clearer research support than retention itself.",
    linkHref: "/breath.html?preset=kumbhaka",
    linkText: "Open the gentle hold timer",
  },
  {
    title: "Mula Bandha",
    english: "Root Lock",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "A soft lift, held for a few easy breaths",
    body:
      "One of the three classic Hatha locks. In Tantric Hatha, bandhas are paired with mudras and kumbhaka to gather and direct prana. Learn the lift with a qualified teacher.",
    how: [
      "Sit or stand comfortably. Breathe normally at first.",
      "Gently lift the pelvic floor, as if stopping the flow of urine, but softer. Keep the belly, thighs, and jaw easy.",
      "Hold the soft lift for a few easy breaths, then release. Do not squeeze hard. The app explains locks but does not time them.",
    ],
    tradition: [
      "Tradition links Mula Bandha with muladhara (the Root center) and with apana, the downward-moving air. The lock is pictured as turning apana upward to join prana and steady the central channel.",
      "Uddiyana, Jalandhara, and Maha Bandha build on this in classical teaching. Advanced locks need in-person guidance.",
    ],
    research:
      "No good studies show that bandhas move energy or treat disease. The gentle lift is close to pelvic floor training, which has evidence for bladder control and pelvic support. That research is about the muscle, not the spiritual practice. Talk to a doctor first if you are pregnant or unsure.",
    linkHref: "/breath.html#bandhas",
    linkText: "Read the Bandhas guide",
  },
  {
    title: "Mantra Japa",
    english: "Repeating a Sound or Phrase",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "A simple syllable or phrase, spoken softly or silently",
    body:
      "Mantra repetition (japa) is one of the most widespread Tantric practices. Many lineages receive specific bija (seed) mantras through initiation. This app offers only a simple universal practice and does not claim lineage transmission.",
    how: [
      "Sit comfortably and let the breath settle. Choose a simple sound such as Om, or the soft phrase So-ham (traditionally paired with the breath: So on the inhale, Ham on the exhale).",
      "Repeat it gently, either whispered or silently. Say it with care and respect; these syllables come from living traditions.",
      "When attention wanders, return to the sound. Start with 1 to 3 minutes. Stop if it feels uncomfortable or stirring. This is a focus aid, not a test.",
    ],
    tradition: [
      "Tantric traditions treat mantra as a primary means of practice, often with ritual, visualization, and initiation from a teacher. Repetition is traditionally counted on a mala (prayer beads), usually 108 times.",
      "Seed mantras and deity mantras are traditionally taught in context by a qualified teacher. This app does not present itself as that teacher.",
    ],
    research:
      "A 2025 systematic review of Gayatri mantra practices reports minimal to moderate effects on stress, anxiety, and depression, but study quality and risk of bias limit confidence. Reviews of silent mantram repetition suggest small benefits for psychosocial health and call for stronger trials. Evidence is for the practice as a whole, not for claims about energy or divine power.",
  },
  {
    title: "Chin Mudra",
    english: "Consciousness Seal (Hand Gesture)",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "Thumb and index finger gently touching, palms up on the knees",
    body:
      "Mudra means seal or gesture. Tantric and Hatha traditions use hand gestures, and also more advanced full-body seals. This guide includes only the simple, safe hand gesture.",
    how: [
      "Sit comfortably with the palms resting face up on the knees or thighs.",
      "Lightly touch the tip of the thumb and index finger of each hand. Keep the other three fingers relaxed and the touch soft. Do not press.",
      "Rest the hands this way during seated breathing or meditation. Release at any time if anything feels tense.",
    ],
    tradition: [
      "Chin Mudra is traditionally linked with concentration and with the gesture of consciousness (chit). Some traditions pair it with jnana mudra (index finger touching the thumb in the same way, often described with slightly different placement).",
      "Classical Tantric texts also name advanced bodily seals (such as khechari mudra). Those are not safe to learn from an app and are not included here.",
    ],
    research:
      "There is no reliable evidence that hand mudras move energy or treat disease. A gentle, comfortable hand position can serve as a simple cue for attention. Any calm or focus felt comes from the practice as a whole and is subjective.",
  },
  {
    title: "Trataka",
    english: "Steady Gazing",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "Soft gaze on a single point for 1 to 3 minutes",
    body:
      "Trataka is a fixed-gaze practice described in classical Hatha and Tantric texts. In this guide it is a short, gentle focus exercise, not a test of willpower.",
    how: [
      "Use a small candle flame at eye level about an arm's length away, or a simple dark dot on a light wall if you prefer.",
      "Gaze softly at the point. Blink as needed and let tears clear. Keep the shoulders and face easy.",
      "Start with 1 minute. Then close the eyes and notice any after-image, if you like. Stop if your eyes ache, water heavily, or feel strained. Skip this practice if you have an eye condition, recent eye surgery, or are sensitive to light or flicker.",
    ],
    tradition: [
      "Tradition describes trataka as a way to steady attention and prepare the mind for meditation. Some practices use a candle, a yantra, a deity image, or a point on the horizon.",
      "Classical texts give strong claims for the practice, such as curing disease. Those claims are traditional and not established by research.",
    ],
    research:
      "A 2024 review of Trataka kriya notes some positive findings for eye and mental health, but says the studies are few, small, and low in quality, with a clear need for stronger trials. Eye safety comes first. Do not use flame gazing instead of eye care.",
  },
  {
    title: "Chakra Dharana",
    english: "Attention on the Centers",
    label: "Traditional practice",
    labelClass: "badge-traditional",
    form: "Seated awareness along the central channel",
    body:
      "Dharana means concentration or holding attention. Tantric Hatha maps seven centers along the central channel. Here the practice is a simple, symbolic attention exercise with the breath.",
    how: [
      "Sit comfortably and breathe normally. Let the eyes and face soften.",
      "Bring gentle attention to the base of the spine. With each slow breath, move attention upward along the spine: base, low belly, solar plexus, heart, throat, between the eyebrows, crown.",
      "Rest at the crown for a breath, then let attention settle back down. Imagine the centers as symbolic points, not organs. If you feel unsteady or emotional, open your eyes and return to normal breathing.",
    ],
    tradition: [
      "In Tantric and Hatha tradition, chakras are meditative wheels or lotuses along the central channel. They are described with colors, syllables, elements, and deities. Modern seven-chakra psychological labels are a later, mostly Western interpretation.",
      "In this app, chakra scores, colors, and links are always Traditional / symbolic, not measurements.",
    ],
    research:
      "No reliable evidence shows nadis or chakras as discrete anatomical structures. Research on chakra-focused meditation is limited. Laboratory studies about slow breathing and attention are about breathing and attention, not about visible or measurable chakras. A mobilizing kundalini-style practice can bring intense experiences for some people; studies of such experiences rely on self-report.",
    linkHref: "/meditation.html",
    linkText: "Open the guided meditation",
  },
  {
    title: "Yantra and Ritual",
    english: "Context Only — Needs a Teacher",
    label: "Context only",
    labelClass: "badge-diff",
    form: "Traditional ritual forms; not simulated in this app",
    body:
      "Tantra includes yantras (geometric diagrams), mandalas, deity visualization, nyasa (placing mantra on the body), and ritual worship. These are living religious practices passed on in lineages.",
    how: [
      "This app does not give instructions for rituals, initiations, deity practices, or advanced body mudras (such as khechari or vajroli).",
      "If you feel drawn to these practices, look for a qualified teacher in a living tradition and check their background carefully.",
    ],
    tradition: [
      "Tantric traditions use yantra, mantra, and ritual as supports for concentration and for union with the divine. The body is treated as a vehicle, not an obstacle. The goals are liberation and, in some traditions, worldly well-being.",
      "Classes labelled tantra in Western wellness settings often come from neotantra, a modern movement focused on intimacy and personal growth. That is a different lineage and history.",
    ],
    research:
      "No scientific studies establish that yantras, rituals, or initiations produce measurable energy or medical effects. The app leaves these practices in their traditional context and does not simulate or claim results for them.",
  },
];

function renderCard(c: TantraCard): string {
  const list = (items: string[]): string =>
    `<ul class="plain small">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const link = c.linkHref
    ? `<p class="small"><a href="${esc(c.linkHref)}">${esc(c.linkText ?? "Open this practice")}</a></p>`
    : "";
  return `
    <article class="pranayama-card">
      <div class="pranayama-card-head">
        <h3>${esc(c.title)} <span class="muted">(${esc(c.english)})</span></h3>
        <span class="badge ${c.labelClass}">${esc(c.label)}</span>
      </div>
      <p class="small"><strong>Form:</strong> ${esc(c.form)}</p>
      <p class="small">${esc(c.body)}</p>
      <h4>How to practice</h4>
      ${list(c.how)}
      <h4>What tradition says</h4>
      ${list(c.tradition)}
      <div class="pranayama-energy">
        <h4>Energy view <span class="badge badge-traditional">Traditional / symbolic</span></h4>
        <p class="small">Nadis, chakras, prana, and kundalini are traditional models from Indian Tantric and Hatha traditions. They are symbolic maps, not measured anatomy.</p>
      </div>
      <p class="muted small"><strong>Research note:</strong> ${esc(c.research)}</p>
      ${link}
    </article>`;
}

function render(): void {
  const app = document.getElementById("app")!;
  const cards = CARDS.map(renderCard).join("");

  app.innerHTML = `
    <a class="skip" href="#tantra-guide">Skip to Tantra guide</a>
    <nav class="main-nav" aria-label="Main">
      <a href="/">Pose table</a>
      <a href="/poses.html">Pose cards</a>
      <a href="/practice.html">Guided practice</a>
      <a href="/find.html">Find a practice</a>
      <a href="/meditation.html">Meditation</a>
      <a href="/journey.html">Energy journey</a>
      <a href="/vayus.html">Five winds</a>
      <a href="/breath.html">Breathwork</a>
      <a href="/tantra.html" aria-current="page">Tantra</a>
      <a href="/vitals.html">Vitals check</a>
      <a href="/channels.html">Body &amp; channels</a>
    </nav>
    <header class="gallery-header">
      <h1>Tantra — Traditions, Practices, and Honest Framing</h1>
      <p class="mission-line"><strong>Mission:</strong> ${esc(MISSION)}</p>
      <p class="muted">
        Tantra is a broad family of South Asian religious traditions that treat the body and daily life as
        a path to freedom. It has shaped Hatha yoga, the subtle body maps of nadis and chakras, and many
        practices of mantra, breath, and attention. This page gives a careful, non-sexual introduction and
        safe practices you can try, with research findings shown beside the traditional framing. It is
        educational only and not a teacher training, ritual manual, or medical advice.
      </p>
    </header>

    <section class="safety compact" role="note" aria-label="Safety notice">
      <p><strong>Educational tool only — not medical advice.</strong> Breathe at your own pace. Keep every breath
      hold short, optional, and gentle. Never force a breath or raise pressure hard. Stop if you feel dizzy,
      lightheaded, anxious, chest pressure, eye strain, or short of breath. Skip breath holds, forceful
      breathing, and intense focus practices if you are pregnant or have high or low blood pressure, a heart,
      breathing, eye, or seizure condition, a hernia, recent surgery, or a history of fainting, panic, trauma,
      or psychosis, unless your doctor or qualified teacher says it is safe. Fast breathing and forceful
      kundalini awakening practices are not included.</p>
    </section>

    <section id="tantra-guide" class="panel pranayama-panel" aria-label="What Tantra is">
      ${glossaryBar(["kundalini", "prana", "vayu", "nadi", "chakra", "bandha", "dharana", "subtle-body", "light-body"], "Energy words on this page — open any word:")}
      <div class="pranayama-head">
        <h2>What Tantra is — and what it is not <span class="badge badge-traditional">Traditional context</span></h2>
        <p>
          Tantra is not one school or one book. The word names a family of traditions and scriptures found in
          Hindu, Buddhist, and Jain settings, taking shape in India from roughly the middle of the first
          millennium CE onward. Most share a view of the body and the world as material for spiritual practice,
          not obstacles to escape. Practices include mantra, ritual, visualization, deity yoga, and subtle-body yoga.
        </p>
      </div>
      <div class="pranayama-summary">
        <div>
          <h3>What Tantra means</h3>
          <p class="small">The word tantra comes from a root meaning to stretch or weave. It came to mean a system, method, or scripture. Tantric lineages include Shaiva, Shakta (Goddess-centered), Vaishnava, and Buddhist Vajrayana traditions. They differ greatly in texts, deities, and rules. Students receive specific practices through initiation from a teacher in a lineage.</p>
        </div>
        <div>
          <h3>Classical Tantra and neotantra</h3>
          <p class="small">Sexual ritual occupied a small, esoteric corner of some classical lineages and required initiation. It was never the main content of Tantra. The popular Western meaning of tantra as intimacy workshops is mostly modern <em>neotantra</em>, which grew from the late 1800s onward. This app does not include sexual practices or neotantra. It covers safe, non-sexual practices that come from Tantric Hatha and subtle-body traditions.</p>
        </div>
        <div>
          <h3>Tantric Hatha and the subtle body</h3>
          <p class="small">Tantric traditions mapped the body with nadis (channels), chakras (centers), kundalini (energy pictured as a coiled serpent), prana (breath or life force), and bandhas and mudras (seals). Classical Hatha yoga texts such as the Hatha Yoga Pradipika draw on Tantric sources. Many modern Hatha and Kundalini-style practices descend from this stream.</p>
        </div>
        <div>
          <h3>How this app frames it <span class="badge badge-traditional">Traditional / symbolic</span></h3>
          <p class="small"><strong>${esc(MERIDIAN_SHORT_LINE)}</strong> Nadis, chakras, kundalini, and prana are also traditional models, not measured anatomy. Meridians come from Chinese medicine; nadis and chakras come from Indian Tantric and Hatha traditions. They are different maps. We show research findings beside each traditional claim.</p>
        </div>
      </div>
    </section>

    <section class="panel pranayama-panel" aria-label="Tantra practices guide">
      <div class="pranayama-head">
        <h2>Tantra practices you can try <span class="badge badge-traditional">Traditional practice</span></h2>
        <p>
          These practices are drawn from Tantric Hatha and subtle-body traditions. Each card gives safe
          instructions, what tradition says, and a separate research note with limits. Start with the simple
          seated practices before any breath hold or steady gazing. You do not need special equipment or a
          ritual setting. A quiet seat and a little patience are enough.
        </p>
      </div>
      <div class="pranayama-grid">${cards}</div>
    </section>

    <section class="panel" aria-label="Try a Tantra practice">
      <div>
        <h2>Try a Tantra practice in the app</h2>
        <p class="small">These links open existing tools with a gentle Tantric Hatha setting. Every pose uses the shared 109-pose library, with a side breath timer, breath holds kept short and optional, and crystal bowl cues.</p>
        <ul class="plain small">
          <li><a href="/practice.html?sequence=tantra-subtle-body-hatha">Tantric Hatha — Subtle Body Flow</a> (guided sequence with 4 in / 2 hold / 6 out)</li>
          <li><a href="/practice.html?sequence=tantra-seated-centering">Tantra — Seated Centering</a> (quiet seated and supine sequence)</li>
          <li><a href="/vayus.html">Five Winds map — Pancha Vayus</a> (directional energy map with breath pacing and research beside it)</li>
          <li><a href="/meditation.html?practice=open-presence&amp;minutes=5">Open Presence — non-dual somatic awareness</a> (gentle seated breath and body awareness; no attainment claim)</li>
          <li><a href="/breath.html?preset=nadi-shodhana">Nadi Shodhana timer</a> (alternate nostril breathing)</li>
          <li><a href="/breath.html?preset=kumbhaka">Gentle hold timer</a> (short, optional pause after the inhale)</li>
          <li><a href="/meditation.html">Guided meditation</a> (seated breath session with bowl cues)</li>
          <li><a href="/breath.html#bandhas">Bandhas guide</a> (Mula, Uddiyana, Jalandhara, Maha Bandha; context only, not timed)</li>
        </ul>
      </div>
      <div>
        <h2>Labels used on this page</h2>
        <p class="small"><span class="badge badge-traditional">Traditional practice</span> A practice passed down in the tradition. Said with respect, not as proof of results.</p>
        <p class="small"><span class="badge badge-traditional">Traditional / symbolic</span> An energy or subtle-body map from tradition. Not a measured finding.</p>
        <p class="small"><span class="badge badge-diff">Context only</span> A living religious practice that needs a qualified teacher in a lineage. This app does not simulate it.</p>
        <p class="small"><span class="badge badge-emerging">Emerging</span> Some research, but small, mixed, or limited.</p>
        <p class="small"><span class="badge badge-unproven">Not established</span> Current evidence does not show the claim as measured anatomy or fact.</p>
      </div>
    </section>

    <section class="panel" id="vajradhara-context" aria-label="Vajradhara-inspired and non-dual themes, context only">
      <div>
        <h2>Vajradhara-inspired and non-dual themes — context only <span class="badge badge-diff">Context only</span></h2>
        <p class="small">
          Vajradhara is the central Buddha figure in several Tibetan Buddhist tantric lineages. Vajrayana
          subtle-body practices — deity yoga, mantra, mandala, inner heat (tummo), and the wind-and-channel
          practices of completion stage — are living religious practices passed down through qualified teachers
          and empowerment. Classical texts describe them as a path of transforming ordinary experience and the
          inner winds (lung). This app does not teach, time, or simulate them, and it makes no claim of energy
          transmutation or spiritual attainment.
        </p>
        <p class="small">
          Some themes named in Buddhist tantra have gentle counterparts here: breath-mind anchoring (following
          the breath with attention), symbolic subtle-body mapping (the <a href="/vayus.html">Five Winds map</a>
          and <a href="/channels.html">Body &amp; channels</a>), and non-dual somatic awareness — resting attention
          in open, felt body presence without fixing on a self-image. Our guided meditation
          <a href="/meditation.html?practice=open-presence&amp;minutes=5">Open Presence</a> offers a short, plainly
          framed taste of this last theme with slow breath and body sense. It is not deity yoga, inner heat, or a
          Vajrayana empowerment practice, and it makes no claim of energy transmutation or spiritual attainment.
          Explore the <a href="/breath.html">Breathwork guide</a> and <a href="/meditation.html">Guided meditation</a> too.
        </p>
        <p class="small">
          <strong>What research says:</strong> meditation and slow-breathing research is about attention, mood, and
          autonomic function, not about subtle-body energy or non-dual realization. A systematic review found
          adverse events in about 8% of meditation participants across 83 studies; people with trauma, psychosis,
          severe anxiety, or mania should choose gentle practices and work with a qualified teacher or clinician.
          <span class="badge badge-emerging">Emerging safety evidence</span>
        </p>
        <p class="muted small">
          Sources: White, <em>Tantra in Practice</em> (Princeton, 2000); <em>Oxford Handbook of Tantric Studies</em>
          (2022); Farias et al. 2020, Acta Psychiatr Scand, doi:10.1111/acps.13225; SOAS Hatha Yoga Project.
          <a href="/channels.html#research-findings">Read the full research notes and links</a>.
        </p>
      </div>
    </section>

    <section class="panel" aria-label="What research says about Tantric practices">
      <div>
        <h2>Research findings beside the tradition <span class="badge badge-unproven">Not established as anatomy</span></h2>
        <p class="small"><strong>Subtle body:</strong> no reliable evidence shows nadis, chakras, or kundalini as discrete anatomical structures. Mapping sushumna to the spinal cord or chakras to nerve plexuses is an interpretive overlay, not established science. The traditional maps are still culturally and meditatively meaningful. <span class="badge badge-traditional">Traditional / symbolic</span></p>
        <p class="small"><strong>Kundalini experiences:</strong> people report rising sensations, mood shifts, and unusual experiences during intensive meditation. A 2022 pilot survey of 80 retreat volunteers found these reports were common and often positive, but self-report cannot show an energy substance. <span class="badge badge-emerging">Emerging · subjective reports</span></p>
        <p class="small"><strong>Meditation safety:</strong> a systematic review of meditation practices found adverse events in about 8% of participants across 83 studies, most often anxiety, depression, and cognitive changes. People with trauma, psychosis, severe anxiety, or mania should choose gentle practices and work with a qualified teacher or clinician. <span class="badge badge-emerging">Emerging safety evidence</span></p>
        <p class="small muted">Sources: White, <em>Tantra in Practice</em> (Princeton, 2000); <em>Oxford Handbook of Tantric Studies</em> (2022); SOAS Hatha Yoga Project; Hatley, "Cakras"; Wallis, "The Real Story on the Chakras"; Frontiers in Psychology 2022, doi:10.3389/fpsyg.2022.863091; Farias et al. 2020, Acta Psychiatr Scand, doi:10.1111/acps.13225; ${esc(SLOW_BREATHING_AUTONOMIC)}. <a href="/channels.html#research-findings">Read the full research notes and links</a>.</p>
      </div>
      <div>
        <h2>Safety limits <span class="badge badge-emerging">Read before practice</span></h2>
        <ul class="plain small">
          <li>Keep every breath hold short (2 seconds here), gentle, and optional. Never force it. Skip holds if you are pregnant or have a heart, breathing, eye, or seizure condition, high or low blood pressure, or a history of fainting or panic.</li>
          <li>Fast breathing, breath of fire, forceful kumbhaka, and strong kundalini-awakening practices are not included. They can cause dizziness, fainting, or strong psychological distress and need in-person guidance.</li>
          <li>Keep trataka short and stop if the eyes hurt or water heavily. Skip flame gazing if you have an eye condition, recent eye surgery, or sensitivity to light or flicker.</li>
          <li>Mantra and subtle-body attention can stir strong feelings. Open your eyes, breathe normally, and ground yourself in the room if that happens. Get support from a qualified teacher or mental health professional if it continues.</li>
          <li>Advanced body mudras, rituals, deity initiations, and sexual practices are not taught here. Find a qualified teacher in a living tradition if you want to go further.</li>
        </ul>
      </div>
    </section>

    <section class="safety compact" role="note" aria-label="What this app does not include">
      <p><strong>What this app does not include:</strong> sexual rites or neotantra, initiation or ritual instruction,
      deity practice, advanced body seals, fast breathing, forceful breath holds, or claims of kundalini
      awakening. Those belong in their traditional contexts with qualified teachers, and some are unsafe
      without in-person guidance. This app offers a respectful, honest starting point for understanding and
      safe practice.</p>
    </section>

    <footer class="credits">
      <h2>Credits and respect for the traditions</h2>
      <p>
        Tantra, Hatha yoga, mantra, pranayama, nadis, chakras, kundalini, and the idea of channels that carry
        energy come from South Asian traditions, especially Hindu Tantric and Hatha lineages and Buddhist
        Vajrayana traditions. We credit them openly and do not claim to represent any lineage, teacher, or
        initiatory authority. Meridian and acupoint theory comes from Chinese medicine.
      </p>
      <p class="muted small">Code: MIT license. Pose data: CC BY 4.0 (credit "Yoga Visualizer contributors"). This is a non-commercial, open-benefit project. Educational tool only — not medical advice, and not a substitute for a qualified teacher or clinician.</p>
    </footer>
  `;
}

initGlossary();
render();
