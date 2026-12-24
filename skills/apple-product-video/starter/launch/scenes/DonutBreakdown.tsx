/**
 * DonutBreakdown — a data story on the plate: big donut with the total in the middle on the left,
 * a two-line headline and an itemised list with bars on the right, each item arriving in turn.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { prog } from "../motion";
import { Stage } from "../Stage";
import { KineticLines } from "../KineticLines";

export type Slice = { name: string; value: number; color: string };
export type DonutBreakdownProps = { brand: Brand; slices: Slice[]; caption: string; headline: [string, string]; prefix?: string };

export const DonutBreakdown: React.FC<DonutBreakdownProps> = ({ brand, slices, caption, headline, prefix = "€" }) => {
  const f = useCurrentFrame();
  const draw = prog(f, 4, 80, "settle");
  const total = slices.reduce((s, c) => s + c.value, 0);
  const max = Math.max(...slices.map((s) => s.value));
  const R = 230, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <Stage glow={brand.accent} glowAt={[30, 50]} glowSize={1000} glowStrength={0.12}>
      <svg width="640" height="640" viewBox="-320 -320 640 640" style={{ position: "absolute", left: 600 - 320, top: 540 - 320, transform: `rotate(${-20 * (1 - draw)}deg)` }}>
        <circle r={R} fill="none" stroke="#1A1A1C" strokeWidth={62} />
        {slices.map((s) => {
          const len = (s.value / total) * C * draw;
          const off = acc * C * draw;
          acc += s.value / total;
          return <circle key={s.name} r={R} fill="none" stroke={s.color} strokeWidth={62} strokeDasharray={`${Math.max(0, len - 8)} ${C}`} strokeDashoffset={-off} transform="rotate(-90)" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 600 - 250, width: 500, top: 470, textAlign: "center" }}>
        <div style={{ ...displayStyle(96, 650), color: brand.ink, fontFeatureSettings: '"tnum" 1' }}>
          {prefix}
          {Math.round(total * draw).toLocaleString("en-US")}
        </div>
        <div style={{ ...displayStyle(28, 500), color: brand.dim, marginTop: 6 }}>{caption}</div>
      </div>
      <KineticLines
        size={76}
        x={1040}
        y={200}
        lines={[
          { text: headline[0], at: 10 },
          { text: headline[1], at: 20, color: brand.dim },
        ]}
      />
      <div style={{ position: "absolute", left: 1046, top: 440, width: 700 }}>
        {slices.map((s, i) => {
          const p = prog(f, 40 + i * 9, 80 + i * 9, "settle");
          return (
            <div key={s.name} style={{ display: "flex", alignItems: "center", height: 84, gap: 22, borderTop: i ? "1px solid rgba(255,255,255,0.08)" : undefined, opacity: Math.min(1, p * 3), transform: `translateY(${(1 - p) * 24}px)` }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: s.color }} />
              <div style={{ flex: 1, ...displayStyle(36, 550), color: brand.ink }}>{s.name}</div>
              <div style={{ width: 200, height: 10, borderRadius: 5, background: "#222224", overflow: "hidden" }}>
                <div style={{ width: `${(s.value / max) * 100 * p}%`, height: "100%", borderRadius: 5, background: s.color }} />
              </div>
              <div style={{ width: 130, textAlign: "right", ...displayStyle(36, 600), color: brand.ink, fontFeatureSettings: '"tnum" 1' }}>
                {prefix}
                {s.value.toLocaleString("en-US")}
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
