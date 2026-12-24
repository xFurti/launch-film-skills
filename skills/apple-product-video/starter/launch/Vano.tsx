/**
 * Seventh example, 9.5 s, another product and another look: Vano finds the hour when everyone is free.
 * Four calendars slide on top of each other, one gap stays open. The gap is the button, the booking in every calendar, then the logo.
 * One world, one camera, no cuts. The calendars are the score: every busy block is a note, the free hour is the silence.
 * To adapt: PEOPLE is real data (their busy hours leave exactly one hole). Change it and the film, the camera and the sound still agree.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFilmFrame } from "./clock";
import { displayFamily } from "./fonts";
import { FullSvg, mixHex, WhenFonts } from "./glyphs";
import { mix, prog, tween } from "./motion";
import { keys } from "./planeCamera";
import cues from "./vano.cues.json";

export const VANO_FRAMES = cues.frames;
const V = cues.T;
const C = { plate: "#EDEFF6", ink: "#10143A", blue: "#3346FF", dim: "#8D92B3", gap: "#FFD02E", row: "#FFFFFF" };
export const PEOPLE = cues.people as { name: string; busy: [number, number, string][] }[];
const [G0, G1] = cues.gap, HOUR = 158, X = (h: number) => (h - 9) * HOUR - 4.5 * HOUR + 60, RH = 150, PITCH = 172, GX = (X(G0) + X(G1)) / 2;
const text = (size: number, weight = 600): React.SVGProps<SVGTextElement> => ({ fontFamily: displayFamily(), fontSize: size, fontWeight: weight, letterSpacing: -0.025 * size, dominantBaseline: "central" });

const QUESTION = "When is everyone free?".split(" ");
const Film: React.FC = () => {
  const f = useFilmFrame(), id = React.useId().replace(/[^a-z0-9]/gi, "");
  // rows: 1 = apart, 0 = on top of each other
  const open = 1 - prog(f, V.stack, V.stack + 34, "travel") + prog(f, V.reopen, V.reopen + 40, "settle") - (1 - RH / PITCH) * prog(f, V.mark, V.mark + 26, "travel");
  const scan = (f < V.scan ? 8 : Math.min(18, 9 + (9 * (f - V.scan)) / V.scanLen)), scanning = f >= V.scan && f <= V.scan + V.scanLen;
  const lit = prog(f, V.found, V.found + 14, "ui"), booked = f >= V.press;
  const press = prog(f, V.press - 6, V.press, "ui") - prog(f, V.press, V.press + 9, "ui");
  // camera: whole week -> into the gap -> through it -> back out -> the mark
  const zoom = Math.exp(keys([[0, Math.log(1.16)], [V.rows + 60, Math.log(1.03)], [V.stack, Math.log(1.07)], [V.found, Math.log(1.22)], [V.found + 44, Math.log(4.3)], [V.press, Math.log(4.5)], [V.press + 26, Math.log(15)], [V.reopen, Math.log(15.6)], [V.reopen + 42, Math.log(1.06)], [V.mark, Math.log(1.0)], [V.mark + 34, Math.log(0.86)], [V.frames, Math.log(0.9)]])(f));
  const aim = prog(f, V.found - 12, V.found + 30, "travel") - prog(f, V.reopen, V.reopen + 40, "travel") + prog(f, V.mark, V.mark + 30, "travel");
  const lift = tween(f, V.rows - 26, V.rows + 6, 0, 1, "travel"), named = prog(f, V.name, V.name + 30, "settle");
  const camX = GX * aim, camY = -84 * (1 - prog(f, V.stack, V.stack + 30, "travel"));
  const sx = 960 - 336 * named, W2 = `translate(${sx} 540) scale(${zoom}) translate(${-camX} ${-camY})`;
  // the mark: blue closes around the gap
  const mk = prog(f, V.mark, V.mark + 30, "travel"), half = mix(5.2 * HOUR, 262, mk), tall = mix(RH * 4 + PITCH, 524, mk), slitH = mix(RH, 316, mk), slitW = mix(HOUR, 122, mk);
  const rowsOut = prog(f, V.mark + 10, V.mark + 26, "soft"), names = 1 - prog(f, V.stack, V.stack + 12, "soft") + prog(f, V.reopen + 14, V.reopen + 34, "soft") - prog(f, V.mark - 4, V.mark + 8, "soft");
  return (
    <AbsoluteFill style={{ background: C.plate }}>
      <FullSvg>
        <defs>
          <radialGradient id={`vGlow${id}`}><stop offset="0" stopColor={C.gap} stopOpacity={0.75} /><stop offset="1" stopColor={C.gap} stopOpacity={0} /></radialGradient>
          <linearGradient id={`vGap${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFDC55" /><stop offset="1" stopColor={C.gap} /></linearGradient>
          <clipPath id={`vMark${id}`}><rect x={GX - half} y={-tall / 2} width={half * 2} height={tall} rx={mix(20, 128, mk)} /></clipPath>
        </defs>
        <g transform={W2}>
          <g clipPath={f >= V.mark ? `url(#vMark${id})` : undefined}>
            {f >= V.mark && <rect x={GX - half} y={-tall / 2} width={half * 2} height={tall} fill={C.blue} opacity={prog(f, V.mark, V.mark + 22, "soft")} />}
            {PEOPLE.map((p, i) => f < V.rows + V.every * i ? null : <rect key={p.name} x={X(9) - 6 + (1 - prog(f, V.rows + V.every * i, V.rows + V.every * i + 30, "settle")) * 2100} y={(i - 1.5) * PITCH * open - RH / 2} width={HOUR * 9 + 12} height={RH} rx={20} fill={C.row} opacity={1 - rowsOut} />)}
            {f >= V.found && f < V.mark && open < 0.3 && <ellipse cx={GX} cy={0} rx={250 * lit} ry={220 * lit} fill={`url(#vGlow${id})`} opacity={lit * (1 - prog(f, V.found + 20, V.found + 50, "soft") * 0.4)} />}
            {PEOPLE.map((p, i) => {
              const y = (i - 1.5) * PITCH * open, on = prog(f, V.rows + V.every * i, V.rows + V.every * i + 30, "settle"), slide = (1 - on) * 2100;
              if (f < V.rows + V.every * i) return null;
              return (
                <g key={p.name} transform={`translate(${slide} ${y})`} opacity={1 - rowsOut}>
                  {p.busy.map(([a, b, title], j) => {
                    const hit = scanning || f > V.scan + V.scanLen ? prog(scan, a, a + 0.15, "ui") * (1 - prog(scan, a + 0.15, a + 1.5, "soft")) : 0;
                    return <g key={j}><rect x={X(a) + 3} y={-RH / 2 + 8 - hit * 5} width={(b - a) * HOUR - 6} height={RH - 16 + hit * 10} rx={14} fill={mixHex(mixHex("#8E99FF", "#1A2BE0", hit), C.blue, Math.min(1, Math.max(0, 1 - open) * 1.2) * (1 - mk))} /><text {...text(22, 600)} x={X(a) + 20} y={-RH / 2 + 38} fill="#fff" opacity={names}>{title}</text></g>;
                  })}
                  {booked && <rect x={X(G0) + 3} y={-RH / 2 + (open > 0.3 ? 8 : 0)} width={HOUR - 6} height={RH - (open > 0.3 ? 16 : 0)} rx={14} fill={`url(#vGap${id})`} />}
                  {booked && open > 0.3 && <text {...text(30, 700)} x={GX} y={1} textAnchor="middle" fill={C.ink} opacity={1 - rowsOut}>3:00</text>}
                  <text {...text(40)} x={X(9) - 40} y={1} textAnchor="end" fill={C.ink} opacity={names}>{p.name}</text>
                </g>
              );
            })}
          </g>
          {/* hours */}
          {f > V.rows + 20 && <g opacity={names * prog(f, V.rows + 20, V.rows + 44, "soft")}>{Array.from({ length: 10 }, (_, h) => <text key={h} {...text(24, 500)} x={X(9 + h)} y={-1.5 * PITCH - RH / 2 - 34} textAnchor="middle" fill={C.dim}>{((h + 8) % 12) + 1}</text>)}</g>}
          {scanning && <rect x={X(scan) - 2} y={-1.5 * PITCH - RH / 2 - 8} width={4} height={PITCH * 3 + RH + 16} rx={2} fill={C.ink} opacity={Math.min(1, (f - V.scan) / 6, (V.scan + V.scanLen - f) / 6)} />}
          {/* the gap: light, button, flood */}
          {f >= V.found && f < V.mark && (
            <g opacity={open > 0.3 ? 0 : 1}>
              <g transform={`translate(${GX} 0) scale(${1 - 0.05 * press})`}>
                <rect x={-HOUR / 2 + 3} y={-RH / 2} width={HOUR - 6} height={RH} rx={14} fill={`url(#vGap${id})`} opacity={lit} />
                <text {...text(37, 700)} x={0} y={-11} textAnchor="middle" fill={C.ink} opacity={prog(f, V.found + 12, V.found + 26, "soft") * (1 - prog(f, V.press + 2, V.press + 9, "soft"))}>3:00</text>
                <text {...text(13.5, 600)} x={0} y={24} textAnchor="middle" fill={C.ink} opacity={prog(f, V.found + 18, V.found + 32, "soft") * (1 - prog(f, V.press + 2, V.press + 9, "soft"))}>Book for everyone</text>
              </g>
            </g>
          )}
          {f >= V.mark && <rect x={GX - slitW / 2 + 3 * (1 - mk)} y={-slitH * 0.5 - (1 - mk) * (1.5 * PITCH)} width={slitW - 6 * (1 - mk)} height={slitH + (1 - mk) * 3 * PITCH} rx={mix(14, 34, mk)} fill={`url(#vGap${id})`} />}
          {named > 0 && <g opacity={prog(f, V.name, V.name + 12, "soft")}><text {...text(330, 700)} x={GX + 262 + 86 - (1 - named) * 150} y={10} fill={C.ink}>Vano</text></g>}
        </g>
        {/* the question */}
        <g>
          {(() => {
            const size = mix(150, 76, lift), y = mix(540, 104, lift);
            return <text {...text(size, 650)} x={960} y={y} textAnchor="middle" fill={C.ink} opacity={1 - prog(f, V.stack - 4, V.stack + 14, "soft")}>{QUESTION.map((w, i) => { const u = prog(f, i * 5 - 8, i * 5 + 16, "settle"); return <tspan key={i} fillOpacity={Math.min(1, u * 1.6)} dy={i === 0 ? (1 - u) * 60 : (1 - u) * 60 - (1 - prog(f, (i - 1) * 5 - 8, (i - 1) * 5 + 16, "settle")) * 60}>{w}{i < 4 ? " " : ""}</tspan>; })}</text>;
          })()}
          {f > V.press + 14 && f < V.reopen + 16 && <text {...text(210 + 0.35 * (f - V.press - 14), 700)} x={960} y={mix(600, 545, prog(f, V.press + 14, V.press + 34, "settle"))} textAnchor="middle" fill={C.ink} opacity={prog(f, V.press + 14, V.press + 24, "soft") * (1 - prog(f, V.reopen, V.reopen + 10, "soft"))}>Booked.</text>}
        </g>
      </FullSvg>
      {f > V.tag && <div style={{ position: "absolute", left: 0, right: 0, top: 846, textAlign: "center", fontFamily: displayFamily(), fontWeight: 500, fontSize: 50, letterSpacing: "-.015em", color: C.dim, opacity: prog(f, V.tag, V.tag + 20, "soft"), transform: `translateY(${(1 - prog(f, V.tag, V.tag + 26, "settle")) * 26}px)` }}>Find the time.</div>}
    </AbsoluteFill>
  );
};
export const Vano: React.FC = () => <WhenFonts><Film /></WhenFonts>;
