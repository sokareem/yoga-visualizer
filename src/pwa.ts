// Offline app support: service worker registration, home-screen install prompt,
// and small honest status text. The service worker is generated at build time
// with a list of the built files, so it never holds stale hashed asset names.

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type SwState = "checking" | "ready" | "unsupported" | "error";

let swState: SwState = "checking";
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installAccepted = false;
let installed = false;
let started = false;

function offlineReadyText(): string {
  if (!navigator.onLine) {
    return swState === "ready"
      ? "You are offline. Saved practice pages and pose images still work."
      : "You are offline. Reconnect once to save the practice pages.";
  }
  if (swState === "ready") return "Offline ready: practice pages, lesson sheets, and pose images are saved on this device.";
  if (swState === "error") return "Offline saving did not start. Reload the page once to try again.";
  if (swState === "unsupported") return "This browser does not support offline saving. Practice pages still need a network.";
  return "Offline support: checking and saving practice pages…";
}

export function refreshPwaUi(): void {
  const status = document.getElementById("pp-offline-status");
  if (status && status.textContent !== offlineReadyText()) status.textContent = offlineReadyText();
  const btn = document.getElementById("pp-install") as HTMLButtonElement | null;
  const canInstall = !!deferredPrompt && !installed && !installAccepted;
  if (btn) btn.hidden = !canInstall;
  const note = document.getElementById("pp-install-note");
  if (note) {
    note.hidden = false;
    note.textContent = installed
      ? "Installed. Open Yoga Visualizer from your home screen or app list."
      : "Install for home-screen and offline practice. On iPhone or iPad, use Share → Add to Home Screen.";
  }
}

function watchServiceWorker(): void {
  if (!("serviceWorker" in navigator)) {
    swState = "unsupported";
    refreshPwaUi();
    return;
  }
  navigator.serviceWorker
    .register("/sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      swState = "ready";
      refreshPwaUi();
    })
    .catch(() => {
      swState = "error";
      refreshPwaUi();
    });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swState !== "unsupported") {
      swState = "ready";
      refreshPwaUi();
    }
  });
}

/** Call once after the app shell exists. Safe to call again. */
export function initPwa(): void {
  if (started) {
    refreshPwaUi();
    return;
  }
  started = true;
  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredPrompt = ev as BeforeInstallPromptEvent;
    refreshPwaUi();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    refreshPwaUi();
  });
  window.addEventListener("online", refreshPwaUi);
  window.addEventListener("offline", refreshPwaUi);
  document.addEventListener("click", (ev) => {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>("#pp-install");
    if (!target || !deferredPrompt) return;
    const prompt = deferredPrompt;
    target.disabled = true;
    void prompt
      .prompt()
      .then(() => prompt.userChoice)
      .then((choice) => {
        if (choice?.outcome === "accepted") installAccepted = true;
        deferredPrompt = null;
        target.disabled = false;
        refreshPwaUi();
      })
      .catch(() => {
        target.disabled = false;
        refreshPwaUi();
      });
  });
  watchServiceWorker();
  refreshPwaUi();
}
