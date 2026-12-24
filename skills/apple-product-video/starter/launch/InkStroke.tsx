/**
 * InkStroke: one piece of colour that never leaves the film. It is a ball (tail = head), stretches into a brush stroke with a fat head
 * and a thin tail, and can end as an even line (taper 1): a chart, an underline, a wire. Soft while big, sharp when thin.
 * It follows `path`, points in canvas px; `head` and `tail` are positions along it, 0..1. `strokeAt` gives the position of the head:
 * use it for the sound that follows the stroke ("trails" in event-sound.py) and to glue things to it.
 */
import React from "react";
import { FrameCanvas } from "./glyphs";

export type Pt = [x: number, y: number];
type Walk = { p: Pt[]; len: number };
const STEP = 6, M = 260, cache = new WeakMap<Pt[], Walk>();
/** smooth curve through the points, resampled every few px so equal steps are equal distances */
const walk = (path: Pt[]): Walk => {
  const hit = cache.get(path);
  if (hit) return hit;
  const at = (i: number) => path[Math.max(0, Math.min(path.length - 1, i))], out: Pt[] = [path[0]];
  let last = path[0], left = STEP;
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 1; k <= 400; k++) {
      const t = k / 400, q = [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as Pt;
      left -= Math.hypot(q[0] - last[0], q[1] - last[1]); last = q;
      if (left <= 0) { out.push(q); left += STEP; }
    }
  }
  const w = { p: out, len: (out.length - 1) * STEP };
  cache.set(path, w);
  return w;
};
export const strokeAt = (path: Pt[], s: number): Pt => { const { p } = walk(path), u = Math.max(0, Math.min(1, s)) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(u)), t = u - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; };
/** 0..1 position of control point n, e.g. where the chart begins */
export const strokeStop = (path: Pt[], n: number) => { const { p } = walk(path); let best = 0, d = 1e9; p.forEach((q, i) => { const e = Math.hypot(q[0] - path[n][0], q[1] - path[n][1]); if (e < d) { d = e; best = i; } }); return best / (p.length - 1); };

const big = () => { const c = document.createElement("canvas"); c.width = 1920 + 2 * M; c.height = 1080 + 2 * M; const x = c.getContext("2d")!; x.translate(M, M); return x; };

export const InkStroke: React.FC<{ path: Pt[]; head: number; tail: number; /** head radius px */ r: number; /** tail radius / head radius */ taper?: number; /** edge softness px */ soft?: number; colors: { base: string; hot: string; pale: string } }> = ({ path, head, tail, r, taper = 0.18, soft = 2, colors }) => (
  <FrameCanvas paint={(out) => {
    const { len } = walk(path), h = strokeAt(path, head), n = Math.max(1, Math.ceil((Math.abs(head - tail) * len) / 8)), c = big();
    c.lineCap = "round"; c.strokeStyle = "#000"; c.fillStyle = "#000";
    c.beginPath(); c.arc(h[0], h[1], r, 0, 7); c.fill();
    let a = h;
    for (let i = 1; i <= n; i++) { const u = i / n, b = strokeAt(path, head + (tail - head) * u); c.lineWidth = 2 * r * (1 + (taper - 1) * Math.pow(u, 0.8)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); a = b; }
    // light: a hot side on the head, a paler belly behind it
    c.globalCompositeOperation = "source-atop";
    const back = strokeAt(path, head - Math.min(Math.abs(head - tail) * 0.45, (r * 4) / len)), ball = Math.abs(head - tail) * len < r;
    const all = (s: string | CanvasGradient) => { c.fillStyle = s; c.fillRect(-M, -M, 1920 + 2 * M, 1080 + 2 * M); };
    const glow = (x: number, y: number, R: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, col); g.addColorStop(1, `${col}00`); all(g); };
    all(colors.base);
    glow(ball ? h[0] + r * 0.35 : back[0], ball ? h[1] + r * 0.45 : back[1], ball ? r * 1.1 : r * 5, colors.pale);
    glow(ball ? h[0] + r * 0.6 : h[0], ball ? h[1] - r * 0.55 : h[1], ball ? r : r * 3, colors.hot);
    out.filter = soft > 0.3 ? `blur(${soft}px)` : "none";
    out.drawImage(c.canvas, -M, -M);
    out.filter = "none";
  }} />
);
