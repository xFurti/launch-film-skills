/**
 * Odometer: money that rolls between values on events ("a payment lands, the balance jumps").
 * Every digit is its own reel, new digits come from below, neighbours stay visible in a soft fade, low digits spin more.
 * `spin` = extra full turns of the lowest reels for that step.
 */
import React from "react";
import { displayStyle } from "./fonts";
import { prog } from "./motion";

export type OdoStep = { value: number; at: number; dur?: number; spin?: number };

export const Odometer: React.FC<{
  f: number; start: number; steps: OdoStep[]; size: number; color: string; dim?: string; prefix?: string; weight?: number;
}> = ({ f, start, steps, size, color, dim = color, prefix = "€", weight = 650 }) => {
  const cents = [start, ...steps.map((s) => s.value)].map((v) => Math.round(v * 100));
  const digits = String(Math.max(...cents)).length;
  const P = size * 1.12, W = size * 0.625, H = P * 1.22;
  const style = { ...displayStyle(size, weight), fontFeatureSettings: '"tnum" 1', lineHeight: `${P}px` };
  const out: React.ReactNode[] = [];
  for (let k = digits - 1; k >= 0; k--) {
    const digit = (c: number) => Math.floor(c / 10 ** k) % 10;
    const has = (c: number) => k < 3 || c >= 10 ** k;
    let pos = digit(cents[0]);
    let show = has(cents[0]) ? 1 : 0;
    steps.forEach((s, i) => {
      const p = prog(f, s.at + k * 1.5, s.at + k * 1.5 + (s.dur ?? 44), "ui");
      const turns = k < 4 ? Math.round(((s.spin ?? 0) * (4 - k)) / 4) : 0;
      const delta = ((digit(cents[i + 1]) - digit(cents[i]) + 10) % 10) + 10 * turns;
      pos += delta * p;
      if (!has(cents[i]) && has(cents[i + 1])) show = p;
    });
    const base = Math.floor(pos);
    out.push(
      <div key={k} style={{ position: "relative", width: W * show, height: H, overflow: "hidden", WebkitMaskImage: "linear-gradient(transparent 4%, #000 20%, #000 80%, transparent 96%)" }}>
        {[-1, 0, 1, 2].map((d) => {
          const v = base + d;
          const blank = v < 0 || (v === 0 && !has(cents[0]));
          return (
            <div key={v} style={{ ...style, position: "absolute", right: 0, width: W, top: H / 2 - P / 2 + (v - pos) * P, textAlign: "center", color }}>
              {blank ? "" : v % 10}
            </div>
          );
        })}
      </div>,
    );
    const sep = k === 2 ? "." : k > 2 && (k - 2) % 3 === 0 ? "," : null;
    if (sep) out.push(<div key={`s${k}`} style={{ ...style, height: P, color, opacity: show }}>{sep}</div>);
  }
  return (
    <div style={{ display: "flex", alignItems: "center", height: H }}>
      <div style={{ ...style, color: dim, marginRight: size * 0.03 }}>{prefix}</div>
      {out}
    </div>
  );
};
