/** Directional motion blur proportional to speed (px/frame). Zero cost when still. */
import React from "react";

export const MotionBlur: React.FC<{ id: string; vx?: number; vy?: number; k?: number; max?: number; children: React.ReactNode }> = ({
  id, vx = 0, vy = 0, k = 0.3, max = 26, children,
}) => {
  const bx = Math.min(max, Math.abs(vx) * k);
  const by = Math.min(max, Math.abs(vy) * k);
  const on = bx > 0.3 || by > 0.3;
  return (
    <>
      {on && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      <div style={{ position: "absolute", inset: 0, filter: on ? `url(#${id})` : undefined }}>{children}</div>
    </>
  );
};
