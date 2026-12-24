/**
 * GlassCard: a locked card on a light screen lifts off as frosted glass, the lock opens, the accent colour spreads from it, a pale
 * ring follows. About 58 frames. WebGL: render with --gl=angle-egl.
 *
 *   <GlassCard f={f - T.unlock} cx={196.5} cy={480} w={367} h={111} accent="#FF6A2B" accentHi="#FF9A5C" title="Travel fund" />
 *
 * Put it in <FlatPhone over={…}>: it grows wider than the phone, and the black bezel shows through the frost as two dark bands
 * (`bezel` = distance in points from the card centre to the edge of the screen; 0 if there is nothing dark behind it).
 * f < 0 = resting, locked. Cut away at f = 57 or so: the lift ends fast on purpose. Made for light screens.
 */
import React from "react";
import { displayStyle } from "./fonts";
import { GLQuad } from "./GLQuad";
import { keys } from "./planeCamera";

const FRAG = `#version 300 es
precision highp float; in vec2 vUv; out vec4 outColor;
uniform float uE, uR, uP, uPa, uC, uCr, uW, uF, uCore, uBand; uniform vec2 uH, uV; uniform vec3 uA, uHi;
float g(float x, float s){ return exp(-x*x/(2.*s*s)); }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 p = vec2(vUv.x-.5, .5-vUv.y)*uV; float ny = p.y/uH.y, ax = abs(p.x);
  float env = smoothstep(uR+45., uR-25., ax) * smoothstep(178., 140., ax);
  float wav = uW*env*(sin(p.x*.082 - uF*.11 + sign(p.y)*1.3) + .55*sin(p.x*.047 + uF*.16));
  vec2 q = p; q.y += sign(p.y)*wav*smoothstep(10., 50., abs(p.y));
  float d = box(q, uH, 18.5), a = smoothstep(.22, -.22, d); if (a <= 0.) { outColor = vec4(0.); return; }
  float lift = smoothstep(1., 1.2, uE), band = uBand/uE, dark = 0.;
  float v = .912 + .02*ny - .06*exp(d/9.)*(1.-lift*.75) - .035*smoothstep(-.35, -1., ny)*(1.-.3*lift) - .06*g(ax-183., 26.)*(1.-lift);
  if (uBand > 0.) { dark = .15*g(ax-band, 10.+4.*lift)*smoothstep(1., 1.08, uE) + .06*g(ax-band+13., 17.)*smoothstep(1.05, 1.2, uE); v += .035*smoothstep(band+6., band+26., ax)*lift; }
  vec3 col = vec3(v - dark);
  // colour front
  float r = length(p*vec2(.94, 1.12)), rr = length(p*vec2(.96, 1.)) + 1.2*sin(atan(p.y, p.x)*2. + uF*.09);
  float on = uR > 0. ? smoothstep(uR+36., uR-32., rr) : 0.;
  vec3 deep = uA*.9, L = mix(uHi, deep, smoothstep(-.5, 1., ny)*.6*smoothstep(50., 140., uR));
  L = mix(L, uA, .5*max(uCore, smoothstep(110., 50., uR))*g(r, 40.)); L -= dark*.33; L += .1*exp(d/8.)*smoothstep(150., 180., ax);
  col = mix(col, L, on*(.97 - .12*smoothstep(140., 183., ax)*(1.-smoothstep(190., 260., uR))));
  // pale ring, fresh colour behind it
  col = mix(col, mix(uHi, vec3(.96), .62), clamp(uPa*g(r-uP, 16.+uP*.14), 0., 1.)*on*.88);
  col = mix(col, uA, uCore*smoothstep(uP-4., uP-74., r)*.9);
  // caustics: a bright crescent low right, a faint twin high left
  float an = atan(p.y, p.x), da = abs(an-.88), db = abs(an+2.25);
  float cr = g(r-uCr, (1.4+uCr*.055)*smoothstep(.95, .1, da)+.4)*smoothstep(.9, .15, da) + .34*g(r-uCr*1.18, 4.5)*smoothstep(.42, 0., db) + .14*g(length(p-vec2(-24.-uCr*.1,-20.-uCr*.1)), 7.);
  col = mix(col, vec3(1.), clamp(cr*uC*1.15, 0., 1.)); col -= .09*smoothstep(-1.1, -.2, d);
  outColor = vec4(clamp(col, 0., 1.)*a, a);
}`;
const LIFT = keys([[0, 1], [4, 1.015], [7, 1.045], [9, 1.082], [10, 1.112], [13, 1.204], [16, 1.27], [19, 1.319], [22, 1.357], [25, 1.389], [28, 1.417], [31, 1.436], [34, 1.457], [37, 1.472], [43, 1.489], [46, 1.511], [49, 1.531], [52, 1.564], [55, 1.6], [58, 1.66]]);
const FRONT = keys([[13, -22], [14, -8], [16, 22], [18, 48], [20, 68], [23, 86], [27, 106], [31, 127], [35, 147], [39, 162], [43, 178], [48, 220], [58, 330]]);
const RING = keys([[36, 2], [39, 12], [43, 24], [47, 46], [51, 68], [55, 86], [57, 98], [58, 104]]), RING_A = keys([[35, 0], [39, 0.35], [43, 0.85], [47, 1], [58, 1]]), CORE = keys([[43, 0], [47, 0.35], [51, 0.85], [55, 1], [58, 1]]);
const CAU = keys([[9, 0], [12, 0.2], [16, 0.55], [20, 0.95], [27, 1], [33, 0.95], [38, 0.55], [44, 0.25], [50, 0]]), CAU_R = keys([[8, 34], [14, 38], [18, 43], [23, 50], [27, 57], [31, 66], [35, 76], [39, 87], [48, 108]]), WAVE = keys([[14, 0], [20, 0.7], [27, 1.35], [35, 1.3], [43, 0.9], [53, 0.45], [58, 0.3]]);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), c01 = (v: number) => Math.min(1, Math.max(0, v));
/** frames, from f = 0, when something can be heard */
export const UNLOCK_CUES = { lockLights: 12, lockOpens: 17, colour: 18, ring: 36, end: 58 };
export const cardScale = (f: number) => LIFT(f);

export const GlassCard: React.FC<{
  f: number; cx: number; cy: number; w?: number; h?: number; accent: string; accentHi: string; title: string; ink?: string; bezel?: number;
  /** replaces the padlock; drawn around 0,0, 26 pt tall. White on colour. */
  icon?: React.ReactNode;
}> = ({ f, cx, cy, w = 367, h = 111, accent, accentHi, title, ink = "#30332D", bezel = 203, icon }) => {
  const u = 367.3 / w, W = w + 34, H = h + 33, e = LIFT(f), white = c01((f - 12) / 1.8), open = c01((f - 16) / 2.2), g = (a: number) => Math.round(a + (255 - a) * white), c = `rgb(${g(84)},${g(88)},${g(80)})`;
  return (
    <div style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2, width: W, height: H, transform: `scale(${e})` }}>
      <GLQuad width={Math.round(W * 4.5)} height={Math.round(H * 4.5)} frag={FRAG} style={{ width: W, height: H }}
        uniforms={{ uE: e, uR: FRONT(f), uP: RING(f), uPa: RING_A(f), uC: CAU(f), uCr: CAU_R(f), uW: WAVE(f), uF: f, uCore: CORE(f), uBand: bezel * u, uH: [(w / 2) * u, (h / 2) * u], uV: [W * u, H * u], uA: rgb(accent), uHi: rgb(accentHi) }} />
      <svg width={W} height={H} viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <text x={-w / 2 + 17} y={-h / 2 + 31} fill={ink} style={displayStyle(15, 500)}>{title}</text>
        {icon ?? <g>
          <path transform={`translate(${-11.6 * open} ${-0.8 * open})`} d={`M-6.2 ${open > 0.5 ? -4.5 : 0}V-8.3A6.2 6.2 0 0 1 6.2 -8.3V0`} fill="none" stroke={c} strokeWidth={3.2} strokeLinecap="round" />
          <rect x={-11.7} y={-4.2} width={23.4} height={19} rx={1.8} fill={c} /><rect x={-1.7} y={1.5} width={3.5} height={7} rx={1.75} fill={white < 0.5 ? "#E7E8E6" : f < 15 ? "#D6D8D2" : accentHi} />
        </g>}
      </svg>
    </div>
  );
};
