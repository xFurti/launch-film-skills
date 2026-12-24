/**
 * Fourth example, 5.7 s, light plate, four shots: the promise, the place, the gesture, the money arriving.
 *   1 the sentence steps in      2 the app rises, one button lights up      3 that button fills the frame and is pressed      4 the money it called falls into the app
 * What survives every cut: the button, then the balance. The press is the cause, the coins are its effect. Last second = the result, at rest and readable.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ArrivalGlow } from "./ArrivalGlow";
import { Brand, KAIRO } from "./brand";
import { useFilmFrame } from "./clock";
import { brandCoin, BurstCoin, CoinBurst, CoinColors, coinCues } from "./Coins";
import { EdgeFlame } from "./EdgeFlame";
import { FlatPhone } from "./FlatPhone";
import { displayStyle } from "./fonts";
import { BigButton, BUTTON_CUES, GlowButton } from "./GlowButton";
import { WhenFonts } from "./glyphs";
import { HopLine } from "./HopLine";
import { clamp01, prog } from "./motion";
import { keys, PlaneCamera, poseKeys, poseMat, project } from "./planeCamera";
import { ReelCounter } from "./ReelCounter";
import { SoftPlate } from "./SoftPlate";

export const DEPOSIT_FRAMES = 342;
export const D = { phone: 76, light: 112, press: 142, coins: 142 + BUTTON_CUES.done };
export const LINE = { text: "Add money in any currency", every: [6, 8, 5, 7] };
const GOLD: CoinColors = { ...brandCoin(KAIRO), hi: "#FFD27A", mark: "#FFF1C4" };
const coinsOf = (b: Brand): BurstCoin[] => [{ mark: b === KAIRO ? { path: "M36 26V74M66 26L43 50L66 74", stroke: 11 } : { text: b.name[0] } }, ...["$", "£", "€", "¥", "₹", "₩", "₺"].map((text) => ({ mark: { text } }))];
export const BURST = { n: 8 };
const LAND = coinCues(BURST), FIRST = D.coins + Math.min(...LAND.land), LAST = D.coins + LAND.done, FROM = 1240, TO = 12860;
/** balance: counts up when the app opens; runs only once coins are really going in */
export const balance = (f: number) => (f < D.coins ? keys([[D.phone, 380], [D.phone + 6, 860], [D.phone + 16, 1090], [D.phone + 34, 1226], [D.phone + 44, FROM]])(f) : keys([[FIRST - 10, FROM], [FIRST - 3, 1900], [FIRST + 4, 5200], [FIRST + 10, 9100], [LAST + 6, 11600], [LAST + 16, 12560], [LAST + 28, TO]])(f));
/** where the money came from: the rows add up to the difference */
export const ROWS: [sign: string, name: string, added: number][] = [["$", "US dollars", 4620], ["£", "British pounds", 3900], ["¥", "Japanese yen", 1900], ["+4", "Other currencies", 1200]];
export const rowAt = (i: number) => LAST + 8 + i * 6;
const cam1 = poseKeys({ ax: 196.5, ay: 0, x: 960, y: 0, s: 2.72, rx: 0, ry: 0, rz: 0 }, [[76, { y: 556, rx: 24, s: 2.6 }], [80, { y: 390, rx: 14 }], [84, { y: 262, rx: 6.5 }], [90, { y: 202, rx: 3.4, s: 2.72 }], [106, { y: 134, rx: 0.8 }], [120, { y: 112, rx: 0, s: 2.72 }], [142, { y: 118, s: 2.54 }]]);
const cam2 = poseKeys({ ax: 196.5, ay: 0, x: 960, y: 100, s: 1.9, rx: 0, ry: 0, rz: 0 }, [[220, { y: 206, s: 1.92 }], [230, { y: 118 }], [250, { y: 92, s: 1.92 }], [268, { y: 90, s: 1.88 }], [284, { y: 92, s: 1.86 }], [314, { y: -104, s: 2.2 }], [342, { y: -128, s: 2.26 }]]);
const ADD = <path d="M12 4V15M7 10.500L12 15.500L17 10.500M5 20H19" />, ICONS = [<path key={0} d="M12 20V6M6 11L12 5L18 11" />, <path key={1} d="M4 9H19L15 5M20 15H5L9 19" />];

const Screen: React.FC<{ b: Brand; f: number; ink: string; dim: string }> = ({ b, f, ink, dim }) => {
  const late = f >= D.coins, t: React.CSSProperties = { position: "absolute", whiteSpace: "nowrap" }, heat = late ? 0 : 0.62 * clamp01((f - D.light) / 28), roll = late ? prog(f, FIRST - 10, FIRST - 5, "ui") * (1 - prog(f, LAST + 14, LAST + 28, "soft")) : 0;
  return (
    <>
      {late && <ArrivalGlow f={f - LAST} color={b.accentHi} y={252} />}
      {["All", "Euro", "Dollar", "Pound"].map((c, i) => <div key={c} style={{ ...t, left: [34, 82, 142, 214][i], width: [40, 52, 64, 66][i], top: 126, height: 25, borderRadius: 13, boxSizing: "border-box", border: `0.9px solid ${i ? "#A9A5A2" : b.accent}`, background: i ? "transparent" : `${b.accent}26`, textAlign: "center", lineHeight: "23px", ...displayStyle(11.500, 500), color: i ? dim : b.accentLo }}>{c}</div>)}
      <div style={{ ...t, left: 34, top: 182, ...displayStyle(12.500, 500), color: dim }}>Total balance</div>
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={dim} strokeWidth={2} style={{ ...t, left: 341, top: 181 }}><path d="M2 12Q7 5 12 5T22 12Q17 19 12 19T2 12Z" /><circle cx={12} cy={12} r={3} /></svg>
      <div style={{ ...t, left: 0, width: 393, top: 205, display: "flex", justifyContent: "center" }}><ReelCounter value={balance(f)} roll={roll} size={34} color={ink} /></div>
      {[0, 1, 2].map((i) => <div key={i} style={{ ...t, left: [34, 151, 257][i], top: 260 }}><GlowButton f={f} w={[111, 100, 102][i]} h={35} heat={i ? 0 : heat} label={["Add money", "Send", "Convert"][i]} icon={i ? ICONS[i - 1] : ADD} colors={[b.accent, b.accentHi]} sharp={4} /></div>)}
      {late && ROWS.map(([sign, name, v], i) => { const p = prog(f, rowAt(i), rowAt(i) + 26, "settle"); return p <= 0 ? null : (
        <div key={name} style={{ ...t, left: 34, width: 325, top: 318 + i * 50 + 26 * (1 - p), height: 50, opacity: Math.min(1, p * 2), display: "flex", alignItems: "center", gap: 12, borderBottom: i < 3 ? `0.7px solid ${ink}14` : undefined, boxSizing: "border-box" }}>
          <div style={{ width: 32, height: 32, borderRadius: 16, background: `${b.accent}1F`, color: b.accentLo, textAlign: "center", lineHeight: "32px", ...displayStyle(sign.length > 1 ? 12.5 : 16, 600) }}>{sign}</div>
          <div style={{ ...displayStyle(14.5, 500), color: ink, flex: 1 }}>{name}</div><div style={{ ...displayStyle(14.5, 600), fontFeatureSettings: '"tnum" 1', color: ink }}>+€{v.toLocaleString("en-US")}</div>
        </div>); })}
    </>
  );
};

export const KairoDeposit: React.FC<{ brand?: Brand; line?: typeof LINE }> = ({ brand: b = KAIRO, line = LINE }) => {
  const f = useFilmFrame(), ink = "#1D1D1F", dim = "#77716D", m = poseMat(f < D.press ? cam1(f) : cam2(f)), hole = project(poseMat(cam2(LAST)), 196.5, 252);
  const phone = <PlaneCamera m={m} w={393} h={852}><FlatPhone bare screen="#FFFFFF" ink={ink}><Screen b={b} f={f} ink={ink} dim={dim} /></FlatPhone></PlaneCamera>;
  return (
    <AbsoluteFill style={{ background: "#fff" }}><WhenFonts>
      <SoftPlate f={f} tint={b.accentHi} />
      {f < D.phone ? <HopLine f={f} {...line} out={D.phone} />
        : f < D.press ? <><EdgeFlame f={f} m={m} colors={[b.accentHi, b.accent, b.accentLo, b.accent]} power={prog(f, D.phone + 6, D.phone + 40, "ui")} />{phone}</>
        : f < D.coins ? <BigButton f={f - D.press} label="Add money" icon={ADD} colors={[b.accent, b.accentHi]} />
        : <>{phone}<CoinBurst f={f - D.coins} coins={coinsOf(b)} target={hole} colors={b === KAIRO ? GOLD : brandCoin(b)} /></>}
    </WhenFonts></AbsoluteFill>
  );
};
