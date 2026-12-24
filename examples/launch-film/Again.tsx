/**
 * "Again.", 24 s: the launch film of launch-film-skills, made with them. A cheap video is judged and poured into the text cursor.
 * That red dot falls through six real films, each one inside an object of the one before, shows that all of it is code, and ends as the pen that writes the logo.
 */
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, staticFile } from "remotion";
import { DEFAULT_FACES, displayFamily, displayStyle } from "../launch/fonts";
import { WhenFonts } from "../launch/glyphs";
import { KairoDeposit } from "../launch/KairoDeposit";
import { KairoRhythm } from "../launch/KairoRhythm";
import { KairoTrace } from "../launch/KairoTrace";
import { Vano } from "../launch/Vano";
import { KairoUnlock } from "../launch/KairoUnlock";
import { KairoWords } from "../launch/KairoWords";
import { mix, prog } from "../launch/motion";
import { useFilmFrame } from "../launch/clock";
import code from "./code.json";
import cues from "./again.cues.json";

export const AGAIN_FRAMES = cues.frames;
const T = cues.T;

export const C = { night: "#0B0B0C", bone: "#F3F2EE", red: "#FF3126", dim: "#77756F" };
const FACES = [...DEFAULT_FACES, { family: "JBMono", file: "fonts/JetBrainsMono-Variable.ttf", weight: "100 800" }];
export const MARK = "M20 166C62 150 108 100 108 54C108 16 76 18 71 62C67 98 64 124 70 144C79 172 112 160 138 126C166 90 190 66 190 42C190 8 154 14 150 62C146 108 146 160 142 202C137 246 94 244 96 210C98 180 138 162 184 146";
const Star: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => <path d="M0-50C6-10 10-6 50 0C10 6 6 10 0 50C-6 10-10 6-50 0C-10-6-6-10 0-50Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={o} />;

/** the launch video everyone has already seen; every cliche is here on purpose */
const bounce = (f: number, at: number) => { const t = Math.max(0, f - at) / 60; return f < at ? 0 : 1 - Math.exp(-7 * t) * Math.cos(17 * t); };
export const Cheap: React.FC<{ f?: number }> = ({ f = 108 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(125deg,#3b0fa8 0%,#7b2ff7 34%,#c13bf0 62%,#2f7bff 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 900, height: 900, left: -220, top: -300, borderRadius: 450, background: "radial-gradient(circle,#ff6ad5,transparent 65%)", opacity: 0.75, transform: `translate(${Math.sin(f / 26) * 90}px,${Math.cos(f / 31) * 60}px)` }} />
    <div style={{ position: "absolute", width: 1100, height: 1100, right: -300, bottom: -480, borderRadius: 550, background: "radial-gradient(circle,#35e0ff,transparent 65%)", opacity: 0.7, transform: `translate(${-Math.sin(f / 23) * 110}px,0)` }} />
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M960 700L${-900 + i * 310} 1080`} stroke="#fff" strokeOpacity={0.16} strokeWidth={2} />)}
      {[720, 752, 800, 872, 980].map((y) => <path key={y} d={`M0 ${y}H1920`} stroke="#fff" strokeOpacity={0.16} strokeWidth={2} />)}
      <Star x={250} y={250} s={1.1 + 0.3 * Math.sin(f / 5)} /><Star x={350} y={170} s={0.5} o={0.8} /><Star x={1690} y={330} s={1.3 + 0.3 * Math.cos(f / 6)} /><Star x={1590} y={210} s={0.5} o={0.8} /><Star x={1500} y={870} s={0.7} o={0.9} />
      {Array.from({ length: 46 }, (_, i) => { const x = (i * 577) % 1920, y = ((i * 311) + f * (3 + (i % 4))) % 1080; return <rect key={i} x={x} y={y} width={16} height={9} rx={2} fill={["#ffd84d", "#4dffb8", "#ff7ad9", "#6ad1ff"][i % 4]} transform={`rotate(${i * 47 + f * 5} ${x} ${y})`} opacity={0.85} />; })}
    </svg>
    <div style={{ position: "absolute", top: 208, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ padding: "16px 38px", borderRadius: 50, background: "rgba(255,255,255,.18)", border: "2px solid rgba(255,255,255,.5)", color: "#fff", fontFamily: displayFamily(), fontWeight: 600, fontSize: 34 }}>Introducing the future of work</div></div>
    <div style={{ position: "absolute", top: 322, left: 0, right: 0, textAlign: "center", fontFamily: displayFamily(), fontWeight: 900, fontSize: 178, lineHeight: 1.02, letterSpacing: "-0.03em", background: "linear-gradient(180deg,#fff 30%,#ffd1fb 62%,#9fe8ff)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 12px 26px rgba(20,0,90,.55))", transform: `scale(${(0.55 + 0.45 * bounce(f, -8)) * (1 + 0.045 * Math.abs(Math.sin((f * Math.PI) / 30)))}) rotate(${Math.sin(f / 15) * 1.2}deg)` }}>SUPERCHARGE<br />YOUR WORKFLOW</div>
    <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 28 }}>
      {["10x faster", "Seamless", "Next-gen"].map((t, i) => <div key={t} style={{ width: 330, height: 128, borderRadius: 28, background: "rgba(255,255,255,.2)", border: "2px solid rgba(255,255,255,.45)", boxShadow: "0 24px 60px rgba(30,0,110,.35)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: displayFamily(), fontWeight: 700, fontSize: 40, transform: `rotate(${[-5, 0, 5][i]}deg) translateY(${[12, 0, 12][i] - 14 * Math.abs(Math.sin((f - i * 5) * Math.PI / 30))}px) scale(${bounce(f, 26 + i * 15)})` }}>{t}</div>)}
    </div>
  </AbsoluteFill>
);


// ---------------------------------------------------------------- the pour
const PX = 1082, PY = 862; // where the caret stands after "Again."
export const Pour: React.FC<{ u: number }> = ({ u }) => {
  const N = 360, S = 1080 / N, at = (v: number) => { const d = Math.min(1, Math.max(0, u * 2.25 - (1 - v) * 1.25)), e = d * d * (3 - 2 * d); return { e, y: v * 1080 + (PY - v * 1080) * e }; };
  return <>{Array.from({ length: N }, (_, i) => {
    const a = at(i / N), b = at((i + 1) / N), h = Math.max(0.6, b.y - a.y), w = 1920 * Math.max(0.004, 1 - a.e);
    return a.e > 0.995 ? null : <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: S, transformOrigin: "0 0", transform: `translate(${960 + (PX - 960) * a.e - w / 2}px,${a.y}px) scale(${w / 1920},${(h + 0.8) / S})`, backgroundImage: `url(${staticFile("cheap.png")})`, backgroundPosition: `0 ${-i * S}px`, backgroundSize: "1920px 1080px" }} />;
  })}</>;
};
const BIG: React.CSSProperties = { ...displayStyle(372, 700), letterSpacing: "-0.055em", lineHeight: 0.93, whiteSpace: "pre" };
const Opening: React.FC<{ f: number }> = ({ f }) => {
  const grey = prog(f, T.freeze, T.freeze + 8, "ui"), n1 = Math.min(6, Math.floor((f - T.type) / T.each) + 1), n2 = Math.min(6, Math.floor((f - T.again) / T.each) + 1), n = f < T.type ? 0 : f < T.again ? n1 : 6 + Math.max(0, n2);
  const go = prog(f, T.enter, T.enter + 11, "accelerate"), u = prog(f, T.enter + 2, T.dot, "accelerate"), shown = f >= T.freeze + 12, chars = [..."Cheap.Again."];
  const line = (a: number, b: number) => chars.slice(a, b).map((c, i) => <span key={i} style={{ opacity: a + i < n ? 1 : 0 }}>{c}</span>);
  const caret = <span style={{ display: "inline-block", width: 0, height: 286, position: "relative", verticalAlign: "-0.13em" }}><span style={{ position: "absolute", left: 24, top: 0, width: 22, height: 286, borderRadius: 11, background: C.red, opacity: (f > T.type + 36 && f < T.again && f % 24 > 14) ? 0 : 1 }} /></span>;
  const row = (a: number, b: number, own: boolean) => { const k = Math.max(0, Math.min(b - a, n - a)); return <div style={{ height: 346 }}>{line(a, a + k)}{own && shown && f < T.enter && caret}{line(a + k, b)}</div>; };
  const m = prog(f, T.enter + 14, T.dot + 6, "settle"), breathe = f > T.dot ? Math.exp(-(f - T.dot) / 7) * Math.sin((f - T.dot) / 2.6) * 12 : 0, r = 46 + breathe - 12 * prog(f, T.drop - 12, T.drop, "ui");
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {f < T.enter + 2 ? <AbsoluteFill style={{ transform: `scale(${1 + 0.0004 * Math.max(0, f - T.freeze)})`, filter: f < T.freeze ? undefined : `grayscale(${grey}) brightness(${1 - 0.64 * grey}) contrast(${1 - 0.1 * grey})` }}><Cheap f={Math.min(f, T.freeze)} /></AbsoluteFill> : u < 1 && <Pour u={u} />}
      {f >= T.freeze && f < T.freeze + 3 && <AbsoluteFill style={{ background: "#fff", opacity: 0.55 - 0.18 * (f - T.freeze) }} />}
      {go < 1 && <div style={{ position: "absolute", left: 84, top: 320, ...BIG, color: C.bone, transformOrigin: `${PX - 84}px ${PY - 320}px`, transform: `scale(${1 - go})` }}>{row(0, 6, n < 6 || (n === 6 && f < T.again))}{row(6, 12, n > 6)}</div>}
      {f >= T.enter && <svg width={1920} height={1080} style={{ position: "absolute" }}><rect x={PX - mix(11, r, m)} y={PY - mix(143, r, m)} width={2 * mix(11, r, m)} height={2 * mix(143, r, m)} rx={mix(11, r, m)} fill={C.red} /></svg>}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the fall: each film opens inside an object of the one before
/** the film inside always fills its opening, and is exactly full size when the opening has swallowed the frame */
const fill = (w: number, h: number, cx: number, cy: number) => Math.min(Math.max(w / 1920, h / 1080), 1 + 2 * Math.max(Math.abs(cx - 960) / 1920, Math.abs(cy - 540) / 1080));
type Hop = { S: React.FC; from: number; to: number; by: number; hole?: [x: number, y: number, w: number, h: number, r: number]; edge?: string; see?: [number, number]; hold?: number };
const HOPS: Hop[] = [
  { S: KairoTrace, from: 200, to: 275, by: 0.42, hole: [899.4, 660.3, 28, 28, 14], edge: "#FF5A1F", see: [0.1, 0.42], hold: 0.4 },
  { S: KairoDeposit, from: 142, to: 192, by: 0.8, hole: [960, 540, 1094, 375, 187], see: [0.16, 0.6], hold: 0.36 },
  { S: KairoUnlock, from: 150, to: 196, by: 0.62, hole: [952, 561, 1036, 316, 44], see: [0.02, 0.2], hold: 0.42 },
  { S: KairoWords, from: 6, to: 42, by: 0.5, hole: [1322.6, 590.8, 32, 32, 16], edge: "#fff", see: [0.42, 0.86], hold: 0.42 },
  { S: () => <KairoRhythm />, from: 262, to: 291, by: 0.5, hole: [880, 526, 494, 153, 16], see: [0.03, 0.25], hold: 0.42 },
  { S: Vano, from: 258, to: 358, by: 0.95 },
];
const World: React.FC<{ f: number; k: number; inside?: boolean }> = ({ f, k, inside }) => {
  const H = HOPS[k], a = cues.falls[k][1] as number, b = k + 1 < HOPS.length ? (cues.falls[k + 1][1] as number) : T.flash, u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  const frame = Math.round(mix(H.from, H.to, Math.min(1, u / H.by))), arrive = (k === 4 ? 0.03 : 0.13) * (1 - Math.exp(-Math.max(0, f - a) / 6));
  if (!H.hole) return <div style={{ position: "absolute", inset: 0, transform: `scale(${Math.exp(arrive)})` }}><Freeze frame={frame}><H.S /></Freeze></div>;
  const [x, y, w, h, r] = H.hole, end = Math.max(1920 / w, 1080 / h) * (w === h ? 1.18 : 1), L = Math.log(end), g = Math.max(0, (u - H.hold!) / (1 - H.hold!)), q = Math.pow(g, 2.3), z = Math.exp(arrive * (1 - g) + L * q);
  const fx = (x * end - 960) / (end - 1), fy = (y * end - 540) / (end - 1), see = prog(q, H.see![0], H.see![1], "soft"), cx = fx + (x - fx) * z, cy = fy + (y - fy) * z, s = fill(w * z, h * z, cx, cy);
  return (
    <>
      <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${fx * (1 - z)}px,${fy * (1 - z)}px) scale(${z})` }}><Freeze frame={frame}><H.S /></Freeze></div>
      {!inside && see > 0 && (
        <div style={{ position: "absolute", left: cx - (w * z) / 2, top: cy - (h * z) / 2, width: w * z, height: h * z, borderRadius: r * z, overflow: "hidden", background: H.edge }}>
          <div style={{ position: "absolute", left: (w * z) / 2 - 960, top: (h * z) / 2 - 540, width: 1920, height: 1080, transform: `scale(${s})`, opacity: see, overflow: "hidden" }}><World f={f} k={k + 1} inside /></div>
        </div>
      )}
    </>
  );
};
const Drop: React.FC<{ f: number }> = ({ f }) => { // into the red dot
  const q = Math.pow((f - T.drop) / (T.fall - T.drop), 2.2), end = 1250 / 34, z = Math.exp(Math.log(end) * q), fx = (PX * end - 960) / (end - 1), fy = (PY * end - 540) / (end - 1), r = 34 * z, cx = fx + (PX - fx) * z, cy = fy + (PY - fy) * z;
  return <AbsoluteFill style={{ background: C.night }}><div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: r, background: C.red, overflow: "hidden" }}><div style={{ position: "absolute", left: r - 960, top: r - 540, width: 1920, height: 1080, transform: `scale(${fill(2 * r, 2 * r, cx, cy)})`, opacity: prog(q, 0.45, 0.95, "soft") }}><World f={f} k={0} inside /></div></div></AbsoluteFill>;
};
const BY: Record<string, React.FC> = { trace: KairoTrace, deposit: KairoDeposit, unlock: KairoUnlock, words: KairoWords, rhythm: () => <KairoRhythm /> };
const Flash: React.FC<{ f: number }> = ({ f }) => { const i = Math.min(3, Math.floor((f - T.flash) / 15)), t = f - T.flash - i * 15, [k, at] = cues.flash[i] as [string, number], S = BY[k]; return <div style={{ position: "absolute", inset: 0, transform: `scale(${1.02 + 0.16 * Math.exp(-t / 3.5) + 0.002 * t})` }}><Freeze frame={at + t}><S /></Freeze></div>; };

const Black: React.FC<{ f: number }> = ({ f }) => {
  const L = (at: number, t: string, dim: number) => <div style={{ height: 330, overflow: "hidden", marginBottom: -20 }}><div style={{ transform: `translateY(${(1 - prog(f, at, at + 16, "settle")) * 340}px)`, color: mix(1, 0, dim) === 1 ? C.bone : `rgb(${mix(243, 74, dim)},${mix(242, 73, dim)},${mix(238, 71, dim)})` }}>{t}</div></div>;
  return <AbsoluteFill style={{ background: C.night, justifyContent: "center", paddingLeft: 84 }}><div style={{ ...displayStyle(300, 700), letterSpacing: "-0.05em", lineHeight: "310px", transform: `scale(${1 + 0.0004 * (f - T.black)})`, transformOrigin: "0 50%" }}>{L(T.nocam, "No camera.", prog(f, T.nofoot, T.nofoot + 14, "soft"))}{L(T.nofoot, "No footage.", 0)}</div></AbsoluteFill>;
};

// ---------------------------------------------------------------- the wall
type Key = keyof typeof code;
/** a film painted with its own source: the letters let the picture through */
export const Painted: React.FC<{ k: Key; at: number; w: number; h: number }> = ({ k, at, w, h }) => (
  <div style={{ position: "relative", width: w, height: h, overflow: "hidden", isolation: "isolate", background: "#000" }}>
    {k === "vano" ? <div style={{ position: "absolute", width: 1920, height: 1080, transform: `scale(${w / 1920})`, transformOrigin: "0 0" }}><Freeze frame={at}><Vano /></Freeze></div> : <Freeze frame={0}><OffthreadVideo muted src={staticFile(`films/${k}.mp4`)} startFrom={at} style={{ width: w, height: h, display: "block" }} /></Freeze>}
    <div style={{ position: "absolute", inset: 0, background: "#5a5a5a", color: "#fff", ...CODE, fontWeight: 800, mixBlendMode: "multiply" }}>{code[k]}</div>
  </div>
);
const CODE: React.CSSProperties = { fontFamily: "JBMono", fontSize: 13, lineHeight: "13.5px", letterSpacing: "-0.4px", wordBreak: "break-all" };
const WALL: [Key, number, number][] = [["trace", 80, 0.6], ["unlock", 150, 0.6], ["rhythm", 60, 1], ["deposit", 200, 0.45], ["vano", 250, 0.7], ["words", 230, 0.45]];
const CX = 7.4, G = { x: 130 * CX + CX / 2 - 0.6, y: 39 * 13.5 + 7.1 }; // the letter the camera leaves from
const Wall: React.FC<{ f: number }> = ({ f }) => {
  const Z = 84, u = Math.max(0, (f - T.wall) / 96), out = f < T.wall ? 0 : 1 - Math.pow(1 - Math.min(1, u), 3.4), z = Math.exp(Math.log(Z) * (1 - out)) * (f < T.wall ? 1.12 - 0.12 * ((f - T.macro) / (T.wall - T.macro)) : 1) * (1 + 0.05 * (1 - prog(f, T.wall + 60, T.fold + 20, "soft")));
  const fx = (G.x * Z - 960) / (Z - 1), fy = (G.y * Z - 540) / (Z - 1), lit = mix(243, 58, prog(out, 0.55, 0.93, "soft")), c = prog(f, T.fold, T.pen, "accelerate"), band = prog(f, T.just - 8, T.just + 6, "ui");
  return (
    <AbsoluteFill style={{ background: C.night, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${PEN0.x}px ${PEN0.y}px`, transform: `scale(${Math.max(0.0001, 1 - c)})`, borderRadius: 60 * c, overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${fx * (1 - z)}px,${fy * (1 - z)}px) scale(${z})` }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", color: `rgb(${lit},${lit},${lit - 3})`, ...CODE, fontWeight: 500 }}>{code.rhythm + code.vano + code.trace + code.words}</div>
          {z < 14 && WALL.map(([k, at, v], i) => <div key={k} style={{ position: "absolute", left: 36 + (i % 3) * 624, top: 34 + Math.floor(i / 3) * 674 }}><Painted k={k} at={Math.round(at + (f - T.wall) * v)} w={600} h={338} /></div>)}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 540 - 154 * band, height: 308 * band, background: C.night, overflow: "hidden" }}><div style={{ height: 308, display: "flex", alignItems: "center", justifyContent: "center", ...displayStyle(290, 700), letterSpacing: "-0.05em", color: C.bone, transform: `translateY(${(1 - prog(f, T.just, T.just + 20, "settle")) * 300}px)` }}>Just code.</div></div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}><circle cx={PEN0.x} cy={PEN0.y} r={37 * prog(f, T.pen - 12, T.pen, "settle")} fill={C.red} /></svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the pen
const MS = 500 / 256, MX = 710, MY = 118, PEN0 = { x: MX + 20 * MS, y: MY + 166 * MS };
/** points along the mark with the time a hand would need: slower where it bends */
const HAND = (() => {
  const n = MARK.match(/-?\d+/g)!.map(Number), P: { x: number; y: number }[] = []; let p = { x: n[0], y: n[1] };
  for (let i = 2; i < n.length; i += 6) { const [a, b, c, d, e, g] = n.slice(i, i + 6); for (let j = i === 2 ? 0 : 1; j <= 60; j++) { const t = j / 60, m = 1 - t; P.push({ x: m * m * m * p.x + 3 * m * m * t * a + 3 * m * t * t * c + t * t * t * e, y: m * m * m * p.y + 3 * m * m * t * b + 3 * m * t * t * d + t * t * t * g }); } p = { x: e, y: g }; }
  const len = [0], cost = [0];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], c = P[Math.min(P.length - 1, i + 1)], s = Math.hypot(b.x - a.x, b.y - a.y), turn = Math.abs(Math.atan2((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x), (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y) || 1e-9)); len.push(len[i - 1] + s); cost.push(cost[i - 1] + s + Math.min(6, turn * 22)); }
  return { P, len: len.map((v) => v / len[len.length - 1]), cost: cost.map((v) => v / cost[cost.length - 1]) };
})();
export const penAt = (u: number) => { const i = Math.max(1, HAND.cost.findIndex((v) => v >= u)), t = (u - HAND.cost[i - 1]) / (HAND.cost[i] - HAND.cost[i - 1] || 1), a = HAND.P[i - 1], b = HAND.P[i]; return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), l: mix(HAND.len[i - 1], HAND.len[i], t) }; };
const TX = 84, TY = 540, CARET_Y = 579.5; // "Your turn."
const End: React.FC<{ f: number }> = ({ f }) => {
  const u = Math.min(1, Math.max(0, (f - T.pen) / (T.lift - T.pen))), w = 0.35 * u + 0.65 * u * u * (3 - 2 * u), p = penAt(Math.min(0.9999, w)), t = (f - T.lift) / 60, fly = f < T.lift ? 0 : 1 - Math.exp(-9 * t) * Math.cos(15 * t);
  const wipe = prog(f, T.turn - 14, T.turn + 4, "travel"), n = Math.max(0, Math.min(10, Math.floor((f - T.turn - 8) / 5) + 1)), go = prog(f, T.turn - 14, T.turn + 6, "travel");
  const dot = { x: MX + MS * mix(p.x, 223, fly), y: MY + MS * mix(p.y, 131, fly) }, drift = 1 + 0.0003 * (f - T.lift) * (f > T.lift ? 1 : 0);
  const x = mix(dot.x, TX + 35, go), y = mix(dot.y, CARET_Y, go), hw = mix(37, 11, go), hh = mix(37, 143, go), blink = f > T.turn + 66 && (f - T.turn) % 36 > 20 ? 0 : 1, text = "Your turn.";
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill style={{ opacity: 1 - prog(f, T.turn - 14, T.turn - 2, "soft"), transform: `scale(${drift - 0.06 * wipe})` }}>
        <svg viewBox="0 0 256 256" width={500} height={500} style={{ position: "absolute", left: MX, top: MY, overflow: "visible" }}><path d={MARK} pathLength={1} strokeDasharray={`${p.l} 2`} fill="none" stroke={C.bone} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 652, height: 170, overflow: "hidden", textAlign: "center" }}><div style={{ ...displayStyle(132, 680), lineHeight: "160px", letterSpacing: "-0.045em", color: C.bone, transform: `translateY(${(1 - prog(f, T.name, T.name + 24, "settle")) * 170}px)` }}>launch-film-skills</div></div>
      </AbsoluteFill>
      {f >= T.turn && <div style={{ position: "absolute", left: TX, top: TY - 173, ...BIG, height: 346, color: C.bone }}>{text.slice(0, n)}{n > 0 && <span style={{ display: "inline-block", width: 0, height: 286, position: "relative", verticalAlign: "-0.13em" }}><span style={{ position: "absolute", left: 24, top: 0, width: 22, height: 286, borderRadius: 11, background: C.red, opacity: blink }} /></span>}</div>}
      {n === 0 && <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${mix(drift, 1, go)})` }}><rect x={x - hw} y={y - hh} width={2 * hw} height={2 * hh} rx={hw} fill={C.red} /></svg>}
      <div style={{ position: "absolute", left: mix(0, 92 - 455, go), width: 1920, top: mix(872, 820, go), textAlign: "center", fontFamily: "JBMono", fontWeight: 500, fontSize: 42, color: "#A19E96", opacity: prog(f, T.cmd, T.cmd + 14, "soft") }}><span style={{ color: C.red }}>$ </span>npx skills add xFurti/launch-film-skills</div>
    </AbsoluteFill>
  );
};

const Film: React.FC = () => {
  const f = useFilmFrame(), k = cues.falls.reduce((v, [, at], i) => (f >= Number(at) ? i : v), 0);
  if (f < T.drop) return <Opening f={f} />;
  if (f < T.fall) return <Drop f={f} />;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>{f < T.flash ? <World f={f} k={k} /> : f < T.black ? <Flash f={f} /> : f < T.macro ? <Black f={f} /> : f < T.pen ? <Wall f={f} /> : <End f={f} />}</AbsoluteFill>;
};
export const Again: React.FC = () => <WhenFonts faces={FACES}><Film /></WhenFonts>;
export const CheapStill: React.FC = () => <WhenFonts faces={FACES}><Cheap /></WhenFonts>;
