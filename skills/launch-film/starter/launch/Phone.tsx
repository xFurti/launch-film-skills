/**
 * Phone: a generic modern smartphone (titanium rail, black bezel, island) rendered with real CSS 3D:
 * the body is a stack of layers so it has thickness when tilted, the glass carries a moving glare,
 * and the screen is any React node laid out in iOS points (393 x 852) — a live UI or an <Img> screenshot.
 */
import React from "react";

export type PhoneProps = {
  /** centre of the phone on the 1920x1080 canvas */
  x: number;
  y: number;
  /** body width in px */
  width: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  /** 0..1 position of the specular sweep across the glass */
  glare?: number;
  shadow?: number;
  perspective?: number;
  /** contact shadow colour; use a warm grey on light plates */
  shadowColor?: string;
  children?: React.ReactNode;
};

export const SCREEN_W = 393;
export const SCREEN_H = 852;

export const Phone: React.FC<PhoneProps> = ({
  x, y, width: W, rotateX = 0, rotateY = 0, rotateZ = 0, glare = 0.3, shadow = 0.6, perspective = 2600, shadowColor = "rgba(0,0,0,0.9)", children,
}) => {
  const H = W * 2.09;
  const R = W * 0.165;
  const rail = W * 0.013;
  const bezel = W * 0.03;
  const inset = rail + bezel;
  const sw = W - 2 * inset;
  const sh = H - 2 * inset;
  const k = sw / SCREEN_W;
  const depth = W * 0.085;
  const layers = 14;
  const gx = -40 + glare * 180;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, perspective }}>
      {/* contact shadow (not tilted) */}
      <div
        style={{
          position: "absolute", left: -W * 0.55, top: H * 0.36, width: W * 1.1, height: H * 0.22,
          background: `radial-gradient(ellipse at 50% 50%, ${shadowColor}, transparent 70%)`,
          filter: `blur(${W * 0.08}px)`, opacity: shadow, transform: `translateX(${rotateY * 2}px)`,
        }}
      />
      <div
        style={{
          position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
        }}
      >
        {/* side buttons, half sunk into the rail */}
        {([[-1, 0.2, 0.035], [-1, 0.27, 0.065], [-1, 0.355, 0.065], [1, 0.29, 0.1]] as const).map(([side, top, len], i) => (
          <div
            key={`b${i}`}
            style={{
              position: "absolute", top: H * top, height: H * len, width: W * 0.016, [side < 0 ? "left" : "right"]: -W * 0.008,
              borderRadius: W * 0.005, background: "linear-gradient(180deg, #77777c, #2c2c2f 12%, #232325 88%, #5a5a5f)",
              transform: `translateZ(${-depth * 0.4}px)`,
            }}
          />
        ))}
        {/* thickness: stacked side layers, lit from the upper left */}
        {Array.from({ length: layers }).map((_, i) => {
          const t = i / (layers - 1);
          const lum = 28 + 34 * Math.sin(t * Math.PI);
          return (
            <div
              key={i}
              style={{
                position: "absolute", inset: 0, borderRadius: R,
                transform: `translateZ(${-depth * t}px)`,
                background: `rgb(${lum},${lum},${lum + 3})`,
                boxShadow: i === layers - 1 ? `0 ${W * 0.1}px ${W * 0.25}px color-mix(in srgb, ${shadowColor} ${shadow * 45}%, transparent)` : undefined,
              }}
            />
          );
        })}
        {/* front: titanium rail */}
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: R, transform: "translateZ(0.5px)",
            background:
              "linear-gradient(140deg, #8d8d92 0%, #3d3d40 12%, #1f1f21 30%, #2c2c2e 55%, #6b6b70 78%, #2a2a2c 92%, #a1a1a6 100%)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)",
          }}
        />
        {/* bezel */}
        <div style={{ position: "absolute", inset: rail, borderRadius: R - rail, background: "#000", transform: "translateZ(1px)" }} />
        {/* screen */}
        <div
          style={{
            position: "absolute", left: inset, top: inset, width: sw, height: sh, borderRadius: R - inset,
            overflow: "hidden", background: "#000", transform: "translateZ(1.5px)",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: SCREEN_H, transform: `scale(${k})`, transformOrigin: "0 0" }}>
            {children}
          </div>
          {/* island */}
          <div
            style={{
              position: "absolute", left: sw / 2 - 63 * k, top: 11 * k, width: 126 * k, height: 37 * k, borderRadius: 19 * k,
              background: "#000", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.04)",
            }}
          />
          {/* glass glare */}
          <div
            style={{
              position: "absolute", inset: 0,
              background: `linear-gradient(115deg, transparent ${gx}%, rgba(255,255,255,0.10) ${gx + 10}%, rgba(255,255,255,0.03) ${gx + 22}%, transparent ${gx + 34}%)`,
              mixBlendMode: "screen",
            }}
          />
        </div>
        {/* rail highlight line */}
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: R, transform: "translateZ(2px)", pointerEvents: "none",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.5)",
          }}
        />
      </div>
    </div>
  );
};
