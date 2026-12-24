/**
 * Fifth example, 6.4 s: one piece of colour lives through the whole film and is never faded out.
 *   the light reads the expenses and reaches the button -> the button is pressed and floods the frame -> the flood shrinks to a ball
 *   behind "Where" -> the ball becomes a stroke that sweeps round "did it go?" -> the stroke lands as the spending line -> the answers
 *   branch off it.
 * To adapt: write the chain first (what the accent object IS in every shot), then the words, then PATH. Sound: kairo-trace.cues.json.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Brand, KAIRO } from "./brand";
import { useFilmFrame } from "./clock";
import { FullSvg, WhenFonts } from "./glyphs";
import { InkStroke, Pt, strokeAt, strokeStop } from "./InkStroke";
import { LagNodes, Node } from "./LagNodes";
import { LandingWord } from "./LandingWord";
import { Lockup } from "./Logo";
import { mix, prog, tween } from "./motion";
import { keys } from "./planeCamera";
import { SpotLine, spotEnd, spotStops } from "./SpotLine";

export const TRACE_FRAMES = 384;
export const TT = { press: 76, flood: 82, black: 100, where: 98, go: 146, line: 206, nodes: 244, logo: 272 };
// ball in the middle, out of the frame on the right, round the words, then the last five points are the chart
const PATH: Pt[] = [[980, 560], [1330, 860], [1800, 800], [1990, 420], [1500, 150], [700, 130], [110, 330], [60, 700], [240, 850], [560, 730], [900, 790], [1280, 620], [1690, 560]];
const CHART = 8;
const HEAD = keys([[118, 0], [130, 0.06], [146, 0.29], [160, 0.47], [178, 0.6], [196, 0.69], [212, 0.8], [230, 0.95], [246, 1]]);
const LEN = keys([[118, 0], [132, 0.05], [148, 0.15], [164, 0.19], [186, 0.17], [200, 0.14]]);
const R = keys([[100, 1320], [103, 860], [107, 540], [112, 310], [119, 170], [128, 120], [142, 66], [160, 40], [186, 28], [214, 12], [240, 5]]);
const SOFT = keys([[96, 60], [110, 44], [120, 26], [132, 10], [150, 4], [200, 1.4], [240, 0.4]]);
/** where the head of the stroke is, for the sound that follows it */
export const traceHead = (f: number): Pt => strokeAt(PATH, HEAD(f));

const LINE = { text: "Rent Trains Coffee Dinner", size: 104, cx: 860 };
const Film: React.FC<{ brand: Brand }> = ({ brand }) => {
  const f = useFilmFrame(), dark = f >= TT.black;
  const stops = spotStops(LINE), end = spotEnd(LINE) + 120;
  const light = keys([[0, stops[0] - 60], [14, stops[1]], [32, stops[2]], [48, stops[3]], [64, end]])(f), slide = tween(f, 44, TT.flood, 0, 960 - end, "travel");
  const press = prog(f, TT.press - 5, TT.press, "ui") - prog(f, TT.press, TT.press + 7, "ui"), flood = prog(f, TT.flood, TT.black, "accelerate");
  const bx = end + slide, br = mix(58, 1240, flood) * (1 - 0.12 * press), glyph = 1 - prog(f, TT.flood, TT.flood + 9, "ui");
  const from = strokeStop(PATH, CHART), head = HEAD(f), tail = mix(Math.max(0, head - LEN(f)), from, prog(f, 196, 222, "soft"));
  const nodes: Node[] = ([[9, 120, "Home", "$1,240"], [10, -130, "Travel", "$312"], [11, 150, "Food", "$286"]] as const).map(([i, drop, label, value]) => ({ x: PATH[i][0], y: PATH[i][1], drop, label, value }));
  const drift = 1 + 0.045 * prog(f, TT.line, TRACE_FRAMES + 60, "soft"); // the last shot is held, never frozen
  const up = prog(f, TT.logo, TT.logo + 40, "settle");
  return (
    <AbsoluteFill style={{ background: dark ? brand.plate : "#FFFEFC" }}>
      {!dark && <div style={{ position: "absolute", inset: 0, transform: `translateX(${slide}px)` }}><SpotLine {...LINE} light={light} on={1 - prog(f, 60, 78, "soft")} rest={f > 60 ? "#DDDBD8" : undefined} bar={f < 52 ? brand.accent : undefined} o={1 - flood} /></div>}
      {!dark && (
        <FullSvg>
          <defs><radialGradient id="traceBtn" cx="0.4" cy="0.28" r="0.85"><stop offset="0" stopColor={brand.accentHi} /><stop offset="0.6" stopColor={brand.accent} /><stop offset="1" stopColor={brand.accent} /></radialGradient></defs>
          <circle cx={bx} cy={540} r={br} fill="url(#traceBtn)" style={{ filter: flood > 0.02 ? `blur(${Math.min(40, br * 0.08)}px)` : undefined }} />
          <path d="M-20 0H20M4 -17L21 0L4 17" transform={`translate(${bx} 540) scale(${1 - 0.12 * press})`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={glyph} />
        </FullSvg>
      )}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${drift})`, transformOrigin: "50% 62%" }}>
        {dark && <InkStroke path={PATH} head={head} tail={tail} r={R(f)} taper={mix(0.16, 1, prog(f, 200, 236, "soft"))} soft={SOFT(f)} colors={{ base: brand.accent, hot: brand.accent, pale: brand.accentHi }} />}
        <LagNodes f={f - TT.nodes} nodes={nodes} accent={brand.accent} size={56} />
      </div>
      {dark && f < TT.go && <LandingWord f={f - TT.where} text="Where" />}
      {f >= TT.go && f < TT.line + 8 && <LandingWord f={f - TT.go} text="did it go?" o={1 - prog(f, TT.line - 8, TT.line + 8, "soft")} />}
      {up > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center", opacity: prog(f, TT.logo, TT.logo + 10, "soft"), transform: `translateY(${(1 - up) * 70}px)` }}><Lockup brand={brand} size={112} color={brand.ink} /></div>}
    </AbsoluteFill>
  );
};
export const KairoTrace: React.FC<{ brand?: Brand }> = ({ brand = KAIRO }) => <WhenFonts><Film brand={brand} /></WhenFonts>;
