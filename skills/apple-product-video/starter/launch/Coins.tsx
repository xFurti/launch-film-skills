/**
 * CoinBurst: real 3D coins (thickness, lit rim, engraved mark) shoot up from below the frame, hang tumbling around a point, then
 * are pulled into it one after another. For "money goes into the app". Drawn on a canvas: no Blender, no image files.
 * `Coin` paints one disc if you want your own choreography. Marks: your own path (100x100 box) or a short text such as a currency sign.
 */
import React from "react";
import { random } from "remotion";
import { canvasFont, FrameCanvas, hexRgb, mixHex, ramp } from "./glyphs";
import { clamp01, mix } from "./motion";

export type CoinMark = { path: string; stroke?: number } | { text: string };
/** hi = lit side of the face, mid = the metal, lo = shadow side of the rim, mark = the engraving */
export type CoinColors = { hi: string; mid: string; lo: string; mark: string };
/** coins in the brand's own metal. Gold (hi "#FFD27A") only suits warm brands: on blue or green it turns grey */
export const brandCoin = (b: { accent: string; accentHi: string; accentLo: string }): CoinColors => ({ hi: mixHex(b.accentHi, "#ffffff", 0.5), mid: mixHex(b.accentHi, b.accent, 0.4), lo: b.accentLo, mark: "#FFFFFF" });
type Mat = number[];
const THICK = 0.11, LIGHT = [-0.42, -0.72, 0.55];
/** tilt by `a` degrees about an axis lying in the picture at `axis` degrees, after turning the coin in its own plane by `turn` */
export const coinMat = (axis: number, a: number, turn: number): Mat => {
  const q = Math.PI / 180, x = Math.cos(axis * q), y = Math.sin(axis * q), c = Math.cos(a * q), s = Math.sin(a * q), k = 1 - c, C = Math.cos(turn * q), S = Math.sin(turn * q);
  const R = [c + x * x * k, x * y * k, y * s, x * y * k, c + y * y * k, -x * s, -y * s, x * s, c];
  return [R[0] * C + R[1] * S, R[1] * C - R[0] * S, R[2], R[3] * C + R[4] * S, R[4] * C - R[3] * S, R[5], R[6] * C + R[7] * S, R[7] * C - R[6] * S, R[8]];
};
export const Coin = (c: CanvasRenderingContext2D, x: number, y: number, r: number, m: Mat, mark: CoinMark, k: CoinColors) => {
  const side = m[8] >= 0 ? 1 : -1, nx = side * m[2], ny = side * m[5], N = 120, P = (j: number, d: number): [number, number] => { const a = (2 * Math.PI * j) / N, u = Math.cos(a), v = Math.sin(a); return [x + r * (m[0] * u + m[1] * v - d * nx), y + r * (m[3] * u + m[4] * v - d * ny)]; };
  const lit = (a: number) => { const u = Math.cos(a), v = Math.sin(a); return [0, 3, 6].reduce((s, i) => s + (m[i] * u + m[i + 1] * v) * LIGHT[i / 3], 0); };
  const rim = [k.lo, mixHex(k.lo, k.mid, 0.7), k.mid, k.hi];
  for (let j = 0; j < N; j++) { // edge, one narrow plate at a time, with a glint where it faces the light
    const d = lit((2 * Math.PI * (j + 0.5)) / N), g = Math.max(0, d) ** 26 * 0.9 + Math.max(0, -d) ** 40 * 0.35, q = [P(j, 0), P(j + 1, 0), P(j + 1, THICK), P(j, THICK)];
    c.fillStyle = c.strokeStyle = mixHex(ramp(rim, 0.5 + 0.5 * d), "#fffaf0", g); c.lineWidth = 0.8; c.beginPath(); q.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fill(); c.stroke();
  }
  const ring = (s: number) => { c.beginPath(); for (let j = 0; j < N; j++) { const [a, b] = P(j, 0); c.lineTo(x + (a - x) * s, y + (b - y) * s); } c.closePath(); };
  const glow = clamp01(0.5 + 0.5 * (nx * LIGHT[0] + ny * LIGHT[1] + Math.abs(m[8]) * LIGHT[2])), G = c.createLinearGradient(x - r * 0.75, y + r * 0.75, x + r * 0.75, y - r * 0.75);
  G.addColorStop(0, mixHex(k.mid, k.hi, 0.55 + 0.45 * glow)); G.addColorStop(1, mixHex(k.mid, k.hi, 0.35 * glow - 0.05)); ring(1); c.fillStyle = G; c.fill();
  ring(0.99); c.strokeStyle = mixHex(k.hi, "#ffffff", 0.35); c.globalAlpha = 0.6; c.lineWidth = Math.max(0.6, r * 0.011); c.stroke();
  ring(0.86); c.strokeStyle = mixHex(k.mid, k.lo, 0.35); c.globalAlpha = 0.45; c.stroke(); c.globalAlpha = 1;
  // engraved mark: the shadow wall first, then the floor of the cut slightly lower
  const s = side * (r / 50) * 0.92, paint = (d: number, col: string) => {
    c.save(); c.transform(m[0] * s, m[3] * s, (m[1] * r * 0.92) / 50, (m[4] * r * 0.92) / 50, x - d * r * nx, y - d * r * ny); c.fillStyle = c.strokeStyle = col;
    if ("text" in mark) { c.font = canvasFont(66, 700); c.textAlign = "center"; const q = c.measureText(mark.text); c.fillText(mark.text, 0, (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); }
    else { const p = new Path2D(mark.path); c.translate(-50, -50); if (mark.stroke) { c.lineWidth = mark.stroke; c.lineCap = c.lineJoin = "round"; c.stroke(p); } else c.fill(p, "evenodd"); }
    c.restore();
  };
  paint(-0.012, mixHex(k.mid, k.lo, 0.6)); paint(0.016, k.mark);
};

export type BurstCoin = { mark: CoinMark; /** where it hangs, relative to the target, and its radius (px) */ at?: [number, number, number] };
/** a loose ring around the target, big and small, one close to the middle */
const SLOTS: [number, number, number][] = [[-345, -165, 196], [262, -190, 126], [520, 10, 164], [-590, 130, 146], [-235, 236, 116], [66, 96, 90], [318, 250, 146], [-30, 372, 168]];
export type Burst = { n: number; hold?: number; pull?: number; every?: number; seed?: string };
/** `land` = frame each coin reaches the target (sound: one clink each); `done` = the last one */
export const coinCues = ({ n, hold = 24, pull = 24, every = 1.7, seed = "coin" }: Burst) => {
  const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => random(`${seed}q${a}`) - random(`${seed}q${b}`)), land = Array<number>(n);
  o.forEach((i, k) => { land[i] = hold + pull + k * every; });
  return { land, order: o, done: hold + pull + (n - 1) * every };
};
export const CoinBurst: React.FC<{ f: number; coins: BurstCoin[]; target: [number, number]; colors: CoinColors; /** size of the group */ scale?: number } & Omit<Burst, "n">> = ({ f, coins, target: [tx, ty], colors, scale = 1, hold, pull = 24, every, seed = "coin" }) => {
  if (coins.length > SLOTS.length && coins.some((q, i) => i >= SLOTS.length && !q.at)) throw new Error(`CoinBurst: coins after the ${SLOTS.length}th need their own "at"`);
  Object.values(colors).forEach(hexRgb);
  const { land } = coinCues({ n: coins.length, hold, pull, every, seed });
  return <FrameCanvas paint={(c) => {
    if (f < 0) return;
    const L = coins.map((q, i) => {
      const [dx, dy, R] = (q.at ?? SLOTS[i]).map((v) => v * scale), r = (k: string) => random(`${seed}${k}${i}`) * 2 - 1, t = f, u = clamp01((t - land[i] + pull) / pull), p = u ** 1.7;
      const rise = (560 + 160 * r("d")) * scale * Math.exp(-t / 8.9), bend = Math.sin(Math.PI * p) * 0.12; // arrives fast, never quite stops; a slight curve on the way in
      const x = tx + dx * (1 - p) - dy * bend, y = ty + (dy + rise - t * 0.45) * (1 - p) + dx * bend;
      return { q, x, y, r: R * mix(1, 0.15, p), gone: t > land[i], m: coinMat(r("a") * 180, 33 + 12 * r("b") + (95 + 40 * r("c")) * Math.exp(-t / 8) + 0.5 * t + 170 * p * p, 16 * r("e") + 0.35 * r("g") * t + 40 * p * r("h")) };
    }).filter((q) => !q.gone);
    L.sort((a, b) => a.r - b.r).forEach((q) => Coin(c, q.x, q.y, q.r, q.m, q.q.mark, colors));
  }} />;
};
