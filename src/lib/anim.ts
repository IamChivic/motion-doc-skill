import { Easing, interpolate, spring } from "remotion";
import { clamp } from "../theme";

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** interpolate() with the standard easing + clamped ends. */
export const tween = (
  frame: number,
  input: [number, number],
  output: [number, number],
  easing: (n: number) => number = ease,
) => interpolate(frame, input, output, { ...clamp, easing });

/** Springy entrance value 0 -> 1. */
export const pop = (
  frame: number,
  fps: number,
  delay = 0,
  config: { damping?: number; mass?: number; stiffness?: number } = {},
) =>
  spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, mass: 0.7, stiffness: 120, ...config },
    durationInFrames: 26,
  });

/** Deterministic PRNG so the map is identical on every render. */
export const walk = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
