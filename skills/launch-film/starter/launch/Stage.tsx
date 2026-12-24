/**
 * Stage: the quiet plate every shot sits on. Near-black, an optional soft accent glow behind the hero,
 * a faint vignette and static film grain so flat colour never bands or looks "digital".
 */
import React from "react";
import { AbsoluteFill } from "remotion";

export const Stage: React.FC<{
  plate?: string;
  glow?: string;
  glowAt?: [number, number];
  glowSize?: number;
  glowStrength?: number;
  grain?: number;
  vignette?: boolean;
  children?: React.ReactNode;
}> = ({ plate = "#050505", glow, glowAt = [50, 55], glowSize = 900, glowStrength = 0.22, grain = 0.06, vignette = true, children }) => (
  <AbsoluteFill style={{ background: plate, overflow: "hidden" }}>
    {glow && (
      <AbsoluteFill
        style={{
          background: `radial-gradient(${glowSize}px ${glowSize * 0.62}px at ${glowAt[0]}% ${glowAt[1]}%, ${glow} 0%, transparent 70%)`,
          opacity: glowStrength,
        }}
      />
    )}
    {children}
    {vignette && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />}
    {grain > 0 && (
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <filter id="stageGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.2" />
        </filter>
        <rect width="100%" height="100%" filter="url(#stageGrain)" />
      </svg>
    )}
  </AbsoluteFill>
);
