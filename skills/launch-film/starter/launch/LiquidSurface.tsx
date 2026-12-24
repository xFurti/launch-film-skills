/**
 * LiquidSurface: the skin of a hero card. Locked = frosted glass (put a backdrop-filter underneath, this adds the thickness:
 * dark bands at the edges, rim light). Unlocked = the accent floods out of one point as a liquid front with a white-hot
 * caustic, then settles into a lit gradient. Pure function of its props.
 */
import React from "react";
import { GLQuad } from "./GLQuad";

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uRad, uFlood, uT, uLight, uFlat;
uniform vec3 uHi, uMid, uLo;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
void main(){
  vec2 px=(vUv-.5)*uRes; float H=uRes.y; vec2 p=px/H;
  float sd=box(px, uRes*.5, uRad)/H;           // <0 inside
  float cover=smoothstep(.0, -1.5/H, sd);
  float edge=exp(sd*9.);                        // 1 at the edge
  // frosted glass
  float band=exp(-pow((abs(p.x)-(uRes.x/H*.5-.17))/.06,2.));
  vec3 glass=mix(vec3(.95,.945,.94), vec3(.56,.54,.53), clamp(edge*.50+band*.08,0.,1.));
  float ga=.40+.30*edge;
  // accent body
  float w=n(p*2.2+uT*.35)*.6+n(p*5.-uT*.5)*.25;
  float light=dot(p, normalize(vec2(-.5,.8)))+w*.34;
  vec3 acc=mix(uLo, uMid, smoothstep(-.75,.05,light));
  acc=mix(acc, uHi, smoothstep(.05,.8,light)*.85);
  float hs=length(p-vec2(mix(-.75,.75,uLight),.42));
  acc+=vec3(1.,.72,.5)*exp(-hs*hs*3.2)*.30;
  acc=mix(acc, uLo*.75, edge*.42*(1.-uFlat));
  // liquid front
  float a=atan(p.y,p.x);
  float d=length(p*vec2(.86,1.1))+(n(vec2(cos(a),sin(a))*1.5+uT*1.1)-.5)*.30+(w-.4)*.18;
  float fr=uFlood*1.55-.10;
  float m=smoothstep(fr+.05, fr-.10, d);
  float live=smoothstep(0.,.06,uFlood)*(1.-smoothstep(.72,1.,uFlood));
  float caust=exp(-pow((d-fr+.05)/.035,2.))*(.35+.65*smoothstep(-.2,1.,sin(a*1.-uT*2.4)))*live;
  float core=exp(-dot(p,p)*14.)*live;
  vec3 col=mix(glass, acc, m); float al=mix(ga, 1., m);
  col=mix(col, vec3(1.,.95,.90), clamp(caust*.95+core*.55,0.,1.)); al=max(al, caust);
  // moving soft-box reflection + rim
  float s=p.x+p.y*.55-mix(-1.7,1.7,uLight);
  col+=vec3(1.)*(.13*smoothstep(.22,.0,abs(s))+.06*smoothstep(.09,.0,abs(s-.38)))*(1.-uFlat);
  float rim=smoothstep(-.009,-.001,sd);
  col=mix(col, vec3(1.), rim*(.10+.70*smoothstep(-.1,.5,p.y))*(1.-uFlat));
  col+=(h(gl_FragCoord.xy)-.5)*.014;            // dither: no banding
  outColor=vec4(clamp(col,0.,1.)*al, al)*cover;
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const LiquidSurface: React.FC<{
  width: number; height: number; radius: number;
  /** 0 = locked glass, 1 = full accent */
  flood: number;
  /** seconds, drives the liquid */
  t: number;
  /** 0..1 position of the soft-box reflection */
  light: number;
  /** 1 removes rim and edge shading (when the card becomes the whole plate) */
  flat?: number;
  colors: { hi: string; mid: string; lo: string };
}> = ({ width, height, radius, flood, t, light, flat = 0, colors }) => {
  // the canvas has a fixed budget: a 1:1 buffer up to 1920 px wide, then it stretches
  const k = Math.min(1, 1920 / width);
  const w = Math.max(2, Math.round(width * k)), h = Math.max(2, Math.round(height * k));
  return (
    <GLQuad
      width={w} height={h} frag={FRAG}
      uniforms={{ uRes: [w, h], uRad: radius * k, uFlood: flood, uT: t, uLight: light, uFlat: flat, uHi: rgb(colors.hi), uMid: rgb(colors.mid), uLo: rgb(colors.lo) }}
      style={{ width, height }}
    />
  );
};
