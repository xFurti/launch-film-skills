/**
 * BigNumber — one figure as the hero, on a light plate: label, a large tabular number counting to its value,
 * a change pill, and a full-bleed area chart drawing underneath. "Camera inside the interface".
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { mix, prog } from "../motion";
import { Stage } from "../Stage";

export type BigNumberProps = {
  brand: Brand;
  label: string;
  from: number;
  to: number;
  prefix?: string;
  change: string;
  series: number[];
  plate?: string;
};

const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const BigNumber: React.FC<BigNumberProps> = ({ brand, label, from, to, prefix = "€", change, series, plate = "#F4F3F0" }) => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, 40, "settle");
  const count = prog(f, 6, 90, "settle");
  const draw = prog(f, 10, 110, "settle");
  const pill = prog(f, 60, 90, "settle");
  const zoom = mix(1.05, 1, enter) * mix(1, 1.025, prog(f, 40, 240, "soft"));
  const ink = "#0B0B0C";

  // chart geometry: full width, bottom 40% of frame
  const W = 1720, top = 650, H = 330;
  const max = Math.max(...series), min = Math.min(...series);
  const pts = series.map((v, i) => [(i / (series.length - 1)) * W, top + H - ((v - min) / (max - min)) * H * 0.85] as const);
  const n = Math.max(2, draw * (series.length - 1) + 1);
  const shown = pts.slice(0, Math.floor(n));
  const frac = n - Math.floor(n);
  if (frac > 0 && Math.floor(n) < pts.length) {
    const a = pts[Math.floor(n) - 1], b = pts[Math.floor(n)];
    shown.push([mix(a[0], b[0], frac), mix(a[1], b[1], frac)]);
  }
  let d = `M${shown[0][0]} ${shown[0][1]}`;
  for (let i = 1; i < shown.length; i++) {
    const [x0, y0] = shown[i - 1], [x1, y1] = shown[i];
    const c = (x0 + x1) / 2;
    d += ` C${c} ${y0} ${c} ${y1} ${x1} ${y1}`;
  }
  const end = shown[shown.length - 1];

  return (
    <Stage plate={plate} vignette={false} grain={0.035}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, opacity: Math.min(1, enter * 3) }}>
        <div style={{ position: "absolute", left: 200, top: 200, ...displayStyle(40, 500), color: "#6E6E73" }}>{label}</div>
        <div style={{ position: "absolute", left: 190, top: 250, ...displayStyle(210, 650), color: ink, fontFeatureSettings: '"tnum" 1', lineHeight: 1.05 }}>
          <span style={{ color: "#B0B0B5" }}>{prefix}</span>
          {fmt(mix(from, to, count))}
        </div>
        <div
          style={{
            position: "absolute", left: 204, top: 505, padding: "12px 26px", borderRadius: 40, background: `${brand.accent}18`,
            color: brand.accentLo, ...displayStyle(34, 600), opacity: pill, transform: `translateY(${(1 - pill) * 20}px)`,
          }}
        >
          ▲ {change}
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="bn-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={brand.accent} stopOpacity="0.22" />
              <stop offset="1" stopColor={brand.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${d} L${end[0]} 1080 L0 1080 Z`} fill="url(#bn-fill)" />
          <path d={d} fill="none" stroke={brand.accent} strokeWidth={6} strokeLinecap="round" />
          <circle cx={end[0]} cy={end[1]} r={14} fill={brand.accent} />
          <circle cx={end[0]} cy={end[1]} r={14 + 22 * ((f % 60) / 60)} fill={brand.accent} opacity={0.3 * (1 - (f % 60) / 60)} />
        </svg>
      </AbsoluteFill>
    </Stage>
  );
};
