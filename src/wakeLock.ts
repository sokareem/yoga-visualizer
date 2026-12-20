// Screen wake lock for guided practice. The screen stays on only while the
// breath timer is running. If the browser refuses or does not support it, the
// app says so plainly; practice still works with a normal screen timeout.

export type WakeLockStatus = "idle" | "active" | "unsupported" | "denied";

let sentinel: WakeLockSentinel | null = null;
let wanted = false;
let status: WakeLockStatus = "idle";
let notify: ((s: WakeLockStatus) => void) | null = null;
let visibilityBound = false;

function setStatus(next: WakeLockStatus): void {
  status = next;
  notify?.(status);
}

function supported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof window !== "undefined" &&
    "wakeLock" in navigator &&
    !!navigator.wakeLock &&
    typeof navigator.wakeLock.request === "function"
  );
}

export function isWakeLockSupported(): boolean {
  return supported();
}

export function getWakeLockStatus(): WakeLockStatus {
  return supported() ? status : "unsupported";
}

export function wakeLockNote(s: WakeLockStatus = getWakeLockStatus()): string {
  switch (s) {
    case "active":
      return "Screen stays on while the timer runs.";
    case "denied":
      return "The browser did not allow the screen to stay on. Check site permissions or battery saver.";
    case "unsupported":
      return "This browser cannot keep the screen on. Set a longer screen timeout if you need it.";
    default:
      return "Screen wake lock: starts with the timer and stops on pause or exit.";
  }
}

async function acquire(): Promise<void> {
  if (!supported()) {
    setStatus("unsupported");
    return;
  }
  if (!wanted || sentinel) return;
  try {
    const next = await navigator.wakeLock.request("screen");
    if (!wanted) {
      try {
        await next.release();
      } catch {
        /* ignore */
      }
      return;
    }
    sentinel = next;
    setStatus("active");
    next.addEventListener("release", () => {
      if (sentinel !== next) return;
      sentinel = null;
      if (wanted && document.visibilityState === "visible") {
        void acquire();
      } else {
        setStatus(wanted ? "idle" : "idle");
      }
    });
  } catch {
    sentinel = null;
    setStatus("denied");
  }
}

async function release(): Promise<void> {
  const current = sentinel;
  sentinel = null;
  if (current) {
    try {
      await current.release();
    } catch {
      /* ignore */
    }
  }
  setStatus(supported() ? "idle" : "unsupported");
}

function bindVisibility(): void {
  if (visibilityBound || typeof document === "undefined") return;
  visibilityBound = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && wanted && !sentinel) void acquire();
  });
}

/** Ask for or release the screen wake lock. The callback receives status changes. */
export function setWakeLock(on: boolean, onChange?: (s: WakeLockStatus) => void): void {
  if (onChange) notify = onChange;
  bindVisibility();
  wanted = on;
  if (!supported()) {
    setStatus("unsupported");
    return;
  }
  if (on) void acquire();
  else void release();
}
