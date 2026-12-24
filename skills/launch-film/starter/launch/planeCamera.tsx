/**
 * Camera for flat UI: lay a screen out in its own points (393x852) and put it on the canvas with one 3x3 matrix.
 * Real perspective, one sharp layout, and every child (a card that lifts off, a chip that lands) stays glued to it.
 *
 *   const m = poseMat(cam(f));                                // your own camera, from keys
 *   const m = track.m[f - track.start];                        // or measured on a reference: scripts/forensics/track-plane.py
 *   <PlaneCamera m={m} w={393} h={852}>…</PlaneCamera>
 */
import React from "react";

export type Key = [frame: number, value: number];
/** Smooth curve through keys, no overshoot, never stops at a key in the middle. Starts at speed (good after a cut), lands at rest. */
export const keys = (k: Key[]) => {
  const n = k.length, h: number[] = [], d: number[] = [], m = new Array<number>(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(k[i + 1][0] - k[i][0]); d.push((k[i + 1][1] - k[i][1]) / h[i]); }
  for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
  m[0] = n > 1 ? d[0] : 0;
  return (f: number) => {
    if (n === 1 || f <= k[0][0]) return k[0][1];
    if (f >= k[n - 1][0]) return k[n - 1][1];
    let i = 0;
    while (f > k[i + 1][0]) i++;
    const t = (f - k[i][0]) / h[i], u = t * t, v = u * t;
    return (2 * v - 3 * u + 1) * k[i][1] + (v - 2 * u + t) * h[i] * m[i] + (3 * u - 2 * v) * k[i + 1][1] + (v - u) * h[i] * m[i + 1];
  };
};

/** ax, ay = the point of the plane the camera looks at; x, y = where that point sits on the canvas; s = px per point; angles in degrees */
export type Pose = { ax: number; ay: number; x: number; y: number; s: number; rx: number; ry: number; rz: number };
/** keyed camera: only write the fields that change; every field gets its own curve */
export const poseKeys = (base: Pose, k: [frame: number, pose: Partial<Pose>][]) => {
  const names = Object.keys(base) as (keyof Pose)[];
  const fn = names.map((n) => { const q = k.filter(([, p]) => p[n] !== undefined).map(([f, p]) => [f, p[n]] as Key); return q.length ? keys(q) : () => base[n]; });
  return (f: number) => Object.fromEntries(names.map((n, i) => [n, fn[i](f)])) as Pose;
};
export const poseMat = (p: Pose, dist = 2600): number[] => {
  const r = Math.PI / 180, [a, b, c] = [p.rx * r, p.ry * r, p.rz * r], [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  const xu = p.s * (cc * cb - sc * sa * sb), xv = -p.s * sc * ca, yu = p.s * (sc * cb + cc * sa * sb), yv = p.s * cc * ca, zu = -p.s * ca * sb, zv = p.s * sa;
  const g = -zu / dist, h = -zv / dist, A = xu + p.x * g, B = xv + p.x * h, D = yu + p.y * g, E = yv + p.y * h, w = 1 - g * p.ax - h * p.ay;
  return [A, B, p.x - A * p.ax - B * p.ay, D, E, p.y - D * p.ax - E * p.ay, g, h, w].map((v) => v / w);
};
/** where a point of the plane lands on the canvas */
export const project = (m: number[], u: number, v: number): [number, number] => { const w = m[6] * u + m[7] * v + m[8]; return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w]; };

/** `sharp` = layout zoom. Chrome rasterises text before the 3D transform: keep it above the closest px-per-point of the shot. */
export const PlaneCamera: React.FC<{ m: number[]; w: number; h: number; sharp?: number; children?: React.ReactNode }> = ({ m, w, h, sharp = 4, children }) => {
  const k = sharp;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w * k, height: h * k, transformOrigin: "0 0", transform: `matrix3d(${[m[0] / k, m[3] / k, 0, m[6] / k, m[1] / k, m[4] / k, 0, m[7] / k, 0, 0, 1, 0, m[2], m[5], 0, m[8]].join(",")})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, zoom: k }}>{children}</div>
    </div>
  );
};
