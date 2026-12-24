/**
 * EdgeFlame: colour licking out from behind the lower edges of a phone, running upwards. Draw it BEFORE the <PlaneCamera> that holds the phone
 * and give it the same matrix, so it stays glued to the edges. `power` 0..1 = how far it spreads.
 */
import React from "react";
import { FrameCanvas, ramp } from "./glyphs";
import { project } from "./planeCamera";

export const EdgeFlame: React.FC<{ f: number; m: number[]; colors: string[]; power?: number; w?: number; h?: number; /** where it starts, px from the top of the frame */ from?: number; period?: number }> = ({ f, m, colors, power = 1, w = 393, h = 852, from = 600, period = 40 }) => (
  <FrameCanvas paint={(c) => {
    if (power <= 0) return;
    const loop = [...colors, colors[0]], g = c.createLinearGradient(0, from, 0, 1080);
    for (let i = 0; i <= 24; i++) { const t = i / 24, q = t * 0.75 + f / period; g.addColorStop(t, ramp(loop, q - Math.floor(q))); }
    const edge = (u: number, y: number) => { let a = 0, b = h; for (let i = 0; i < 22; i++) { const v = (a + b) / 2; if (project(m, u, v)[1] < y) a = v; else b = v; } return project(m, u, (a + b) / 2)[0]; };
    c.filter = "blur(3px)"; c.fillStyle = g;
    for (const s of [-1, 1]) {
      const u = s < 0 ? 0 : w; c.beginPath(); c.moveTo(edge(u, from) - s * 24, from);
      for (let y = from; y <= 1110; y += 10) { const t = (y - from) / (1080 - from), lick = 1 + 0.1 * Math.sin(y * 0.012 + f * 0.16 + s); c.lineTo(edge(u, y) + s * (power * 118 * t ** 1.55 * lick - 2), y); }
      c.lineTo(edge(u, 1110) - s * 24, 1110); c.fill();
    }
  }} />
);
