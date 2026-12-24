/**
 * GlowButton: a pill button that lights up. Same drawing at any size, so it can be a small button in the app and, after a cut, fill the frame.
 *   <GlowButton f={f} w={98} h={34} heat={0..1} label="Add money" icon={…} colors={[…]} />     placed by its parent, in the parent's units
 *   <BigButton f={f} … />     the full-frame shot (78 frames): breathes, is pressed, springs back, leaves upwards. `BUTTON_CUES` = when it makes a sound
 */
import React, { useLayoutEffect, useRef } from "react";
import { displayStyle } from "./fonts";
import { hexRgb } from "./glyphs";
import { clamp01, mix } from "./motion";
import { keys } from "./planeCamera";

export const BUTTON_CUES = { cut: 0, press: 33, release: 42, leave: 66, done: 78 };
const COLS = 33, ROWS = 13, bump = (u: number, v: number, x: number, y: number, r: number) => Math.exp(-((u - x) ** 2 * 6 + (v - y) ** 2) / (r * r));
export type GlowButtonProps = { f: number; w: number; h: number; heat: number; label: string; /** drawn in a 24x24 box, stroke = currentColor */ icon?: React.ReactNode; colors: [left: string, right: string]; idle?: string; ink?: string; hotInk?: string; /** layout zoom of the parent, for a crisp edge */ sharp?: number };
export const GlowButton: React.FC<GlowButtonProps> = ({ f, w, h, heat, label, icon, colors, idle = "#F1F1F1", ink = "#3A3836", hotInk = "#ffffff", sharp = 2 }) => {
  const ref = useRef<HTMLCanvasElement>(null), W = Math.round(w * sharp), H = Math.round(h * sharp);
  useLayoutEffect(() => {
    const k = document.createElement("canvas"); k.width = COLS; k.height = ROWS;
    const g = k.getContext("2d")!, d = g.createImageData(COLS, ROWS), [A, B, I] = [...colors, idle].map(hexRgb), a = f * 0.055, on = clamp01(heat * 1.6), full = clamp01(heat * 1.5 - 0.5);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const u = x / (COLS - 1), v = y / (ROWS - 1), sat = clamp01(0.42 + 0.5 * full + 0.75 * bump(u, v, 0.1 + 0.03 * Math.sin(a), 0.35, 0.5) + 0.7 * bump(u, v, 0.9, 0.72 + 0.1 * Math.sin(a + 2), 0.5) - 0.42 * bump(u, v, 0.62 + 0.2 * Math.sin(a * 0.8), -0.06, 0.3) - 0.42 * bump(u, v, 0.36 + 0.2 * Math.sin(a * 0.7 + 1), 1.06, 0.3));
      const t = clamp01(u * 1.15 - 0.05); d.data.set([0, 1, 2].map((i) => mix(I[i], mix(255, mix(A[i], B[i], t), sat), on)).concat(255), (y * COLS + x) * 4);
    }
    g.putImageData(d, 0, 0); const c = ref.current!.getContext("2d")!; c.imageSmoothingQuality = "high"; c.clearRect(0, 0, W, H); c.drawImage(k, 0, 0, W, H);
  });
  const t = clamp01(heat * 2.6 - 0.6), [p, q] = [ink, hotInk].map(hexRgb), color = `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join(",")})`, s = h * 0.36;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: h / 2, overflow: "hidden" }}>
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: w, height: h }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: h * 0.16, color, ...displayStyle(s, 500), whiteSpace: "nowrap", lineHeight: 1 }}>
        {icon && <svg width={s * 1.15} height={s * 1.15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round">{icon}</svg>}{label}
      </div>
    </div>
  );
};
const C = BUTTON_CUES;
const size = keys([[0, 1.075], [10, 1.03], [22, 1.012], [27, 1.004], [C.press, 0.912], [39, 1], [C.release + 2, 1.014], [54, 1], [78, 0.975]]), up = keys([[0, 0], [58, 0], [C.leave, -10], [70, -26], [74, -58], [78, -120]]);
export const BigButton: React.FC<Omit<GlowButtonProps, "w" | "h" | "heat"> & { w?: number; h?: number }> = ({ f, w = 1090, h = 372, ...q }) => (
  <div style={{ position: "absolute", left: 960 - w / 2, top: 540 - h / 2 + up(f), transform: `scale(${size(f)})` }}><GlowButton f={f} w={w} h={h} heat={0.62 + 0.38 * clamp01((f - 8) / 24)} {...q} /></div>
);
