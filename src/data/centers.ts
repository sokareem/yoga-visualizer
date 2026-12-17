import type { CenterDef } from "./types";

// Seven centers, ordered from the base of the spine to the crown.
// Hues are a design choice; names are traditional.
export const CENTERS: CenterDef[] = [
  { id: "muladhara", english: "Root", sanskrit: "Muladhara", hue: 0, spineAnchor: 0.08 },
  { id: "svadhisthana", english: "Sacral", sanskrit: "Svadhisthana", hue: 28, spineAnchor: 0.22 },
  { id: "manipura", english: "Solar Plexus", sanskrit: "Manipura", hue: 48, spineAnchor: 0.36 },
  { id: "anahata", english: "Heart", sanskrit: "Anahata", hue: 130, spineAnchor: 0.52 },
  { id: "vishuddha", english: "Throat", sanskrit: "Vishuddha", hue: 200, spineAnchor: 0.68 },
  { id: "ajna", english: "Third Eye", sanskrit: "Ajna", hue: 250, spineAnchor: 0.82 },
  { id: "sahasrara", english: "Crown", sanskrit: "Sahasrara", hue: 285, spineAnchor: 0.95 },
];
