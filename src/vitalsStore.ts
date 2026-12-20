// Local-only storage helpers for Vitals check. Nothing leaves the browser.

import {
  VITALS_HISTORY_LIMIT,
  VITALS_HISTORY_STORAGE_KEY,
  VITALS_PENDING_STORAGE_KEY,
  isVitalsSessionRecord,
  parsePendingSession,
  type PendingVitalsSession,
  type VitalsSessionRecord,
} from "./vitalsLogic";

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const s = window.localStorage;
    const probe = "__yoga_vitals_probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function loadSessions(): VitalsSessionRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(VITALS_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isVitalsSessionRecord).slice(0, VITALS_HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function appendSession(record: VitalsSessionRecord): { ok: boolean; sessions: VitalsSessionRecord[] } {
  const existing = loadSessions();
  const sessions = [record, ...existing].slice(0, VITALS_HISTORY_LIMIT);
  const storage = getStorage();
  if (!storage) return { ok: false, sessions };
  try {
    storage.setItem(VITALS_HISTORY_STORAGE_KEY, JSON.stringify(sessions));
    return { ok: true, sessions };
  } catch {
    return { ok: false, sessions };
  }
}

export function clearSessions(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.removeItem(VITALS_HISTORY_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadPending(): PendingVitalsSession | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(VITALS_PENDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = parsePendingSession(raw);
    if (!parsed) {
      // Drop malformed or outdated pending data instead of restoring it.
      storage.removeItem(VITALS_PENDING_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePending(pending: PendingVitalsSession): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(VITALS_PENDING_STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Storage can be full or blocked. The in-memory session still works.
  }
}

export function clearPending(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(VITALS_PENDING_STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    // Fall through.
  }
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
