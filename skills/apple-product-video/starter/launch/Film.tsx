/**
 * Film — assembles library scenes from a config. Scenes are placed on a musical grid (bars), each one
 * overlaps the next by `overlap` frames and leaves with a short push (scale + blur + fade) over the incoming one.
 * A scene the library doesn't have = write a new component and add it to SCENES (the "director" half).
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Brand } from "./brand";
import { Fonts } from "./fonts";
import { prog } from "./motion";
import { OpeningTitle, OpeningTitleProps } from "./scenes/OpeningTitle";
import { PhoneHero } from "./scenes/PhoneHero";
import { BigNumber, BigNumberProps } from "./scenes/BigNumber";
import { InputPill, InputPillProps } from "./scenes/InputPill";
import { ConfirmGlyph, ConfirmGlyphProps } from "./scenes/ConfirmGlyph";
import { DonutBreakdown, DonutBreakdownProps } from "./scenes/DonutBreakdown";
import { LogoEnd, LogoEndProps } from "./scenes/LogoEnd";
import { PhoneRevealProps } from "./PhoneReveal";

type P<T> = Omit<T, "brand">;
export type SceneSpec =
  | { scene: "OpeningTitle"; bars: number; props: P<OpeningTitleProps> }
  | { scene: "PhoneHero"; bars: number; props: Omit<PhoneRevealProps, "glow"> }
  | { scene: "BigNumber"; bars: number; props: P<BigNumberProps> }
  | { scene: "InputPill"; bars: number; props: P<InputPillProps> }
  | { scene: "ConfirmGlyph"; bars: number; props: P<ConfirmGlyphProps> }
  | { scene: "DonutBreakdown"; bars: number; props: P<DonutBreakdownProps> }
  | { scene: "LogoEnd"; bars: number; props: P<LogoEndProps> };

export type Sfx = { src: string; at: number; volume: number };
export type FilmSpec = {
  brand: Brand;
  fps: number;
  bpm: number;
  /** frame of the first downbeat in the music */
  downbeat: number;
  music?: { src: string; volume: number };
  sfx?: Sfx[];
  overlap?: number;
  /** total length; the last scene is extended to fill it */
  frames: number;
  scenes: SceneSpec[];
};

const SCENES: Record<SceneSpec["scene"], React.FC<any>> = {
  OpeningTitle, PhoneHero, BigNumber, InputPill, ConfirmGlyph, DonutBreakdown, LogoEnd,
};

export const barFrames = (s: Pick<FilmSpec, "fps" | "bpm">) => (s.fps * 60 * 4) / s.bpm;

/** start frame of every scene: scene 0 starts at 0, the rest on bar lines */
export const sceneStarts = (spec: FilmSpec) => {
  const b = barFrames(spec);
  let bars = 0;
  return spec.scenes.map((s, i) => {
    const start = i === 0 ? 0 : Math.round(spec.downbeat + bars * b);
    bars += s.bars;
    return start;
  });
};

const Leaving: React.FC<{ len: number; overlap: number; children: React.ReactNode }> = ({ len, overlap, children }) => {
  const f = useCurrentFrame();
  const o = prog(f, len - overlap, len, "accelerate");
  return <AbsoluteFill style={{ opacity: 1 - o, transform: `scale(${1 + 0.05 * o})`, filter: o > 0 ? `blur(${o * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Film: React.FC<{ spec: FilmSpec }> = ({ spec }) => {
  const starts = sceneStarts(spec);
  const ov = spec.overlap ?? 8;
  const items = spec.scenes.map((s, i) => {
    const end = i < spec.scenes.length - 1 ? starts[i + 1] : spec.frames;
    return { s, from: starts[i], len: end - starts[i] + (i < spec.scenes.length - 1 ? ov : 0) };
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      {/* later scenes first, so the leaving scene sits on top of the incoming one during the overlap */}
      {[...items].reverse().map(({ s, from, len }, k) => {
        const C = SCENES[s.scene];
        const last = k === 0;
        return (
          <Sequence key={from} from={from} durationInFrames={len}>
            {last ? <C brand={spec.brand} {...s.props} /> : (
              <Leaving len={len} overlap={ov}>
                <C brand={spec.brand} {...s.props} />
              </Leaving>
            )}
          </Sequence>
        );
      })}
      {spec.music && <Audio src={staticFile(spec.music.src)} volume={spec.music.volume} />}
      {(spec.sfx ?? []).map((x, i) => (
        <Sequence key={i} from={x.at}>
          <Audio src={staticFile(x.src)} volume={x.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
