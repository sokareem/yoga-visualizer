import type { CenterDef, BreathPatternDef, Pose, PracticeSequence, CenterId } from "./data/types";
import type { ThemeDef } from "./data/themes";
import type { MeditationPractice } from "./data/meditations";
import { MEDITATION_BREATHS, MEDITATION_DURATIONS } from "./data/meditations";
import { CHANNELS, ACUPOINTS, CHANNEL_RESEARCH } from "./data/channels";
import { MERIDIAN_PROFILES } from "./data/meridianProfiles";
import { BODY_TARGETS, MUSCLE_GROUPS, ORGAN_AREAS } from "./data/bodyTargets";
import { AIM_IDS } from "./data/aims";
import { POSE_ACCESS } from "./data/accessViews";
import { GLOSSARY_TERMS } from "./data/glossary";
import { ACTIVE_THRESHOLD, MAX_ACTIVE_POINTS, SUBTLE_THRESHOLD } from "./energyDetection";
import { CENTERS } from "./data/centers";

const STYLES = new Set(["hatha", "vinyasa", "yin", "kundalini", "restorative", "tantra", "kemetic"]);
const DIFFICULTIES = new Set(["beginner", "intermediate", "advanced"]);
const SOURCE_TYPES = new Set(["traditional", "research"]);
const DIRECTIONS = new Set(["increase", "decrease", "steady"]);
const LICENSES = new Set(["cc0", "public-domain", "cc-by", "cc-by-sa", "own"]);
const VIEWS = new Set(["side", "front"]);
const FLOW_DIRECTIONS = new Set(["rising", "grounding", "circulating", "expanding", "centering", "still"]);

const EMOTION_FRAMEWORKS = new Set(["tcm-five-emotions", "chakra-theme"]);
const CHANNEL_LEVELS = new Set(["well-studied", "emerging", "traditional", "unproven"]);

function validateReferenceData(): string[] {
  const errors: string[] = [];
  const channelIds = new Set<string>();
  for (const c of CHANNELS) {
    if (!nonEmpty(c.id) || channelIds.has(c.id)) errors.push(`channel ${c.id || "(empty)"}: invalid or duplicate id`);
    channelIds.add(c.id);
    if (!nonEmpty(c.name) || !nonEmpty(c.summary) || !nonEmpty(c.path)) errors.push(`channel ${c.id}: missing name, summary, or path`);
  }
  for (const c of CHANNELS) {
    if (c.pairedWith && !channelIds.has(c.pairedWith)) errors.push(`channel ${c.id}: unknown pairedWith "${c.pairedWith}"`);
  }
  const pointCodes = new Set<string>();
  for (const p of ACUPOINTS) {
    if (!nonEmpty(p.code) || pointCodes.has(p.code)) errors.push(`acupoint ${p.code || "(empty)"}: invalid or duplicate code`);
    pointCodes.add(p.code);
    if (!channelIds.has(p.channel)) errors.push(`acupoint ${p.code}: unknown channel "${p.channel}"`);
    if (!nonEmpty(p.name) || !nonEmpty(p.where) || !nonEmpty(p.traditionalUse)) errors.push(`acupoint ${p.code}: missing name, where, or traditionalUse`);
    if (!p.code.startsWith(`${CHANNELS.find((c) => c.id === p.channel)?.code ?? "?"}-`)) {
      errors.push(`acupoint ${p.code}: code prefix does not match channel ${p.channel}`);
    }
  }
  for (const r of CHANNEL_RESEARCH) {
    if (!nonEmpty(r.id) || !nonEmpty(r.topic) || !nonEmpty(r.finding) || !nonEmpty(r.label)) errors.push(`channel research ${r.id || "(empty)"}: missing text`);
    if (!CHANNEL_LEVELS.has(r.level)) errors.push(`channel research ${r.id}: invalid level "${r.level}"`);
    if (!nonEmpty(r.citation)) errors.push(`channel research ${r.id}: citation is empty`);
    if (!/^https?:\/\//.test(r.url ?? "")) errors.push(`channel research ${r.id}: url must be http(s)`);
  }
  return errors;
}

const isTriple = (v: unknown): boolean =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number" && Number.isFinite(n));

const nonEmpty = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;

// Returns a list of human-readable problems. Empty list means the library passes.
export function validatePoses(
  poses: Pose[],
  centers: CenterDef[],
  patterns: BreathPatternDef[],
): string[] {
  const errors: string[] = validateReferenceData();
  const centerIds = new Set<string>(centers.map((c) => c.id));
  const patternIds = new Set<string>(patterns.map((p) => p.id));
  const channelIds = new Set<string>(CHANNELS.map((c) => c.id));
  const acupointByCode = new Map(ACUPOINTS.map((p) => [p.code, p]));
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();

  for (const pose of poses) {
    const tag = pose.id || "(missing id)";

    if (!nonEmpty(pose.id)) errors.push(`${tag}: id is empty`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(pose.id ?? "")) errors.push(`${tag}: id is not kebab-case`);
    if (seenIds.has(pose.id)) errors.push(`${tag}: duplicate id`);
    seenIds.add(pose.id);

    const english = pose.names?.english ?? "";
    if (!nonEmpty(english)) errors.push(`${tag}: names.english is empty`);
    if (seenNames.has(english)) errors.push(`${tag}: duplicate names.english "${english}"`);
    seenNames.add(english);
    if (!nonEmpty(pose.names?.sanskrit)) errors.push(`${tag}: names.sanskrit is empty`);

    if (!Array.isArray(pose.styles) || pose.styles.length === 0) {
      errors.push(`${tag}: styles must be a non-empty array`);
    } else {
      for (const s of pose.styles) if (!STYLES.has(s)) errors.push(`${tag}: invalid style "${s}"`);
    }

    if (!DIFFICULTIES.has(pose.difficulty)) errors.push(`${tag}: invalid difficulty "${pose.difficulty}"`);
    if (pose.sides !== undefined && pose.sides !== 1 && pose.sides !== 2) {
      errors.push(`${tag}: sides must be 1 or 2`);
    }

    for (const key of ["benefits", "commonMistakes", "modifications"] as const) {
      const list = pose[key];
      if (!Array.isArray(list) || list.length === 0 || !list.every(nonEmpty)) {
        errors.push(`${tag}: ${key} must be a non-empty string array`);
      }
    }

    const cue = pose.breathCue;
    if (!cue) {
      errors.push(`${tag}: breathCue is missing`);
    } else {
      if (!patternIds.has(cue.pattern)) errors.push(`${tag}: unknown breath pattern "${cue.pattern}"`);
      if (!(cue.inhaleSeconds > 0)) errors.push(`${tag}: breathCue.inhaleSeconds must be > 0`);
      if (!(cue.exhaleSeconds > 0)) errors.push(`${tag}: breathCue.exhaleSeconds must be > 0`);
      if (!nonEmpty(cue.instruction)) errors.push(`${tag}: breathCue.instruction is empty`);
    }

    const flow = pose.energyFlow;
    if (!flow) {
      errors.push(`${tag}: energyFlow is missing`);
    } else {
      if (!FLOW_DIRECTIONS.has(flow.direction)) errors.push(`${tag}: invalid energyFlow direction "${flow.direction}"`);
      if (!nonEmpty(flow.name)) errors.push(`${tag}: energyFlow.name is empty`);
      if (!nonEmpty(flow.description)) errors.push(`${tag}: energyFlow.description is empty`);
      if (flow.sourceType !== "traditional") errors.push(`${tag}: energyFlow.sourceType must be "traditional" (symbolic)`);
      if (!nonEmpty(flow.sourceRef)) errors.push(`${tag}: energyFlow.sourceRef is empty`);
    }

    if (!pose.image) {
      errors.push(`${tag}: image is required (licensed photo or project illustration)`);
    } else {
      const img = pose.image;
      if (!nonEmpty(img.src)) errors.push(`${tag}: image.src is empty`);
      if (!LICENSES.has(img.license)) errors.push(`${tag}: invalid image license "${img.license}"`);
      if (!nonEmpty(img.creator)) errors.push(`${tag}: image.creator is empty`);
      if (img.license !== "own") {
        if (!nonEmpty(img.licenseUrl) || !/^https?:\/\//.test(img.licenseUrl!)) errors.push(`${tag}: image.licenseUrl is required for sourced photos`);
        if (!nonEmpty(img.sourceUrl) || !/^https?:\/\//.test(img.sourceUrl!)) errors.push(`${tag}: image.sourceUrl is required for sourced photos`);
      }
      if (img.kind !== undefined && img.kind !== "photo" && img.kind !== "illustration") {
        errors.push(`${tag}: image.kind must be "photo" or "illustration"`);
      }
      if (img.kind === "illustration" && /^Photo:/i.test(img.alt || "")) {
        errors.push(`${tag}: illustration alt text must not start with "Photo:"`);
      }
      if (img.license === "own" && img.kind !== "illustration") {
        errors.push(`${tag}: own-work images must set image.kind "illustration"`);
      }
      if (!nonEmpty(img.alt)) errors.push(`${tag}: image.alt is empty`);
      if (!VIEWS.has(img.view)) errors.push(`${tag}: invalid image view "${img.view}"`);
      if (img.spine) {
        for (const key of ["crown", "base"] as const) {
          const pt = img.spine[key];
          if (!Array.isArray(pt) || pt.length !== 2 || pt.some((n) => typeof n !== "number" || n < 0 || n > 1)) {
            errors.push(`${tag}: image.spine.${key} must be [x,y] in [0,1]`);
          }
        }
      }
    }

    if (pose.skeleton) {
      const sk = pose.skeleton;
      if (sk.rigStandard !== "standard-human-v1") errors.push(`${tag}: rigStandard must be "standard-human-v1"`);
      for (const joint of ["hips", "knees", "shoulders"]) {
        if (!isTriple(sk.jointAngles?.[joint])) errors.push(`${tag}: jointAngles.${joint} must be a 3-number array`);
      }
    }

    if (!Array.isArray(pose.energyCenters)) {
      errors.push(`${tag}: energyCenters must be an array`);
    } else {
      const seenCenters = new Set<string>();
      let lastScore = Infinity;
      for (const ec of pose.energyCenters) {
        if (!centerIds.has(ec.center)) errors.push(`${tag}: invalid center "${ec.center}"`);
        if (seenCenters.has(ec.center)) errors.push(`${tag}: duplicate center "${ec.center}"`);
        seenCenters.add(ec.center);
        if (typeof ec.activationScore !== "number" || ec.activationScore < 0 || ec.activationScore > 1) {
          errors.push(`${tag}: ${ec.center} score must be in [0,1]`);
        }
        if (ec.activationScore > lastScore) errors.push(`${tag}: energyCenters not ordered strongest first`);
        lastScore = ec.activationScore;
        if (!SOURCE_TYPES.has(ec.sourceType)) errors.push(`${tag}: ${ec.center} invalid sourceType "${ec.sourceType}"`);
        if (!nonEmpty(ec.sourceRef)) errors.push(`${tag}: ${ec.center} sourceRef is empty`);
      }
      if (pose.energyCenters.length === 0) errors.push(`${tag}: energyCenters is empty`);
      if (pose.energyCenters.length > MAX_ACTIVE_POINTS) {
        errors.push(`${tag}: energyCenters must have at most ${MAX_ACTIVE_POINTS} entries (got ${pose.energyCenters.length})`);
      }
      for (const ec of pose.energyCenters) {
        if (ec.activationScore < SUBTLE_THRESHOLD) {
          errors.push(`${tag}: ${ec.center} score must be at least ${SUBTLE_THRESHOLD} (got ${ec.activationScore})`);
        }
      }
      if (!pose.energyCenters.some((ec) => ec.activationScore >= ACTIVE_THRESHOLD)) {
        errors.push(`${tag}: needs at least one active center at or above ${ACTIVE_THRESHOLD}`);
      }
    }

    if (!Array.isArray(pose.physiologyEffects)) {
      errors.push(`${tag}: physiologyEffects must be an array`);
    } else {
      for (const pe of pose.physiologyEffects) {
        if (!nonEmpty(pe.metric)) errors.push(`${tag}: physiologyEffects metric is empty`);
        if (!nonEmpty(pe.driver)) errors.push(`${tag}: physiologyEffects driver is empty`);
        if (!DIRECTIONS.has(pe.direction)) errors.push(`${tag}: invalid direction "${pe.direction}"`);
        if (!SOURCE_TYPES.has(pe.sourceType)) errors.push(`${tag}: invalid sourceType "${pe.sourceType}"`);
        if (!nonEmpty(pe.sourceRef)) errors.push(`${tag}: physiologyEffects sourceRef is empty`);
        if (pe.sourceType === "research" && !nonEmpty(pe.sourceRef)) {
          errors.push(`${tag}: research claim needs a sourceRef`);
        }
      }
    }

    // Modern anatomy + organ note layer. Muscles are labels for the pose
    // shape; organ notes never claim treatment or detox.
    const bt = pose.bodyTargets;
    if (!bt) {
      errors.push(`${tag}: bodyTargets is missing`);
    } else {
      if (!Array.isArray(bt.muscles) || !Array.isArray(bt.organs)) {
        errors.push(`${tag}: bodyTargets must have muscles and organs arrays`);
      } else {
        const muscleIds = new Set<string>(MUSCLE_GROUPS.map((m) => m.id));
        const organIds = new Set<string>(ORGAN_AREAS.map((o) => o.id));
        if (bt.muscles.length > 6) errors.push(`${tag}: bodyTargets.muscles has more than 6 entries`);
        const seenMuscles = new Set<string>();
        for (const m of bt.muscles) {
          if (!muscleIds.has(m.group)) errors.push(`${tag}: unknown muscle group "${m.group}"`);
          if (seenMuscles.has(m.group)) errors.push(`${tag}: duplicate muscle group "${m.group}"`);
          seenMuscles.add(m.group);
          if (!MUSCLE_ROLES.has(m.role)) errors.push(`${tag}: invalid muscle role "${m.role}"`);
        }
        if (bt.organs.length < 1 || bt.organs.length > 3) {
          errors.push(`${tag}: bodyTargets.organs must have 1 to 3 entries`);
        }
        const seenOrgans = new Set<string>();
        for (const o of bt.organs) {
          if (!organIds.has(o.area)) errors.push(`${tag}: unknown organ area "${o.area}"`);
          if (seenOrgans.has(o.area)) errors.push(`${tag}: duplicate organ area "${o.area}"`);
          seenOrgans.add(o.area);
          if (!ORGAN_KINDS.has(o.kind)) errors.push(`${tag}: invalid organ note kind "${o.kind}"`);
          if (!nonEmpty(o.note)) errors.push(`${tag}: organ note for ${o.area} is empty`);
        }
      }
    }

    // Traditional channel openings (meridian layer). Always symbolic.
    if (!Array.isArray(pose.meridianOpenings) || pose.meridianOpenings.length === 0) {
      errors.push(`${tag}: meridianOpenings must be a non-empty array`);
    } else {
      const seenChannels = new Set<string>();
      for (const mo of pose.meridianOpenings) {
        if (!channelIds.has(mo.channel)) errors.push(`${tag}: unknown channel "${mo.channel}"`);
        if (seenChannels.has(mo.channel)) errors.push(`${tag}: duplicate channel "${mo.channel}"`);
        seenChannels.add(mo.channel);
        if (!Array.isArray(mo.points) || mo.points.length === 0) {
          errors.push(`${tag}: ${mo.channel} needs at least one acupoint`);
        } else {
          const seenPoints = new Set<string>();
          for (const code of mo.points) {
            const pt = acupointByCode.get(code);
            if (!pt) errors.push(`${tag}: unknown acupoint "${code}"`);
            else if (pt.channel !== mo.channel) errors.push(`${tag}: acupoint ${code} does not belong to ${mo.channel}`);
            if (seenPoints.has(code)) errors.push(`${tag}: duplicate acupoint "${code}"`);
            seenPoints.add(code);
          }
        }
        if (!nonEmpty(mo.note)) errors.push(`${tag}: ${mo.channel} note is empty`);
        if (mo.sourceType !== "traditional") errors.push(`${tag}: ${mo.channel} sourceType must be "traditional" (symbolic)`);
        if (!nonEmpty(mo.sourceRef)) errors.push(`${tag}: ${mo.channel} sourceRef is empty`);
      }
    }

    // Traditional emotions plus one research context note.
    const emo = pose.emotions;
    if (!emo) {
      errors.push(`${tag}: emotions is missing`);
    } else {
      if (!Array.isArray(emo.traditional) || emo.traditional.length === 0) {
        errors.push(`${tag}: emotions.traditional must be a non-empty array`);
      } else {
        for (const te of emo.traditional) {
          if (!nonEmpty(te.emotion)) errors.push(`${tag}: emotion is empty`);
          if (!EMOTION_FRAMEWORKS.has(te.framework)) errors.push(`${tag}: invalid emotion framework "${te.framework}"`);
          if (te.channel && !channelIds.has(te.channel)) errors.push(`${tag}: emotion has unknown channel "${te.channel}"`);
          if (te.center && !centerIds.has(te.center)) errors.push(`${tag}: emotion has unknown center "${te.center}"`);
          if (!nonEmpty(te.note)) errors.push(`${tag}: emotion note is empty`);
          if (te.sourceType !== "traditional") errors.push(`${tag}: emotion sourceType must be "traditional"`);
          if (!nonEmpty(te.sourceRef)) errors.push(`${tag}: emotion sourceRef is empty`);
        }
        const frameworks = new Set(emo.traditional.map((te) => te.framework));
        if (frameworks.size < 2) errors.push(`${tag}: emotions.traditional must use two different frameworks`);
      }
      const r = emo.research;
      if (!r || r.sourceType !== "research" || !nonEmpty(r.note) || !nonEmpty(r.sourceRef)) {
        errors.push(`${tag}: emotions.research must have sourceType "research", note, and sourceRef`);
      }
    }
  }

  for (const id of Object.keys(MERIDIAN_PROFILES)) {
    if (!seenIds.has(id)) errors.push(`meridianProfiles: profile for unknown pose "${id}"`);
  }
  for (const id of Object.keys(BODY_TARGETS)) {
    if (!seenIds.has(id)) errors.push(`bodyTargets: targets for unknown pose "${id}"`);
  }

  return errors;
}

const SEQUENCE_LEVELS = new Set(["beginner", "mixed", "intermediate"]);
const BREATH_KINDS = new Set(["inhale", "hold-in", "exhale", "hold-out"]);
const BREATH_LABELS = new Set(["traditional", "modern"]);
const MUSCLE_ROLES = new Set(["stretch", "strengthen", "stabilize"]);
const ORGAN_KINDS = new Set(["mechanical", "research", "traditional"]);
const AIM_SET = new Set<string>(AIM_IDS);

// Curated practice sequences must only reference real poses, with no repeats.
export function validateSequences(poses: Pose[], sequences: PracticeSequence[]): string[] {
  const errors: string[] = [];
  const poseIds = new Set(poses.map((p) => p.id));
  const seen = new Set<string>();
  for (const seq of sequences) {
    const tag = seq.id || "(missing id)";
    if (!nonEmpty(seq.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(seq.id ?? "")) {
      errors.push(`sequence ${tag}: id is missing or not kebab-case`);
    }
    if (seen.has(seq.id)) errors.push(`sequence ${tag}: duplicate id`);
    seen.add(seq.id);
    if (!STYLES.has(seq.style)) errors.push(`sequence ${tag}: invalid style "${seq.style}"`);
    if (!SEQUENCE_LEVELS.has(seq.level)) errors.push(`sequence ${tag}: invalid level "${seq.level}"`);
    if (!nonEmpty(seq.title) || !nonEmpty(seq.summary)) errors.push(`sequence ${tag}: missing title or summary`);
    if (seq.aims !== undefined) {
      if (!Array.isArray(seq.aims) || seq.aims.length === 0) {
        errors.push(`sequence ${tag}: aims must be a non-empty array when present`);
      } else {
        const seenAims = new Set<string>();
        for (const aim of seq.aims) {
          if (!AIM_SET.has(aim)) errors.push(`sequence ${tag}: invalid aim "${aim}"`);
          if (seenAims.has(aim)) errors.push(`sequence ${tag}: duplicate aim "${aim}"`);
          seenAims.add(aim);
        }
      }
    }
    if (!Number.isInteger(seq.suggestedBreaths) || seq.suggestedBreaths < 1 || seq.suggestedBreaths > 20) {
      errors.push(`sequence ${tag}: suggestedBreaths must be a whole number from 1 to 20`);
    }
    if (!Array.isArray(seq.poses) || seq.poses.length < 2) {
      errors.push(`sequence ${tag}: needs at least 2 poses`);
    } else {
      const seenPoses = new Set<string>();
      for (const id of seq.poses) {
        if (!poseIds.has(id)) errors.push(`sequence ${tag}: unknown pose "${id}"`);
        if (seenPoses.has(id)) errors.push(`sequence ${tag}: duplicate pose "${id}"`);
        seenPoses.add(id);
      }
    }
    if (seq.breathPattern) {
      const bp = seq.breathPattern;
      if (!nonEmpty(bp.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(bp.id ?? "")) {
        errors.push(`sequence ${tag}: breathPattern id is missing or not kebab-case`);
      }
      if (!nonEmpty(bp.name) || !nonEmpty(bp.description) || !nonEmpty(bp.sourceRef)) {
        errors.push(`sequence ${tag}: breathPattern needs name, description, and sourceRef`);
      }
      if (!BREATH_LABELS.has(bp.label)) {
        errors.push(`sequence ${tag}: breathPattern label must be "traditional" or "modern"`);
      }
      if (!Array.isArray(bp.phases) || bp.phases.length === 0) {
        errors.push(`sequence ${tag}: breathPattern needs at least one phase`);
      } else {
        let hasInhale = false;
        let hasExhale = false;
        for (const ph of bp.phases) {
          if (!BREATH_KINDS.has(ph.kind)) {
            errors.push(`sequence ${tag}: breathPattern has invalid phase "${ph.kind}"`);
            continue;
          }
          if (typeof ph.seconds !== "number" || !Number.isInteger(ph.seconds)) {
            errors.push(`sequence ${tag}: breathPattern ${ph.kind} seconds must be a whole number`);
            continue;
          }
          if (ph.kind === "inhale" || ph.kind === "exhale") {
            if (ph.seconds < 2 || ph.seconds > 20) {
              errors.push(`sequence ${tag}: breathPattern ${ph.kind} seconds must be 2 to 20`);
            }
            if (ph.kind === "inhale") hasInhale = true;
            else hasExhale = true;
          } else if (ph.seconds < 1 || ph.seconds > 6) {
            errors.push(`sequence ${tag}: breathPattern holds must be 1 to 6 seconds (gentle)`);
          }
        }
        if (!hasInhale || !hasExhale) {
          errors.push(`sequence ${tag}: breathPattern needs an inhale and an exhale`);
        }
      }
    }
  }
  return errors;
}

// Practice views (chair and seated, wall and props): every pose needs both
// options, and no option may point at an unknown pose.
export function validateAccessViews(poses: Pose[]): string[] {
  const errors: string[] = [];
  const poseIds = new Set(poses.map((p) => p.id));
  for (const pose of poses) {
    const entry = POSE_ACCESS[pose.id];
    if (!entry) {
      errors.push(`accessViews: missing practice view options for pose "${pose.id}"`);
      continue;
    }
    for (const view of ["chair", "supported"] as const) {
      const opt = entry[view];
      if (!opt || !nonEmpty(opt.cue)) {
        errors.push(`accessViews: ${pose.id}.${view} needs a cue`);
        continue;
      }
      // A cue that tells the user to skip must carry skip: true (so coverage
      // and sorting count only real options), and a skip flag needs a cue
      // that starts with "Skip".
      const skipText = /^skip\b/i.test(opt.cue.trim());
      if (Boolean(opt.skip) !== skipText) {
        errors.push(`accessViews: ${pose.id}.${view} cue and skip flag must match (skip cues start with "Skip")`);
      }
    }
  }
  for (const id of Object.keys(POSE_ACCESS)) {
    if (!poseIds.has(id)) errors.push(`accessViews: options for unknown pose "${id}"`);
  }
  return errors;
}

// Energy-word glossary: unique kebab-case ids with plain-language fields.
export function validateGlossary(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const t of GLOSSARY_TERMS) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) errors.push(`glossary ${t.id}: id is not kebab-case`);
    if (seen.has(t.id)) errors.push(`glossary ${t.id}: duplicate id`);
    seen.add(t.id);
    for (const key of ["term", "short", "meaning", "research", "linkHref", "linkText"] as const) {
      if (!nonEmpty(t[key])) errors.push(`glossary ${t.id}: ${key} is empty`);
    }
    if (!t.linkHref.startsWith("/")) errors.push(`glossary ${t.id}: linkHref must be a local path`);
  }
  return errors;
}

export function countByCenter(poses: Pose[]): Record<CenterId, number> {
  const out = {} as Record<CenterId, number>;
  for (const p of poses) {
    for (const ec of p.energyCenters) out[ec.center] = (out[ec.center] ?? 0) + 1;
  }
  return out;
}

const THEME_HONESTY = new Set(["modern", "mixed", "traditional-symbolic", "context-only"]);
const MEDITATION_HONESTY = new Set(["traditional-symbolic", "modern", "context-only"]);

// Practice themes: plain-word and obscure-query rules that expand to real
// library poses, sequences, and guided meditations. No new claims allowed.
export function validateThemes(
  poses: Pose[],
  sequences: PracticeSequence[],
  meditations: MeditationPractice[],
  themes: ThemeDef[],
): string[] {
  const errors: string[] = [];
  const poseIds = new Set(poses.map((p) => p.id));
  const seqIds = new Set(sequences.map((sq) => sq.id));
  const medIds = new Set(meditations.map((m) => m.id));
  const centerIds = new Set<string>(CENTERS.map((c) => c.id));
  const seen = new Set<string>();
  for (const t of themes) {
    const tag = t.id || "(missing id)";
    if (!nonEmpty(t.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id ?? "")) errors.push(`theme ${tag}: id is missing or not kebab-case`);
    if (seen.has(t.id)) errors.push(`theme ${tag}: duplicate id`);
    seen.add(t.id);
    if (!THEME_HONESTY.has(t.honesty)) errors.push(`theme ${tag}: invalid honesty "${t.honesty}"`);
    for (const key of ["label", "short", "description", "contextNote", "researchNote"] as const) {
      if (!nonEmpty(t[key])) errors.push(`theme ${tag}: ${key} is empty`);
    }
    if (!Array.isArray(t.keywords) || t.keywords.length === 0 || !t.keywords.every(nonEmpty)) {
      errors.push(`theme ${tag}: keywords must be a non-empty string array`);
    } else if (new Set(t.keywords.map((k) => k.toLowerCase())).size !== t.keywords.length) {
      errors.push(`theme ${tag}: duplicate keyword`);
    }
    if (!Array.isArray(t.aims) || t.aims.length === 0) {
      errors.push(`theme ${tag}: aims must be a non-empty array`);
    } else {
      for (const a of t.aims) if (!AIM_SET.has(a)) errors.push(`theme ${tag}: invalid aim "${a}"`);
    }
    if (t.centers !== undefined) {
      if (!Array.isArray(t.centers) || t.centers.length === 0) errors.push(`theme ${tag}: centers must be a non-empty array when present`);
      else for (const c of t.centers) if (!centerIds.has(c)) errors.push(`theme ${tag}: invalid center "${c}"`);
    }
    if (t.styles !== undefined) {
      if (!Array.isArray(t.styles) || t.styles.length === 0) errors.push(`theme ${tag}: styles must be a non-empty array when present`);
      else for (const st of t.styles) if (!STYLES.has(st)) errors.push(`theme ${tag}: invalid style "${st}"`);
    }
    if (!Array.isArray(t.posePool) || t.posePool.length === 0) {
      errors.push(`theme ${tag}: posePool needs at least one pose`);
    } else {
      const seenPoses = new Set<string>();
      for (const id of t.posePool) {
        if (!poseIds.has(id)) errors.push(`theme ${tag}: unknown pose "${id}"`);
        if (seenPoses.has(id)) errors.push(`theme ${tag}: duplicate pose "${id}"`);
        seenPoses.add(id);
      }
    }
    if (t.sequenceIds !== undefined) {
      if (!Array.isArray(t.sequenceIds) || t.sequenceIds.length === 0) errors.push(`theme ${tag}: sequenceIds must be a non-empty array when present`);
      else for (const id of t.sequenceIds) if (!seqIds.has(id)) errors.push(`theme ${tag}: unknown sequence "${id}"`);
    }
    if (!Array.isArray(t.meditationIds) || t.meditationIds.length === 0) {
      errors.push(`theme ${tag}: meditationIds needs at least one guided meditation`);
    } else {
      for (const id of t.meditationIds) if (!medIds.has(id)) errors.push(`theme ${tag}: unknown meditation "${id}"`);
    }
    if (t.gentleMeditationId !== undefined) {
      if (!medIds.has(t.gentleMeditationId)) {
        errors.push(`theme ${tag}: unknown gentleMeditationId "${t.gentleMeditationId}"`);
      } else if (Array.isArray(t.meditationIds) && !t.meditationIds.includes(t.gentleMeditationId)) {
        errors.push(`theme ${tag}: gentleMeditationId must be listed in meditationIds`);
      }
    }
  }
  return errors;
}

// Guided meditations: seated breath practices with stage scripts and honest limits.
export function validateMeditations(meditations: MeditationPractice[], themes: ThemeDef[]): string[] {
  const errors: string[] = [];
  const themeIds = new Set(themes.map((t) => t.id));
  const seen = new Set<string>();
  for (const m of meditations) {
    const tag = m.id || "(missing id)";
    if (!nonEmpty(m.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id ?? "")) errors.push(`meditation ${tag}: id is missing or not kebab-case`);
    if (seen.has(m.id)) errors.push(`meditation ${tag}: duplicate id`);
    seen.add(m.id);
    if (!MEDITATION_HONESTY.has(m.honesty)) errors.push(`meditation ${tag}: invalid honesty "${m.honesty}"`);
    for (const key of ["title", "short", "summary", "contextNote", "researchNote", "safetyNote"] as const) {
      if (!nonEmpty(m[key])) errors.push(`meditation ${tag}: ${key} is empty`);
    }
    if (!Array.isArray(m.sourceRefs) || m.sourceRefs.length === 0 || !m.sourceRefs.every(nonEmpty)) {
      errors.push(`meditation ${tag}: sourceRefs must be a non-empty string array`);
    }
    if (!(m.breath in MEDITATION_BREATHS)) errors.push(`meditation ${tag}: unknown breath pattern "${m.breath}"`);
    if (!MEDITATION_DURATIONS.includes(m.defaultMinutes)) errors.push(`meditation ${tag}: defaultMinutes must be one of ${MEDITATION_DURATIONS.join(", ")}`);
    if (!Array.isArray(m.themes) || m.themes.length === 0) {
      errors.push(`meditation ${tag}: themes must be a non-empty array`);
    } else {
      for (const t of m.themes) if (!themeIds.has(t)) errors.push(`meditation ${tag}: unknown theme "${t}"`);
    }
    if (!Array.isArray(m.aims) || m.aims.length === 0) {
      errors.push(`meditation ${tag}: aims must be a non-empty array`);
    } else {
      for (const a of m.aims) if (!AIM_SET.has(a)) errors.push(`meditation ${tag}: invalid aim "${a}"`);
    }
    if (!Array.isArray(m.stages) || m.stages.length < 2) {
      errors.push(`meditation ${tag}: needs at least 2 stages`);
    } else {
      let sum = 0;
      for (const st of m.stages) {
        if (!nonEmpty(st.name) || !nonEmpty(st.text)) errors.push(`meditation ${tag}: stage name and text must not be empty`);
        if (typeof st.share !== "number" || !(st.share > 0)) errors.push(`meditation ${tag}: stage share must be > 0`);
        sum += typeof st.share === "number" ? st.share : 0;
      }
      if (Math.abs(sum - 1) > 0.01) errors.push(`meditation ${tag}: stage shares must sum to 1 (got ${sum.toFixed(3)})`);
    }
  }
  // The theme-meditation link must agree in both directions: theme.meditationIds
  // and meditations.themes describe one relation.
  const themeById = new Map(themes.map((t) => [t.id, t]));
  const medById = new Map(meditations.map((m) => [m.id, m]));
  for (const t of themes) {
    for (const id of t.meditationIds ?? []) {
      const m = medById.get(id);
      if (m && !m.themes.includes(t.id)) {
        errors.push(`theme ${t.id}: meditation "${id}" must list "${t.id}" in its themes`);
      }
    }
  }
  for (const m of meditations) {
    for (const tid of m.themes ?? []) {
      const t = themeById.get(tid);
      if (t && !t.meditationIds.includes(m.id)) {
        errors.push(`meditation ${m.id}: theme "${tid}" must list "${m.id}" in its meditationIds`);
      }
    }
  }
  return errors;
}
