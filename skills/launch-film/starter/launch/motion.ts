import { Easing, interpolate } from "remotion";

/**
 * MEASURED speed-graph curves — fitted (RMSE < 0.001) by tracking the four
 * white dots frame-by-frame in @leomeethewoo's After Effects Speed Graph
 * reference (main_05, 1300x500 @ 30fps) with scripts/track-easing.py.
 *
 *   panel TL  bell, ~33% influence both sides        -> soft
 *   panel TR  needle spike, 100% influence both      -> whip
 *   panel BL  late peak (ease-in 100%, out ~33%)     -> accelerate (exit / leave frame)
 *   panel BR  early peak (out 100%)                  -> settle   (arrivals, the default)
 *
 * In the reference all four moves last 1.73–1.93s for the same distance:
 * the "expensive" look comes from the velocity SHAPE, not from speed.
 */
export const CURVE = {
  soft: [0.34, 0, 0.66, 1],
  whip: [1, 0, 0, 1],
  accelerate: [0.99, 0, 0.67, 1],
  settle: [0.04, 0, 0, 1],
  // Not measured: whip spends most of a move in one or two frames, so frame-wide moves strobe. Same idea, visible travel.
  travel: [0.76, 0, 0.24, 1],
  // Derived for UI micro-motion (iOS-like): fast attack, long tail.
  ui: [0.2, 0.8, 0.2, 1],
} as const;

export type CurveName = keyof typeof CURVE;

const fns = Object.fromEntries(
  Object.entries(CURVE).map(([k, v]) => [k, Easing.bezier(v[0], v[1], v[2], v[3])]),
) as Record<CurveName, (t: number) => number>;

export const ease = (name: CurveName) => fns[name];

/** progress 0..1 between frames a..b with a measured curve */
export const prog = (frame: number, a: number, b: number, curve: CurveName = "settle") =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: fns[curve],
  });

/** map frame a..b to values v0..v1 with a measured curve */
export const tween = (
  frame: number,
  a: number,
  b: number,
  v0: number,
  v1: number,
  curve: CurveName = "settle",
) => v0 + (v1 - v0) * prog(frame, a, b, curve);

/**
 * Velocity (units / frame) of a tween at `frame` — feed into directional
 * motion blur so blur is physically coupled to speed instead of a constant.
 */
export const tweenVelocity = (
  frame: number,
  a: number,
  b: number,
  v0: number,
  v1: number,
  curve: CurveName = "settle",
) => tween(frame + 0.5, a, b, v0, v1, curve) - tween(frame - 0.5, a, b, v0, v1, curve);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
