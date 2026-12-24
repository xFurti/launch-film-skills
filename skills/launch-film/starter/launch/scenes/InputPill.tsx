/**
 * InputPill — the product's key input as a giant UI element (send field, search bar, prompt box):
 * context row above, a pill with typed value + caret, a primary round button that gets pressed.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brand } from "../brand";
import { displayStyle } from "../fonts";
import { mix, prog } from "../motion";
import { Stage } from "../Stage";

export type InputPillProps = {
  brand: Brand;
  /** successive values shown, one per entry in `typeAt` */
  steps: string[];
  typeAt: number[];
  pressAt: number;
  prefix?: string;
  title: string;
  subtitle: string;
  initials: string;
  footnote: string;
  plate?: string;
};

export const InputPill: React.FC<InputPillProps> = ({ brand, steps, typeAt, pressAt, prefix = "€", title, subtitle, initials, footnote, plate = "#F4F3F0" }) => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, 40, "settle");
  const n = typeAt.filter((t) => f >= t).length;
  const value = n === 0 ? "0" : steps[n - 1];
  const last = typeAt[n - 1] ?? -99;
  const bump = n > 0 ? 1 - prog(f, last, last + 10, "settle") : 0;
  const caretOn = f < pressAt && Math.floor(f / 18) % 2 === 0;
  const press = f >= pressAt ? Math.sin(Math.PI * Math.min(1, (f - pressAt) / 14)) : 0;
  const ring = prog(f, pressAt + 4, pressAt + 40, "settle");
  const sent = prog(f, pressAt + 16, pressAt + 40, "settle");
  const ink = "#0B0B0C";
  const pillW = 1320, pillH = 200, px = (1920 - pillW) / 2, py = 470;

  return (
    <Stage plate={plate} vignette={false} grain={0.035}>
      <AbsoluteFill style={{ opacity: Math.min(1, enter * 3), transform: `translateY(${(1 - enter) * 40}px) scale(${mix(0.97, 1, enter)})` }}>
        {/* context */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: "linear-gradient(135deg,#8FA7D9,#3D4A6B)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...displayStyle(32, 650) }}>{initials}</div>
          <div>
            <div style={{ ...displayStyle(42, 650), color: ink }}>{title}</div>
            <div style={{ ...displayStyle(28, 500), color: "#8E8E93", marginTop: 2 }}>{subtitle}</div>
          </div>
        </div>
        {/* pill */}
        <div
          style={{
            position: "absolute", left: px, top: py, width: pillW, height: pillH, borderRadius: pillH / 2, background: "#fff",
            boxShadow: "0 40px 90px rgba(0,0,0,0.08), 0 0 0 1.5px rgba(0,0,0,0.05)",
            display: "flex", alignItems: "center", paddingLeft: 90,
          }}
        >
          <span style={{ ...displayStyle(96, 600), color: "#B0B0B5", marginRight: 14 }}>{prefix}</span>
          <span style={{ ...displayStyle(124, 650), color: ink, fontFeatureSettings: '"tnum" 1', display: "inline-block", transform: `translateY(${-8 * bump}px)` }}>{value}</span>
          <span style={{ width: 7, height: 118, marginLeft: 10, borderRadius: 4, background: brand.accent, opacity: caretOn ? 1 : 0 }} />
        </div>
        {/* primary button */}
        <div style={{ position: "absolute", left: px + pillW - 30 - 150, top: py + (pillH - 150) / 2, width: 150, height: 150 }}>
          {ring > 0 && ring < 1 && (
            <div style={{ position: "absolute", inset: -60 * ring, borderRadius: "50%", border: `4px solid ${brand.accent}`, opacity: 1 - ring }} />
          )}
          <div
            style={{
              position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(160deg, ${brand.accentHi}, ${brand.accent} 55%, ${brand.accentLo})`,
              boxShadow: `0 18px 40px ${brand.accent}55`, transform: `scale(${1 - 0.1 * press})`, filter: `brightness(${1 + 0.12 * press})`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              {sent > 0.5 ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 19V5 M6 11l6-6 6 6" />}
            </svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 715, textAlign: "center", ...displayStyle(30, 500), color: "#8E8E93" }}>{footnote}</div>
      </AbsoluteFill>
    </Stage>
  );
};
