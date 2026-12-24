/**
 * Gauge: half-circle meter made of one solid band with a thin line every `step` degrees, and a pale ring closing the circle below.
 * SVG group centred on 0,0 (outer radius 450): scale it. The same gauge can be the hero of a shot and then sit in the app.
 * Two things make it look right: the lines are thin (about 5 of 450), and the band always ends on a line (it clicks, it does not slide).
 */
import React from "react";

const at = (r: number, d: number) => [r * Math.sin((d * Math.PI) / 180), -r * Math.cos((d * Math.PI) / 180)];
const sector = (R: number, r: number, a: number, b: number) => { const p = [at(R, a), at(R, b), at(r, b), at(r, a)], l = b - a > 180 ? 1 : 0; return `M${p[0]}A${R} ${R} 0 ${l} 1 ${p[1]}L${p[2]}A${r} ${r} 0 ${l} 0 ${p[3]}Z`; };
/** arc from clock angle `a`, clockwise by `sweep` degrees: progress rings around icons */
export const arc = (cx: number, cy: number, r: number, a: number, sweep: number) => { const p = at(r, a), q = at(r, a + Math.max(0.1, sweep)); return `M${cx + p[0]} ${cy + p[1]}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${cx + q[0]} ${cy + q[1]}`; };

export const Gauge: React.FC<{ fill: number; accent: string; accentHi: string; rest?: string; line?: string; inner?: number; step?: number; ring?: boolean }> = ({ fill, accent, accentHi, rest = "#CACBC7", line = "rgba(20,24,12,0.24)", inner = 308, step = 3, ring = true }) => {
  const id = React.useId().replace(/:/g, ""), n = Math.round(180 / step), end = -90 + step * Math.floor(n * Math.min(1, fill) + 0.001);
  const pale = `color-mix(in srgb, ${accentHi} 45%, #fff)`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={-450} y2={0}><stop offset="0" stopColor={accent} /><stop offset="0.45" stopColor={accentHi} /><stop offset="1" stopColor={pale} /></linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={0} y2={450}><stop offset="0" stopColor={pale} stopOpacity={0.65} /><stop offset="1" stopColor={pale} stopOpacity={0.95} /></linearGradient>
      </defs>
      {ring && <path d={sector(450, inner, 90, 270)} fill={`url(#${id}b)`} />}
      {end > -90 && <path d={sector(450, inner, -90, end)} fill={`url(#${id}a)`} />}
      {Array.from({ length: n + 1 }, (_, i) => { const d = -90 + step * i, on = d <= end + 0.01, [x0, y0] = at(inner - 5, d), [x1, y1] = at(on ? 445 : 448, d); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={on ? line : rest} strokeWidth={4.7} />; })}
    </g>
  );
};
/** frames at which the band crosses each line: use them as "ticks" in scripts/audio/event-sound.py */
export const gaugeTicks = (fill: (f: number) => number, from: number, to: number, step = 3) => {
  const n = Math.round(180 / step), out: number[] = [];
  for (let f = from; f < to; f += 0.1) if (Math.floor(n * fill(f + 0.1) + 0.001) > Math.floor(n * fill(f) + 0.001)) out.push(Math.round(f * 10) / 10);
  return out;
};
