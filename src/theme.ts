/**
 * Fixed design tokens. This is the style contract: a new script changes copy
 * and timing only, never these values. `style/style.json` documents the same
 * tokens for the non-Remotion parts of the pipeline (captions, FFmpeg grade).
 */
export const FPS = 24;
export const WIDTH = 1080;
export const HEIGHT = 1080;

/** Colours sampled from the reference reel's per-shot readings. */
export const C = {
  desktopGround: "#00244f",
  desktopDeep: "#050a12",
  desktopMid: "#103060",
  desktopPanel: "#283e64",
  desktopLilac: "#4e4c76",
  desktopTeal: "#395969",

  mapMint: "#d7f7e2",
  mapMintDeep: "#b9d8cf",
  mapRoad: "#ffffff",
  mapWater: "#9fe3f2",
  mapPark: "#c8efd6",
  mapInk: "#13171a",

  mapPlum: "#2b0f2e",
  mapPlumDeep: "#1b0a20",
  mapPlumRoad: "#7c3a6a",
  mapPlumWater: "#3b1638",
  lime: "#7be05a",

  cardsGround: "#dcedbc",
  paper: "#efeee4",
  paperInk: "#14130f",

  darkGround: "#0c0e12",
  night: "#08090c",
  warm: "#f2c98a",

  ink: "#0f1114",
  white: "#ffffff",
} as const;

export const FONTS = {
  ui: "Inter, system-ui, sans-serif",
  display: '"Space Grotesk", Inter, sans-serif',
  serif: '"Playfair Display", Georgia, serif',
  mono: '"IBM Plex Mono", monospace',
} as const;

/**
 * Animation principles, kept in one place so every scene moves the same way.
 * - entrances are springs, 26 frames, slight overshoot, never linear
 * - camera moves are eased push/pull, 1.02x-1.18x, never a zoom "snap"
 * - cuts are hard, on a beat grid; nothing cross-fades except the final fade
 */
export const MOTION = {
  enter: { damping: 14, mass: 0.7, stiffness: 120 },
  enterSoft: { damping: 16, mass: 0.8, stiffness: 110 },
  enterFrames: 26,
  ease: [0.22, 1, 0.36, 1] as const,
  pushIn: [1.0, 1.18] as const,
  pullOut: [1.3, 1.02] as const,
  driftPx: 36,
  ringSweep: 0.8,
  /** minimum time a desktop step can be on screen */
  minStepFrames: 14,
} as const;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
