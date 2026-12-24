/**
 * LandingWord: a word arrives several times too big and out of focus, shrinks fast then very slowly, while focus runs from its first
 * letter to its last. It never quite stops, so it can be held or cut at any frame. Letters keep their real shape: the word is
 * scaled as a whole, never stretched to a width. `LAND_FRAMES` = first frame at which every letter is sharp (a good place for a soft sound).
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, TypeSpec } from "./glyphs";
import { keys } from "./planeCamera";

export const LAND_FRAMES = 24;
const SIZE = keys([[0, 5.6], [2, 3.1], [4, 2.35], [6, 1.95], [10, 1.62], [16, 1.38], [24, 1.23], [36, 1.09], [48, 1], [90, 0.95]]);
const BLUR = keys([[0, 34], [4, 22], [8, 14], [12, 8], [16, 4.5], [20, 2], [24, 0]]);

export const LandingWord: React.FC<TypeSpec & { f: number; text: string; color?: string; cx?: number; /** baseline of the landed word */ y?: number; o?: number }> = ({ f, text, color = "#fff", cx = 960, y = 590, o = 1, ...type }) => {
  if (f < 0) return null;
  const L = layoutLine(text, cx, y, { size: 150, weight: 540, tracking: -0.015, ...type }), k = SIZE(f), mid = y - L.size * 0.34, last = Math.max(1, L.g.length - 1);
  return (
    <FullSvg>
      <g opacity={o} transform={`translate(${cx} ${mid}) scale(${k}) translate(${-cx} ${-mid})`}>
        {L.g.map((g, i) => {
          const b = (BLUR(f) * Math.pow(i / last, 1.1)) / k; // px on screen, whatever the scale
          return <Glyph key={g.i} g={g} line={L} fill={color} rest={b > 0.25 ? { style: { filter: `blur(${b}px)` } } : undefined} />;
        })}
      </g>
    </FullSvg>
  );
};
