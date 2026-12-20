# Third-party notices

This project includes or loads the following third-party code and model files.

## CardioCam (local rPPG engine)

- Source: https://github.com/adityachaturvedii/cardiocam (`web/src/lib/heartRate.ts`, `roi.ts`, `landmarkFilter.ts`, `signalProcessing.ts`, `browserSupport.ts`)
- Vendored files: `src/vendor/cardiocam/`
- License: Apache License 2.0. The repository's GitHub license metadata and its `LICENSE` file are Apache-2.0; its README currently says MIT. This project follows the LICENSE file. A copy is at `src/vendor/cardiocam/LICENSE` and `THIRD_PARTY_LICENSES/Apache-2.0.txt`.
- Changes: added an attribution header comment to each file. Signal-processing code is unchanged.
- What it does here: estimates heart rate and breathing rate from webcam frames in the browser. The page also draws cheek and forehead sampling regions from CardioCam's ROI definitions. It does not estimate HRV.
- Limits: rPPG is a wellness estimate, not a medical measurement or medical device. Lighting, motion, skin tone, and camera quality change accuracy.

## MediaPipe Tasks Vision and Face Landmarker model

- Package: `@mediapipe/tasks-vision` version 0.10.34 (Apache-2.0, Google LLC), installed from npm. A copy of the Apache License 2.0 text is at `THIRD_PARTY_LICENSES/Apache-2.0.txt`.
- Local files: `public/mediapipe/wasm/vision_wasm_internal.js`, `vision_wasm_internal.wasm`, `vision_wasm_nosimd_internal.js`, and `vision_wasm_nosimd_internal.wasm` are copied unmodified from the npm package's `wasm/` folder.
- Model: `public/models/face_landmarker.task`, downloaded unmodified from Google's official MediaPipe model storage:
  `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`
  (SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`).
- What it does here: finds face landmarks in the local video so CardioCam can sample cheek and forehead skin regions. Video stays in the browser tab and is not uploaded.

## fft.js

- Package: `fft.js` version 4.0.4 (MIT), installed from npm and used by the vendored CardioCam code for the FFT step.
- Source: https://github.com/indutny/fft.js
- License: MIT, Copyright Fedor Indutny, 2017. Full text is at `THIRD_PARTY_LICENSES/fft.js-MIT.txt`.

## License texts

- `THIRD_PARTY_LICENSES/Apache-2.0.txt`: Apache License 2.0 text (applies to CardioCam and MediaPipe Tasks Vision).
- `THIRD_PARTY_LICENSES/fft.js-MIT.txt`: MIT license text for fft.js.
- `src/vendor/cardiocam/LICENSE`: CardioCam's license file, kept beside the vendored code.

## Research references

See `src/data/sources.ts`, `RESEARCH.md`, and `public/data/vitals.json` for method references (rPPG POS/CHROM/green methods, HRV measurement standards, slow breathing, and yoga adverse events). These are references for the measurable layer, not claims that any vital measures an energy center.
