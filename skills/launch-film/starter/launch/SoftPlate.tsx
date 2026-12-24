/** SoftPlate: a near-white plate warmed by the brand colour towards the bottom, with tiny drifting specks. Light counterpart of Stage. */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { FrameCanvas, mixHex } from "./glyphs";

export const SoftPlate: React.FC<{ f: number; tint: string; base?: string; strength?: number; specks?: number }> = ({ f, tint, base = "#FFFEFC", strength = 0.24, specks = 130 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(60% 46% at 6% 0%, ${mixHex(base, tint, strength * 0.45)}, transparent), radial-gradient(90% 60% at 82% 112%, ${mixHex(base, tint, strength)}, transparent), linear-gradient(180deg, ${base} 48%, ${mixHex(base, tint, strength * 0.62)})` }}>
    <FrameCanvas paint={(c) => { for (let i = 0; i < specks; i++) { const r = (k: string) => random(`${k}speck${i}`); c.globalAlpha = (0.2 + 0.55 * r("o")) * (0.65 + 0.35 * Math.sin(f * 0.08 + 6.3 * r("p"))); c.fillStyle = "#fff"; c.beginPath(); c.arc((r("x") * 1920 + f * 0.12) % 1920, 1080 - r("y") ** 1.6 * 430 - f * 0.1, 1.7 + 1.6 * r("s"), 0, 7); c.fill(); } }} />
  </AbsoluteFill>
);
