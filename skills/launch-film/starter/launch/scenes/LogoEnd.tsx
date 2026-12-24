/**
 * LogoEnd — icon lands in the centre, slides left while the wordmark slides out from BEHIND it
 * (clip edge hidden under the icon, so no letter is ever visibly cut), tagline rises, gentle hold.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { AppIcon } from "../Logo";
import { useTextWidths } from "../measure";
import { mix, prog } from "../motion";
import { Stage } from "../Stage";
import { KineticLines } from "../KineticLines";

export type LogoEndProps = { brand: Brand; icon?: number; word?: number; taglineAt?: number; fadeOutAt?: number };

export const LogoEnd: React.FC<LogoEndProps> = ({ brand, icon = 150, word = 128, taglineAt = 70, fadeOutAt }) => {
  const f = useCurrentFrame();
  const wStyle = displayStyle(word, 650);
  const { widths, probe } = useTextWidths([brand.name], wStyle);
  const gap = icon * 0.3;
  const total = icon + gap + widths[0];
  const land = prog(f, 0, 36, "settle");
  const slide = prog(f, 26, 72, "whip");
  const iconCx = mix(960, 960 - total / 2 + icon / 2, slide);
  const cy = 500;
  const wordLeft = 960 - total / 2 + icon + gap; // final
  const clipLeft = iconCx; // text hidden left of the icon centre
  const tx = mix(-(widths[0] + gap + icon / 2), 0, slide);
  const out = fadeOutAt === undefined ? 0 : prog(f, fadeOutAt, fadeOutAt + 36, "soft");
  return (
    <Stage glow={brand.accent} glowAt={[50, 46]} glowSize={900} glowStrength={0.09 * land}>
      {probe}
      <AbsoluteFill style={{ opacity: 1 - out }}>
        <div style={{ position: "absolute", left: clipLeft, right: 0, top: cy - word * 0.7, height: word * 1.4, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: wordLeft - clipLeft, top: 0, ...wStyle, color: "#fff", lineHeight: `${word * 1.4}px`, transform: `translateX(${tx}px)` }}>{brand.name}</div>
        </div>
        <div style={{ position: "absolute", left: iconCx - icon / 2, top: cy - icon / 2, transform: `scale(${mix(0.6, 1, land)})`, opacity: Math.min(1, land * 4) }}>
          <AppIcon brand={brand} size={icon} />
        </div>
        <KineticLines size={46} weight={500} color={brand.dim} x={0} y={cy + 120} align="center" lines={[{ text: brand.tagline, at: taglineAt }]} />
      </AbsoluteFill>
    </Stage>
  );
};
