/** Rays: slow sunburst in the accent colour behind a hero. White near the object, saturated outside. `r` = radius (px) where colour starts. */
import React from "react";

export const Rays: React.FC<{ f: number; accent: string; accentHi: string; r?: number; plate?: string; n?: number; speed?: number; cx?: number; cy?: number }> = ({ f, accent, accentHi, r = 500, plate = "#fff", n = 12, speed = 0.5, cx = 960, cy = 540 }) => {
  const id = React.useId().replace(/:/g, ""), R = 1500, w = 180 / n, p = (d: number) => `${cx + 1300 * Math.cos((d * Math.PI) / 180)} ${cy + 1300 * Math.sin((d * Math.PI) / 180)}`;
  const d = Array.from({ length: n }, (_, i) => { const a = 180 - f * speed + i * 2 * w; return `M${cx} ${cy}L${p(a - w / 2)}L${p(a + w / 2)}Z`; }).join("");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, background: plate }}>
      <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={R}><stop offset={(r * 0.65) / R} stopColor={plate} /><stop offset={r / R} stopColor={`color-mix(in srgb, ${accentHi} 40%, ${plate})`} /><stop offset={(r * 1.45) / R} stopColor={accentHi} /><stop offset={(r * 1.9) / R} stopColor={accent} /></radialGradient></defs>
      <path d={d} fill={`url(#${id})`} />
    </svg>
  );
};
