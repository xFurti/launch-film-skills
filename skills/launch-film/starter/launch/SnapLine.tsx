/**
 * SnapLine: letters wait scattered around the frame, then snap into the line one at a time; two hairline guides flash while the
 * finished line locks to the centre. For verbs of order: arrange, move, get, build. ~45 frames.
 */
import React from "react";
import { random } from "remotion";
import { FullSvg, Glyph, layoutLine, TypeSpec } from "./glyphs";
import { prog } from "./motion";

type Snap = { text: string; every?: number; dur?: number; seed?: string };
const order = (n: number, seed: string) => Array.from({ length: n }, (_, i) => i).sort((a, b) => random(`${seed}o${a}`) - random(`${seed}o${b}`));
/** frame at which each letter lands (sound: one pop each) and the two guide flashes (clicks) */
export const snapCues = ({ text, every = 3.2, dur = 8, seed = "snap" }: Snap) => {
  const n = text.replace(/ /g, "").length, o = order(n, seed), land = Array<number>(n);
  o.forEach((i, k) => { land[i] = 2 + k * every + dur; });
  const last = 2 + (n - 1) * every + dur;
  return { land, guides: [last + 1, last + 9] as [number, number], done: last + 13 };
};
export const SnapLine: React.FC<Snap & TypeSpec & { f: number; color?: string; guide?: string; cx?: number; y?: number; spread?: number }> = ({ f, text, every = 3.2, dur = 8, seed = "snap", color = "#fff", guide = "#F4F0C8", cx = 960, y = 605, spread = 1, ...type }) => {
  const L = layoutLine(text, cx, y, type), q = snapCues({ text, every, dur, seed }), [g1, g2] = q.guides, h = L.size;
  const X = 14 - 28 * prog(f, g1, g1 + 5, "travel") + 14 * prog(f, g2 - 5, g2, "travel"), Y = -46 + 21 * prog(f, g1, g1 + 5, "travel") + 25 * prog(f, g2 - 5, g2, "travel");
  const v = f >= g1 && f < g1 + 4, c = f >= g2 && f < g2 + 4;
  return (
    <FullSvg>
      {L.g.map((g, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`) * 2 - 1, k = 1 - prog(f, q.land[i] - dur, q.land[i], "travel"), up = i % 2 ? 1 : -1;
        const drift = 1 - 0.0016 * f; // waiting letters are never still
        return <Glyph key={i} g={g} line={L} fill={color} dx={X + k * drift * spread * ((g.x - cx) * 0.22 + r("x") * h * 0.4)} dy={Y + k * drift * spread * (up * h * (0.35 + 0.35 * Math.abs(r("y"))))} s={1 + k * (r("s") * 0.35 + 0.15)} r={k * r("r") * 15} />;
      })}
      {(v || c) && <rect x={cx - 1.2} y={0} width={2.4} height={1080} fill={guide} />}
      {c && <rect x={0} y={y - h * 0.335} width={1920} height={2.4} fill={guide} />}
    </FullSvg>
  );
};
