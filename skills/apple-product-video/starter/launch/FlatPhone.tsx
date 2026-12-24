/**
 * FlatPhone: a vector phone seen from the front, in points. Stays sharp at any size, so it is the phone for close-ups and push-ins
 * (use Phone.tsx when the body has to turn and show its thickness). Put it inside <PlaneCamera w={393} h={852}>.
 * `bare` = no body, no island: only a sheet with a hairline edge, for light plates where the UI is the subject.
 * children = the screen, clipped to the glass. `over` = things that leave the screen, such as a card lifting off.
 */
import React from "react";
import { displayStyle } from "./fonts";

/** continuous-corner rectangle, as on real phones: a plain border-radius looks wrong in close-up */
export const squircle = (x: number, y: number, w: number, h: number, r: number) => {
  const k = r * 1.28, a = r * 0.36, X = x + w, Y = y + h;
  return `M${x + k} ${y}H${X - k}C${X - a} ${y} ${X} ${y + a} ${X} ${y + k}V${Y - k}C${X} ${Y - a} ${X - a} ${Y} ${X - k} ${Y}H${x + k}C${x + a} ${Y} ${x} ${Y - a} ${x} ${Y - k}V${y + k}C${x} ${y + a} ${x + a} ${y} ${x + k} ${y}Z`;
};

export const FlatPhone: React.FC<{ screen?: string; ink?: string; time?: string; battery?: number; bare?: boolean; /** light along the edge of the body: without it a dark phone disappears on a black plate */ rim?: string; children?: React.ReactNode; over?: React.ReactNode }> = ({ screen = "#F5F5F5", ink = "#111", time = "9:41", battery = 100, bare = false, rim, children, over }) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 393, height: 852 }}>
      {bare ? <svg width={393} height={852} style={{ position: "absolute", overflow: "visible" }}><path d={squircle(0, 0, 393, 852, 56)} fill={screen} stroke={ink} strokeOpacity={0.05} strokeWidth={1.6} /></svg> : <svg width={433} height={892} viewBox="-20 -20 433 892" style={{ position: "absolute", left: -20, top: -20 }}>
        <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#2A2C36" /><stop offset="0.012" stopColor="#1A1C26" /><stop offset="0.5" stopColor="#1E2029" /><stop offset="0.988" stopColor="#1A1A26" /><stop offset="1" stopColor="#2C2937" /></linearGradient></defs>
        {[[-16.8, 169, 40], [-16.8, 239.5, 63], [-16.8, 321, 65], [404, 263, 95]].map(([x, y, h], i) => <rect key={i} x={x} y={y} width={6} height={h} rx={1.6} fill="#161823" />)}
        <path d={squircle(-14, -14, 421, 880, 69)} fill={`url(#${id})`} /><path d={squircle(-10.5, -10.5, 414, 873, 66)} fill="#020205" />
        {rim && <><defs><linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={rim} stopOpacity="0.95" /><stop offset="0.3" stopColor={rim} stopOpacity="0.3" /><stop offset="0.7" stopColor={rim} stopOpacity="0.22" /><stop offset="1" stopColor={rim} stopOpacity="0.8" /></linearGradient></defs><path d={squircle(-13.4, -13.4, 419.8, 878.8, 68.6)} fill="none" stroke={`url(#${id}r)`} strokeWidth={1.3} /></>}
      </svg>}
      <div style={{ position: "absolute", inset: 0, background: screen, clipPath: `path("${squircle(0, 0, 393, 852, 56)}")` }}>
        {children}
        <svg width={393} height={60} style={{ position: "absolute", left: 0, top: 0 }}>
          <text x={68.8} y={37.2} textAnchor="middle" fill={ink} style={displayStyle(17, 600)}>{time}</text>{!bare && <rect x={135.7} y={14} width={122} height={35.3} rx={17.65} fill="#000" />}
          {[4, 6.5, 9.2, 12].map((h, i) => <rect key={i} x={283.3 + i * 5.1} y={37 - h} width={3.6} height={h} rx={1} fill={ink} />)}
          <g fill="none" stroke={ink} strokeWidth={2.3}><path d="M311.2 28.8A10.5 10.5 0 0 1 326.4 28.8" /><path d="M314.2 32A6.3 6.3 0 0 1 323.4 32" /></g><path d="M318.8 37.2L316.3 34.5A3.6 3.6 0 0 1 321.3 34.5Z" fill={ink} />
          <rect x={334.3} y={24} width={25.3} height={13.8} rx={4.2} fill={ink} /><path d="M360.8 28.8V33A2.3 2.3 0 0 0 360.8 28.8" fill={ink} opacity={0.6} /><text x={347} y={34.8} textAnchor="middle" fill={screen} style={displayStyle(11, 700)}>{battery}</text>
        </svg>
        {!bare && <div style={{ position: "absolute", left: 126.7, top: 837.7, width: 140, height: 5.3, borderRadius: 3, background: ink }} />}
      </div>
      {over}
    </div>
  );
};
