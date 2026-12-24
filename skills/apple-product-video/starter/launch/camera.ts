/**
 * Keyframed camera for one object (usually the Phone). Each key says where the object is at frame `f`;
 * the move INTO a key uses that key's curve. One continuous object across several scenes = no hard cuts.
 */
import { CurveName, prog } from "./motion";

export type Pose = { x: number; y: number; w: number; rx: number; ry: number; rz: number };
export type Key = Pose & { f: number; ease?: CurveName };

const FIELDS: (keyof Pose)[] = ["x", "y", "w", "rx", "ry", "rz"];

export const poseAt = (frame: number, keys: Key[]): Pose => {
  if (frame <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (frame < b.f) {
      const p = prog(frame, a.f, b.f, b.ease ?? "settle");
      const out = {} as Pose;
      for (const k of FIELDS) out[k] = a[k] + (b[k] - a[k]) * p;
      return out;
    }
  }
  return keys[keys.length - 1];
};

/** px/frame velocity of the pose, for motion blur */
export const poseVelocity = (frame: number, keys: Key[]) => {
  const a = poseAt(frame - 0.5, keys), b = poseAt(frame + 0.5, keys);
  return { vx: b.x - a.x, vy: b.y - a.y };
};
