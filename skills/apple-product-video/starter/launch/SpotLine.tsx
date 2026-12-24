/**
 * SpotLine: a line of labels read by a moving light. Every letter darkens by its own distance from the light, so attention slides
 * along the line instead of jumping from word to word. A short bar can travel under it.
 *   const c = spotStops({ text });                                   // centre x of every word
 *   const x = keys([[0, c[0]], [20, c[1]], [40, c[2]]]);             // where the light is
 *   <SpotLine text={text} light={x(f)} />
 */
import React from "react";
import { FullSvg, Glyph, layoutLine, mixHex, TypeSpec } from "./glyphs";
import { clamp01 } from "./motion";

type Spot = TypeSpec & { text: string; cx?: number; y?: number };
const lay = ({ text, cx = 960, y = 572, ...type }: Spot) => layoutLine(text, cx, y, { size: 84, weight: 540, tracking: -0.012, ...type });
export const spotStops = (p: Spot) => { const L = lay(p); let i = 0; return p.text.split(" ").map((w) => { const g = L.g.filter((q) => q.i >= i && q.i < i + w.length); i += w.length + 1; return (g[0].l + g[g.length - 1].r) / 2; }); };
/** right edge of the line, for the object that ends it */
export const spotEnd = (p: Spot) => { const L = lay(p); return L.x0 + L.w; };

export const SpotLine: React.FC<Spot & { light: number; ink?: string; rest?: string; /** half width of the light, px */ reach?: number; /** 0..1 how much the light is on */ on?: number; bar?: string; o?: number }> = ({ light, ink = "#0B0B0B", rest = "#D3D1CE", reach = 250, on = 1, bar, o = 1, ...p }) => {
  const L = lay(p);
  return (
    <FullSvg>
      <g opacity={o}>
        {L.g.map((g) => { const d = clamp01(Math.max(0, Math.abs((g.l + g.r) / 2 - light) - reach * 0.28) / (reach * 0.72)), k = d * d * (3 - 2 * d); return <Glyph key={g.i} g={g} line={L} fill={mixHex(rest, ink, (1 - k) * on)} />; })}
        {bar && <rect x={light - L.size * 0.8} y={L.y + L.size * 0.44} width={L.size * 1.6} height={5} rx={2.5} fill={bar} opacity={on} />}
      </g>
    </FullSvg>
  );
};
