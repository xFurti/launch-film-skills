/**
 * Sixth example, 10.1 s, black plate: the picture is the score. Subscriptions are money on a loop, so they are drawn, and heard, as a loop.
 *   "You pay on repeat." loses its letters -> the strokes that are left drop in as payments -> every subscription slides out and adds its
 *   instrument, the last one just nags -> hard cut, silence: "The one [Gym] you forgot." -> that same clip grows into its place in the app ->
 *   Cancel is pressed: the notes fall out and the nagging stops -> what it cost becomes what you keep -> that becomes the icon.
 * The accent colour marks one thing only: the forgotten subscription, then the money it gives back, then the brand.
 * To adapt: write the "score" in kairo-rhythm.cues.json first (your real data, simplified), then the two lines of copy.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Brand, KAIRO } from "./brand";
import { held as hold, useFilmFrame } from "./clock";
import { FlatPhone } from "./FlatPhone";
import { displayStyle } from "./fonts";
import { FullSvg, layoutLine, WhenFonts } from "./glyphs";
import { InlineSlot, slotAt, SlotSpec } from "./InlineSlot";
import { AppIcon } from "./Logo";
import { clamp01, mix, prog, tween } from "./motion";
import cues from "./kairo-rhythm.cues.json";
import { PlaneCamera, poseKeys, poseMat, project } from "./planeCamera";
import { clipRect, mixRect, noteRect, playhead, Rect, Score, ScoreClip, ScoreStack, stackShift, trackNotes, viewed } from "./ScoreStack";
import { StemDrop } from "./StemDrop";

export const RHYTHM_FRAMES = cues.frames;
export const RT = { strip: [20, 38] as [number, number], land0: 45, grid: 30, cut: 255, open: 266, leave: 314, app: 318, press: 405, fall: 408, pull: 422, saved: 464, close: 504, logo: 525 };
const SCORE = viewed(cues.score as unknown as Score, 2), GYM = 3, N = SCORE.tracks.length;
const ICONS = ["M8 5l11 7-11 7z", "M9 18V6l10-2v12 M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0z M19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0z", "M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 17.500 18z", "M4 9v6 M7 7v10 M17 7v10 M20 9v6 M7 12h10"];
const colorsOf = (b: Brand) => ["#8A4DFF", "#2CCB6B", "#2F8CFF", b.accent];
const usd = (v: number) => `$${v.toFixed(2)}`;
/** piece i lands on a sixteenth, so the landings already play the rhythm */
export const landAt = (i: number) => RT.land0 + i * SCORE.step;
/** starts close on the first clip, steps back each time another one arrives */
const stackBox = (f: number): Rect => {
  const z = 1.34 - [0.15, 0.13, 0.12].reduce((v, d, i) => v + d * prog(f, SCORE.tracks[i + 1].in - 3, SCORE.tracks[i + 1].in + 18, "settle"), 0) - 0.04 * prog(f, SCORE.at, RT.cut, "soft"), w = 1340 * z, h = 930 * z;
  return { x: 960 - w / 2, y: 540 - h / 2, w, h };
};
const beatPulse = (f: number) => { const b = playhead(SCORE, f); return b >= 0 ? Math.exp(-(b % 4) / 0.8) : 0; };

/* ---------- the app, in points ---------- */
const CARD = { x: 16, w: 361, h: 104, gap: 10, y0: 214 }, FOOT = 52;
const cardAt = (i: number): Rect => ({ x: CARD.x, y: CARD.y0 + i * (CARD.h + CARD.gap), w: CARD.w, h: CARD.h });
const SAVED: Rect = { x: CARD.x, y: cardAt(GYM).y, w: CARD.w, h: 96 };
const cam = poseKeys({ ax: 196.5, ay: 634, x: 960, y: 540, s: 4.5, rx: 0, ry: 0, rz: 0 }, [
  [RT.app, { s: 4.15, ry: 0, rx: 0 }], [RT.press, { s: 4.5, ay: 634, ry: 0, rx: 0 }], [RT.pull, { s: 4.42, ay: 628, ry: 0 }], [RT.pull + 11, { s: 3.0, ay: 470, ry: -13, rx: 7 }], [RT.pull + 26, { s: 1.93, ay: 388, ry: -10, rx: 5 }], [RT.close, { s: 1.8, ay: 380, ry: -2, rx: 1 }], [RT.close + 30, { s: 1.76, ry: 0, rx: 0 }],
]);
const onScreen = (m: number[], r: Rect): Rect => { const [a, b] = project(m, r.x, r.y), [c, d] = project(m, r.x + r.w, r.y + r.h); return { x: a, y: b, w: c - a, h: d - b }; };

const App: React.FC<{ f: number; brand: Brand; hideGym: boolean; hideSaved: boolean }> = ({ f, brand, hideGym, hideSaved }) => {
  const colors = colorsOf(brand), values = SCORE.tracks.map((t) => t.value), all = values.reduce((a, b) => a + b, 0), roll = prog(f, RT.pull + 14, RT.saved + 14, "travel");
  const press = prog(f, RT.press - 5, RT.press, "ui") - prog(f, RT.press + 2, RT.press + 12, "ui"), done = prog(f, RT.fall, RT.fall + 14, "soft"), shut = prog(f, RT.fall + 14, RT.pull + 16, "travel");
  const g = cardAt(GYM), late = prog(f, RT.app + 22, RT.app + 40, "settle"), land = prog(f, RT.saved - 16, RT.saved, "accelerate"), bump = f >= RT.saved ? Math.exp(-(f - RT.saved) / 5) : 0;
  return (
    <svg width={393} height={852} style={{ position: "absolute", inset: 0 }}>
      <defs><linearGradient id="krInk" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stopColor="#fff" /><stop offset="1" stopColor="#A9A6B4" /></linearGradient><linearGradient id="krSaved" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={brand.accentHi} /><stop offset="0.5" stopColor={brand.accent} /><stop offset="1" stopColor={brand.accentLo} /></linearGradient><radialGradient id="krArc"><stop offset="0.55" stopColor="#fff" stopOpacity="0" /><stop offset="0.88" stopColor="#FFE3C8" stopOpacity="0.28" /><stop offset="1" stopColor="#FFF1E2" stopOpacity="0.72" /></radialGradient></defs>
      <text x={20} y={96} fill={brand.dim} style={displayStyle(16, 560)}>Subscriptions</text>
      <text x={19} y={150} fill="url(#krInk)" style={{ ...displayStyle(50, 640), fontVariantNumeric: "tabular-nums" }}>{usd(all - values[GYM] * roll)}</text>
      <text x={20} y={182} fill={brand.dim} style={displayStyle(16, 520)}>every month, on repeat</text>
      {[0, 1, 2].map((i) => <ScoreClip key={i} score={SCORE} track={SCORE.tracks[i]} c={cardAt(i)} f={f} color={colors[i]} solid={0} value={usd(values[i])} icon={ICONS[i]} />)}
      {shut < 1 && !hideGym && (
        <g opacity={1 - prog(f, RT.pull + 4, RT.pull + 16, "soft")} transform={`translate(196.500 ${g.y}) scale(${1 - 0.1 * shut} ${1 - shut}) translate(-196.500 ${-g.y})`}>
          <rect x={g.x} y={g.y + 40} width={g.w} height={g.h + FOOT - 40} rx={12} fill="#1B1A1D" stroke="#fff" strokeOpacity={0.12} strokeWidth={0.8} opacity={late} />
          <ScoreClip score={SCORE} track={{ ...SCORE.tracks[GYM], in: done > 0 ? 1e6 : SCORE.tracks[GYM].in }} steps={32} c={g} f={f} color={colors[GYM]} fill={1 - done} value={usd(values[GYM])} icon={ICONS[GYM]} drop={(n) => { const t = f - RT.fall - n.step * 0.45; return t > 0 ? 0.32 * t * t : 0; }} />
          <text x={g.x + 14} y={g.y + g.h + 32} fill={brand.ink} opacity={late} style={displayStyle(16, 560)}>{f < RT.press + 8 ? "Last visit 94 days ago" : "Cancelled"}</text>
          <g opacity={late * (1 - prog(f, RT.press + 5, RT.press + 12, "soft"))} transform={`translate(${g.x + g.w - 52} ${g.y + g.h + 26}) scale(${1 - 0.1 * press})`}><rect x={-40} y={-16} width={80} height={32} rx={16} fill={f < RT.press ? "#fff" : brand.accent} /><text y={5.500} textAnchor="middle" fill={f < RT.press ? "#111" : "#fff"} style={displayStyle(15, 640)}>Cancel</text></g>
        </g>
      )}
      {land > 0 && !hideSaved && <SavedCard r={{ ...SAVED, y: SAVED.y + (1 - land) * 330 + bump * 5 }} o={1} />}
      {[52, 150, 243, 341].map((x, i) => <rect key={x} x={x - 11} y={792} width={22} height={22} rx={7} fill={i === 1 ? brand.ink : "#4A4A4F"} />)}
    </svg>
  );
};
const SavedCard: React.FC<{ r: Rect; o: number; round?: number }> = ({ r, o, round = 0.17 }) => {
  const k = r.h / 96;
  return (
    <g>
      <clipPath id="krSavedClip"><rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h * round} /></clipPath>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h * round} fill="url(#krSaved)" />
      <g clipPath="url(#krSavedClip)">{[[84, 96], [52, 92]].map(([R, y], i) => <circle key={i} cx={r.x + r.w * 0.97} cy={r.y + y * k} r={R * k} fill={`url(#krArc)`} opacity={i ? 1 : 0.7} />)}</g>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h * round} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={k * 0.8} />
      <g opacity={o} transform={`translate(${r.x} ${r.y}) scale(${k})`} fill="#fff"><text x={18} y={58} style={{ ...displayStyle(46, 660), fontVariantNumeric: "tabular-nums" }}>+$588</text><text x={174} y={44} style={displayStyle(17, 600)}>back to you,</text><text x={174} y={66} style={displayStyle(17, 600)}>every year</text></g>
    </g>
  );
};

const SLOT: SlotSpec = { left: "The one", right: "you forgot.", size: 138, weight: 590, w: 480, h: 150, open: RT.open - RT.cut, leave: RT.leave - RT.cut };
/** fine grain: keeps dark gradients from banding */
const Grain = () => <div style={{ position: "absolute", inset: 0, opacity: 0.028, mixBlendMode: "screen", backgroundImage: `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="320" height="320" filter="url(#n)"/></svg>')}")` }} />;
const ICON = 190, TAG = "Keep what you use.";
const Film: React.FC<{ brand: Brand; drawings: number }> = ({ brand, drawings }) => {
  const f = hold(useFilmFrame(), drawings), colors = colorsOf(brand), values = SCORE.tracks.map((t) => t.value), pulse = beatPulse(f);
  if (f < RT.cut) {
    const box = stackBox(f), grid = prog(f, RT.grid, RT.grid + 18, "settle"), first = clipRect(box, 0, N), c = { ...first, y: first.y + stackShift(SCORE, f, box) };
    const notes = trackNotes(SCORE.tracks[0]).map((n, i) => ({ n, i })).sort((a, b) => a.n.step - b.n.step || b.n.row - a.n.row), order = notes.map((q, k) => ({ i: q.i, k })).sort((a, b) => (a.k % 2) - (b.k % 2) || a.k - b.k).map((q) => q.i), at = order.map((i) => notes.find((q) => q.i === i)!), on = SCORE.tracks.filter((t) => f >= t.in).length;
    return (
      <AbsoluteFill style={{ background: brand.plate }}>
        {on > 0 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(60% 55% at 50% 50%, ${colors[on - 1]}, transparent)`, opacity: 0.13 + 0.1 * pulse }} />}
        {grid > 0 && <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.014 * pulse})`, clipPath: grid < 1 ? `inset(0 ${1920 - (c.x - 60 + (c.w + 120) * grid)}px 0 0)` : undefined }}><FullSvg><ScoreStack score={SCORE} f={f} box={box} colors={colors} icons={ICONS} first={{ fill: prog(f, SCORE.at - 3, SCORE.at + 12, "settle"), show: (_, i) => f >= SCORE.at - 2 || f >= landAt(order.indexOf(i)) }} valueOf={(i) => usd(values[i])} /></FullSvg></div>}
        <StemDrop f={f} text="You pay on repeat." size={208} weight={610} y={616} hover={330} fly={14} strip={RT.strip} scale={tween(f, -10, 34, 1.5, 1, "settle")} ink={brand.ink} to={at.map((q) => noteRect(SCORE.tracks[0], q.n, c))} land={landAt} />
      </AbsoluteFill>
    );
  }
  const line = tween(f, RT.cut - 6, RT.open + 14, 1.25, 1, "settle") + 0.001 * Math.max(0, f - RT.open), raw = slotAt(f - RT.cut, SLOT), slot = { x: 960 + (raw.x - 960) * line, y: 540 + (raw.y - 540) * line, w: raw.w * line, h: raw.h * line };
  const m = poseMat(cam(f)), grow = prog(f, RT.app, RT.app + 24, "travel"), gym = mixRect(slot, onScreen(m, cardAt(GYM)), grow), app = prog(f, RT.app + 10, RT.app + 26, "soft"), lit = prog(f, RT.saved - 6, RT.saved + 16, "settle");
  const nameW = layoutLine(brand.name, 0, 0, { size: 150, weight: 650, tracking: -0.028 }).w, lock = nameW + ICON * 1.3, icon: Rect = { x: 960 - lock / 2, y: 470 - ICON / 2, w: ICON, h: ICON };
  const shut = prog(f, RT.close, RT.logo + 4, "travel"), fallAway = prog(f, RT.close - 2, RT.logo - 1, "accelerate"), keep = mixRect(onScreen(m, SAVED), icon, shut), end = 1 + 0.05 * prog(f, RT.logo, RHYTHM_FRAMES + 30, "soft");
  return (
    <AbsoluteFill style={{ background: brand.plate }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${line})` }}><InlineSlot f={f - RT.cut} spec={SLOT} ink={brand.ink} /></div>
      {app > 0 && fallAway < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: app, transform: `translateY(${fallAway * 1250}px)` }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.5 * (1 - lit) * prog(f, RT.pull, RT.pull + 20, "soft"), background: `radial-gradient(42% 70% at 30% 60%, ${colors[0]}66, transparent), radial-gradient(42% 70% at 72% 45%, ${colors[2]}55, transparent)` }} />
          <div style={{ position: "absolute", inset: 0, opacity: lit * (0.9 + 0.1 * pulse), background: `radial-gradient(75% 62% at 50% 108%, ${brand.accentHi} 0%, ${brand.accent}CC 26%, ${brand.accentLo}55 55%, transparent 78%)` }} />
          <PlaneCamera m={m} w={393} h={852}><FlatPhone screen="#08080B" ink="#F5F5F7" rim="#C9C6D6"><App f={f} brand={brand} hideGym={grow < 1} hideSaved={f >= RT.close} /></FlatPhone></PlaneCamera>
        </div>
      )}
      <FullSvg>
        {grow < 1 && slot.w > 2 && <ScoreClip score={SCORE} track={SCORE.tracks[GYM]} steps={32} c={gym} f={f} color={brand.accent} glow={0.3 + 0.6 * (1 - grow) * (0.55 + 0.45 * Math.exp(-Math.max(0, f - RT.open - 12) / 12))} value={gym.w > 400 ? usd(values[GYM]) : undefined} icon={ICONS[GYM]} />}
        {f >= RT.close && shut < 1 && <><defs><linearGradient id="krSaved" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={brand.accentHi} /><stop offset="0.5" stopColor={brand.accent} /><stop offset="1" stopColor={brand.accentLo} /></linearGradient><radialGradient id="krArc"><stop offset="0.55" stopColor="#fff" stopOpacity="0" /><stop offset="0.88" stopColor="#FFE3C8" stopOpacity="0.28" /><stop offset="1" stopColor="#FFF1E2" stopOpacity="0.72" /></radialGradient></defs><SavedCard r={keep} o={1 - prog(f, RT.close, RT.close + 8, "soft")} round={mix(0.17, 0.225, shut)} /></>}
      </FullSvg>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${end})` }}>
        {shut > 0.6 && <div style={{ position: "absolute", left: keep.x, top: keep.y, width: ICON, height: ICON, transformOrigin: "0 0", transform: `scale(${keep.w / ICON},${keep.h / ICON})`, opacity: clamp01((shut - 0.6) / 0.35) }}><AppIcon brand={brand} size={ICON} /></div>}
        {f >= RT.logo && <div style={{ position: "absolute", left: icon.x + ICON * 1.22, top: 380, overflow: "hidden", height: 190, paddingLeft: ICON * 0.08 }}><div style={{ ...displayStyle(150, 650), color: brand.ink, lineHeight: "180px", transform: `translateX(${(prog(f, RT.logo, RT.logo + 24, "settle") - 1) * (nameW + 30)}px)` }}>{brand.name}</div></div>}
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", overflow: "hidden", height: 90 }}><div style={{ ...displayStyle(56, 540), color: brand.dim, transform: `translateY(${(1 - prog(f, RT.logo + 12, RT.logo + 36, "settle")) * 90}px)` }}>{TAG}</div></div>
      </div>
    </AbsoluteFill>
  );
};
/** drawings = pictures per second: 0 = smooth. 24 is the held cadence of the studied film, but this one has a camera over UI. */
export const KairoRhythm: React.FC<{ brand?: Brand; drawings?: number }> = ({ brand = KAIRO, drawings = 0 }) => <WhenFonts><Film brand={brand} drawings={drawings} /><Grain /></WhenFonts>;
