// Optional spoken practice cues using the browser's built-in speech voice.
// No audio files, no network, and no voice is sent anywhere by the app.

export type VoiceTiming = "phase-start" | "phase-half" | "phase-1" | "pose-only";

export interface VoicePrefs {
  enabled: boolean;
  volume: number; // 0..1
  timing: VoiceTiming;
  rate: number; // 0.7..1.3
}

const STORAGE_KEY = "yoga-visualizer:voice-guide";

export const VOICE_DEFAULTS: VoicePrefs = {
  enabled: false,
  volume: 0.8,
  timing: "phase-start",
  rate: 1,
};

export function voiceTimingLabel(timing: VoiceTiming): string {
  switch (timing) {
    case "phase-half":
      return "Each breath phase, 0.5 s later";
    case "phase-1":
      return "Each breath phase, 1 s later";
    case "pose-only":
      return "Pose changes only";
    default:
      return "Each breath phase, at the start";
  }
}

export function voiceDelayMs(timing: VoiceTiming): number {
  if (timing === "phase-half") return 500;
  if (timing === "phase-1") return 1000;
  return 0;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

export function loadVoicePrefs(): VoicePrefs {
  const prefs: VoicePrefs = { ...VOICE_DEFAULTS };
  if (typeof window === "undefined") return prefs;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return prefs;
    const data = JSON.parse(raw) as Partial<VoicePrefs>;
    if (typeof data.enabled === "boolean") prefs.enabled = data.enabled;
    if (typeof data.volume === "number" && Number.isFinite(data.volume)) {
      prefs.volume = Math.min(1, Math.max(0, data.volume));
    }
    if (
      data.timing === "phase-start" ||
      data.timing === "phase-half" ||
      data.timing === "phase-1" ||
      data.timing === "pose-only"
    ) {
      prefs.timing = data.timing;
    }
    if (typeof data.rate === "number" && Number.isFinite(data.rate)) {
      prefs.rate = Math.min(1.3, Math.max(0.7, data.rate));
    }
  } catch {
    /* blocked storage keeps the defaults */
  }
  return prefs;
}

export function saveVoicePrefs(prefs: VoicePrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* blocked storage keeps the in-memory settings */
  }
}

export function cancelSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore speech errors */
  }
}

/**
 * Speak one short cue. Interrupts any older cue so the voice stays in step with
 * the breath. Returns false when speech is unavailable.
 */
export function speakText(text: string, prefs: Pick<VoicePrefs, "volume" | "rate">, interrupt = true): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  try {
    const utter = new window.SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.volume = Math.min(1, Math.max(0, prefs.volume));
    utter.rate = Math.min(1.3, Math.max(0.7, prefs.rate));
    if (interrupt) window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
