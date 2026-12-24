/**
 * Example product UI for the Kairo demo, laid out in iOS points (393 x 852) for <Phone>.
 * In a real project these are the user's own screenshots (<Img src=...>) or their UI components;
 * they only exist here so the demo has a believable app. Every screen takes progress props so modules can animate it.
 */
import React from "react";
import { KAIRO } from "../brand";

const SF = (size: number, weight = 500): React.CSSProperties => ({
  fontFamily: '"Inter", sans-serif',
  fontSize: size,
  fontWeight: weight,
  fontVariationSettings: `"opsz" ${size >= 22 ? 32 : 14}`,
  letterSpacing: `${size >= 34 ? -0.03 : size >= 20 ? -0.02 : -0.006}em`,
  fontFeatureSettings: '"tnum" 1, "cv11" 1',
});
const A = KAIRO.accent;
const BG = "#0B0B0C";
const CARD = "#161618";
const LINE = "rgba(255,255,255,0.07)";
const DIM = "#8E8E93";

const StatusBar: React.FC = () => (
  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 32px 0 44px", color: "#fff" }}>
    <span style={SF(17, 600)}>9:41</span>
    <svg width="78" height="14" viewBox="0 0 78 14" fill="#fff">
      {[3, 6, 9, 12].map((h, i) => <rect key={i} x={i * 5} y={12 - h} width="3.2" height={h} rx="1" />)}
      <path d="M30 4.5 Q37 -1 44 4.5 L42.4 6.1 Q37 2 31.6 6.1Z M33.2 7.7 Q37 4.6 40.8 7.7 L39.2 9.3 Q37 7.6 34.8 9.3Z M37 12.4 L35.6 11 Q37 9.9 38.4 11Z" />
      <rect x="52" y="1" width="23" height="12" rx="3.6" fill="none" stroke="#fff" strokeOpacity="0.4" />
      <rect x="54" y="3" width="17" height="8" rx="2" />
      <rect x="76" y="5" width="1.6" height="4" rx="0.8" fillOpacity="0.4" />
    </svg>
  </div>
);

const fmt = (v: number, dec = 2) => "€" + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

const CHART = [12, 18, 15, 22, 20, 28, 26, 33, 30, 38, 36, 44, 41, 52, 49, 58, 63, 60, 70, 76];
const chartPath = (w: number, h: number, upto = 1) => {
  const n = Math.max(2, Math.round(CHART.length * upto));
  const pts = CHART.slice(0, n).map((v, i) => [(i / (CHART.length - 1)) * w, h - (v / 80) * h]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  }
  return { d, end: pts[pts.length - 1] };
};

const ACTIONS = [
  { label: "Send", icon: "M12 19V5 M6 11l6-6 6 6" },
  { label: "Request", icon: "M12 5v14 M6 13l6 6 6-6" },
  { label: "Cards", icon: "M3 7h18v10H3z M3 11h18" },
  { label: "More", icon: "M6 12h.01 M12 12h.01 M18 12h.01" },
];
const TX = [
  { n: "Blue Bottle Coffee", s: "Today · Food & drink", a: -4.8, c: "#6B4E3D" },
  { n: "Salary · Northwind", s: "Yesterday · Income", a: 6420, c: "#2E5E4E" },
  { n: "Marco Rossi", s: "Sep 12 · Transfer", a: -120, c: "#3D4A6B" },
  { n: "Cloud Plus", s: "Sep 11 · Subscriptions", a: -32.95, c: "#444" },
];

/** Home: balance, chart, actions, recent activity. */
export const KairoHome: React.FC<{ balance?: number; chart?: number; pressed?: number }> = ({ balance = 12480.36, chart = 1, pressed = -1 }) => {
  const { d, end } = chartPath(345, 120, chart);
  return (
    <div style={{ position: "absolute", inset: 0, background: BG, color: "#fff" }}>
      <StatusBar />
      <div style={{ position: "absolute", top: 70, left: 24, right: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ ...SF(13, 500), color: DIM }}>Good morning</div>
          <div style={{ ...SF(22, 650), marginTop: 2 }}>Ana Ferreira</div>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: "linear-gradient(135deg,#F2B8A0,#B9664A)", ...SF(15, 600), display: "flex", alignItems: "center", justifyContent: "center", color: "#2A120A" }}>AF</div>
      </div>
      <div style={{ position: "absolute", top: 150, left: 24, ...SF(13, 500), color: DIM }}>Total balance</div>
      <div style={{ position: "absolute", top: 170, left: 22, ...SF(46, 650) }}>{fmt(balance)}</div>
      <div style={{ position: "absolute", top: 230, left: 24, ...SF(13, 600), color: A }}>▲ €1,240.50 · this month</div>
      <svg style={{ position: "absolute", top: 262, left: 24 }} width="345" height="130" viewBox="0 -4 345 134">
        <defs>
          <linearGradient id="kfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={A} stopOpacity="0.32" />
            <stop offset="1" stopColor={A} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L${end[0]} 120 L0 120 Z`} fill="url(#kfill)" />
        <path d={d} fill="none" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={end[0]} cy={end[1]} r="5" fill={A} />
        <circle cx={end[0]} cy={end[1]} r="11" fill={A} opacity="0.22" />
      </svg>
      <div style={{ position: "absolute", top: 412, left: 24, right: 24, display: "flex", justifyContent: "space-between" }}>
        {ACTIONS.map((a, i) => (
          <div key={a.label} style={{ width: 74, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, background: i === 0 ? A : CARD, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pressed === i ? 0.9 : 1})`, boxShadow: i === 0 ? `0 8px 24px ${A}55` : undefined }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={i === 0 ? "#fff" : "#E5E5EA"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={a.icon} /></svg>
            </div>
            <div style={{ ...SF(12, 500), color: "#D1D1D6" }}>{a.label}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 520, left: 16, right: 16, background: CARD, borderRadius: 22, padding: "16px 16px 4px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", ...SF(15, 600) }}>
          <span>Recent activity</span><span style={{ color: DIM, ...SF(13, 500) }}>See all</span>
        </div>
        {TX.map((t, i) => (
          <div key={t.n} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderTop: i ? `1px solid ${LINE}` : undefined, marginTop: i ? 0 : 8 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: t.c, display: "flex", alignItems: "center", justifyContent: "center", ...SF(15, 650) }}>{t.n[0]}</div>
            <div style={{ flex: 1 }}>
              <div style={SF(15, 550)}>{t.n}</div>
              <div style={{ ...SF(12, 500), color: DIM, marginTop: 2 }}>{t.s}</div>
            </div>
            <div style={{ ...SF(15, 600), color: t.a > 0 ? A : "#fff" }}>{(t.a > 0 ? "+" : "−") + fmt(Math.abs(t.a))}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Send: recipient, typed amount, keypad, primary button. */
export const KairoSend: React.FC<{ amount?: string; press?: number; hotKey?: string }> = ({ amount = "42,500", press = 0, hotKey: hot }) => (
  <div style={{ position: "absolute", inset: 0, background: BG, color: "#fff" }}>
    <StatusBar />
    <div style={{ position: "absolute", top: 66, left: 20, right: 20, display: "flex", justifyContent: "space-between", alignItems: "center", ...SF(17, 600) }}>
      <span style={{ color: DIM }}>Cancel</span><span>Send money</span><span style={{ width: 50 }} />
    </div>
    <div style={{ position: "absolute", top: 124, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: "linear-gradient(135deg,#8FA7D9,#3D4A6B)", display: "flex", alignItems: "center", justifyContent: "center", ...SF(22, 650) }}>MR</div>
      <div style={SF(17, 600)}>Marco Rossi</div>
      <div style={{ ...SF(13, 500), color: DIM }}>IT60 •••• 4821</div>
    </div>
    <div style={{ position: "absolute", top: 268, left: 0, right: 0, textAlign: "center", ...SF(76, 650) }}>
      <span style={{ ...SF(44, 600), color: DIM, verticalAlign: "top", position: "relative", top: 10 }}>€</span>{amount}
    </div>
    <div style={{ position: "absolute", top: 368, left: 0, right: 0, textAlign: "center", ...SF(13, 500), color: DIM }}>Arrives instantly · No fees</div>
    <div style={{ position: "absolute", top: 420, left: 28, right: 28, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 10 }}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "⌫"].map((k) => (
        <div key={k} style={{ height: 62, display: "flex", alignItems: "center", justifyContent: "center", ...SF(28, 500), borderRadius: 31, background: hot === k ? "rgba(255,255,255,0.12)" : "transparent" }}>{k}</div>
      ))}
    </div>
    <div
      style={{
        position: "absolute", left: 20, right: 20, top: 740, height: 60, borderRadius: 30,
        background: `linear-gradient(180deg, ${KAIRO.accentHi}, ${A})`,
        display: "flex", alignItems: "center", justifyContent: "center", ...SF(18, 650),
        transform: `scale(${1 - 0.05 * press})`, boxShadow: `0 ${12 - 8 * press}px 30px ${A}66`,
        filter: `brightness(${1 + 0.15 * press})`,
      }}
    >
      Send €{amount}
    </div>
  </div>
);

const CATS = [
  { n: "Housing", v: 1250, c: KAIRO.accent },
  { n: "Food & drink", v: 684, c: KAIRO.accentHi },
  { n: "Transport", v: 412, c: "#FFB38A" },
  { n: "Subscriptions", v: 298, c: "#7A2A10" },
  { n: "Other", v: 570, c: "#3A3A3C" },
];
/** Insights: monthly spend donut + categories. */
export const KairoInsights: React.FC<{ draw?: number }> = ({ draw = 1 }) => {
  const total = CATS.reduce((s, c) => s + c.v, 0);
  let acc = 0;
  const R = 92, C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", inset: 0, background: BG, color: "#fff" }}>
      <StatusBar />
      <div style={{ position: "absolute", top: 70, left: 24, ...SF(28, 700) }}>Insights</div>
      <div style={{ position: "absolute", top: 112, left: 24, ...SF(13, 500), color: DIM }}>September · spending</div>
      <svg style={{ position: "absolute", top: 150, left: 76 }} width="240" height="240" viewBox="-120 -120 240 240">
        <circle r={R} fill="none" stroke="#1C1C1E" strokeWidth="22" />
        {CATS.map((c) => {
          const len = (c.v / total) * C * draw;
          const off = acc * C * draw;
          acc += c.v / total;
          return <circle key={c.n} r={R} fill="none" stroke={c.c} strokeWidth="22" strokeDasharray={`${Math.max(0, len - 4)} ${C}`} strokeDashoffset={-off} transform="rotate(-90)" />;
        })}
        <text y="-6" textAnchor="middle" fill="#fff" style={SF(30, 650)}>€{Math.round(total * draw).toLocaleString("en-US")}</text>
        <text y="18" textAnchor="middle" fill={DIM} style={SF(12, 500)}>spent this month</text>
      </svg>
      <div style={{ position: "absolute", top: 420, left: 16, right: 16, background: CARD, borderRadius: 22, padding: "6px 16px" }}>
        {CATS.map((c, i) => (
          <div key={c.n} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 0", borderTop: i ? `1px solid ${LINE}` : undefined }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: c.c }} />
            <div style={{ flex: 1, ...SF(15, 550) }}>{c.n}</div>
            <div style={{ width: 90, height: 6, borderRadius: 3, background: "#2C2C2E", overflow: "hidden" }}>
              <div style={{ width: `${(c.v / 1250) * 100 * draw}%`, height: "100%", background: c.c }} />
            </div>
            <div style={{ width: 64, textAlign: "right", ...SF(15, 600) }}>€{c.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Face ID confirmation sheet over the Send screen. */
export const KairoFaceId: React.FC<{ scan?: number; done?: number; sheet?: number }> = ({ scan = 0.6, done = 0, sheet = 1 }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <KairoSend />
    <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.4 * sheet})`, backdropFilter: `blur(${10 * sheet}px)` }} />
    <div style={{ position: "absolute", left: 96, top: 300, width: 200, height: 200, borderRadius: 40, background: "rgba(40,40,42,0.92)", opacity: Math.min(1, sheet * 1.5), transform: `scale(${0.85 + 0.15 * sheet})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <svg width="76" height="76" viewBox="0 0 76 76" fill="none" stroke={done > 0.5 ? KAIRO.accent : "#fff"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 22V12a8 8 0 0 1 8-8h10 M54 4h10a8 8 0 0 1 8 8v10 M72 54v10a8 8 0 0 1-8 8H54 M22 72H12a8 8 0 0 1-8-8V54" />
        {done > 0.5 ? (
          <path d="M24 39l10 10 18-22" />
        ) : (
          <g opacity={0.5 + 0.5 * Math.sin(scan * Math.PI * 4)}>
            <path d="M27 28v6 M49 28v6 M38 30v13h-4 M28 52q10 8 20 0" />
          </g>
        )}
      </svg>
      <div style={{ ...SF(15, 600), color: "#fff" }}>{done > 0.5 ? "Approved" : "Face ID"}</div>
    </div>
  </div>
);
