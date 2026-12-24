/**
 * GradientOrbField — soft, grain-dithered gradient "sun" orbs that can be hollow rings, fill up,
 * drift, squash, merge (metaball smooth-union) into a full gradient plate and split again.
 *
 * Coordinates are DESIGN px; `scale` + `offset` map them to canvas px (canvas = design*scale + offset).
 *
 * Props
 *  - orbs: up to 4 × { x, y, r, hollow=0 (0 solid .. 1 fully hollow ring), energy=1 (0 dim red ring .. 1 lit),
 *          stretch=0 (squash along `angle`, e.g. 0.15), angle=0 (rad), light=-2.36 (rad; where the hot core sits) }
 *  - merge: smooth-union radius in design px (0 = hard union; 120 = gooey bridge)
 *  - plate: 0..1 — interior colours switch to the full-frame diagonal "plate" gradient (full-colour card)
 *  - plateLight: 0..1 overall brightness of the plate (yellow amount), plateCenters: two light centres [x,y]
 *  - bg: premultiplied-ready rgba (0..1) of the gaps between orbs (e.g. [0,0,0,1] black, [0,0,0,0] transparent)
 *  - overlay: optional canvas (same size as the GL canvas) drawn ON TOP of the orbs but masked by orb coverage
 *    (white type that only exists on the orange; DOM type under the canvas shows through the gaps).
 *  - grain: grain amplitude in 8-bit levels (also dithers away banding). Seeded by `seed` (pass the frame).
 * Palette defaults were sampled from the reference: core #F7AB55, mid #F27557, rim #EA4E5C,
 * plate red #F15D43, plate yellow #F5A552, dim ring #752A25.
 */
import React from "react";
import { GLQuad } from "./GLQuad";

export interface Orb {
  x: number;
  y: number;
  r: number;
  hollow?: number;
  energy?: number;
  stretch?: number;
  angle?: number;
  light?: number;
}

const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uScale; uniform vec2 uOffset;
uniform vec4 uA[4]; uniform vec4 uB[4]; uniform float uN;
uniform float uLightOff, uPlateS;
uniform float uMerge, uPlate, uPlateLight, uGrain, uSeed, uSoftK, uHasOverlay;
uniform vec4 uPlateC; uniform vec4 uBg;
uniform vec3 cCore, cMid, cRim, cDim, cPRed, cPYel;
uniform sampler2D uOverlay;

float hash(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
float smin(float a, float b, float k){ if(k<=0.0) return min(a,b); float h = clamp(0.5+0.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }

void main(){
  vec2 frag = vec2(vUv.x*uRes.x, (1.0-vUv.y)*uRes.y);
  vec2 p = (frag - uOffset)/uScale;           // design px, y down
  float dU = 1e9; vec3 accC = vec3(0.); float accW = 0.; float hol = 1.0; float rMean = 0.; float en = 0.;
  for(int i=0;i<4;i++){
    if(float(i) >= uN) break;
    vec4 A = uA[i]; vec4 B = uB[i];
    vec2 c = A.xy; float r = A.z;
    vec2 q = p - c;
    float ca = cos(B.z), sa = sin(B.z);
    vec2 ql = vec2(ca*q.x + sa*q.y, -sa*q.x + ca*q.y);
    ql.x /= (1.0 + B.y); ql.y *= (1.0 + B.y*0.45);
    float dist = length(ql);
    float d = dist - r;
    dU = smin(dU, d, uMerge);
    // interior gradient: hot core offset toward light angle
    vec2 lc = c + r*uLightOff*vec2(cos(B.w), sin(B.w));
    float t = clamp(length(p - lc)/(r*1.35), 0., 1.);
    vec3 col = mix(cCore, cMid, smoothstep(0.05, 1.0, t));
    float w = 1.0/(1.0 + exp(clamp(d/24.0, -30., 30.)));
    accC += col*w; accW += w;
    // hollow: dark centre that shrinks as the ring fills
    float hw = 0.16 + 0.25*A.w;
    float hf = A.w <= 0.001 ? 1.0 : smoothstep(A.w - hw, A.w + hw*0.6, dist/r);
    hol = min(hol, mix(1.0, hf, w/(w+0.0001)));
    rMean += r*w; en += B.x*w;
  }
  vec3 col = accW > 0. ? accC/accW : cMid;
  rMean = accW > 0. ? rMean/accW : 200.; en = accW > 0. ? en/accW : 1.;
  // plate gradient (full-frame card): red along the anti-diagonal, yellow pools at two centres
  float g1 = exp(-dot(p-uPlateC.xy, p-uPlateC.xy)/(2.0*uPlateS*uPlateS));
  float g2 = exp(-dot(p-uPlateC.zw, p-uPlateC.zw)/(2.0*uPlateS*uPlateS));
  float L = clamp(uPlateLight + 0.85*max(g1,g2)*(1.0-uPlateLight*0.6), 0., 1.);
  vec3 plateCol = mix(cPRed, cPYel, L);
  col = mix(col, plateCol, uPlate);
  float soft = max(4.0, uSoftK*rMean);
  float a = 1.0 - smoothstep(-soft, soft, dU);
  float rimT = smoothstep(-2.6*soft, 0.9*soft, dU);
  col = mix(col, cRim, rimT*0.9*(1.0-uPlate*0.7));
  // energy: dim red glowing ring -> lit orb
  col = mix(cDim*(0.6+0.4*hol), col, en);
  float aa = a*hol*mix(0.75, 1.0, en);
  if(uPlate >= 0.999){ aa = 1.0; }
  // overlay (type living on the orange only)
  vec4 ov = uHasOverlay > 0.5 ? texture(uOverlay, vUv) : vec4(0.);
  col = col*(1.0-ov.a) + ov.rgb;
  // grain + dither
  float n = hash(frag + uSeed*17.13) + hash(frag*1.7 - uSeed*3.1) - 1.0;
  col += n*uGrain/255.0;
  vec3 bg = uBg.rgb*uBg.a + n*uGrain/255.0*uBg.a;
  outColor = vec4(col*aa + bg*(1.0-aa), aa + uBg.a*(1.0-aa));
}`;

export const GradientOrbField: React.FC<{
  width: number;
  height: number;
  scale?: number;
  offset?: [number, number];
  orbs: Orb[];
  merge?: number;
  plate?: number;
  plateLight?: number;
  plateCenters?: [number, number, number, number];
  bg?: [number, number, number, number];
  overlay?: HTMLCanvasElement | null;
  overlayVersion?: number | string;
  grain?: number;
  seed?: number;
  softK?: number;
  /** where the hot core sits, as a fraction of the radius (0 = concentric light) */
  lightOffset?: number;
  /** px reach of the two plate lights */
  plateSpread?: number;
  palette?: Partial<Record<"core" | "mid" | "rim" | "dim" | "plateRed" | "plateYellow", string>>;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  scale = 1,
  offset = [0, 0],
  orbs,
  merge = 0,
  plate = 0,
  plateLight = 0.5,
  plateCenters = [0, 0, width / scale, height / scale],
  bg = [0, 0, 0, 0],
  overlay,
  overlayVersion,
  grain = 2.2,
  seed = 0,
  softK = 0.032,
  lightOffset = 0.42,
  plateSpread = 640,
  palette = {},
  style,
}) => {
  const A: number[] = [];
  const B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const o = orbs[i];
    if (o) {
      A.push(o.x, o.y, o.r, o.hollow ?? 0);
      B.push(o.energy ?? 1, o.stretch ?? 0, o.angle ?? 0, o.light ?? -2.36);
    } else {
      A.push(0, 0, 0, 0);
      B.push(0, 0, 0, 0);
    }
  }
  const pal = {
    core: "#F7AB55",
    mid: "#F27557",
    rim: "#EA4E5C",
    dim: "#752A25",
    plateRed: "#F15D43",
    plateYellow: "#F5A552",
    ...palette,
  };
  return (
    <GLQuad
      width={width}
      height={height}
      frag={FRAG}
      style={style}
      textureVersion={overlayVersion}
      textures={{ uOverlay: overlay ?? null }}
      uniforms={{
        uRes: [width, height],
        uScale: scale,
        uOffset: offset,
        uA: A,
        uB: B,
        uN: Math.min(4, orbs.length),
        uMerge: merge,
        uPlate: plate,
        uPlateLight: plateLight,
        uPlateC: plateCenters,
        uBg: bg,
        uGrain: grain,
        uSeed: seed,
        uSoftK: softK,
        uLightOff: lightOffset,
        uPlateS: plateSpread,
        uHasOverlay: overlay ? 1 : 0,
        cCore: hex(pal.core),
        cMid: hex(pal.mid),
        cRim: hex(pal.rim),
        cDim: hex(pal.dim),
        cPRed: hex(pal.plateRed),
        cPYel: hex(pal.plateYellow),
      }}
    />
  );
};
