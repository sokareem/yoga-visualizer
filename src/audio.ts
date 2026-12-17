// Gentle crystal singing-bowl cues for guided practice and breathwork.
// Sounds are synthesized with the Web Audio API, so no audio files are needed.
// Audio starts only after a user gesture (Start, Test chime, or turning sound on).

export type BowlCue =
  | "inhale"
  | "hold-in"
  | "exhale"
  | "hold-out"
  | "pose"
  | "pose-inhale"
  | "side-left"
  | "side-right"
  | "side-left-inhale"
  | "side-right-inhale"
  | "complete"
  | "test";

const STORAGE_KEY = "yoga-visualizer:sound-cues";

function loadSoundPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "off") return false;
    if (stored === "on") return true;
  } catch {
    // Storage can be blocked; default to sound on.
  }
  return true;
}

let ctx: AudioContext | null = null;
let soundOn = loadSoundPreference();

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a click or key press so the browser allows audio. */
export function unlockAudio(): void {
  getCtx();
}

export function setSoundEnabled(on: boolean): void {
  soundOn = on;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Storage can be blocked; the switch still works for this page.
  }
}

export function isSoundEnabled(): boolean {
  return soundOn;
}

interface BowlOptions {
  pan?: number;
  partials?: number;
}

// One soft singing-bowl strike: a fundamental with quiet upper partials and a
// slow decay. Kept low and gentle so cues never startle.
function strike(
  c: AudioContext,
  freq: number,
  start: number,
  duration: number,
  peak: number,
  pan = 0,
  opts: BowlOptions = {},
): void {
  const out = c.createGain();
  out.gain.value = 1;
  let dest: AudioNode = c.destination;
  if (typeof c.createStereoPanner === "function") {
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(c.destination);
    dest = p;
  }
  out.connect(dest);

  const partialCount = opts.partials ?? 3;
  const ratios = [1, 2.004, 3.012, 4.03];
  const levels = [1, 0.22, 0.09, 0.04];
  const decays = [1, 0.72, 0.52, 0.38];
  for (let i = 0; i < Math.min(partialCount, ratios.length); i++) {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * ratios[i], start);
    const g = c.createGain();
    const level = Math.max(0.0002, peak * levels[i]);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(level, start + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration * decays[i]);
    osc.connect(g);
    g.connect(out);
    osc.start(start);
    osc.stop(start + duration * decays[i] + 0.06);
  }

  // A very quiet detuned partner gives the bowl a slow, glassy shimmer.
  const shimmer = c.createOscillator();
  shimmer.type = "sine";
  shimmer.frequency.setValueAtTime(freq + 1.1, start);
  const sg = c.createGain();
  sg.gain.setValueAtTime(0.0001, start);
  sg.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.16), start + 0.03);
  sg.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  shimmer.connect(sg);
  sg.connect(out);
  shimmer.start(start);
  shimmer.stop(start + duration + 0.06);
}

function sidePan(side: "left" | "right"): number {
  return side === "left" ? -0.55 : 0.55;
}

/**
 * Play a cue. `pan` shifts phase bowls slightly left or right so a one-sided
 * pose also sounds like it is on the left or right side.
 */
export function playCue(cue: BowlCue, pan = 0): void {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.03;

  switch (cue) {
    case "inhale":
      // Bright, clear bowl: breathe in.
      strike(c, 587.33, t, 1.7, 0.15, pan);
      strike(c, 880, t + 0.02, 1.2, 0.045, pan, { partials: 2 });
      break;
    case "hold-in":
    case "hold-out":
      // Soft, short bowl: stay gently.
      strike(c, cue === "hold-in" ? 440 : 392, t, 1.05, 0.1, pan, { partials: 2 });
      break;
    case "exhale":
      // Lower, longer bowl: breathe out.
      strike(c, 329.63, t, 2.2, 0.14, pan);
      strike(c, 246.94, t + 0.02, 1.9, 0.045, pan, { partials: 2 });
      break;
    case "pose":
      // Double bell: move into the next pose.
      strike(c, 392, t, 2.0, 0.14, 0);
      strike(c, 587.33, t + 0.32, 2.0, 0.12, 0);
      break;
    case "pose-inhale":
      // Double bell, then a bright bowl for the first inhale.
      strike(c, 392, t, 2.0, 0.14, 0);
      strike(c, 587.33, t + 0.32, 2.0, 0.12, 0);
      strike(c, 587.33, t + 0.88, 1.7, 0.14, pan);
      break;
    case "side-left":
    case "side-right": {
      // Two-note chime, panned to the side to change to.
      const side = cue === "side-left" ? "left" : "right";
      const p = sidePan(side);
      const notes = side === "left" ? [523.25, 392] : [392, 523.25];
      strike(c, notes[0], t, 1.5, 0.13, p);
      strike(c, notes[1], t + 0.3, 1.7, 0.12, p);
      break;
    }
    case "side-left-inhale":
    case "side-right-inhale": {
      const side = cue === "side-left-inhale" ? "left" : "right";
      const p = sidePan(side);
      const notes = side === "left" ? [523.25, 392] : [392, 523.25];
      strike(c, notes[0], t, 1.5, 0.13, p);
      strike(c, notes[1], t + 0.3, 1.7, 0.12, p);
      strike(c, 587.33, t + 0.9, 1.7, 0.14, pan);
      break;
    }
    case "complete":
      // Three slow rising bowls: sequence complete.
      strike(c, 392, t, 2.2, 0.13, 0);
      strike(c, 523.25, t + 0.45, 2.2, 0.12, 0);
      strike(c, 659.25, t + 0.9, 2.4, 0.11, 0);
      break;
    case "test":
      strike(c, 523.25, t, 1.5, 0.13, 0);
      strike(c, 659.25, t + 0.25, 1.7, 0.12, 0);
      break;
  }
}
