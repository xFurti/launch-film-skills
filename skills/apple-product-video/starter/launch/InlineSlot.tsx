/**
 * InlineSlot: a line of type opens in the middle and the product appears between two words; then the words leave and the slot becomes the
 * next shot. slotAt() gives the slot rectangle at any frame, so the film can keep drawing the SAME content while it grows into a device.
 * SelectBox: editor selection with four handles. It says "this can be changed": only draw it around something that then does change.
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, TypeSpec } from "./glyphs";
import { clamp01, prog } from "./motion";
import type { Rect } from "./ScoreStack";

export type SlotSpec = TypeSpec & { left: string; right: string; /** slot size when open */ w: number; h: number; /** opening starts */ open: number; /** words leave */ leave: number; y?: number; cx?: number };
const place = (f: number, s: SlotSpec) => {
  const { left, right, w, y = 575, cx = 960, open, size = 130 } = s, gap = size * 0.26, a0 = layoutLine(left, 0, y, s), b0 = layoutLine(right, 0, y, s);
  const p = prog(f, open, open + 20, "settle"), mid = p * (w + gap), total = a0.w + gap + mid + b0.w, x0 = cx - total / 2, sx = x0 + a0.w + gap;
  return { p, a: layoutLine(left, x0 + a0.w / 2, y, s), b: layoutLine(right, x0 + total - b0.w / 2, y, s), sx, size, y };
};
export const slotAt = (f: number, s: SlotSpec): Rect => { const q = place(f, s); return { x: q.sx, y: q.y - q.size * 0.36 - s.h / 2, w: Math.max(0, q.p * s.w), h: s.h }; };
export const InlineSlot: React.FC<{ f: number; spec: SlotSpec; ink?: string }> = ({ f, spec, ink = "#F5F5F7" }) => {
  const q = place(f, spec), out = prog(f, spec.leave, spec.leave + 20, "accelerate"), fade = clamp01((f - spec.leave) / 14);
  if (out >= 1) return null;
  // letters next to the slot go dark first, as if its edge pushed them out
  const word = (l: typeof q.a, side: 1 | -1) => l.g.map((g, i) => { const near = side < 0 ? i / l.g.length : 1 - (i + 1) / l.g.length; return <Glyph key={g.i} g={g} line={l} fill={ink} dx={side * out * 900} o={clamp01(1 + (1 - near) * 0.9 - fade * 1.9)} />; });
  return <FullSvg>{word(q.a, -1)}{word(q.b, 1)}</FullSvg>;
};
export const SelectBox: React.FC<{ r: Rect; o?: number; color?: string; pad?: number; /** the handle being pulled */ hot?: number }> = ({ r, o = 1, color = "#fff", pad = 8, hot = 0 }) => {
  const x = r.x - pad, y = r.y - pad, w = r.w + 2 * pad, h = r.h + 2 * pad;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={2} />
      {[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b], i) => <rect key={i} x={a - 6} y={b - 6} width={12} height={12} fill={color} />)}
      {hot > 0 && <rect x={x + w - 7} y={y + h / 2 - 28} width={14} height={56} rx={7} fill={color} opacity={hot} />}
    </g>
  );
};
