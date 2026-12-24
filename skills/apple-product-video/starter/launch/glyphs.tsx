/**
 * Letter-by-letter type. layoutLine() gives every glyph its real position (kerning and tracking included), so letters can
 * move alone and still land as a properly set line. Needs loaded fonts: put the film inside <WhenFonts>.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { DEFAULT_FACES, displayFamily, FontFaceSpec, loadFaces } from "./fonts";

/** Renders children only when the fonts are ready, and holds the frame until then. */
export const WhenFonts: React.FC<{ faces?: FontFaceSpec[]; children: React.ReactNode }> = ({ faces = DEFAULT_FACES, children }) => {
  const [ok, set] = useState(false);
  const [handle] = useState(() => delayRender("fonts for glyph layout"));
  React.useEffect(() => { loadFaces(faces).then(() => set(true)); }, [faces]);
  useLayoutEffect(() => { if (ok) continueRender(handle); }, [ok, handle]);
  return ok ? <>{children}</> : null;
};

export type TypeSpec = { size?: number; weight?: number; tracking?: number };
export type GlyphAt = { c: string; i: number; /** pen origin */ x: number; y: number; adv: number; /** ink box */ l: number; r: number; t: number; b: number };
export type Line = { g: GlyphAt[]; w: number; x0: number; y: number; size: number; weight: number };

let ctx: CanvasRenderingContext2D | null = null;
export const canvasFont = (size: number, weight: number) => `${weight} ${size}px ${displayFamily()}`;

/** Centred on cx, baseline at y. Spaces are dropped from `g` but keep their width; `i` is the index in the text. */
export const layoutLine = (text: string, cx: number, y: number, { size = 200, weight = 560, tracking = -0.02 }: TypeSpec = {}): Line => {
  ctx = ctx ?? document.createElement("canvas").getContext("2d")!;
  ctx.font = canvasFont(size, weight);
  const pre = (n: number) => ctx!.measureText(text.slice(0, n)).width + n * tracking * size;
  const w = pre(text.length) - tracking * size, x0 = cx - w / 2;
  const g = [...text].map((c, i) => { const m = ctx!.measureText(c), x = x0 + pre(i + 1) - tracking * size - m.width; /* measured from the right: the kerning with the letter before belongs to this one */ return { c, i, x, y, adv: pre(i + 1) - pre(i), l: x - m.actualBoundingBoxLeft, r: x + m.actualBoundingBoxRight, t: y - m.actualBoundingBoxAscent, b: y + m.actualBoundingBoxDescent }; });
  return { g: g.filter((q) => q.c !== " "), w, x0, y, size, weight };
};

/** One glyph as SVG text. dx/dy move it, s/r scale and turn it around its own ink centre. */
export const Glyph: React.FC<{ g: GlyphAt; line: Line; fill?: string; dx?: number; dy?: number; s?: number; r?: number; o?: number; rest?: React.SVGProps<SVGTextElement> }> = ({ g, line, fill = "#fff", dx = 0, dy = 0, s = 1, r = 0, o = 1, rest }) => {
  const cx = (g.l + g.r) / 2, cy = (g.t + g.b) / 2;
  return <text x={g.x} y={g.y} fontFamily={displayFamily()} fontSize={line.size} fontWeight={line.weight} fill={fill} opacity={o} transform={`translate(${dx} ${dy}) translate(${cx} ${cy}) rotate(${r}) scale(${s}) translate(${-cx} ${-cy})`} {...rest}>{g.c}</text>;
};

export const FullSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;

/** Full-frame canvas painted synchronously. Use it when a frame needs hundreds of glyphs: that many SVG texts can come out black. */
export const FrameCanvas: React.FC<{ paint: (c: CanvasRenderingContext2D) => void }> = ({ paint }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1920, 1080); paint(c); });
  return <canvas ref={ref} width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }} />;
};
export const layer = () => { const c = document.createElement("canvas"); c.width = 1920; c.height = 1080; return c.getContext("2d")!; };

/** #rgb or #rrggbb only */
export const hexRgb = (h: string) => { const q = h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h; if (!/^#[0-9a-f]{6}$/i.test(q)) throw new Error(`Colour must be #rgb or #rrggbb, got ${h}`); return [1, 3, 5].map((k) => parseInt(q.slice(k, k + 2), 16)); };
export const mixHex = (a: string, b: string, t: number) => { const A = hexRgb(a), B = hexRgb(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, "0")).join("")}`; };
/** colour at t (0..1) along a list */
export const ramp = (list: string[], t: number) => { const u = Math.max(0, Math.min(1, t)) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(u)); return list.length < 2 ? list[0] : mixHex(list[i], list[i + 1], u - i); };
