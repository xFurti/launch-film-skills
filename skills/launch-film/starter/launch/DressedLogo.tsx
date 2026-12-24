/**
 * DressedLogo: the end lockup rises, each letter puts on a costume (something the product does), then they turn into the plain
 * wordmark one after the other. Costumes are glyph treatments (`cut`, `grid`, `burst`, `hue`, `neon`, `wheel`) or your own drawing.
 * Choose costumes that show real features; the last frame must be the untouched logo.
 */
import React from "react";
import { FullSvg, Glyph, GlyphAt, layoutLine, Line, TypeSpec } from "./glyphs";
import { prog } from "./motion";

export type Costume = "cut" | "grid" | "burst" | "hue" | "neon" | "wheel" | ((box: GlyphAt, f: number) => React.ReactNode);
export type Dress = { as: Costume; color?: string; /** frame, from the start of the scene, when it becomes plain */ until: number };

const Dressed: React.FC<{ g: GlyphAt; line: Line; d: Dress; f: number; id: string; colors: string[] }> = ({ g, line, d, f, id, colors }) => {
  const c = d.color ?? colors[0], w = g.r - g.l, h = g.b - g.t, cx = (g.l + g.r) / 2, cy = (g.t + g.b) / 2, q = Math.floor(f / 5); // costumes step at 12 fps: handmade, against the smooth type
  if (typeof d.as === "function") return <>{d.as(g, f)}</>;
  switch (d.as) {
    case "cut": return <><Glyph g={g} line={line} fill={c} /><Glyph g={g} line={line} fill="none" rest={{ stroke: "#fff", strokeWidth: 2.6, strokeDasharray: "10 7", strokeDashoffset: -q * 4 }} /></>;
    case "grid": { const x = g.l - 2, W = w + 4, y = g.t - 2, H = h + 4, e = 11; return <><Glyph g={g} line={line} fill={c} /><path d={`M${x} ${y}h${W}v${H}h${-W}zM${x + W / 3} ${y}v${H}M${x + (2 * W) / 3} ${y}v${H}M${x} ${y + H / 3}h${W}M${x} ${y + (2 * H) / 3}h${W}`} fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.9} /><path d={`M${x} ${y + e}v${-e}h${e}M${x + W - e} ${y}h${e}v${e}M${x + W} ${y + H - e}v${e}h${-e}M${x + e} ${y + H}h${-e}v${-e}`} fill="none" stroke="#fff" strokeWidth={3.2} /></>; }
    case "burst": { const n = 22, p = Array.from({ length: n * 2 }, (_, k) => { const a = (k * Math.PI) / n + (q % 2) * 0.07, r = k % 2 ? 0.8 : 0.98; return `${k ? "L" : "M"}${cx + Math.cos(a) * r * (w * 0.66 + 14)} ${cy + Math.sin(a) * r * (h * 0.62 + 14)}`; }).join("") + "Z"; return <><path d={p} fill={colors[1] ?? "#FFD84A"} stroke="#fff" strokeWidth={2} strokeLinejoin="round" /><Glyph g={g} line={line} dx={5} dy={3} fill="#2A0A18" /><Glyph g={g} line={line} fill={c} /></>; }
    case "hue": return <><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={g.l} y1={g.t} x2={g.r} y2={g.b}>{colors.map((k, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={k} />)}</linearGradient><mask id={`${id}m`} maskUnits="userSpaceOnUse" x={g.l - 9} y={g.t - 9} width={w + 18} height={h + 18}><Glyph g={g} line={line} /></mask></defs><rect x={g.l - 9} y={g.t - 9} width={w + 18} height={h + 18} fill={`url(#${id})`} mask={`url(#${id}m)`} /></>;
    case "neon": return <><defs><filter id={id} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={8} /></filter></defs>{q % 3 !== 1 && <g filter={`url(#${id})`}><Glyph g={g} line={line} fill="none" rest={{ stroke: c, strokeWidth: 9 }} /></g>}<Glyph g={g} line={line} fill="none" rest={{ stroke: c, strokeWidth: 4.5, strokeLinejoin: "round" }} /></>;
    case "wheel": { const r = Math.max(w, h) / 2, a = q * 0.5; return <>{Array.from({ length: 60 }, (_, i) => { const t = (i * Math.PI) / 30; return <line key={i} x1={cx + (r - 6) * Math.cos(t)} y1={cy + (r - 6) * Math.sin(t)} x2={cx + (r - 6) * Math.cos(t + 0.115)} y2={cy + (r - 6) * Math.sin(t + 0.115)} stroke={colors[Math.floor((i / 60) * colors.length)]} strokeWidth={8} />; })}<circle cx={cx + r * 0.5 * Math.cos(a)} cy={cy + r * 0.5 * Math.sin(a)} r={r * 0.14} fill="#fff" /></>; }
  }
};

export const DressedLogo: React.FC<TypeSpec & { f: number; name: string; dress: (Dress | null)[]; colors: string[]; /** frame the costumes appear */ at?: number; mark?: React.ReactNode; /** px, square, drawn at 0,0 */ markSize?: number; color?: string; cx?: number; y?: number }> = ({ f, name, dress, colors, at = 14, mark, markSize = 150, color = "#fff", cx = 960, y = 600, size = 170, weight = 600, tracking = -0.02 }) => {
  const id = React.useId().replace(/:/g, ""), M = mark ? markSize + size * 0.28 : 0, L = layoutLine(name, cx + M / 2, y, { size, weight, tracking }), rise = 150 * (1 - prog(f, 0, at + 14, "settle"));
  return (
    <>
      <FullSvg><g transform={`translate(0 ${rise})`} opacity={prog(f, 0, at, "soft")}>
        {L.g.map((g, i) => { const d = dress[i]; if (d && f >= at && f < d.until) return <Dressed key={i} g={g} line={L} d={d} f={f - at} id={`${id}${i}`} colors={colors} />; const k = d && f >= d.until ? 1 + 0.16 * (1 - prog(f, d.until, d.until + 8, "settle")) : 1; return <Glyph key={i} g={g} line={L} s={k} fill={color} />; })}
      </g></FullSvg>
      {mark && <div style={{ position: "absolute", left: L.x0 - M, top: y - size * 0.364 - markSize / 2, width: markSize, height: markSize, transform: `translateY(${rise}px)`, opacity: prog(f, 0, at, "soft") }}>{mark}</div>}
    </>
  );
};
