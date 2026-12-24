/**
 * Kairo home, light. Laid out in iOS points for <Phone>. The hero elements (balance, card, transaction rows) are NOT drawn here:
 * the film owns them and places them with `toFrame`, so they can exist before and after the phone does. SLOTS says where they sit.
 */
import React from "react";
import { displayStyle } from "../fonts";

export const PLATE = "#F3F1EC";
export const INK = "#14110F";
export const DIM = "#8B8580";

export const SLOTS = {
  balance: { x: 196.5, y: 176 },
  card: { x: 16, y: 344, w: 361, h: 226, r: 24 },
  row: { x: 28, w: 337, h: 54, y: (i: number) => 634 + i * 56 },
};

const T: React.CSSProperties = { position: "absolute", whiteSpace: "nowrap" };
const icon = (d: string, c = INK, s = 22) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

const ACTIONS = [
  ["Send", "M12 19V5 M6 11l6-6 6 6"],
  ["Request", "M12 5v14 M6 13l6 6 6-6"],
  ["Exchange", "M4 9h15l-4-4 M20 15H5l4 4"],
  ["Details", "M5 7h14 M5 12h14 M5 17h9"],
] as const;

/** `ui` 0..1 brings the interface in around the hero elements */
export const KairoLight: React.FC<{ ui: number }> = ({ ui }) => {
  const step = (i: number) => Math.max(0, Math.min(1, ui * 1.8 - i * 0.16));
  const rise = (i: number): React.CSSProperties => ({ opacity: step(i), transform: `translateY(${(1 - step(i)) * 14}px)` });
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #FFE3D3 0%, ${PLATE} 34%)`, color: INK }}>
      <div style={{ position: "absolute", inset: 0, background: PLATE, opacity: 1 - step(0) }} />
      <div style={rise(0)}>
        <div style={{ ...T, left: 46, top: 19, ...displayStyle(17, 620) }}>9:41</div>
        <svg style={{ position: "absolute", right: 30, top: 23 }} width="68" height="13" viewBox="0 0 68 13" fill={INK}>
          {[4, 6.5, 9, 12].map((h, i) => <rect key={i} x={i * 4.8} y={12.5 - h} width="3.2" height={h} rx="1" />)}
          <path d="M24 4.6a10 10 0 0 1 14 0l-1.6 1.7a7.6 7.6 0 0 0-10.8 0zM27 7.7a5.7 5.7 0 0 1 8 0l-1.6 1.7a3.4 3.4 0 0 0-4.8 0zM31 12.4l-1.7-1.8a2.4 2.4 0 0 1 3.4 0z" />
          <rect x="43" y="1" width="21" height="11.4" rx="3.4" fill="none" stroke={INK} strokeOpacity="0.4" />
          <rect x="44.8" y="2.8" width="15" height="7.8" rx="1.9" />
          <rect x="65.2" y="4.8" width="1.5" height="4" rx="0.7" fillOpacity="0.4" />
        </svg>
      </div>
      <div style={rise(1)}>
        <div style={{ ...T, left: 20, top: 66, width: 38, height: 38, borderRadius: 19, background: "#fff", display: "grid", placeItems: "center" }}>{icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5 20c1-4 4-5.500 7-5.500s6 1.500 7 5.500", INK, 20)}</div>
        <div style={{ ...T, right: 20, top: 66, width: 38, height: 38, borderRadius: 19, background: "#fff", display: "grid", placeItems: "center" }}>{icon("M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15z M10.500 21h3", INK, 20)}</div>
        <div style={{ ...T, left: 0, right: 0, top: 77, textAlign: "center", ...displayStyle(15, 600) }}>Main account</div>
      </div>
      <div style={{ ...T, left: 0, right: 0, top: 214, display: "flex", justifyContent: "center", ...rise(2) }}>
        <div style={{ ...displayStyle(13, 600), color: "#C7340B", background: "rgba(255,90,31,0.12)", padding: "4px 11px", borderRadius: 20 }}>+ €6,629.90 today</div>
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 258, display: "flex", justifyContent: "space-between", ...rise(3) }}>
        {ACTIONS.map(([l, d], i) => (
          <div key={l} style={{ width: 70, textAlign: "center" }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, margin: "0 auto 6px", background: i ? "#fff" : INK, display: "grid", placeItems: "center" }}>{icon(d, i ? INK : "#fff", 21)}</div>
            <div style={{ ...displayStyle(12, 560), color: INK }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={rise(5)}>
        <div style={{ position: "absolute", left: 16, right: 16, top: 588, height: 226, borderRadius: 24, background: "#fff" }} />
        <div style={{ ...T, left: 30, top: 604, ...displayStyle(15, 620) }}>Today</div>
        <div style={{ ...T, right: 30, top: 606, ...displayStyle(13, 540), color: DIM }}>See all</div>
        <div style={{ position: "absolute", left: 130, top: 837, width: 133, height: 5, borderRadius: 3, background: INK }} />
      </div>
    </div>
  );
};
