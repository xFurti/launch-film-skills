/**
 * SwellLine: the word lands oversized, letters in a wave of sizes, glowing, then settles (for a hit).
 * LetterFly: every letter leaves along its own curve towards the camera and drags an extruded ribbon of itself; one letter comes
 * straight at the lens and wipes the frame. A transition out of a word, ~22 frames. For verbs of speed: send, share, go.
 */
import React from "react";
import { random } from "remotion";
import { canvasFont, FrameCanvas, FullSvg, Glyph, layer, layoutLine, mixHex, ramp, TypeSpec } from "./glyphs";
import { prog } from "./motion";

export const SwellLine: React.FC<TypeSpec & { f: number; text: string; colors: string[]; dur?: number; amp?: number; cx?: number; y?: number }> = ({ f, text, colors, dur = 18, amp = 0.42, cx = 960, y = 605, ...type }) => {
  const id = React.useId().replace(/:/g, ""), L = layoutLine(text, cx, y, type), n = L.g.length, inn = prog(f, 0, 5, "ui"), out = prog(f, 5, dur, "settle");
  const sc = L.g.map((_, i) => 1 + (1 - out) * amp * (inn - (1 - inn) * 0.9 * Math.sin((Math.PI * i) / (n - 1)))), mid = L.y - L.size * 0.34;
  let x = 0; const at = L.g.map((g, i) => { const gap = i ? g.x - (L.g[i - 1].x + L.g[i - 1].adv) : 0; x += gap * (1 + (1 - out) * amp); const p = x + (g.adv * sc[i]) / 2; x += g.adv * sc[i]; return p; });
  const el = L.g.map((g, i) => <Glyph key={i} g={g} line={L} s={sc[i]} dx={cx - x / 2 + at[i] - (g.x + g.adv / 2)} dy={((g.t + g.b) / 2 - mid) * (sc[i] - 1)} fill={mixHex(ramp(["#FFFFFF", colors[0], "#FFFFFF"], (i / (n - 1) + f * 0.03) % 1), colors[0], out)} />);
  return <FullSvg><defs><filter id={id} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={26} /></filter></defs>{out < 1 && <g filter={`url(#${id})`} opacity={(1 - out) * inn}>{el}</g>}{el}</FullSvg>;
};

export const LetterFly: React.FC<TypeSpec & { f: number; text: string; /** colour through the flight, first = colour of the word */ colors: string[]; dur?: number; hero?: number; cx?: number; y?: number; seed?: string }> = ({ f, text, colors, dur = 22, hero, cx = 960, y = 605, seed = "fly", ...type }) => {
  const paint = (c: CanvasRenderingContext2D) => {
    const L = layoutLine(text, cx, y, type), n = L.g.length, h = hero ?? Math.floor(n / 2), light = ramp(colors, f / dur), dark = mixHex(light, "#140418", 0.5);
    const u = (t: number) => Math.max(0, t / dur) ** 2.5, tip = u(f + 1), tail = u(f - 5), b = layer(); b.font = canvasFont(L.size, L.weight);
    const list = L.g.map((_, i) => i).filter((i) => i !== h); list.push(h);
    for (const i of list) {
      const g = L.g[i], gx = (g.l + g.r) / 2, gy = (g.t + g.b) / 2, R = (k: string) => random(`${seed}${k}${i}`) * 2 - 1, isHero = i === h;
      const a = Math.atan2(i % 2 ? 0.75 + 0.3 * R("a") : -0.75 + 0.3 * R("a"), (gx - cx) / (L.w * 0.32) + 0.25 * R("b")), bend = (0.35 + 0.3 * Math.abs(R("c"))) * (i % 2 ? -1 : 1) * Math.sign(gx - cx || 1);
      const at = (d: number) => isHero ? [gx + 60 * d * R("h"), gy + 260 * d - 900 * d * d, 1 + 9 * d] : [gx + 2300 * d * Math.cos(a + bend * d * 2), gy + 2300 * d * Math.sin(a + bend * d * 2), 1 + 1.6 * d];
      const [x0, y0] = at(tail), [x1, y1] = at(tip), N = Math.min(420, Math.max(24, Math.round((Math.hypot(x1 - x0, y1 - y0) + (isHero ? 3000 * (tip - tail) : 0)) / 2)));
      for (let k = 0; k <= N; k++) {
        const t = k / N, q = isHero ? 1 - t : t, [x, yy, s] = at(tail + (tip - tail) * (isHero ? 1 - q : q));
        b.setTransform(s, 0, 0, s, x - gx * s, yy - gy * s); b.fillStyle = mixHex(dark, light, t ** 0.9); b.fillText(g.c, g.x, g.y);
      }
    }
    for (const [r, o] of [[14, 1], [6, 0.6], [0, 1]]) { c.filter = r ? `blur(${r}px)` : "none"; c.globalAlpha = o; c.drawImage(b.canvas, 0, 0); }
    c.filter = "none"; c.globalAlpha = 1;
  };
  return f > dur ? null : <FrameCanvas paint={paint} />;
};
