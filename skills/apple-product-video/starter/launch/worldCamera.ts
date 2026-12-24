/**
 * One camera over one world. The world is the phone screen in iOS points (393 x 852); anything placed with `toFrame`
 * stays glued to the UI while the camera moves, so an element can start as a full-screen hero, become a row
 * in the app, then leave the phone, without ever being a different element.
 */
import { CurveName, prog } from "./motion";
import { SCREEN_H, SCREEN_W } from "./Phone";

/** point (fx, fy) of the screen sits at the frame centre; s = px per point; rx/ry tilt the phone */
export type Shot = { fx: number; fy: number; s: number; rx?: number; ry?: number };
export type ShotKey = Shot & { f: number; ease?: CurveName };

/** Moves INTO a key use that key's curve. Zoom is interpolated in log space, so a push has constant feel. */
export const shotAt = (f: number, keys: ShotKey[]): Required<Shot> => {
  const full = (k: Shot) => ({ fx: k.fx, fy: k.fy, s: k.s, rx: k.rx ?? 0, ry: k.ry ?? 0 });
  if (f <= keys[0].f) return full(keys[0]);
  for (let i = 0; i < keys.length - 1; i++) {
    if (f >= keys[i + 1].f) continue;
    const a = full(keys[i]), b = full(keys[i + 1]);
    const p = prog(f, keys[i].f, keys[i + 1].f, keys[i + 1].ease ?? "travel");
    const s = a.s * Math.pow(b.s / a.s, p);
    // keep the pan consistent with the zoom: interpolate the focus by how far the zoom has travelled
    const q = Math.abs(b.s - a.s) < 0.01 ? p : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
    const m = (u: number, v: number, t: number) => u + (v - u) * t;
    return { fx: m(a.fx, b.fx, q), fy: m(a.fy, b.fy, q), s, rx: m(a.rx, b.rx, p), ry: m(a.ry, b.ry, p) };
  }
  return full(keys[keys.length - 1]);
};

/** props for <Phone> under this shot */
export const phoneFor = (c: Required<Shot>) => ({
  x: 960 + (SCREEN_W / 2 - c.fx) * c.s,
  y: 540 + (SCREEN_H / 2 - c.fy) * c.s,
  width: (c.s * SCREEN_W) / (1 - 2 * (0.013 + 0.03)),
  rotateX: c.rx,
  rotateY: c.ry,
});

/** screen point to frame px (exact when the phone is not tilted) */
export const toFrame = (c: Shot, x: number, y: number) => ({ x: 960 + (x - c.fx) * c.s, y: 540 + (y - c.fy) * c.s });
