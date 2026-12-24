/**
 * Example, 4.8 s, light plate, three shots, cuts on the beat (24 frames per beat: cuts at 72 = beat 3 and 216 = beat 9).
 *   1 cause: three payments land, each one pushes the gauge, the number reaches the goal
 *   2 place: the same gauge is now inside the app; the camera pulls back, then pushes in on the locked card, which unlocks
 *   3 payoff: the unlocked card, huge, with the money counting up
 * What survives every cut: the gauge and its number, then the card. Copy the structure of the file, not the shots.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { KAIRO as B } from "./brand";
import { useFilmFrame } from "./clock";
import { FlatPhone } from "./FlatPhone";
import { displayStyle, Fonts } from "./fonts";
import { Gauge } from "./Gauge";
import { GlassCard } from "./GlassCard";
import { prog, tween } from "./motion";
import { Odometer } from "./Odometer";
import { keys, PlaneCamera, poseKeys, poseMat } from "./planeCamera";
import { Rays } from "./Rays";

export const UNLOCK_FRAMES = 288;
export const U = { land: [2, 15, 28], phone: 72, unlock: 159, payoff: 216 };
const INK = "#1D1D1F", GREY = "#86868B", GOAL = 5000, HI = "#FF9A66";
const IN = [{ t: "Salary", v: 1400, x: 372, y: 372 }, { t: "Refund", v: 500, x: 1548, y: 372 }, { t: "Round-ups", v: 300, x: 960, y: 196 }];
const START = GOAL - IN.reduce((s, p) => s + p.v, 0);
const LEVELS = [START, ...IN.map((_, i) => START + IN.slice(0, i + 1).reduce((s, p) => s + p.v, 0))].map((v) => v / GOAL); // the gauge says what the number says
export const goalFill = (f: number) => U.land.reduce((v, at, i) => v + (LEVELS[i + 1] - LEVELS[i]) * prog(f, at + 8, at + 32, "ui"), LEVELS[0]);
const eur = (v: number) => `€${Math.round(v).toLocaleString("en-US")}`;
const Txt: React.FC<{ x: number; y: number; s: number; w?: number; c?: string; a?: "start" | "middle" | "end"; children: string }> = ({ x, y, s, w = 500, c = INK, a = "start", children }) => <text x={x} y={y} textAnchor={a} fill={c} style={{ ...displayStyle(s, w), fontFeatureSettings: '"tnum" 1' }}>{children}</text>;

const Goal: React.FC<{ f: number }> = ({ f }) => {
  const z = keys([[0, 1.13], [30, 1.03], [58, 0.985], [72, 0.9]])(f);
  return (
    <AbsoluteFill style={{ background: "#F6F6F6" }}><AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 58%" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}><g transform="translate(960 850) scale(1.12)"><Gauge fill={goalFill(f)} accent={B.accent} accentHi={HI} /></g></svg>
      <div style={{ position: "absolute", left: 960, top: 745, transform: "translate(-50%,-50%)" }}>
        <Odometer f={f} start={START} steps={IN.map((_, i) => ({ value: LEVELS[i + 1] * GOAL, at: U.land[i] + 8, dur: 22 }))} size={112} color={INK} weight={560} />
      </div>
      <div style={{ ...displayStyle(34, 500), position: "absolute", left: 0, right: 0, top: 838, textAlign: "center", color: GREY }}>of €5,000 for Lisbon</div>
      {IN.map((p, i) => { const k = prog(f, U.land[i] - 8, U.land[i] + 16, "settle"), dx = Math.sign(p.x - 960) * 260 * (1 - k), dy = p.x === 960 ? -200 * (1 - k) : 0; return (
        <div key={p.t} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) translate(${dx}px,${dy}px)`, opacity: Math.min(1, k * 3), display: "flex", alignItems: "center", gap: 26, padding: "24px 44px 24px 26px", borderRadius: 70, background: "#fff", boxShadow: "0 14px 40px rgba(40,20,10,0.09)" }}>
          <svg width={84} height={84} viewBox="-42 -42 84 84"><circle r={42} fill={B.accent} /><path d="M0 15V-15M-13 -2L0 -15L13 -2" transform="rotate(180)" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div><div style={{ ...displayStyle(30, 500), color: GREY }}>{p.t}</div><div style={{ ...displayStyle(50, 600), color: INK, marginTop: 2 }}>+{eur(p.v)}</div></div>
        </div>); })}
    </AbsoluteFill></AbsoluteFill>
  );
};

const CARD = { x: 13, y: 434.5, w: 367, h: 111 };
const Screen: React.FC<{ paid: number; open: boolean }> = ({ paid, open }) => (
  <svg width={393} height={852} style={{ position: "absolute", overflow: "visible" }}>
    <defs>
      <linearGradient id="ku1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={HI} stopOpacity="0" /><stop offset="0.65" stopColor={HI} stopOpacity="0.34" /><stop offset="1" stopColor={HI} stopOpacity="0" /></linearGradient>
      <linearGradient id="ku2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FF8850" /><stop offset="1" stopColor={B.accent} /></linearGradient>
      <filter id="ku3" x="-20%" y="-30%" width="140%" height="170%"><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
    <rect x={0} y={210} width={393} height={200} fill="url(#ku1)" />
    <Txt x={20} y={93} s={26} w={650}>Lisbon</Txt><Txt x={373} y={92} s={15} c={GREY} a="end">14 March</Txt>
    <clipPath id="ku4"><rect width={393} height={372} /></clipPath>
    <g clipPath="url(#ku4)"><g transform="translate(196.5 292) scale(0.378)"><Gauge fill={1} accent={B.accent} accentHi={HI} /></g></g>
    <Txt x={196.5} y={272} s={50} w={560} a="middle">€5,000</Txt><Txt x={196.5} y={296} s={14} c={GREY} a="middle">Goal reached</Txt>
    {[["Saved this month", eur(GOAL - START), 13], ["Days to go", "82", 201]].map(([t, v, x]) => <g key={t}><rect x={x} y={330} width={179} height={88} rx={20} fill="#fff" stroke="#E6E3E1" strokeWidth={0.7} /><Txt x={Number(x) + 17} y={357} s={14} c={GREY}>{String(t)}</Txt><Txt x={Number(x) + 17} y={396} s={25} w={560}>{String(v)}</Txt></g>)}
    {open && <g>
      <rect x={CARD.x + 8} y={CARD.y + 12} width={CARD.w - 16} height={CARD.h} rx={20} fill={B.accentLo} opacity={0.2} filter="url(#ku3)" /><rect {...{ x: CARD.x, y: CARD.y, width: CARD.w, height: CARD.h }} rx={20} fill="url(#ku2)" />
      <Txt x={CARD.x + 17} y={CARD.y + 30} s={15} c="rgba(255,255,255,0.82)">Trip card, ready to spend</Txt><Txt x={CARD.x + 17} y={CARD.y + 71} s={34} w={600} c="#fff">{eur(paid)}</Txt>
      <rect x={CARD.x + 17} y={CARD.y + 87} width={CARD.w - 34} height={8} rx={4} fill="rgba(255,255,255,0.28)" /><rect x={CARD.x + 17} y={CARD.y + 87} width={Math.max(8, ((CARD.w - 34) * paid) / GOAL)} height={8} rx={4} fill="#fff" />
    </g>}
    {IN.map((p, i) => <g key={p.t} transform={`translate(0 ${598 + i * 68})`}><circle cx={38} cy={0} r={20} fill="#FFE6DB" /><path d="M38 -7V7M32 1.5L38 7.5L44 1.5" fill="none" stroke={B.accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /><Txt x={72} y={-3} s={16}>{p.t}</Txt><Txt x={72} y={15} s={13.5} c={GREY}>To Lisbon</Txt><Txt x={373} y={5} s={17} a="end">{`+${eur(p.v)}`}</Txt>{i < 2 && <path d="M72 34H373" stroke="#E6E3E1" strokeWidth={0.7} />}</g>)}
  </svg>
);

const CAM = poseKeys({ ax: 196.5, ay: 426, x: 960, y: 540, s: 1.1, rx: 0, ry: 0, rz: 0 }, [
  [72, { s: 2.3, ay: 262, ry: -9, rz: -1.2 }], [82, { s: 1.45, ay: 372 }], [96, { s: 1.17, ay: 418 }], [124, { s: 1.14, ay: 428, ry: 1 }], [150, { s: 1.34, ay: 440 }], [178, { s: 1.75, ay: 466 }], [200, { s: 1.98, ay: 480, ry: 5 }], [218, { s: 2.35, ay: 488, ry: 6, rz: 0.4 }],
]);
const CAM2 = poseKeys({ ax: 196.5, ay: 470, x: 960, y: 540, s: 2.5, rx: 0, ry: 0, rz: 0 }, [[216, { s: 2.95, ay: 484, ry: -5 }], [232, { s: 2.5, ay: 474 }], [300, { s: 2.26, ay: 462, ry: 3 }]]);

export const KairoUnlock: React.FC = () => {
  const f = useFilmFrame();
  if (f < U.phone) return <><Fonts /><Goal f={f} /></>;
  const pay = f >= U.payoff;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Fonts />
      {pay && <Rays f={f - U.payoff} accent={B.accent} accentHi={HI} r={560} />}
      <PlaneCamera m={poseMat(pay ? CAM2(f) : CAM(f))} w={393} h={852}>
        <FlatPhone screen="#F7F6F5" over={pay ? null : <GlassCard f={f - U.unlock} cx={196.5} cy={490} accent={B.accent} accentHi={HI} title="Trip card" />}>
          <Screen open={pay} paid={tween(f, U.payoff + 2, U.payoff + 58, 0, GOAL, "ui")} />
        </FlatPhone>
      </PlaneCamera>
    </AbsoluteFill>
  );
};
