/**
 * LagNodes: details branch off a line. Each dot runs down its own branch and stops; its label is still travelling and catches up a few
 * frames later, one after the other. The delay between dot and label is what makes them feel attached rather than faded in.
 * `lagCues` = when each dot stops. Dots use `settle`; labels close the gap exponentially.
 */
import React from "react";
import { displayFamily } from "./fonts";
import { FullSvg } from "./glyphs";
import { clamp01, prog } from "./motion";

export type Node = { /** where it leaves the line */ x: number; y: number; /** signed length of the branch, px */ drop: number; label: string; value?: string };
type Lag = { nodes: Node[]; every?: number; dur?: number };
export const lagCues = ({ nodes, every = 7, dur = 26 }: Lag) => nodes.map((_, i) => Math.round(i * every + dur * 0.45));
export const LagNodes: React.FC<Lag & { f: number; accent: string; ink?: string; dim?: string; wire?: string; size?: number; /** how far behind the label starts, px */ lag?: number }> = ({ f, nodes, every = 7, dur = 26, accent, ink = "#F5F5F7", dim = "#8E8E93", wire = "#3A3A3D", size = 46, lag = 90 }) => (
  <FullSvg>
    {nodes.map((n, i) => {
      const t = f - i * every;
      if (t < 0) return null;
      const y = n.y + n.drop * prog(t, 0, dur, "settle"), side = Math.sign(n.drop), late = side * lag * Math.exp(-Math.max(0, t - 2) / 9), ty = y + late + side * size * (side < 0 ? 0.95 : 1.55);
      return (
        <g key={n.label}>
          <path d={`M${n.x} ${n.y}V${y}`} stroke={wire} strokeWidth={3} />
          <circle cx={n.x} cy={n.y} r={6} fill={accent} />
          <circle cx={n.x} cy={y} r={13} fill={accent} />
          <g opacity={clamp01(t / 6)} textAnchor="middle" fontFamily={displayFamily()} fontSize={size}>
            <text x={n.x} y={ty - (side < 0 && n.value ? size * 1.15 : 0)} fill={n.value ? dim : ink} fontWeight={500} letterSpacing="-0.01em">{n.label}</text>
            {n.value && <text x={n.x} y={ty + (side < 0 ? 0 : size * 1.15)} fill={ink} fontWeight={600} letterSpacing="-0.02em" style={{ fontVariantNumeric: "tabular-nums" }}>{n.value}</text>}
          </g>
        </g>
      );
    })}
  </FullSvg>
);
