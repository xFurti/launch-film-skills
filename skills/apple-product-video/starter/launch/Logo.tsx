/** App icon + wordmark lockup. For a real product pass the user's own logo as `mark` instead. */
import React from "react";
import { displayStyle } from "./fonts";
import { Brand } from "./brand";

export const AppIcon: React.FC<{ brand: Brand; size: number; markColor?: string }> = ({ brand, size, markColor = "#fff" }) => (
  <div
    style={{
      width: size, height: size, borderRadius: size * 0.225, position: "relative", overflow: "hidden",
      background: `linear-gradient(160deg, ${brand.accentHi} 0%, ${brand.accent} 45%, ${brand.accentLo} 100%)`,
      boxShadow: `0 ${size * 0.12}px ${size * 0.4}px ${brand.accent}44, inset 0 1px 0 rgba(255,255,255,0.35)`,
    }}
  >
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
      <g fill="none" stroke={markColor} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <path d="M35 27v46" />
        <path d="M66 27L44 50l22 23" />
      </g>
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.18), transparent 45%)" }} />
  </div>
);

export const Lockup: React.FC<{ brand: Brand; size: number; color?: string }> = ({ brand, size, color = "#fff" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.32 }}>
    <AppIcon brand={brand} size={size} />
    <div style={{ ...displayStyle(size * 0.82, 650), color, lineHeight: 1 }}>{brand.name}</div>
  </div>
);
