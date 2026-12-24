/**
 * ScoreStack: product data drawn as clips of a music editor, and PLAYED from the same drawing. The film imports the cue sheet; the "score"
 * block in it is read by this module and by scripts/audio/event-sound.py, so what you see is what you hear.
 *
 *   "score": { "at": 120, "step": 7.5, "windows": [[120, 240], [360, 540]], "tracks": [
 *     { "name": "Bills", "value": 1280, "voice": "bass", "in": 150, "rows": ["x-..x-..", "..x-...."], "notes": [45, 40] } ] }
 *
 * rows: one string per lane, one character per step: x = a note starts, - = it is held, . = nothing. `in` = frame the clip slides out (and is heard).
 * trim: { from, to } = from that frame on only the first `to` steps exist, drawn and heard.
 */
import React from "react";
import { displayFamily } from "./fonts";
import { mixHex } from "./glyphs";
import { clamp01, prog } from "./motion";

export type Track = { name: string; value: number; voice: string; in: number; rows: string[]; notes: (string | number | number[])[]; trim?: { from: number; to: number } };
export type Score = { at: number; step: number; windows: number[][]; tracks: Track[] };
export type Rect = { x: number; y: number; w: number; h: number };
export type Note = { row: number; step: number; len: number };
export const mixRect = (a: Rect, b: Rect, t: number): Rect => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t });
export const trackNotes = (t: Track): Note[] => t.rows.flatMap((r, row) => [...r].flatMap((c, step) => (c === "x" ? [{ row, step, len: 1 + (r.slice(step + 1).match(/^-*/)?.[0].length ?? 0) }] : [])));

const HEAD = 0.21;
/** where a note sits inside its clip: also the landing place for pieces that fly in (see StemDrop) */
export const noteRect = (t: Track, n: Note, c: Rect): Rect => {
  const p = c.w / t.rows[0].length, top = c.y + c.h * (HEAD + 0.06), rh = (c.h * (1 - HEAD - 0.12)) / t.rows.length, h = rh * (t.voice === "kit" ? 0.8 : 0.62);
  return { x: c.x + n.step * p + p * 0.24, y: top + n.row * rh + (rh - h) / 2, w: t.voice === "kit" ? Math.min(p * 0.52, h * 0.7) : p * (n.len - 0.36), h };
};
/** position in the bar (in steps) at frame f, or -1 when the music is silent */
export const playhead = (s: Score, f: number) => (s.windows.some(([a, b]) => f >= a && f < b) ? (((f - s.at) / s.step) % s.tracks[0].rows[0].length + 1e-6) : -1);
/** resting place of clip i in `box`; `count` = how many clips share the height */
export const clipRect = (box: Rect, i: number, count: number, gap = 0.035): Rect => { const g = box.h * gap, h = (box.h - g * (count - 1)) / count; return { x: box.x, y: box.y + i * (h + g), w: box.w, h }; };

/** the bar drawn `bars` times side by side: finer, denser clips. The sound does not change, the playhead takes longer to cross. */
export const viewed = (s: Score, bars: number): Score => ({ ...s, tracks: s.tracks.map((t) => ({ ...t, rows: t.rows.map((r) => r.repeat(bars)) })) });

type ClipProps = {
  score: Score; track: Track; c: Rect; f: number; color: string;
  /** 0 = empty dark grid, 1 = has its colour */ fill?: number;
  /** 1 = loud, saturated body with white notes; 0 = quiet, dark body with notes in its colour. Keep one clip loud at a time. */ solid?: number;
  glow?: number; /** hide notes that are still flying in */ show?: (n: Note, i: number) => boolean; /** push a note down: notes falling out of a cancelled clip */ drop?: (n: Note, i: number) => number;
  /** visible steps while the clip is being trimmed */ steps?: number; value?: string; /** 24x24 path, drawn before the name */ icon?: string; ink?: string;
};
export const ScoreClip: React.FC<ClipProps> = ({ score, track, c, f, color, fill = 1, solid = 1, glow = 0, show, drop, steps, value, icon, ink = "#fff" }) => {
  const id = React.useId().replace(/:/g, ""), n = track.rows[0].length, vis = steps ?? (track.trim && f >= track.trim.from ? track.trim.to : n), w = (c.w * vis) / n, r = Math.min(c.h * 0.085, w / 2);
  const on = f >= track.in, at = on ? playhead(score, f) : -1, fs = c.h * HEAD * 0.6, quiet = mixHex("#0E0D12", color, 0.17), body = mixHex("#17161B", mixHex(quiet, color, solid), fill), note = mixHex(mixHex(color, "#ffffff", 0.42), ink, Math.max(solid, 1 - fill));
  const ic = icon && fs > 5 ? fs * 1.15 : 0, left = c.x + c.h * 0.07, mid = c.y + c.h * HEAD * 0.52, px = c.x + (c.w * at) / n, head = mixHex(body, mixHex(color, "#ffffff", 0.3), 0.14 + 0.2 * solid);
  return (
    <g>
      {glow > 0 && <><rect x={c.x} y={c.y} width={w} height={c.h} rx={r} fill={color} opacity={glow * 0.55} style={{ filter: `blur(${c.h * 0.3}px)` }} /><rect x={c.x} y={c.y} width={w} height={c.h} rx={r} fill={mixHex(color, "#ffffff", 0.25)} opacity={glow} style={{ filter: `blur(${c.h * 0.055}px)` }} /></>}
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(body, "#ffffff", 0.05)} /><stop offset="0.55" stopColor={body} /><stop offset="1" stopColor={mixHex(body, "#000000", 0.16)} /></linearGradient>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(color, "#ffffff", 0.65)} stopOpacity={0.95} /><stop offset="0.35" stopColor={mixHex(color, "#ffffff", 0.2)} stopOpacity={0.6} /><stop offset="1" stopColor={color} stopOpacity={0.45} /></linearGradient>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={note} stopOpacity="0" /><stop offset="1" stopColor={note} stopOpacity={0.2} /></linearGradient>
      </defs>
      <clipPath id={id}><rect x={c.x} y={c.y} width={w} height={c.h} rx={r} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={c.x} y={c.y} width={w} height={c.h} fill={`url(#${id}g)`} />
        <rect x={c.x} y={c.y} width={w} height={c.h * HEAD} fill={head} />
        {track.voice === "kit" && <Cells track={track} c={c} fill={ink} o={0.055 + 0.07 * (1 - fill)} />}
        {at >= 0 && <><rect x={px - c.w * 0.09} y={c.y + c.h * HEAD} width={c.w * 0.09} height={c.h} fill={`url(#${id}p)`} /><rect x={px - c.h * 0.006} y={c.y + c.h * HEAD} width={c.h * 0.012} height={c.h} fill={note} opacity={0.85} /></>}
        {track.voice === "stab" ? <Wave track={track} c={c} at={at} fill={note} /> : trackNotes(track).map((q, i) => {
          if (show && !show(q, i)) return null;
          const since = at - q.step, hot = at >= 0 && since >= 0 && since < q.len + 1.5 ? Math.exp(-since / 1.2) : 0, p = noteRect(track, q, c), g = hot * p.h * 0.12;
          return <NoteShape key={i} voice={track.voice} r={{ x: p.x - g, y: p.y - g + (drop?.(q, i) ?? 0), w: p.w + 2 * g, h: p.h + 2 * g }} fill={hot > 0.05 ? mixHex(note, "#ffffff", hot) : note} glow={mixHex(color, "#ffffff", 0.55)} o={0.8 + 0.2 * hot} hot={hot} />;
        })}
        {ic > 0 && <g transform={`translate(${left} ${mid - ic / 2}) scale(${ic / 24})`}><path d={icon} fill="none" stroke={ink} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" /></g>}
        {fs > 5 && <text x={left + (ic ? ic * 1.4 : 0)} y={mid + fs * 0.36} fontFamily={displayFamily()} fontSize={fs} fontWeight={600} letterSpacing="-0.01em" fill={ink}>{track.name}</text>}
        {fs > 5 && value && <text x={c.x + w - c.h * 0.08} y={mid + fs * 0.36} textAnchor="end" fontFamily={displayFamily()} fontSize={fs} fontWeight={540} letterSpacing="-0.01em" fill={ink} opacity={0.86} style={{ fontVariantNumeric: "tabular-nums" }}>{value}</text>}
      </g>
      <rect x={c.x} y={c.y} width={w} height={c.h} rx={r} fill="none" stroke={`url(#${id}e)`} strokeWidth={Math.max(0.5, c.h * 0.011)} />
    </g>
  );
};
/** the empty grid, as one path: cheap at any density */
const Cells: React.FC<{ track: Track; c: Rect; fill: string; o: number }> = ({ track, c, fill, o }) => {
  let d = "";
  track.rows.forEach((r, row) => [...r].forEach((_, step) => { const q = noteRect(track, { row, step, len: 1 }, c); d += `M${q.x.toFixed(2)} ${q.y.toFixed(2)}h${q.w.toFixed(2)}v${q.h.toFixed(2)}h${(-q.w).toFixed(2)}z`; }));
  return <path d={d} fill={fill} opacity={o} />;
};
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** two channels of waveform whose envelope is the notes themselves; the part already played is brighter */
const Wave: React.FC<{ track: Track; c: Rect; at: number; fill: string }> = ({ track, c, at, fill }) => {
  const n = track.rows[0].length, bars = n * 8, p = c.w / bars, notes = trackNotes(track), H = c.h * (1 - HEAD), done = at < 0 ? 0 : Math.floor(at * 8);
  let a = "", b = "";
  for (let i = 0; i < bars; i++) {
    const u = (i + 0.5) / 8, e = notes.reduce((m, q) => { const t = u - q.step; return t < 0 || t > q.len + 2 ? m : Math.max(m, Math.min(1, t * 5 + 0.3) * Math.exp(-t / (q.len * 0.75)) * (1 - 0.16 * q.row)); }, 0.07);
    const h = H * 0.21 * e * (0.45 + 0.55 * rnd(i % (bars / Math.max(1, Math.round(n / 16))))), x = (c.x + p * (i + 0.5)).toFixed(2), seg = [0.27, 0.73].map((q) => `M${x} ${(c.y + c.h * HEAD + H * q - h).toFixed(2)}v${(2 * h).toFixed(2)}`).join("");
    if (i <= done && at >= 0) a += seg; else b += seg;
  }
  return <g fill="none" stroke={fill} strokeWidth={p * 0.62}><path d={b} opacity={0.62} /><path d={a} /></g>;
};
/** every voice looks like what it does: hits are strokes, bass is a held line with a head, pings are dots */
const NoteShape: React.FC<{ voice: string; r: Rect; fill: string; glow: string; o: number; hot: number }> = ({ voice, r, fill, glow, o, hot }) => {
  const cy = r.y + r.h / 2, halo = hot > 0.05 && <rect x={r.x - r.h * 0.25} y={r.y - r.h * 0.25} width={r.w + r.h * 0.5} height={r.h * 1.5} rx={r.h * 0.5} fill={glow} opacity={0.75 * hot} style={{ filter: `blur(${r.h * 0.3}px)` }} />;
  if (voice === "bass") return <g opacity={o}>{halo}<rect x={r.x} y={cy - r.h * 0.11} width={r.w} height={r.h * 0.22} rx={r.h * 0.11} fill={fill} /><path d={`M${r.x} ${cy - r.h * 0.42}q${r.h * 0.08} ${r.h * 0.34} ${r.h * 0.5} ${r.h * 0.42}q${-r.h * 0.42} ${r.h * 0.08} ${-r.h * 0.5} ${r.h * 0.42}z`} fill={fill} /></g>;
  if (voice === "ping") return <g opacity={o}>{halo}<circle cx={r.x + r.w / 2} cy={cy} r={Math.min(r.w, r.h) * 0.5} fill={fill} />{hot > 0.05 && <circle cx={r.x + r.w / 2} cy={cy} r={r.h * (0.5 + 1.1 * (1 - hot))} fill="none" stroke={fill} strokeWidth={r.h * 0.07} opacity={hot * 0.7} />}</g>;
  return <g opacity={o}>{halo}<rect {...rectP(r)} rx={Math.min(r.w, r.h) * 0.12} fill={fill} /></g>;
};
const rectP = (r: Rect) => ({ x: r.x, y: r.y, width: r.w, height: r.h });

/** All clips. Each later one slides out from under the one above at its `in` frame, loud (saturated, glowing), then goes quiet (dark body, coloured notes) when the next arrives: one loud thing at a time. The stack re-centres itself. */
export const ScoreStack: React.FC<{ score: Score; f: number; /** final box of the whole stack */ box: Rect; colors: string[]; first?: { fill?: number; show?: (n: Note, i: number) => boolean }; stepsOf?: (i: number) => number | undefined; valueOf?: (i: number) => string; icons?: string[] }> = ({ score, f, box, colors, first, stepsOf, valueOf, icons }) => {
  const y0 = stackShift(score, f, box), n = score.tracks.length;
  return <>{score.tracks.map((t, i) => {
    if (i && f < t.in) return null;
    const c = clipRect(box, i, n), out = i ? prog(f, t.in - 2, t.in + 20, "settle") : 1;
    return <ScoreClip key={t.name} score={score} track={t} f={f} color={colors[i % colors.length]} solid={score.tracks[i + 1] ? 1 - prog(f, score.tracks[i + 1].in, score.tracks[i + 1].in + 26, "settle") : 1} c={{ ...c, y: c.y + y0 - (1 - out) * c.h * 0.9 }} glow={i ? 0.22 * (score.tracks[i + 1] ? 0 : 1) + 0.7 * Math.exp(-Math.max(0, f - t.in) / 20) : 0.5 * (1 - clamp01((f - score.at) / 40))} fill={i ? 1 : first?.fill} show={i ? undefined : first?.show} steps={stepsOf?.(i)} value={valueOf?.(i)} icon={icons?.[i]} />;
  }).reverse()}</>;
};
/** how far down the stack still sits because clips are missing (keeps it centred while it grows) */
export const stackShift = (s: Score, f: number, box: Rect) => { const c = clipRect(box, 0, s.tracks.length), d = (clipRect(box, 1, Math.max(2, s.tracks.length)).y - c.y) / 2; return s.tracks.slice(1).reduce((v, t) => v + d * (1 - prog(f, t.in - 2, t.in + 20, "settle")), 0); };
