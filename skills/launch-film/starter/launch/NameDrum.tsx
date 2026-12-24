/**
 * NameDrum: a list of names rolls up on a cylinder: the one in the middle is large and bright, its neighbours squashed and dim.
 * Slow enough to read the first one, then it runs. Shows "all this is included" in about 1.5 s. 5–10 names; real features only.
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, mixHex, TypeSpec } from "./glyphs";
import { prog } from "./motion";

export type DrumItem = { name: string; color: string; /** drawn in a 100×100 tile */ icon?: React.ReactNode };
const posAt = (f: number, n: number, dur: number) => -1.4 + 1.45 * prog(f, 0, dur * 0.3, "ui") + 0.1 * prog(f, 0, dur * 0.45, "soft") + (n + 0.45) * prog(f, dur * 0.18, dur * 1.06, "soft");
/** frame at which each name crosses the centre (sound: one click or one note each) */
export const drumCues = (n: number, dur = 84) => Array.from({ length: n }, (_, i) => { let f = 0; while (f < dur && posAt(f, n, dur) < i) f += 0.1; return Math.round(f * 10) / 10; });
export const NameDrum: React.FC<TypeSpec & { f: number; items: DrumItem[]; dur?: number; plate?: string; tile?: [string, string]; pitch?: number; cx?: number; cy?: number }> = ({ f, items, dur = 84, plate = "#000000", tile = ["#353335", "#1D1B20"], pitch = 200, cx = 960, cy = 540, size = 206, weight = 545, tracking = -0.02 }) => {
  const id = React.useId().replace(/:/g, ""), pos = posAt(f, items.length, dur);
  return (
    <FullSvg>
      <defs><linearGradient id={id} x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor={tile[0]} /><stop offset={1} stopColor={tile[1]} /></linearGradient></defs>
      {items.map((it, i) => {
        const d = (i - pos) * pitch, a = Math.abs(d); if (a > 330) return null;
        const sx = 1.07 * Math.exp(-0.0021 * (Math.sqrt(a * a + 900) - 30)), sy = sx * Math.cos(Math.min(1.35, a / 332)), v = Math.max(0, 1 - 0.0027 * a) * Math.min(1, Math.max(0, (330 - a) / 60));
        const T = it.icon ? size * 0.82 : 0, gap = T ? size * 0.25 : 0, L = layoutLine(it.name, 0, size * 0.364, { size, weight, tracking }), x = -(T + gap + L.w) / 2, k = Math.min(1, 1560 / (T + gap + L.w)); // long names shrink to stay in frame
        return (
          <g key={it.name} transform={`translate(${cx} ${cy + d}) scale(${sx * k} ${sy * k})`}>
            {T > 0 && <g opacity={v} transform={`translate(${x} ${-T / 2}) scale(${T / 100})`}><rect x={0.5} y={0.5} width={99} height={99} rx={23} fill={`url(#${id})`} stroke="#6A6A6E" strokeWidth={0.9} />{it.icon}</g>}
            <g transform={`translate(${x + T + gap - L.x0} 0)`}>{L.g.map((g) => <Glyph key={g.i} g={g} line={L} fill={mixHex(plate, it.color, v)} />)}</g>
          </g>
        );
      })}
    </FullSvg>
  );
};
