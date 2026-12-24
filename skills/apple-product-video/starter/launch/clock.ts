/**
 * Film time in 60ths of a second, whatever fps the composition is rendered at. Fractional on purpose:
 * render-master.sh renders 480 fps and averages, which gives true shutter blur on everything that moves.
 */
import { useCurrentFrame, useVideoConfig } from "remotion";

export const useFilmFrame = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (f * 60) / fps;
};

/**
 * Hold each picture as if it were drawn at `perSecond` (24 = the cadence of the studied "Make a beat" film) inside a 60 fps file.
 * Use it for flat graphic films: type, blocks, cuts. Not for camera moves over UI, 3D or footage, where it reads as stutter.
 * 0 = off. Apply it to the picture only, once, at the top of the film: the sound stays on the real clock.
 */
export const held = (f: number, perSecond = 24) => (perSecond ? (Math.floor((f * perSecond) / 60 + 1e-6) * 60) / perSecond : f);
