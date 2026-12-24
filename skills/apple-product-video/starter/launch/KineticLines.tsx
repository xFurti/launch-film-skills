/**
 * KineticLines: display lines that rise out of a mask (settle) with a stagger and leave upward (accelerate).
 * Positioned by its top-left (or centred with align="center").
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { displayStyle } from "./fonts";
import { prog } from "./motion";

export type Line = { text: string; color?: string; gradient?: string; at: number };

export const KineticLines: React.FC<{
  lines: Line[];
  size: number;
  x: number;
  y: number;
  align?: "left" | "center";
  out?: number;
  dur?: number;
  weight?: number;
  color?: string;
}> = ({ lines, size, x, y, align = "left", out, dur = 42, weight = 650, color = "#F5F5F7" }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 0 : prog(f, out, out + 22, "accelerate");
  return (
    <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      {lines.map((l, i) => {
        const p = prog(f, l.at, l.at + dur, "settle");
        const ty = (1 - p) * 105 - o * 110;
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: size * 0.16, marginBottom: -size * 0.16 + size * 0.02 }}>
            <div
              style={{
                ...displayStyle(size, weight), lineHeight: 1.02, color: l.color ?? color,
                transform: `translateY(${ty}%)`, opacity: Math.min(1, p * 3),
                ...(l.gradient ? { background: l.gradient, WebkitBackgroundClip: "text", color: "transparent" } : {}),
              }}
            >
              {l.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
