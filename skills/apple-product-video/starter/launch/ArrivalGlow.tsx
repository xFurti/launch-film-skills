/**
 * ArrivalGlow: light inside a screen when something lands: a ring opens from the landing point while the inner edge of the phone warms up, then fades.
 * Put it inside <FlatPhone> before the UI. f = frames since the last arrival (start at about -4). ~32 frames.
 */
import React from "react";
import { squircle } from "./FlatPhone";
import { keys } from "./planeCamera";

const ring = keys([[-5, 0], [-1, 0.6], [6, 0.62], [11, 0.32], [16, 0]]), rad = keys([[-5, 20], [-1, 84], [3, 152], [8, 165], [16, 184]]), hole = keys([[-1, 0], [3, 0.1], [7, 0.36], [11, 0.55], [16, 0.7]]), rim = keys([[-4, 0], [4, 1], [10, 0.92], [16, 0.6], [22, 0.3], [30, 0]]), soft = keys([[-4, 3], [3, 11], [11, 23], [30, 30]]);
export const ArrivalGlow: React.FC<{ f: number; color: string; x?: number; y?: number; w?: number; h?: number; r?: number }> = ({ f, color, x = 196.5, y = 262, w = 393, h = 852, r = 56 }) => {
  const id = React.useId().replace(/:/g, ""), k = hole(f), d = squircle(0, 0, w, h, r);
  if (f < -5 || f > 30) return null;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><radialGradient id={`${id}a`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={rad(f)}><stop offset={0} stopColor={color} stopOpacity={Math.max(0.02, 0.5 - k * 3)} /><stop offset={k} stopColor={color} stopOpacity={Math.max(0.02, 0.45 - k)} /><stop offset={k + (1 - k) * 0.45} stopColor={color} stopOpacity={0.5} /><stop offset={1} stopColor={color} stopOpacity={0} /></radialGradient>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={soft(f)} /></filter></defs>
      <rect width={w} height={h} fill={`url(#${id}a)`} opacity={ring(f) * 0.7} /><path d={d} fill="none" stroke={color} strokeWidth={soft(f) * 2} filter={`url(#${id}b)`} opacity={rim(f) * 0.42} />
    </svg>
  );
};
