import React from "react";
import { Composition } from "remotion";
import { KairoBoard } from "./launch/KairoBoard";
import { DEPOSIT_FRAMES, KairoDeposit } from "./launch/KairoDeposit";
import { KairoPilot, PILOT_SECONDS } from "./launch/KairoPilot";
import { KairoRhythm, RHYTHM_FRAMES } from "./launch/KairoRhythm";
import { KairoTrace, TRACE_FRAMES } from "./launch/KairoTrace";
import { KairoUnlock, UNLOCK_FRAMES } from "./launch/KairoUnlock";
import { Vano, VANO_FRAMES } from "./launch/Vano";
import { KairoWords, WORDS_FRAMES } from "./launch/KairoWords";

const HD = { width: 1920, height: 1080 };

export const Root: React.FC = () => (
  <>
    <Composition
      id="KairoPilot"
      component={KairoPilot}
      fps={60}
      durationInFrames={PILOT_SECONDS * 60}
      {...HD}
      defaultProps={{ music: null as string | null, fps: 60 }}
      // Higher fps = sub-frames for scripts/render-master.sh (real shutter blur). The film clock does not change.
      calculateMetadata={({ props }) => ({ fps: Number(props.fps), durationInFrames: PILOT_SECONDS * Number(props.fps) })}
    />
    <Composition id="KairoUnlock" component={KairoUnlock} fps={60} durationInFrames={UNLOCK_FRAMES} {...HD} />
    <Composition id="KairoWords" component={KairoWords} fps={60} durationInFrames={WORDS_FRAMES} {...HD} />
    <Composition id="KairoDeposit" component={KairoDeposit} fps={60} durationInFrames={DEPOSIT_FRAMES} {...HD} />
    <Composition id="KairoTrace" component={KairoTrace} fps={60} durationInFrames={TRACE_FRAMES} {...HD} />
    <Composition id="KairoRhythm" component={KairoRhythm} fps={60} durationInFrames={RHYTHM_FRAMES} {...HD} defaultProps={{ drawings: 0 }} />
    <Composition id="Vano" component={Vano} fps={60} durationInFrames={VANO_FRAMES} {...HD} />
    <Composition id="Board" component={KairoBoard} fps={60} durationInFrames={1} {...HD} defaultProps={{ scene: 1 }} />
  </>
);
