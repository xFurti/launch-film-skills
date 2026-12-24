/**
 * ReelCounter: a value that runs, with every reel turning the way a mechanical counter does (units fast, thousands slowly).
 * You give the value at this frame; `roll` 1 = reels turning, 0 = plain digits at rest. Always bring roll back to 0: money must be readable at the end.
 * Use Odometer instead when separate events each add an amount. `reelTicks` = frames for the ratchet sound, dense where the value runs.
 */
import React from "react";
import { displayStyle } from "./fonts";
import { clamp01 } from "./motion";

export const ReelCounter: React.FC<{ value: number; roll?: number; size: number; color?: string; prefix?: string; weight?: number }> = ({ value, roll = 0, size, color = "#1D1D1F", prefix = "€", weight = 620 }) => {
  const P = size * 1.28, W = size * 0.63, H = size * 1.2, st: React.CSSProperties = { ...displayStyle(size, weight), fontFeatureSettings: '"tnum" 1', lineHeight: `${H}px`, color };
  const n = Math.max(1, Math.floor(Math.log10(Math.max(1, value * 1.015))) + 1), out: React.ReactNode[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const pos = value / 10 ** k, d = Math.floor(pos), first = k === n - 1 && k > 0, open = first ? clamp01((pos - 0.985) / 0.03) : 1; // a new leading digit opens its own slot, so the line recentres smoothly
    let off = (pos - d - 0.5) * roll; if (first && d <= 1) off = Math.max(0, d < 1 ? 0 : off);
    out.push(<div key={k} style={{ position: "relative", width: W * open, height: H, overflow: "hidden", opacity: open }}>
      {(roll > 0 ? [-1, 0, 1] : [0]).map((j) => { const v = first ? Math.max(1, d) + j : d + j; return v < (first ? 1 : 0) && (first || pos < 1) ? null : <div key={j} style={{ ...st, position: "absolute", left: 0, width: W, top: (j - off) * P, textAlign: "center" }}>{((v % 10) + 10) % 10}</div>; })}
    </div>);
    if (k > 0 && k % 3 === 0) out.push(<div key={`s${k}`} style={{ ...st, opacity: open, width: size * 0.27 * open }}>,</div>);
  }
  const fade = `linear-gradient(transparent ${2 * roll}%, #000 ${20 * roll}%, #000 ${100 - 20 * roll}%, transparent ${100 - 2 * roll}%)`;
  return <div style={{ display: "flex", height: H, WebkitMaskImage: roll > 0 ? fade : undefined }}><div style={{ ...st, marginRight: size * 0.03 }}>{prefix}</div>{out}</div>;
};
/** n ticks between two frames, spread evenly over the value, not over time: they crowd where the money runs */
export const reelTicks = (value: (f: number) => number, a: number, b: number, n = 24) => {
  const v0 = value(a), v1 = value(b), out: number[] = []; let f = a;
  for (let i = 0; i < n; i++) { const v = v0 + ((v1 - v0) * i) / (n - 1); while (f < b && value(f) < v) f += 0.05; out.push(Math.round(f * 100) / 100); }
  return out;
};
