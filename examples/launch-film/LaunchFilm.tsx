/**
 * The film that presents launch-film-skills, 20 s, made with them. One frame is given, step by step, what the skills give a film:
 * an idea (drawings), stills, motion, and only then sound. The film inside is Vano; at the end the other films join it and fold into the mark.
 */
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile } from "remotion";
import { useFilmFrame } from "../launch/clock";
import { DEFAULT_FACES, displayFamily, displayStyle } from "../launch/fonts";
import { WhenFonts } from "../launch/glyphs";
import { mix, prog } from "../launch/motion";
import { Vano } from "../launch/Vano";
import cues from "./launch.cues.json";
import wave from "./wave.json";

export const LAUNCH_FRAMES = cues.frames;
const T = cues.T, FACES = [...DEFAULT_FACES, { family: "JBMono", file: "fonts/JetBrainsMono-Variable.ttf", weight: "100 800" }];
const C = { plate: "#F3F2EE", ink: "#121212", dim: "#8C8A84", red: "#FF3126", paper: "#FFFFFF" };
const W = 584, H = 328.5, GAP = 24, GX = 960, GY = 104 + H + GAP / 2; // three by two
type Box = { x: number; y: number; w: number; h: number }; // centre and size
const cell = (i: number): Box => ({ x: GX + ((i % 3) - 1) * (W + GAP), y: GY + (Math.floor(i / 3) - 0.5) * (H + GAP), w: W, h: H });
const lerp = (a: Box, b: Box, t: number): Box => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const HERO = 1, BIG: Box = { x: 960, y: 466, w: 1480, h: 832.5 }, FULL: Box = { x: 960, y: 540, w: 1920, h: 1080 };
const STILL = [40, 118, 168, 312, 372, 566];

const Panel: React.FC<{ b: Box; r?: number; children?: React.ReactNode; z?: number; line?: number; o?: number; bg?: string }> = ({ b, r = 14, children, z = 0, line = 0, o = 1, bg = C.paper }) => (
  <div style={{ position: "absolute", left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h, borderRadius: r, overflow: "hidden", background: bg, zIndex: z, opacity: o, boxShadow: `0 0 0 ${line}px ${C.ink}, 0 ${b.w * 0.012}px ${b.w * 0.05}px rgba(30,26,18,.10)` }}>{children}</div>
);
/** 1920x1080 content shrunk into a panel */
const Fit: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${w / 1920})`, transformOrigin: "0 0" }}>{children}</div>;

// ---------------------------------------------------------------- the drawings
const rows = (y0: number, s: string[]) => s.flatMap((row, i) => [`M96 ${y0 + i * 52}H500V${y0 + 38 + i * 52}H96Z`, ...row.split(" ").map((q) => { const [a, b] = q.split("-").map(Number); return `M${a} ${y0 + 7 + i * 52}H${b}V${y0 + 31 + i * 52}H${a}Z`; })]);
const WEEK = ["100-160 285-370", "145-235 412-478", "122-190 235-278 432-496", "215-300 325-368 412-456"];
const DRAW: string[][] = [
  ["M120 150H200M214 150H240M254 150H372M386 150H452", "M150 190H420"],
  rows(66, WEEK),
  [...rows(66, WEEK), "M388 44V286", "M380 44H396"],
  ["M40 112H200V216H40Z", "M384 112H544V216H384Z", "M216 100H368V228H216Z", "M256 150H328", "M244 184H340", "M292 252L292 300M280 288L292 300L304 288"],
  ["M30 28H554V300H30Z"],
  ["M170 108H278V216H170Z", "M210 130H238V194H210Z"],
];
/** the two frames that are words get real letters, written from the left */
const WRITTEN: Record<number, [string, number, number]> = { 4: ["Booked.", 182, 184], 5: ["Vano", 298, 186] };
const Sketch: React.FC<{ i: number; u: number; id: string }> = ({ i, u, id }) => (
  <svg viewBox="0 0 584 328.5" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <g fill="none" stroke={C.ink} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" filter={`url(#${id})`}>
      {DRAW[i].map((d, j) => { const n = DRAW[i].length, a = (j / n) * 0.6, v = Math.max(0, Math.min(1, (u - a) / 0.4)); return v > 0 ? <path key={j} d={d} pathLength={1} strokeDasharray={`${v} 2`} opacity={i === 2 && j >= n - 2 ? 1 : 0.86} stroke={i === 2 && j >= n - 2 ? C.red : C.ink} /> : null; })}
      {WRITTEN[i] && <><clipPath id={`w${i}`}><rect x={WRITTEN[i][1] - 6} y={90} width={290 * Math.max(0, (u - 0.4) / 0.6)} height={140} /></clipPath><text x={WRITTEN[i][1]} y={WRITTEN[i][2]} clipPath={`url(#w${i})`} fontFamily={displayFamily()} fontSize={i === 4 ? 62 : 66} fontWeight={500} strokeWidth={1.6}>{WRITTEN[i][0]}</text></>}
    </g>
  </svg>
);

const Clip: React.FC<{ name: string; from: number; at: number }> = ({ name, from, at }) => <Sequence from={at} layout="none"><OffthreadVideo muted src={staticFile(`films/${name}.mp4`)} startFrom={from} style={{ width: 1920, height: 1080, display: "block" }} /></Sequence>;
const WORDS: [string, number, number][] = [["An idea.", T.idea, T.ok1 + 4], ["Stills.", T.stills + 2, T.ok2 + 4], ["Motion.", T.motion, T.rewind + 2], ["Sound.", T.sound - 4, T.flood], ["All of it is code.", T.wall + 22, T.fold - 4]];

const Film: React.FC = () => {
  const f = useFilmFrame(), press = (at: number) => prog(f, at - 6, at, "ui") - prog(f, at, at + 9, "ui");
  // ---- the hero box: message field, first drawing, screen, whole frame
  const field: Box = { x: 960, y: 540, w: 1600, h: 204 }, open = prog(f, T.deal, T.deal + 30, "travel"), dive = prog(f, T.dive, T.dive + 40, "travel"), flood = prog(f, T.flood - 6, T.cuts - 4, "travel");
  let hero = lerp(field, cell(HERO), open); hero = lerp(hero, BIG, dive); hero = lerp(hero, FULL, flood);
  if (f >= T.dive + 40 && f < T.flood) { const d = 1 + 0.014 * prog(f, T.dive + 40, T.flood, "soft"); hero = { ...hero, w: hero.w * d, h: hero.h * d }; }
  const vf = f < T.motion ? STILL[1] : f < T.rewind ? 118 + (f - T.motion) * 0.96 : f < T.sound ? mix(210, 120, prog(f, T.rewind, T.sound, "travel")) : 120 + (f - T.sound);
  const chars = Math.max(0, Math.min(cues.text.length, Math.floor((f - T.type) / T.each) + 1)), sentP = press(T.send);
  const back = prog(f, T.wall, T.wall + 46, "travel"), fold = prog(f, T.fold, T.fold + 26, "travel");
  const last = cues.cuts.length - 1, k = Math.min(last, Math.floor((f - T.cuts) / T.beat));
  const markBox: Box = { x: 960, y: 400, w: 400, h: 225 }, mk = prog(f, T.mark, T.mark + 22, "settle");
  const wallOrder: [string, number, number][] = [["trace", 130, T.wall - 10], ["vano", 0, 0], ["deposit", 176, T.wall - 4], ["unlock", 96, T.wall - 10], ["rhythm", 160, T.cuts + last * T.beat], ["words", 196, T.wall - 10]];
  const barY = mix(912, 968, dive) , inGrid = f >= T.deal && f < T.dive + 40;
  return (
    <AbsoluteFill style={{ background: C.plate }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="1" seed={4} /><feDisplacementMap in="SourceGraphic" scale="5" /></filter></svg>
      {/* the six frames; a slow push in, so that even the stills are never frozen */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.035 * prog(f, T.deal + 20, T.dive + 30, "soft") * (1 - dive)})`, transformOrigin: "50% 40%", zIndex: 1 }}>
      {inGrid && [0, 2, 3, 4, 5].map((i) => {
        const d = [0, 0, 1, 2, 3, 4][i], u = prog(f, T.deal + 12 + d * 5, T.deal + 40 + d * 5, "settle"), c = cell(i), h = cell(HERO), out = dive * dive;
        if (f < T.deal + 12) return null;
        const b = lerp({ ...h, w: W * 0.9, h: H * 0.9 }, c, u), s = 1 + 1.53 * dive, px = BIG.x + (b.x - h.x) * s, py = mix(b.y, BIG.y + (b.y - h.y) * s, dive);
        return <Panel key={i} b={dive ? { x: px, y: py, w: b.w * s, h: b.h * s } : b} z={1} o={1 - prog(f, T.dive + 14, T.dive + 38, "soft")}><Step f={f} i={i} w={b.w * s} /></Panel>;
      })}
      {f < T.cuts && (
        <Panel b={{ ...hero, w: hero.w * (1 - 0.0 * sentP) }} r={mix(mix(102, 14, open), 0, flood) + (dive > 0 && flood === 0 ? 8 * dive : 0)} z={2}>
          {f >= T.deal + 8 && <div style={{ position: "absolute", inset: 0, opacity: prog(f, T.deal + 8, T.deal + 20, "soft") }}><Step f={f} i={HERO} w={hero.w} live={f >= T.dive ? vf : undefined} /></div>}
          {f < T.deal + 14 && (
            <div style={{ position: "absolute", left: 76, top: 0, height: 204, right: 48, display: "flex", alignItems: "center", ...displayStyle(84, 500), color: C.ink, whiteSpace: "pre", opacity: 1 - prog(f, T.send + 4, T.deal + 6, "soft") }}>
              {cues.text.slice(0, chars)}
              <span style={{ width: 6, height: 92, borderRadius: 3, background: C.red, marginLeft: 6, opacity: f < T.type || (f > T.type + 90 && f % 40 > 22) ? (f < T.type ? 1 : 0) : 1 }} />
              <span style={{ marginLeft: "auto", width: 124, height: 124, borderRadius: 62, background: chars ? C.red : "#DDDAD2", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.14 * sentP})` }}>
                <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
              </span>
            </div>
          )}
        </Panel>
      )}
      </div>
      {/* the bar under the picture: what this step gives, and your yes */}
      {WORDS.map(([w, a, b]) => f >= a && f < b + 14 && (
        <div key={w} style={{ position: "absolute", left: a >= T.motion && f < T.cuts ? 220 : 72, top: (a >= T.motion && f < T.cuts ? 968 : 912) - 80, height: 150, display: "flex", alignItems: "center", overflow: "hidden", paddingRight: 20, zIndex: 3, opacity: f > T.flood && f < T.cuts ? 1 - flood : 1 }}>
          <span style={{ ...displayStyle(mix(124, 96, f < T.motion - 6 || f > T.cuts ? 0 : 1), 650), color: C.ink, whiteSpace: "pre", transform: `translateY(${(1 - prog(f, a, a + 22, "settle")) * 130 - prog(f, b, b + 14, "accelerate") * 140}px)` }}>{w}</span>
        </div>
      ))}
      {[[T.idea + 52, T.ok1], [T.stills + 40, T.ok2]].map(([a, at]) => f > a && f < at + 16 && (
        <div key={at} style={{ position: "absolute", right: 72, top: 912 - 54, height: 108, padding: "0 52px", borderRadius: 54, background: C.red, color: "#fff", display: "flex", alignItems: "center", ...displayStyle(48, 600), opacity: prog(f, a, a + 10, "soft") * (1 - prog(f, at + 6, at + 16, "soft")), transform: `translateY(${(1 - prog(f, a, a + 24, "settle")) * 40}px) scale(${1 - 0.09 * press(at)})` }}>Approve</div>
      ))}
      {/* the sound, drawn from the real soundtrack of the film above it */}
      {f >= T.sound - 6 && f < T.cuts && (
        <svg width={960} height={130} style={{ position: "absolute", left: 740, top: barY - 65, zIndex: 1, opacity: 1 - flood }}>
          {wave.map((v, i) => { const at = T.sound + i * 1.5, on = f >= at, u = prog(f, T.sound - 6 + i * 0.12, T.sound + 14 + i * 0.12, "settle"), h = Math.max(4, v * 118 * u) * (on ? 1 + 0.12 * (1 - prog(f, at, at + 12, "soft")) : 1); return <rect key={i} x={i * 6.4} y={65 - h / 2} width={3.8} height={h} rx={1.9} fill={on ? C.red : "#C9C6BD"} />; })}
        </svg>
      )}
      {/* other films, one per beat, then all of them */}
      {f >= T.cuts && f < T.wall && cues.cuts.map(([n, from], i) => i === k ? <div key={String(n)} style={{ position: "absolute", inset: 0, overflow: "hidden", transform: `scale(${1 + 0.0012 * (f - T.cuts - i * T.beat)})` }}><Clip name={String(n)} from={Number(from)} at={T.cuts + i * T.beat} /></div> : null)}
      {f >= T.wall && f < T.mark + 4 && wallOrder.map(([n, from, at], i) => {
        const isLast = n === "rhythm", c = cell(i), h = cell(4), s = mix(FULL.w / W, 1, back);
        const b0: Box = { x: mix(FULL.x, h.x, back) + (c.x - h.x) * s, y: mix(FULL.y, h.y, back) + (c.y - h.y) * s, w: W * s, h: H * s }, b = lerp(b0, markBox, fold);
        return <Panel key={n} b={b} r={mix(14 * back, 30, fold)} z={isLast ? 2 : 1}><Fit w={b.w}>{n === "vano" ? <Freeze frame={Math.round(300 + (f - T.wall) * 1.6)}><Vano /></Freeze> : <Clip name={n} from={from} at={at} />}</Fit><div style={{ position: "absolute", inset: 0, background: C.plate, opacity: prog(f, T.fold + 12, T.fold + 25, "soft") }} /></Panel>;
      })}
      {/* the mark: a frame, one loud thing in it */}
      {f >= T.fold + 20 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.0006 * (f - T.mark)})`, zIndex: 4 }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <rect x={760 + 13} y={400 - 112.5 + 13} width={400 - 26} height={225 - 26} rx={24} fill="none" stroke={C.ink} strokeWidth={26} opacity={prog(f, T.fold + 20, T.mark, "soft")} />
            <circle cx={960} cy={400} r={44 * mk + 10 * (mk - mk * mk) * 4} fill={C.red} />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 590, height: 150, overflow: "hidden", textAlign: "center" }}><div style={{ ...displayStyle(116, 680), color: C.ink, transform: `translateY(${(1 - prog(f, T.name, T.name + 28, "settle")) * 150}px)` }}>launch-film-skills</div></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", opacity: prog(f, T.cmd, T.cmd + 10, "soft") }}>
            <div style={{ fontFamily: "JBMono, monospace", fontWeight: 500, fontSize: 40, color: "#fff", background: C.ink, borderRadius: 22, padding: "24px 40px", whiteSpace: "pre", width: 1080, boxSizing: "border-box" }}><span style={{ color: C.red }}>$ </span>{"npx skills add xFurti/launch-film-skills".slice(0, Math.max(0, Math.floor((f - T.cmd - 6) / 1.3)))}</div>
          </div>
        </div>
      )}
      <span style={{ fontFamily: displayFamily() }} />
    </AbsoluteFill>
  );
};
/** one panel: a drawing, painted over from the left by the finished still */
const Step: React.FC<{ f: number; i: number; w: number; live?: number }> = ({ f, i, w, live }) => {
  const u = prog(f, T.idea + 2 + i * 6, T.idea + 50 + i * 6, "soft"), wipe = prog(f, T.stills + i * 6, T.stills + 24 + i * 6, "travel");
  return (
    <>
      {wipe < 1 && <Sketch i={i} u={u} id="pencil" />}
      {wipe > 0 && <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}><Fit w={w}><Freeze frame={live ?? STILL[i]}><Vano /></Freeze></Fit></div>}
      {wipe > 0 && wipe < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wipe * 100}%`, width: 5, background: C.red }} />}
    </>
  );
};
export const LaunchFilm: React.FC = () => <WhenFonts faces={FACES}><Film /></WhenFonts>;
