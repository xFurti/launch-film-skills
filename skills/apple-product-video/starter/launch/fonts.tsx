/**
 * Fonts: real typefaces from /public/fonts, never system fallbacks. Mount <Fonts /> once per composition.
 * Default display face is Inter Variable at opsz 32 (the closest free stand-in for SF Pro Display).
 * To use the product's own typeface, put the file in public/fonts and pass it: <Fonts faces={[{family:"Brand", file:"fonts/Brand.ttf"}]} />
 */
import React, { useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

export type FontFaceSpec = { family: string; file: string; weight?: string; stretch?: string };

export const DEFAULT_FACES: FontFaceSpec[] = [{ family: "Inter", file: "fonts/InterVariable.ttf", weight: "100 900" }];

let display = '"Inter", sans-serif';
/** Change the display family used by displayStyle() (call at module load, before rendering). */
export const setDisplayFamily = (family: string) => {
  display = `"${family}", "Inter", sans-serif`;
};

export const displayFamily = () => display;

/** Display type with optical size and tracking that tightens as size grows (Apple-like). */
export const displayStyle = (sizePx: number, weight = 600): React.CSSProperties => ({
  fontFamily: display,
  fontSize: sizePx,
  fontWeight: weight,
  fontVariationSettings: `"opsz" ${sizePx >= 28 ? 32 : 14}`,
  letterSpacing: `${sizePx >= 80 ? -0.028 : sizePx >= 40 ? -0.022 : sizePx >= 20 ? -0.012 : -0.005}em`,
  WebkitFontSmoothing: "antialiased",
});

const cache = new Map<string, Promise<void>>();
const load = (f: FontFaceSpec) => {
  const k = f.family + f.file;
  if (!cache.has(k)) {
    const face = new FontFace(f.family, `url(${staticFile(f.file)})`, { weight: f.weight ?? "400", stretch: f.stretch ?? "100%" });
    cache.set(k, face.load().then((x) => void document.fonts.add(x)));
  }
  return cache.get(k)!;
};

/** Resolves once the given faces are loaded and registered (used by measuring components). */
export const loadFaces = (faces: FontFaceSpec[] = DEFAULT_FACES) => Promise.all(faces.map(load)).then(() => document.fonts.ready);

export const Fonts: React.FC<{ faces?: FontFaceSpec[] }> = ({ faces = DEFAULT_FACES }) => {
  const [handle] = useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(faces.map(load))
      .catch((e) => console.error(e))
      .finally(() => continueRender(handle));
  }, [faces, handle]);
  return null;
};
