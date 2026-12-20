// Local webcam vital-sign capture for the Vitals check page.
// Uses CardioCam's vendored rPPG engine (Apache-2.0) with MediaPipe Face
// Landmarker loaded from this site's own /mediapipe/wasm and /models files.
// Video stays in this tab; nothing is uploaded. Heart rate and breathing rate
// are wellness estimates. HRV is not estimated from the webcam.

import { FaceLandmarker, FilesetResolver, type NormalizedLandmark } from "@mediapipe/tasks-vision";
import { HeartRateEstimator } from "./vendor/cardiocam/heartRate";
import { LandmarkFilter } from "./vendor/cardiocam/landmarkFilter";
import {
  FOREHEAD_RING,
  LEFT_CHEEK_RING,
  RIGHT_CHEEK_RING,
  sampleCheekRgb,
} from "./vendor/cardiocam/roi";
import { checkBrowserSupport } from "./vendor/cardiocam/browserSupport";

export const CAMERA_TARGET_MS = 30_000;
export const CAMERA_MAX_MS = 45_000;
export const CAMERA_NO_FACE_LIMIT_MS = 12_000;

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/models/face_landmarker.task";

export type VitalsCameraPhase = "idle" | "loading" | "requesting" | "measuring" | "done" | "error";

export interface VitalsCameraReading {
  heartRate: number;
  breathingRate: number | null;
  quality: "good" | "fair";
  snr: number;
  elapsedMs: number;
}

export interface VitalsCameraStatus {
  phase: VitalsCameraPhase;
  message: string;
  elapsedMs: number;
  targetMs: number;
  maxMs: number;
  faceDetected: boolean;
  liveHeartRate: number | null;
  liveBreathingRate: number | null;
  qualityLabel: "Waiting for signal" | "Signal forming" | "Stable estimate" | "";
}

export interface VitalsCameraOptions {
  video: HTMLVideoElement;
  overlay: HTMLCanvasElement;
  onStatus: (status: VitalsCameraStatus) => void;
  onComplete: (reading: VitalsCameraReading) => void;
  onError: (message: string) => void;
}

export interface VitalsCameraController {
  stop: () => void;
  isRunning: () => boolean;
}

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

async function createLandmarker(): Promise<FaceLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
  const common = {
    runningMode: "VIDEO" as const,
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false,
  };
  try {
    return await FaceLandmarker.createFromOptions(vision, {
      ...common,
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: "GPU" },
    });
  } catch {
    // Some browsers or machines cannot use the GPU delegate. Try the local
    // CPU delegate before giving up.
    return await FaceLandmarker.createFromOptions(vision, {
      ...common,
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: "CPU" },
    });
  }
}

function loadLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = createLandmarker().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

function waitForVideoReady(video: HTMLVideoElement, timeoutMs = 6000): Promise<void> {
  if (video.readyState >= 2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      video.removeEventListener("loadeddata", onLoaded);
      reject(new Error("video-timeout"));
    }, timeoutMs);
    const onLoaded = () => {
      window.clearTimeout(timer);
      resolve();
    };
    video.addEventListener("loadeddata", onLoaded, { once: true });
  });
}

function drawRing(
  ctx: CanvasRenderingContext2D,
  indices: number[],
  lm: NormalizedLandmark[],
  w: number,
  h: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < indices.length; i++) {
    const p = lm[indices[i]];
    if (!p) continue;
    const x = p.x * w;
    const y = p.y * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(20, 184, 166, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(15, 118, 110, 0.95)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawOverlay(ctx: CanvasRenderingContext2D, lm: NormalizedLandmark[], w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  if (lm.length < 468) return;
  drawRing(ctx, LEFT_CHEEK_RING, lm, w, h);
  drawRing(ctx, RIGHT_CHEEK_RING, lm, w, h);
  drawRing(ctx, FOREHEAD_RING, lm, w, h);
}

function clearOverlay(ctx: CanvasRenderingContext2D | null, w: number, h: number): void {
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);
}

function cameraErrorMessage(err: unknown): string {
  const name = (err as { name?: string } | null)?.name ?? "";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
    return "Camera permission was denied. Allow camera access in your browser's site settings and try again, or enter the numbers by hand.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
    return "No usable camera was found. Connect a webcam and try again, or enter the numbers by hand.";
  }
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
    return "The camera is busy or could not start. Close other apps that use the camera and try again, or enter the numbers by hand.";
  }
  return "The camera check could not start. Allow camera access and try again, or enter the numbers by hand.";
}

export function startVitalsCamera(opts: VitalsCameraOptions): VitalsCameraController {
  const { video, overlay } = opts;
  const overlayCtx = overlay.getContext("2d");
  let cancelled = false;
  let finished = false;
  let rafId = 0;
  let stream: MediaStream | null = null;
  let startedAt = 0;
  let onVisibility: (() => void) | null = null;

  const status: VitalsCameraStatus = {
    phase: "loading",
    message: "Loading the local face tracker…",
    elapsedMs: 0,
    targetMs: CAMERA_TARGET_MS,
    maxMs: CAMERA_MAX_MS,
    faceDetected: false,
    liveHeartRate: null,
    liveBreathingRate: null,
    qualityLabel: "",
  };
  let lastEmit = 0;

  const emit = (partial: Partial<VitalsCameraStatus>, force = false): void => {
    const now = performance.now();
    if (!force && now - lastEmit < 120 && partial.phase === status.phase) return;
    lastEmit = now;
    Object.assign(status, partial);
    opts.onStatus({ ...status });
  };

  const releaseMedia = (): void => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (onVisibility) {
      document.removeEventListener("visibilitychange", onVisibility);
      onVisibility = null;
    }
    if (stream) {
      for (const track of stream.getTracks()) track.stop();
      stream = null;
    }
    try {
      video.pause();
    } catch {
      // Ignore pause errors.
    }
    if (video.srcObject) video.srcObject = null;
    clearOverlay(overlayCtx, overlay.width, overlay.height);
  };

  const fail = (message: string): void => {
    if (cancelled || finished) return;
    finished = true;
    releaseMedia();
    emit({ phase: "error", message, faceDetected: false }, true);
    opts.onError(message);
  };

  const complete = (reading: VitalsCameraReading): void => {
    if (cancelled || finished) return;
    finished = true;
    releaseMedia();
    emit(
      {
        phase: "done",
        message: "Reading ready. Heart rate and any stable breathing rate were filled into the form.",
        faceDetected: false,
        elapsedMs: reading.elapsedMs,
        liveHeartRate: reading.heartRate,
        liveBreathingRate: reading.breathingRate,
        qualityLabel: reading.quality === "good" ? "Stable estimate" : "Signal forming",
      },
      true,
    );
    opts.onComplete(reading);
  };

  const cancel = (): void => {
    if (finished) return;
    cancelled = true;
    finished = true;
    releaseMedia();
    emit(
      {
        phase: "idle",
        message: "Camera check stopped. Nothing was saved.",
        faceDetected: false,
        liveHeartRate: null,
        liveBreathingRate: null,
        qualityLabel: "",
        elapsedMs: 0,
      },
      true,
    );
  };

  void (async () => {
    try {
      onVisibility = () => {
        if (!finished && document.hidden) {
          fail("The tab was hidden, so the camera check stopped. Keep this page visible and try again, or enter numbers by hand.");
        }
      };
      document.addEventListener("visibilitychange", onVisibility);
      if (document.hidden) {
        fail("The tab is hidden, so the camera check cannot run. Keep this page visible and try again, or enter numbers by hand.");
        return;
      }

      const support = checkBrowserSupport();
      if (!support.ok) {
        const missing = support.missing.join(", ");
        fail(
          support.missing.includes("Camera API (getUserMedia)")
            ? "This browser does not offer camera access here. Use a current browser over HTTPS or localhost, or enter the numbers by hand."
            : `This browser is missing ${missing}, which the local face tracker needs. Try a current browser, or enter the numbers by hand.`,
        );
        return;
      }

      emit({ phase: "loading", message: "Loading the local face tracker…" }, true);
      let landmarker: FaceLandmarker;
      try {
        landmarker = await loadLandmarker();
      } catch {
        fail(
          "The local face tracker could not load. Reload the page and try again, or enter numbers by hand. No video was uploaded.",
        );
        return;
      }
      if (cancelled) return;

      emit({ phase: "requesting", message: "Requesting camera access…" }, true);
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (err) {
        fail(cameraErrorMessage(err));
        return;
      }
      if (cancelled) {
        releaseMedia();
        return;
      }

      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      try {
        await video.play();
        await waitForVideoReady(video);
      } catch {
        fail("The camera preview could not start. Try again, or enter the numbers by hand.");
        return;
      }
      if (cancelled) {
        releaseMedia();
        return;
      }

      const videoWidth = video.videoWidth || 640;
      const videoHeight = video.videoHeight || 480;
      const analysisWidth = Math.min(videoWidth, 960);
      const analysisHeight = Math.round((videoHeight * analysisWidth) / videoWidth);
      const analysis = document.createElement("canvas");
      analysis.width = analysisWidth;
      analysis.height = analysisHeight;
      const analysisCtx = analysis.getContext("2d", { willReadFrequently: true });
      if (!analysisCtx || !overlayCtx) {
        fail("This browser could not prepare the local video canvas. Try a current browser or enter the numbers by hand.");
        return;
      }
      overlay.width = videoWidth;
      overlay.height = videoHeight;

      const estimator = new HeartRateEstimator("POS");
      const landmarkFilter = new LandmarkFilter();
      let lastState = estimator.getState();
      let faceSeen = false;
      let sampleSeen = false;
      let lastSampleAt = 0;
      let detectErrors = 0;

      startedAt = performance.now();
      emit({ phase: "measuring", message: "Hold still. Finding your face…", elapsedMs: 0 }, true);

      const loop = (): void => {
        if (cancelled || finished) return;
        rafId = requestAnimationFrame(loop);
        const now = performance.now();
        const elapsed = now - startedAt;

        if (video.readyState >= 2) {
          let landmarks: NormalizedLandmark[] | null = null;
          try {
            const result = landmarker.detectForVideo(video, now);
            const face = result.faceLandmarks && result.faceLandmarks[0];
            if (face && face.length >= 468) {
              const stabilized = landmarkFilter.stabilize(face as NormalizedLandmark[], now);
              landmarks = stabilized;
              detectErrors = 0;
            }
          } catch {
            detectErrors += 1;
            if (detectErrors > 20) {
              fail("The face tracker stopped responding. Reload the page and try again, or enter the numbers by hand.");
              return;
            }
          }

          if (landmarks) {
            faceSeen = true;
            drawOverlay(overlayCtx as CanvasRenderingContext2D, landmarks, overlay.width, overlay.height);
            analysisCtx.drawImage(video, 0, 0, analysisWidth, analysisHeight);
            const sample = sampleCheekRgb(landmarks, analysisCtx, analysisWidth, analysisHeight);
            if (sample) {
              sampleSeen = true;
              lastSampleAt = now;
              lastState = estimator.pushRegional(sample, now / 1000);
            }
          } else {
            clearOverlay(overlayCtx, overlay.width, overlay.height);
          }
        }

        const sinceSample = now - lastSampleAt;
        const freshSample = sampleSeen && sinceSample < 1000;
        const faceDetected = sampleSeen && sinceSample < 1500;
        const liveHeartRate =
          freshSample && lastState.valid && lastState.stableReadable && lastState.stableBpm > 0
            ? Math.round(lastState.stableBpm)
            : null;
        const liveBreathingRate =
          freshSample && lastState.rrValid && lastState.rr >= 4 && lastState.rr <= 40 ? Math.round(lastState.rr) : null;

        // Stop early if no face has been found at all.
        if (!faceSeen && elapsed >= CAMERA_NO_FACE_LIMIT_MS) {
          fail(
            "No face was found in 12 seconds. Sit in even front light with your face centered and uncovered, then try again. You can also enter numbers by hand.",
          );
          return;
        }

        let message = "Hold still. Finding your face…";
        let qualityLabel: VitalsCameraStatus["qualityLabel"] = "Waiting for signal";
        if (!faceSeen) {
          message = "No face found yet. Sit in even front light and center your face in the frame.";
        } else if (!faceDetected) {
          message = "Face lost. Keep your face centered and uncovered in even light.";
        } else if (!lastState.valid) {
          qualityLabel = "Signal forming";
          message =
            lastState.warmup < 1
              ? "Hold still. Warming up the pulse estimate…"
              : "Hold still and breathe normally. Finding a steady pulse signal…";
        } else if (!lastState.stableReadable) {
          qualityLabel = "Signal forming";
          message = "Pulse found. Let the estimate settle for a moment…";
        } else {
          qualityLabel = "Stable estimate";
          message =
            elapsed < CAMERA_TARGET_MS
              ? `Pulse estimate is settling. Keep still for about ${Math.max(0, Math.ceil((CAMERA_TARGET_MS - elapsed) / 1000))} more seconds.`
              : "Finishing the reading…";
        }
        if (elapsed >= CAMERA_TARGET_MS && faceSeen && !(lastState.valid && lastState.stableReadable)) {
          message = "Signal is not stable yet. Hold still in even light; the check stops at 45 seconds.";
        }

        emit({
          phase: "measuring",
          message,
          elapsedMs: Math.min(elapsed, CAMERA_MAX_MS),
          faceDetected,
          liveHeartRate,
          liveBreathingRate,
          qualityLabel,
        });

        const hasHeartEstimate =
          freshSample &&
          lastState.valid &&
          lastState.stableReadable &&
          lastState.stableBpm >= 30 &&
          lastState.stableBpm <= 220;
        const buildReading = (quality: "good" | "fair", atElapsed: number): VitalsCameraReading => ({
          heartRate: Math.round(lastState.stableBpm),
          breathingRate: freshSample ? liveBreathingRate : null,
          quality,
          snr: Math.round(lastState.snr * 10) / 10,
          elapsedMs: Math.round(atElapsed),
        });
        if (elapsed >= CAMERA_TARGET_MS && hasHeartEstimate) {
          complete(buildReading(lastState.snr >= 4 ? "good" : "fair", elapsed));
          return;
        }
        if (elapsed >= CAMERA_MAX_MS) {
          if (hasHeartEstimate) {
            complete(buildReading("fair", elapsed));
          } else {
            fail(
              "No stable pulse signal was found in 45 seconds. Sit still in even front light, bring your face closer, and try again, or enter numbers by hand.",
            );
          }
        }
      };
      rafId = requestAnimationFrame(loop);
    } catch {
      fail("The camera check could not start. Reload the page and try again, or enter numbers by hand.");
    }
  })();

  return {
    stop: cancel,
    isRunning: () => !cancelled && !finished,
  };
}
