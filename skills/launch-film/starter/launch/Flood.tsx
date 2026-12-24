/** Flood: a colour plate that grows out of (or collapses into) a point, as a circular clip. */
import React from "react";

export const Flood: React.FC<{ cx: number; cy: number; r: number; color: string; children?: React.ReactNode }> = ({ cx, cy, r, color, children }) =>
  r <= 0 ? null : (
    <div style={{ position: "absolute", inset: 0, background: color, clipPath: `circle(${r}px at ${cx}px ${cy}px)`, overflow: "hidden" }}>{children}</div>
  );
