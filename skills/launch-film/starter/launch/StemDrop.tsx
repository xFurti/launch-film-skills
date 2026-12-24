/**
 * StemDrop: a line of type gives up its letters and keeps only the upright strokes; those fly off and become something else
 * (notes, bars of a chart, ticks). The strokes are found in the real glyphs, so any text and font works.
 * Each piece lands on its own frame: use `land` for the sound too, one tick per landing.
 */
import React from "react";
import { canvasFont, FullSvg, Glyph, GlyphAt, layoutLine, Line, TypeSpec } from "./glyphs";
import { mix, prog } from "./motion";
import type { Rect } from "./ScoreStack";

const cache = new Map<string, [number, number, number, number] | null>();
/** leftmost, tallest upright stroke of a glyph, relative to its pen origin; null for letters without one (o, e, s, v...) */
const stem = (c: string, size: number, weight: number) => {
  const key = `${canvasFont(size, weight)}|${c}`, hit = cache.get(key);
  if (hit !== undefined) return hit;
  const pad = Math.ceil(size * 0.3), W = Math.ceil(size * 1.6), H = Math.ceil(size * 1.6), base = Math.ceil(size * 1.2), el = document.createElement("canvas");
  el.width = W; el.height = H;
  const x = el.getContext("2d", { willReadFrequently: true })!;
  x.font = canvasFont(size, weight); x.fillText(c, pad, base);
  const d = x.getImageData(0, 0, W, H).data, run: { n: number; top: number }[] = [];
  for (let i = 0; i < W; i++) { let best = 0, top = 0, n = 0; for (let j = 0; j < H; j++) { if (d[(j * W + i) * 4 + 3] > 128) { n++; if (n > best) { best = n; top = j - n + 1; } } else n = 0; } run.push({ n: best, top }); }
  const tall = Math.max(...run.map((r) => r.n));
  let out: [number, number, number, number] | null = null;
  if (tall > size * 0.42) { const a = run.findIndex((r) => r.n > tall * 0.9); let b = a; while (b + 1 < W && run[b + 1].n > tall * 0.9) b++; if (b - a >= size * 0.05 && b - a <= size * 0.24) out = [a - pad, run[a].top - base, b - a + 1, tall]; }
  cache.set(key, out);
  return out;
};
export const stemsOf = (line: Line): { g: GlyphAt; r: Rect }[] => line.g.flatMap((g) => { const s = stem(g.c, line.size, line.weight); return s ? [{ g, r: { x: g.x + s[0], y: g.y + s[1], w: s[2], h: s[3] } }] : []; });

type Props = TypeSpec & { f: number; text: string; cx?: number; y?: number; /** letters close onto their strokes between these frames */ strip: [number, number]; /** one place per piece, in reading order; spare pieces shrink away */ to: Rect[]; /** frame piece i arrives */ land: (i: number) => number; fly?: number; ink?: string; /** where the pieces wait for their turn, px above the line: keep it clear of what opens underneath */ hover?: number; scale?: number };
export const StemDrop: React.FC<Props> = ({ f, text, cx = 960, y = 600, strip, to, land, fly = 22, ink = "#F5F5F7", hover = 250, scale = 1, ...spec }) => {
  const line = layoutLine(text, cx, y, spec), id = React.useId().replace(/:/g, ""), st = stemsOf(line);
  const S = (v: number, c: number) => c + (v - c) * scale;
  return (
    <FullSvg>
      {line.g.map((g, i) => {
        const late = (i / line.g.length) * (strip[1] - strip[0]) * 0.5, p = prog(f, strip[0] + late, strip[0] + late + (strip[1] - strip[0]) * 0.5, "soft");
        const k = st.findIndex((s) => s.g.i === g.i), s = k < 0 ? null : st[k].r;
        if (p >= 1) return null;
        const a = mix(g.l - 4, s ? s.x : (g.l + g.r) / 2, p), b = mix(g.r + 4, s ? s.x + s.w : (g.l + g.r) / 2, p);
        return <g key={g.i} transform={`translate(${cx} ${y - line.size * 0.35}) scale(${scale}) translate(${-cx} ${-(y - line.size * 0.35)})`}><clipPath id={`${id}${i}`}><rect x={a} y={g.t - 8} width={Math.max(0, b - a)} height={g.b - g.t + 16} /></clipPath><g clipPath={`url(#${id}${i})`}><Glyph g={g} line={line} fill={ink} /></g></g>;
      })}
      {st.map(({ g, r }, k) => {
        const late = (line.g.findIndex((q) => q.i === g.i) / line.g.length) * (strip[1] - strip[0]) * 0.5, at = land(k), d = to[k];
        if (f < strip[0] + late + (strip[1] - strip[0]) * 0.5 || (d && f >= at)) return null;
        const free = strip[0] + late + (strip[1] - strip[0]) * 0.5, up = hover * prog(f, free, Math.min(free + 16, Math.max(free + 6, at - fly)), "settle"), u = prog(f, at - fly, at, "accelerate"), e = d ?? { x: r.x + r.w / 2, y: r.y + r.h, w: 0, h: 0 }, cy = y - line.size * 0.35;
        const from = { x: S(r.x, cx), y: S(r.y, cy) - up, w: r.w * scale, h: r.h * scale }, w = mix(from.w, e.w, u), h = mix(from.h, e.h, u) * (1 + 0.35 * Math.sin(Math.PI * u)), side = prog(f, at - fly, at, "soft");
        return <rect key={g.i} x={mix(from.x, e.x, side)} y={mix(from.y, e.y, u)} width={w} height={h} rx={Math.min(w, h) * 0.14} fill={ink} />;
      })}
    </FullSvg>
  );
};
