/**
 * KairoPilot: 10 s, no cuts. One world, one camera, three objects that survive the whole film:
 *   payments  land on the balance -> become the rows of the app
 *   balance   fills the frame     -> becomes the header of the app
 *   card      locked in the app   -> leaves the phone, unlocks, becomes the plate, becomes the logo
 * Cut to a 118.5 BPM bed whose first downbeat is at frame 19.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { KAIRO as B } from "./brand";
import { useFilmFrame } from "./clock";
import { Fonts, displayStyle } from "./fonts";
import { LiquidSurface } from "./LiquidSurface";
import { useTextWidths } from "./measure";
import { mix, prog } from "./motion";
import { Odometer } from "./Odometer";
import { Phone } from "./Phone";
import { DIM, INK, KairoLight, PLATE, SLOTS } from "./screens/KairoLight";
import { ShotKey, phoneFor, shotAt, toFrame } from "./worldCamera";

export const PILOT_SECONDS = 10;
const beat = (n: number) => 19 + 30.375 * n;

const T = {
  hits: [beat(0), beat(1), beat(2)], // payments land
  pull: [beat(3) - 14, beat(4) + 26] as const, // the balance turns out to be an app
  push: [beat(5) + 8, beat(7) + 12] as const, // towards the card
  lift: [beat(7) - 16, beat(8) + 22] as const, // the card leaves the phone
  unlock: beat(8),
  drop: [beat(9) + 6, beat(11) - 2] as const, // the phone falls away
  flood: [beat(10) + 14, beat(12) + 2] as const, // the card becomes the plate
  words: [beat(12) - 6, beat(13) - 6],
  collapse: [beat(14) + 14, beat(16) + 6] as const, // the plate becomes the icon
  lockup: [beat(16) - 4, beat(17) + 20] as const,
};

const CAM: ShotKey[] = [
  { f: 0, fx: 196.5, fy: 180, s: 6.1 },
  { f: T.pull[0], fx: 196.5, fy: 177, s: 5.25, ease: "soft" },
  { f: T.pull[1], fx: 196.5, fy: 426, s: 1.03, rx: 5, ry: -13, ease: "travel" },
  { f: T.push[0], fx: 196.5, fy: 428, s: 1.1, rx: 3, ry: 9, ease: "soft" },
  { f: T.push[1], fx: 196.5, fy: 452, s: 2.35, ease: "travel" },
  { f: 420, fx: 196.5, fy: 456, s: 2.6, ease: "soft" },
];

type Pay = { name: string; sub: string; amount: string; d: string; bg: string; row: number; from: [number, number]; hero: [number, number]; /** how far it swings outside the phone on its way to its row */ arc: number };
const PAYS: Pay[] = [
  { name: "Marco Rossi", sub: "Dinner, split", amount: "+€120.00", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5 20c1-4 4-5.500 7-5.500s6 1.500 7 5.500", bg: "#FFD9C7", row: 2, from: [-90, 300], hero: [106, 236], arc: -205 },
  { name: "Atelier Nord", sub: "Refund", amount: "+€89.90", d: "M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0", bg: "#EAE5DD", row: 1, from: [480, 270], hero: [284, 243], arc: 205 },
  { name: "Northwind", sub: "Salary", amount: "+€6,420.00", d: "M4 8h16v11H4z M9 8V5h6v3 M4 13h16", bg: B.accent, row: 0, from: [230, 20], hero: [196, 113], arc: 0 },
];

const Payment: React.FC<{ f: number; p: Pay; hit: number; cam: ReturnType<typeof shotAt> }> = ({ f, p, hit, cam }) => {
  const inn = prog(f, hit - 26, hit + 16, "settle");
  const home = prog(f, T.pull[0], T.pull[1] - 4, "travel");
  const R = SLOTS.row;
  const w = mix(p.row === 0 ? 246 : 240, R.w, home), k = mix(0.62, 1, home);
  const float = 5 * prog(f, hit, T.pull[1], "soft") * (p.hero[1] < 180 ? -1 : 1);
  const x = mix(mix(p.from[0], p.hero[0], inn), R.x + R.w / 2, home) + p.arc * Math.sin(Math.PI * home);
  const y = mix(mix(p.from[1], p.hero[1], inn) + float, R.y(p.row) + R.h / 2, home);
  const at = toFrame(cam, x, y);
  const white = p.bg === B.accent;
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y, width: 0, height: 0, transform: `scale(${cam.s * k})` }}>
      <div
        style={{
          position: "absolute", left: -w / 2, top: -R.h / 2, width: w, height: R.h, borderRadius: R.h / 2, display: "flex", alignItems: "center", gap: 10, padding: "0 16px 0 9px",
          boxSizing: "border-box", background: `rgba(255,255,255,${1 - prog(home, 0.8, 1, "soft")})`, boxShadow: `0 10px 34px rgba(80,40,15,${0.13 * (1 - home)})`, whiteSpace: "nowrap", color: INK,
        }}
      >
        <div style={{ width: 38, height: 38, flex: "none", borderRadius: 19, background: p.bg, display: "grid", placeItems: "center", marginLeft: -5 * home }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={white ? "#fff" : INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={p.d} /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={displayStyle(15, 600)}>{p.name}</div>
          <div style={{ ...displayStyle(12, 500), color: DIM, marginTop: 1 }}>{p.sub}</div>
        </div>
        <div style={{ ...displayStyle(15, 640), color: "#C7340B", fontFeatureSettings: '"tnum" 1' }}>{p.amount}</div>
      </div>
    </div>
  );
};

const K = "M35 27v46 M66 27L44 50l22 23";
/** the art is laid out at hero size and scaled down, because a 3D layer is rasterised once at its layout size */
const ART = 3.4;
const lerpRect = (a: number[], b: number[], p: number) => a.map((v, i) => mix(v, b[i], p));

/** The card, from UI element to logo. Rect = [cx, cy, w, h, r] in frame px. */
const Card: React.FC<{ f: number; cam: ReturnType<typeof shotAt> }> = ({ f, cam }) => {
  const C = SLOTS.card;
  const c0 = toFrame(cam, C.x + C.w / 2, C.y + C.h / 2);
  const slot = [c0.x, c0.y, C.w * cam.s, C.h * cam.s, C.r * cam.s];
  const lift = prog(f, T.lift[0], T.lift[1], "settle");
  const drift = prog(f, T.lift[1] - 20, T.flood[1], "soft");
  const hw = 1130 + 90 * drift;
  const hero = [960, 540, hw, (hw * C.h) / C.w, (hw * C.r) / C.w];
  const fill = prog(f, T.flood[0], T.flood[1], "accelerate");
  const plate = [960, 540, 2060, 1220, 40];
  const col = prog(f, T.collapse[0], T.collapse[1], "travel");
  const icon = [960, 540, 210, 210, 210 * 0.225];
  let r = lerpRect(slot, hero, lift);
  r = lerpRect(r, plate, fill);
  r = lerpRect(r, icon, col);
  const [cx, cy, w, h, rad] = r;

  const flood = prog(f, T.unlock - 2, T.unlock + 62, "soft");
  const art = 1 - prog(f, T.flood[0] + 6, T.flood[1] - 6, "soft");
  const flat = fill * (1 - col);
  // attitude: leans back as it lifts, swings through the light, squares up before it fills the frame
  const sw = interpolate(f, [T.lift[0], T.unlock - 6, T.unlock + 44, T.flood[0] + 22], [0, 1, -0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  const rx = 13 * Math.abs(sw), ry = 17 * sw;
  const unlockPop = Math.sin(Math.PI * prog(f, T.unlock - 2, T.unlock + 26, "soft"));
  const open = prog(f, T.unlock - 3, T.unlock + 14, "ui");
  const lock = 1 - prog(f, T.unlock + 26, T.unlock + 48, "soft");
  const u = w / 361; // card points
  const tilted = Math.abs(sw) > 0.001;
  const on = prog(flood, 0.62, 1, "soft"); // the body follows once the surface is covered
  const face = mix(0, 1, prog(f, T.unlock + 24, T.unlock + 40, "soft"));
  const label = `rgb(${[20, 17, 15].map((v) => Math.round(mix(v, 255, face))).join(",")})`;
  const thick = Math.round(6 * lift * (1 - fill));
  return (
    <>
      {/* shadow grows as the card leaves the glass */}
      <div
        style={{
          position: "absolute", left: cx - w * 0.47, top: cy - h * 0.38 + 90 * lift * (1 - col), width: w * 0.94, height: h * 0.86, borderRadius: rad, filter: `blur(${mix(12, 58, lift) * mix(1, 0.7, col)}px)`,
          background: `rgba(${mix(70, 190, on)},${mix(45, 60, on)},${mix(30, 10, on)},${mix(0.26, 0.55, on)})`, opacity: (lift * 0.9 + 0.1 * (1 - lift)) * (1 - flat) * (col > 0 ? 0.8 : 1), transform: `translateX(${-ry * 2}px)`,
        }}
      />
      <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: tilted || unlockPop > 0 ? `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${1 + 0.035 * unlockPop})` : undefined, transformStyle: tilted ? "preserve-3d" : undefined }}>
        {Array.from({ length: thick }).map((_, i) => (
          <div key={i} style={{ position: "absolute", inset: 0, borderRadius: rad, transform: `translateZ(${-(i + 1) * 2.4}px)`, background: B.accentLo, opacity: on }} />
        ))}
        <div style={{ position: "absolute", inset: 0, borderRadius: rad, overflow: "hidden", backdropFilter: flood < 1 ? `blur(${9 * u * 0.9}px) saturate(1.3)` : undefined }}>
          <LiquidSurface width={w} height={h} radius={rad} flood={flood} t={f / 60} light={prog(f, T.lift[0] - 20, T.flood[1], "soft")} flat={flat} colors={{ hi: B.accentHi, mid: B.accent, lo: B.accentLo }} />
        </div>
        {/* card art, in card points */}
        {art > 0 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 361, height: 226, zoom: ART, transform: `scale(${u / ART})`, transformOrigin: "0 0", opacity: art, color: label }}>
            <div style={{ position: "absolute", left: 22, top: 20, ...displayStyle(19, 640) }}>Kairo</div>
            <div style={{ position: "absolute", right: 22, top: 23, ...displayStyle(13, 560), opacity: 0.75 }}>{face > 0.5 ? "Active" : "Locked"}</div>
            <div style={{ position: "absolute", left: 22, bottom: 20, ...displayStyle(15, 560) }}>Ana Ferreira</div>
            <div style={{ position: "absolute", right: 22, bottom: 20, ...displayStyle(15, 560), fontFeatureSettings: '"tnum" 1' }}>•••• 4821</div>
            <svg width="64" height="64" viewBox="0 0 64 64" style={{ position: "absolute", left: 148.5, top: 79, opacity: lock, transform: `scale(${1 + 0.16 * unlockPop})` }}>
              <path d="M22 30v-8a10 10 0 0 1 20 0v8" fill="none" stroke={open > 0.05 ? "#fff" : INK} strokeWidth="5" strokeLinecap="round" transform={`translate(0 ${-5 * open}) rotate(${-32 * open} 22 30)`} />
              <rect x="15" y="29" width="34" height="26" rx="7" fill={open > 0.05 ? "#fff" : INK} />
              <rect x="30" y="38" width="4" height="8" rx="2" fill={open > 0.05 ? B.accent : "#EDEAE6"} />
            </svg>
          </div>
        )}
        {/* the mark arrives with the collapse */}
        {col > 0 && (
          <svg viewBox="0 0 100 100" width={h} height={h} style={{ position: "absolute", left: (w - h) / 2, top: 0, opacity: prog(f, T.collapse[0] + 24, T.collapse[1] - 12, "soft") }}>
            <path d={K} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </>
  );
};

/** Two words on the accent plate, one per beat; both leave together as the plate closes. */
const Statement: React.FC<{ f: number }> = ({ f }) => {
  const st = displayStyle(210, 640);
  const words = ["Money,", "in motion."];
  const { widths, probe } = useTextWidths(words, st);
  const gap = 54;
  const a = prog(f, T.words[0], T.words[0] + 40, "settle"), b = prog(f, T.words[1], T.words[1] + 44, "settle");
  const out = prog(f, T.collapse[0] - 10, T.collapse[0] + 22, "accelerate");
  const x0 = 960 - (widths[0] + (gap + widths[1]) * b) / 2;
  const push = 1 + 0.05 * prog(f, T.words[0], T.collapse[0] + 20, "soft");
  if (f < T.words[0] - 2 || out >= 1) return <>{probe}</>;
  const word = (t: string, x: number, p: number) => (
    <div style={{ position: "absolute", left: x - 20, top: 540 - 150, height: 300, padding: "0 20px", overflow: "hidden" }}>
      <div style={{ ...st, color: "#fff", whiteSpace: "pre", lineHeight: "290px", transform: `translateY(${(1 - p) * 290}px)` }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ transform: `scale(${push * (1 - 0.72 * out)})`, opacity: 1 - out }}>
      {probe}
      {word(words[0], x0, a)}
      {word(words[1], x0 + widths[0] + gap, b)}
    </AbsoluteFill>
  );
};

const SFX: [string, number, number][] = [
  ["click", T.hits[0] - 1, 0.3], ["click", T.hits[1] - 1, 0.3], ["pop", T.hits[2] - 1, 0.42],
  ["whoosh", T.pull[0] + 8, 0.2], ["latch", T.unlock - 3, 0.6], ["thud", T.flood[1] - 3, 0.5],
  ["whoosh", T.collapse[0] + 6, 0.16], ["pop", T.collapse[1] - 8, 0.4],
];

export const KairoPilot: React.FC<{ music?: string | null; fps?: number }> = ({ music }) => {
  const f = useFilmFrame();
  const { fps } = useVideoConfig();
  const fr = (n: number) => Math.round((n * fps) / 60);
  const cam = shotAt(f, CAM);
  const fall = prog(f, T.drop[0], T.drop[1], "accelerate");
  const ph = phoneFor(cam);
  const ui = prog(f, T.pull[0] + 26, T.pull[1] + 14, "soft");
  const bal = toFrame(cam, SLOTS.balance.x, SLOTS.balance.y);
  // each payment gives the number a small physical kick
  const kick = T.hits.reduce((k, h, i) => k + (i === 2 ? 0.045 : 0.02) * Math.sin(Math.PI * prog(f, h - 2, h + 30, "ui")), 0);
  const tilt = Math.abs(cam.rx) + Math.abs(cam.ry) > 0.01;
  // UI-owned overlays follow the phone's tilt around its centre
  const world: React.CSSProperties = {
    transformOrigin: `${ph.x}px ${ph.y}px`,
    transform: `translateY(${fall * 1500}px)${tilt ? ` perspective(2600px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg)` : ""}`,
  };
  const iconMove = prog(f, T.lockup[0], T.lockup[1], "travel");
  const wst = displayStyle(172, 650);
  const { widths, probe } = useTextWidths([B.name], wst);
  const total = 210 + 52 + widths[0];
  const shift = (total / 2 - 105) * iconMove; // icon slides left by this much
  const settleZoom = 1.05 - 0.05 * prog(f, T.collapse[1] - 20, 600, "soft");
  const end = f >= T.collapse[0];
  return (
    <AbsoluteFill style={{ background: PLATE, overflow: "hidden" }}>
      <Fonts />
      {probe}
      {/* warm light rising from the floor, always drifting */}
      <div style={{ position: "absolute", left: -300, right: -300, top: 520 + 60 * Math.sin(f / 90), height: 1100, background: `radial-gradient(ellipse 50% 50% at ${50 + 9 * Math.sin(f / 130)}% 55%, ${B.accentHi}77, ${B.accentHi}00)`, opacity: mix(0.65, 1, prog(f, 0, 160, "soft")) }} />
      {fall < 1 && (
        <>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${fall * 1500}px)`, filter: `blur(${10 * prog(f, T.lift[0] + 20, T.drop[1], "soft")}px)` }}>
            {/* before the pull-back the phone is only its screen: same colour as the plate, edges out of frame */}
            <Phone {...ph} rotateX={ph.rotateX + 26 * fall} glare={prog(f, T.pull[0], T.push[1], "soft")} shadow={0.35} shadowColor="rgba(95,50,25,0.75)">
              <KairoLight ui={ui} />
            </Phone>
          </div>
          <div style={{ position: "absolute", inset: 0, ...world, filter: fall > 0 ? `blur(${10 * fall}px)` : undefined }}>
            <div style={{ position: "absolute", left: bal.x, top: bal.y, width: 0, height: 0, transform: `scale(${cam.s * (1 + kick)})` }}>
              <div style={{ position: "absolute", transform: "translate(-50%, -50%)" }}>
                <Odometer
                  f={f} start={5112.08} size={49} color={INK} dim="#B5AEA7"
                  steps={[{ value: 5850.46, at: -12, spin: 1 }, { value: 5970.46, at: T.hits[0], spin: 1 }, { value: 6060.36, at: T.hits[1], spin: 1 }, { value: 12480.36, at: T.hits[2], spin: 3, dur: 62 }]}
                />
              </div>
            </div>
            {PAYS.map((p, i) => <Payment key={p.name} f={f} p={p} hit={T.hits[i]} cam={cam} />)}
            {f < T.lift[0] && <div style={{ opacity: ui }}><Card f={f} cam={cam} /></div>}
          </div>
        </>
      )}
      {/* wordmark slides out from behind the icon */}
      {end && iconMove > 0 && (
        <AbsoluteFill style={{ transform: `scale(${settleZoom})` }}>
          <div style={{ position: "absolute", left: 960 - shift, right: 0, top: 540 - 130, height: 260, overflow: "hidden" }}>
            <div style={{ ...wst, position: "absolute", color: INK, whiteSpace: "pre", lineHeight: "252px", left: mix(-widths[0] - 60, 105 + 52, iconMove) }}>{B.name}</div>
          </div>
        </AbsoluteFill>
      )}
      {f >= T.lift[0] && (
        <AbsoluteFill style={end ? { transform: `scale(${settleZoom}) translateX(${-shift}px)` } : undefined}>
          <Card f={f} cam={cam} />
        </AbsoluteFill>
      )}
      <Statement f={f} />
      {music && <Audio src={staticFile(music)} volume={(n) => interpolate((n * 60) / fps, [0, 6, 555, 600], [0, 0.85, 0.85, 0], { extrapolateRight: "clamp" })} />}
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={fr(at)}><Audio src={staticFile(`sfx/${s}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
