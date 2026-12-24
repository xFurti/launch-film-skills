/**
 * HopLine: a short sentence arrives word by word from below, fast then very slow, so it steps like a staircase before it lines up.
 * The whole line never stops creeping, then leaves upwards. No fade. `hopCues` = one soft pop per word. ~76 frames.
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, TypeSpec } from "./glyphs";
import { Key, keys } from "./planeCamera";

type Hop = { text: string; every?: number[] | number };
const IN: Key[] = [[0, 1.8], [2, 1.1], [4, 0.88], [6, 0.73], [8, 0.61], [12, 0.45], [16, 0.33], [22, 0.2], [30, 0.1], [40, 0.03], [48, 0]], land = keys(IN), leave = keys([[-26, 0], [-18, -0.04], [-12, -0.12], [-6, -0.3], [-3, -0.46], [0, -0.7]]);
/** first frame of every word: the gaps tighten and open again like speech */
export const hopCues = ({ text, every = 6 }: Hop) => { let t = 0; return text.split(" ").map((_, i) => { if (i) t += typeof every === "number" ? every : every[i - 1] ?? 6; return t; }); };
export const HopLine: React.FC<Hop & TypeSpec & { f: number; color?: string; /** last frame of the shot */ out?: number; y?: number; /** height of the jump, px */ jump?: number }> = ({ f, text, every, color = "#0B0B0B", out = 76, y = 556, jump = 100, ...type }) => {
  const L = layoutLine(text, 960, y, { size: 84, weight: 540, tracking: -0.012, ...type }), at = hopCues({ text, every }), word = (i: number) => text.slice(0, i).split(" ").length - 1;
  return <FullSvg>{L.g.map((g) => { const w = word(g.i), t = f - at[w]; return t < 0 ? null : <Glyph key={g.i} g={g} line={L} fill={color} dy={jump * (land(t + Math.min(4, w)) + leave(f - out))} />; })}</FullSvg>;
};
