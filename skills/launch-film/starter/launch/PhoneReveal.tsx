/**
 * PhoneReveal: the hero entrance for an app. The phone rises out of the dark while it untilts, the plate glow
 * comes up, a light sweep crosses the glass, the screen wakes, then the shot drifts slowly so it never freezes.
 * `screen(f)` receives the local frame so the UI can animate (count-ups, charts) in sync with the move.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { Stage } from "./Stage";
import { Phone } from "./Phone";
import { prog, tween, tweenVelocity } from "./motion";
import { MotionBlur } from "./MotionBlur";

export type PhoneRevealProps = {
  screen: (f: number) => React.ReactNode;
  glow?: string;
  x?: number;
  y?: number;
  width?: number;
  /** final resting angles after the rise */
  rest?: { rx: number; ry: number; rz: number };
  /** frames for the rise (60 fps: 100 ≈ 1.7 s) */
  rise?: number;
  /** frame the screen wakes */
  wake?: number;
  /** render without its own Stage (when a film draws one shared plate underneath) */
  bare?: boolean;
};

export const PhoneReveal: React.FC<PhoneRevealProps> = ({
  screen, glow, x = 960, y = 530, width = 410, rest = { rx: 14, ry: -16, rz: 2 }, rise = 120, wake = 70, bare = false,
}) => {
  const f = useCurrentFrame();
  const r = prog(f, 0, rise, "settle");
  const d = prog(f, rise - 20, 300, "soft"); // slow drift after landing, overlaps the end of the rise
  const rx = 52 + (rest.rx - 52) * r - 5 * d;
  const ry = -44 + (rest.ry + 44) * r + 13 * d;
  const rz = 9 + (rest.rz - 9) * r - 2 * d;
  const py = 1520 + (y - 1520) * r - 18 * d;
  const w = width * (0.92 + 0.08 * r) + 46 * d;
  const glare = tween(f, 18, 170, 0, 0.95, "soft");
  // vertical motion blur coupled to the rise speed (0 when still)
  const v = Math.abs(tweenVelocity(f, 0, rise, 1520, y, "settle"));
  const screenOn = prog(f, wake, wake + 26, "ui");
  const phone = (
    <MotionBlur id="reveal-mb" vy={v}>
      <Phone x={x} y={py} width={w} rotateX={rx} rotateY={ry} rotateZ={rz} glare={glare} shadow={0.6 * r}>
        <div style={{ position: "absolute", inset: 0, opacity: screenOn, filter: `brightness(${0.6 + 0.4 * screenOn})` }}>
          {screen(f)}
        </div>
      </Phone>
    </MotionBlur>
  );
  if (bare) return phone;
  return (
    <Stage glow={glow} glowAt={[50, 62]} glowSize={1100} glowStrength={0.18 * prog(f, 10, 130, "soft")}>
      {phone}
    </Stage>
  );
};
