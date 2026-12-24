/**
 * ConfirmGlyph — a security / success moment as one big symbol: frame corners draw in, the face scans,
 * then it resolves into an accent check and a short line rises underneath.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { mix, prog } from "../motion";
import { Stage } from "../Stage";
import { KineticLines } from "../KineticLines";

export type ConfirmGlyphProps = { brand: Brand; doneAt: number; line: string; sub?: string };

export const ConfirmGlyph: React.FC<ConfirmGlyphProps> = ({ brand, doneAt, line, sub }) => {
  const f = useCurrentFrame();
  const corners = prog(f, 0, 30, "settle");
  const scan = prog(f, 14, doneAt, "soft");
  const done = prog(f, doneAt, doneAt + 22, "settle");
  const pop = 1 + 0.06 * Math.sin(Math.PI * prog(f, doneAt, doneAt + 18, "soft"));
  const col = done > 0.3 ? brand.accent : "#F5F5F7";
  const S = 300;
  const L = 4 * 60; // corner path length (approx, 4 × (L-arc) segments)
  const scanY = mix(22, 54, (Math.sin(scan * Math.PI * 3) + 1) / 2);
  return (
    <Stage glow={brand.accent} glowAt={[50, 40]} glowSize={900} glowStrength={0.16 * done}>
      <div style={{ position: "absolute", left: 960 - S / 2, top: 400 - S / 2, width: S, height: S, transform: `scale(${pop * mix(0.9, 1, corners)})` }}>
        <svg width={S} height={S} viewBox="0 0 76 76" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M4 22V12a8 8 0 0 1 8-8h10 M54 4h10a8 8 0 0 1 8 8v10 M72 54v10a8 8 0 0 1-8 8H54 M22 72H12a8 8 0 0 1-8-8V54"
            stroke={col} strokeWidth={3.2} strokeDasharray={`${L * corners} ${L}`}
          />
          <g stroke="#F5F5F7" strokeWidth={3.2} opacity={(1 - done) * prog(f, 12, 26, "soft")}>
            <path d="M27 28v6 M49 28v6 M38 30v13h-4 M28 52q10 8 20 0" />
          </g>
          {scan > 0 && done < 1 && <line x1="10" x2="66" y1={scanY} y2={scanY} stroke={brand.accent} strokeWidth={1.4} opacity={0.8 * (1 - done)} />}
          <path d="M24 39l10 10 18-22" stroke={brand.accent} strokeWidth={4.2} strokeDasharray="50" strokeDashoffset={50 * (1 - done)} />
        </svg>
      </div>
      <KineticLines size={128} x={0} y={600} align="center" lines={[{ text: line, at: doneAt + 6 }]} />
      {sub && <KineticLines size={36} weight={500} color={brand.dim} x={0} y={770} align="center" lines={[{ text: sub, at: doneAt + 18 }]} />}
    </Stage>
  );
};
