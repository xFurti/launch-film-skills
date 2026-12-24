/**
 * GrowLine: a short opening ("Free") sits alone, then the rest of the sentence lights up letter by letter while the whole line slides
 * to stay centred; one word (`hot`) burns through the brand colours before going white. For the price or the offer.
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, ramp, TypeSpec } from "./glyphs";
import { clamp01, prog } from "./motion";

/** frame at which letter k of the added part lights up (sound: one tick each); `lock` = colour is over */
export const growCues = (text: string, first: string, at = 14, dur = 22) => { const n = text.length - first.length; return { letters: Array.from({ length: n }, (_, k) => at + dur * (0.12 + 0.75 * (k / Math.max(1, n - 1)) ** 0.7)).filter((_, k) => text[first.length + k] !== " "), lock: at + dur + 14 }; };
export const GrowLine: React.FC<TypeSpec & { f: number; text: string; first: string; hot?: string; colors: string[]; at?: number; dur?: number; /** frame the line leaves upwards */ out?: number; color?: string; note?: string; noteColor?: string; cx?: number; y?: number }> = ({ f, text, first, hot, colors, at = 14, dur = 22, out = 9e9, color = "#fff", note, noteColor = "#A1A1A6", cx = 960, y = 590, size = 148, ...type }) => {
  const id = React.useId().replace(/:/g, ""), L = layoutLine(text, cx, y, { size, ...type }), A = layoutLine(first, cx, y, { size, ...type });
  const q = growCues(text, first, at, dur), n = text.length - first.length, h0 = hot ? text.indexOf(hot) : -1, h1 = h0 + (hot?.length ?? 0);
  const dx = (A.x0 - L.x0) * (1 - prog(f, at - 4, at + dur, "travel")), z = 1 + 0.42 * (1 - prog(f, 0, 12, "settle")), dy = -120 * prog(f, out, out + 9, "accelerate"), heat = clamp01((f - at - dur * 0.35) / 6) * (1 - prog(f, q.lock - 6, q.lock + 4, "soft"));
  const lit = (i: number) => { const k = i - first.length; return k < 0 ? 1 : clamp01((f - (at + dur * (0.12 + 0.75 * (k / Math.max(1, n - 1)) ** 0.7))) / 5); };
  const el = L.g.filter((g) => lit(g.i) > 0).map((g) => {
    const isHot = g.i >= h0 && g.i < h1, p = (f - at - dur * 0.35) / (q.lock - at - dur * 0.35) - ((g.i - h0) / Math.max(1, h1 - h0)) * 0.45;
    return { hot: isHot, el: <Glyph key={g.i} g={g} line={L} o={lit(g.i)} fill={isHot && p > 0 && p < 0.55 ? ramp([color, ...colors, color], p / 0.55) : color} /> };
  });
  return (
    <FullSvg>
      <defs><filter id={id} x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation={17} /></filter></defs>
      <g transform={`translate(${cx} ${y - size * 0.35 + dy}) scale(${z}) translate(${-cx + dx} ${-(y - size * 0.35)})`}>{heat > 0 && <g filter={`url(#${id})`} opacity={heat * 0.85}>{el.filter((e) => e.hot).map((e) => e.el)}</g>}{el.map((e) => e.el)}</g>
      {note && f < out + 9 && <text x={cx} y={1023} textAnchor="middle" fontFamily='"Inter", sans-serif' fontSize={22} fill={noteColor}>{note}</text>}
    </FullSvg>
  );
};
