/**
 * Third example, 6.8 s, type only, black plate: three verbs, the offer, everything included, the name.
 * The idea: each line does what it says. "Get paid." gathers, "See it clearly." comes into focus, "Send it." leaves.
 * Copy the reasoning, not the shots: pick the verbs of your product first, then the move that acts each one out.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { KAIRO as B } from "./brand";
import { useFilmFrame } from "./clock";
import { DressedLogo } from "./DressedLogo";
import { WhenFonts } from "./glyphs";
import { GrowLine } from "./GrowLine";
import { LetterFly, SwellLine } from "./LetterFly";
import { AppIcon } from "./Logo";
import { DrumItem, NameDrum } from "./NameDrum";
import { PixelScan } from "./PixelScan";
import { SnapLine } from "./SnapLine";

export const WORDS_FRAMES = 408;
export const W = { snap: 0, scan: 54, swell: 106, fly: 128, grow: 150, out: 226, drum: 236, logo: 312 };
const WARM = [B.accent, "#FFB02E", "#FFE27A", "#FF7A9A", "#E0307A"];
const s = { fill: "none", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ITEMS: DrumItem[] = [
  { name: "Accounts", color: "#FF5A1F", icon: <path d="M22 42L50 24L78 42M28 52V70M50 52V70M72 52V70M22 78H78" stroke="#FF8A4C" {...s} /> },
  { name: "Cards", color: "#FF8A1F", icon: <path d="M20 32H80V70H20ZM20 45H80M30 58H44" stroke="#FFAA55" {...s} /> },
  { name: "Savings", color: "#FFB82E", icon: <path d="M50 78V46M50 52C50 36 38 30 26 30C26 44 36 52 50 52M50 46C50 32 62 24 76 24C76 38 66 46 50 46" stroke="#FFCC66" {...s} /> },
  { name: "Budgets", color: "#FFE27A", icon: <path d="M50 22A28 28 0 1 0 78 50H50Z M60 20A24 24 0 0 1 80 40" stroke="#FFE9A0" {...s} /> },
  { name: "Travel", color: "#FF9A9A", icon: <path d="M24 56L76 28L60 78L48 60Z M48 60L76 28" stroke="#FFB8B8" {...s} /> },
  { name: "Split bills", color: "#FF6A8E", icon: <path d="M50 78V54M50 54C50 40 26 44 26 26M50 54C50 40 74 44 74 26M18 34L26 24L34 34M66 34L74 24L82 34" stroke="#FF90AC" {...s} /> },
  { name: "Insights", color: "#E8408A", icon: <path d="M22 78H80M30 66V52M50 66V32M70 66V42" stroke="#FF78B0" {...s} strokeWidth={10} /> },
];
/** own costumes: what the app does. i = a balance growing, o = a coin turning */
const bar = (g: { l: number; r: number; t: number; b: number }, f: number) => { const k = [0.35, 0.55, 0.72, 0.9, 1][Math.min(4, Math.floor(f / 5))], h = (g.b - g.t) * k; return <><rect x={g.l - 4} y={g.b - h} width={g.r - g.l + 8} height={h} rx={5} fill="#FFB02E" /><path d={`M${(g.l + g.r) / 2 - 13} ${g.b - h - 10}l13 -14l13 14`} fill="none" stroke="#FFB02E" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></>; };
const coin = (g: { l: number; r: number; t: number; b: number }, f: number) => { const cx = (g.l + g.r) / 2, cy = (g.t + g.b) / 2, r = (g.b - g.t) / 2, k = [1, 0.7, 0.18, 0.7][Math.floor(f / 5) % 4]; return <g transform={`translate(${cx} ${cy}) scale(${k} 1)`}><circle r={r} fill="#FFD65A" /><circle r={r * 0.76} fill="none" stroke="#C98A10" strokeWidth={4} /><path d={`M${r * 0.3} ${-r * 0.36}A${r * 0.46} ${r * 0.46} 0 1 0 ${r * 0.3} ${r * 0.36}M${-r * 0.56} ${-r * 0.1}H${r * 0.1}M${-r * 0.56} ${r * 0.14}H${r * 0.04}`} fill="none" stroke="#A86E08" strokeWidth={5.5} strokeLinecap="round" /></g>; };

export const DRESS_UNTIL = [44, 34, 50, 39, 58];
export const KairoWords: React.FC = () => {
  const f = useFilmFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <WhenFonts>
        {f < W.scan ? <SnapLine f={f} text="Get paid." />
          : f < W.swell ? <PixelScan f={f - W.scan} text="See it clearly." accent="#FFC21F" glow={B.accent} dur={34} />
          : f < W.fly ? <SwellLine f={f - W.swell} text="Send it." colors={[B.accent]} />
          : f < W.grow ? <LetterFly f={f - W.fly} text="Send it." colors={[B.accent, "#E0307A", "#FF7A9A", "#FFB02E", "#FF5A1F"]} hero={3} />
          : f < W.drum ? <GrowLine f={f - W.grow} text="Free for 3 months." first="Free" hot="3 months" colors={WARM} out={W.out - W.grow} note="Then €4.99 a month. Example copy." />
          : <>{f < W.logo + 8 && <NameDrum f={f - W.drum} items={ITEMS} dur={W.logo - W.drum + 4} />}{f >= W.logo && <AbsoluteFill style={{ transform: `scale(${1 + 0.00035 * (f - W.logo)})` }}><DressedLogo f={f - W.logo} name={B.name} colors={WARM} size={250} y={630} mark={<AppIcon brand={B} size={220} />} markSize={220}
              dress={[{ as: "burst", until: DRESS_UNTIL[0] }, { as: "cut", until: DRESS_UNTIL[1] }, { as: bar, until: DRESS_UNTIL[2] }, { as: "grid", color: "#FF7A9A", until: DRESS_UNTIL[3] }, { as: coin, until: DRESS_UNTIL[4] }]} /></AbsoluteFill>}</>}
      </WhenFonts>
    </AbsoluteFill>
  );
};
