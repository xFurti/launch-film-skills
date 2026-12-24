/**
 * OpeningTitle — kinetic headline that builds word by word on a dark plate while two accent orbs drift at the
 * edges; then the orbs swell and merge into a full accent plate and the brand name lands on it.
 * The line re-centres smoothly as words join (real measured widths, nothing is clipped sideways).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { GradientOrbField, Orb } from "../GradientOrbField";
import { useTextWidths } from "../measure";
import { mix, prog } from "../motion";
import { Stage } from "../Stage";

export type TitleWord = { text: string; at: number; accent?: boolean };

export type OpeningTitleProps = {
  brand: Brand;
  words: TitleWord[];
  /** frame the orbs start merging into the plate; omit for no flood */
  floodAt?: number;
  size?: number;
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, v * k)));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export const OpeningTitle: React.FC<OpeningTitleProps> = ({ brand, words, floodAt, size = 132 }) => {
  const f = useCurrentFrame();
  const style = displayStyle(size, 600);
  const space = size * 0.26;
  const { widths, probe } = useTextWidths(words.map((w) => w.text), style);
  const ps = words.map((w) => prog(f, w.at, w.at + 40, "settle"));
  const total = widths.reduce((s, w, i) => s + (w + (i ? space : 0)) * ps[i], 0);
  let cx = 960 - total / 2;

  // orbs: drift at the edges, then swell and merge into the plate
  const fl = floodAt === undefined ? 0 : prog(f, floodAt, floodAt + 34, "whip");
  const drift = prog(f, 0, floodAt ?? 300, "soft");
  const orbs: Orb[] = [
    { x: mix(1760, 1500, drift), y: mix(-120, 40, drift), r: mix(mix(150, 230, drift), 1500, fl), energy: 1 },
    { x: mix(120, 380, drift), y: mix(1220, 1060, drift), r: mix(mix(170, 250, drift), 1500, fl), energy: 1 },
  ];
  const lineOut = prog(f, (floodAt ?? 9999) - 4, (floodAt ?? 9999) + 16, "accelerate");
  const nameIn = floodAt === undefined ? 0 : prog(f, floodAt + 18, floodAt + 58, "settle");

  return (
    <Stage grain={0.05} vignette={fl < 0.4}>
      {probe}
      <GradientOrbField
        width={1920}
        height={1080}
        orbs={orbs}
        merge={mix(60, 400, fl)}
        plate={fl}
        plateCenters={[300, 150, 1700, 1000]}
        bg={[0, 0, 0, 0]}
        seed={f}
        palette={{ core: brand.accentHi, mid: brand.accent, rim: brand.accentLo, plateRed: brand.accent, plateYellow: brand.accentHi, dim: shade(brand.accentLo, 0.6) }}
        style={{ position: "absolute", inset: 0 }}
      />
      {/* headline */}
      <AbsoluteFill style={{ opacity: 1 - lineOut, transform: `translateY(${-40 * lineOut}px)` }}>
        {words.map((w, i) => {
          const x = cx;
          cx += (widths[i] + space) * ps[i];
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 540 - size * 0.62, height: size * 1.3, overflow: "hidden", opacity: Math.min(1, ps[i] * 4) }}>
              <div style={{ ...style, whiteSpace: "pre", lineHeight: `${size * 1.24}px`, color: w.accent ? brand.accent : brand.ink, transform: `translateY(${(1 - ps[i]) * 100}%)` }}>{w.text}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      {/* brand name on the flood */}
      {nameIn > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ overflow: "hidden", height: 260, paddingTop: 10 }}>
            <div style={{ ...displayStyle(220, 650), color: "#fff", lineHeight: "250px", transform: `translateY(${(1 - nameIn) * 100}%)` }}>{brand.name}</div>
          </div>
        </AbsoluteFill>
      )}
    </Stage>
  );
};
