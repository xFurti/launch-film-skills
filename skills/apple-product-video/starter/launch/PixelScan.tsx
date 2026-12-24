/**
 * PixelScan: a line of coarse grey pixels is resolved by a thin scan line. Behind the line the type is sharp, hot in the accent
 * colour, then cools to white. For verbs of clarity: see, sharpen, clean, understand. `at`..`at+dur` = the sweep.
 */
import React from "react";
import { canvasFont, FrameCanvas, hexRgb, layer, layoutLine, TypeSpec } from "./glyphs";
import { prog } from "./motion";

const STEP = [-4, -4, -4, -6, -6, -20, -32, -42, -48, -56, -78, -78, -78, -40, -40]; // staircase: sharp reaches the line at the top, lags at the bottom
export const PixelScan: React.FC<TypeSpec & { f: number; text: string; at?: number; dur?: number; accent: string; glow?: string; color?: string; block?: number; cx?: number; y?: number; shift?: number }> = ({ f, text, at = 0, dur = 32, accent, glow = accent, color = "#fff", block: N = 16, cx = 960, y = 605, shift = 150, ...type }) => {
  const paint = (c: CanvasRenderingContext2D) => {
    const move = prog(f, at + dur * 0.15, at + dur * 1.25, "soft"), L = layoutLine(text, cx - shift * (1 - move), y, type), p = (f - at) / dur;
    const k = p < 0 ? 0 : p > 1 ? 1 : 0.42 * p + 0.58 * p ** 3; // slow reading start, then it runs away
    const line = L.x0 + L.w * 0.22 + (L.w * 0.78 + 90) * k, top = L.y - L.size * 0.95, rows = Math.ceil((L.size * 1.35) / N), Y0 = Math.floor(top / N) * N;
    const type0 = layer(); type0.font = canvasFont(L.size, L.weight); type0.fillStyle = color;
    L.g.forEach((g) => type0.fillText(g.c, g.x, g.y));
    if (p >= 1) { c.drawImage(type0.canvas, 0, 0); if (p < 1.03) { c.fillStyle = color; c.fillRect(line, 266, 2, 548); } return; }
    const edge = (r: number) => Math.floor((line + STEP[Math.min(STEP.length - 1, Math.floor((r * STEP.length) / rows))] * (N / 16)) / N) * N;
    const tint = (hot: string, cold: string) => { const t = layer(); t.drawImage(type0.canvas, 0, 0); t.globalCompositeOperation = "source-in"; const g = t.createLinearGradient(line - 420, 0, line, 0); g.addColorStop(0, cold); g.addColorStop(0.45, hot); g.addColorStop(1, hot); t.fillStyle = g; t.fillRect(0, 0, 1920, 1080); return t.canvas; };
    const clip = (d: CanvasRenderingContext2D) => { d.beginPath(); for (let r = 0; r < rows; r++) d.rect(0, Y0 + r * N, Math.max(0, edge(r)), N + 0.5); d.clip(); };
    const sharp = layer(); clip(sharp); sharp.drawImage(tint(accent, color), 0, 0);
    const halo = layer(); clip(halo); halo.drawImage(tint(glow, `rgba(${hexRgb(glow).join(",")},0)`), 0, 0);
    c.save(); c.beginPath(); c.rect(0, 0, line, 1080); c.clip(); const heat = Math.min(1, 0.35 + p * 1.6);
    for (const [b, o] of [[30, 1], [30, 0.6], [6, 0.8]]) { c.filter = `blur(${b}px)`; c.globalAlpha = heat * o; c.drawImage(halo.canvas, 0, 0); }
    c.restore(); c.drawImage(sharp.canvas, 0, 0);
    const src = type0.getImageData(0, Y0, 1920, rows * N).data, cols = Math.ceil(1920 / N);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const X = q * N; if (X < edge(r)) continue;
      let a = 0, n = 0;
      for (let v = -N * 0.6; v < N * 0.8; v += 3) for (let u = -N * 0.7; u < N * 0.9; u += 3) { const yy = r * N + Math.round(v), xx = X + Math.round(u); if (yy >= 0 && yy < rows * N && xx >= 0 && xx < 1920) a += src[(yy * 1920 + xx) * 4 + 3]; n++; }
      a = Math.min(0.95, (a / n / 255) * 1.3); if (a < 0.02) continue;
      c.globalAlpha = a; c.fillStyle = color; c.fillRect(X, Y0 + r * N, N, N);
    }
    c.globalAlpha = 1; c.fillStyle = color; c.fillRect(line, 266, 2, 548);
  };
  return <FrameCanvas paint={paint} />;
};
